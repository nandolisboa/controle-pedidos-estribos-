import assert from 'node:assert/strict';
import fs from 'node:fs';
import { after, test } from 'node:test';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { collection, doc, getDoc, getDocs, query, where, setDoc, updateDoc, writeBatch } from 'firebase/firestore';

const projectId = 'demo-approval-flow';
const BOSS = 'qIhEtJp5GbScFv0vkafF9nDSjli1';
const LAUNCH = 'K9kHfZDrN3hRnWaDss49efL4g0N2';
const ORDER = {
  cliente: 'TESTE EMULADOR', itens: [{ tipo: 'estribo', medida: '15x30', material: '4.2', qtd: 10, pronto: false }],
  estribosProntos: [false], pronto: false, prontoEm: null, entregue: false, entregueEm: null,
  temEstribo: true, urgente: false, criadoEm: 1, dataEntrada: '2026-12-02', pretensaoEntrega: '', obs: 'teste isolado',
};
const MIRROR = {
  cliente: ORDER.cliente, kg: 0, urgente: false, criadoEm: 1, dataEntrada: '2026-12-02', pretensaoEntrega: '',
  obs: ORDER.obs, pronto: false, prontoEm: null, estribosProntos: [false], entregue: false, entregueEm: null,
  temEstribo: true, pesoKgPorItem: {}, itens: [{ tipo: 'estribo', medida: '15x30', material: '4.2', qtd: 10, pronto: false }],
};
const requestFor = (id, pedido = ORDER) => ({
  status: 'pendente', pedido, requesterUid: BOSS, requesterEmail: 'arames.br@gmail.com',
  createdAt: 1, updatedAt: 1, revision: 1,
});

const env = await initializeTestEnvironment({
  projectId,
  firestore: { rules: fs.readFileSync('approval-firestore.rules', 'utf8') },
});
after(async () => env.cleanup());

test('boss isolation, correction/resubmit and atomic approval start at Esperando', async () => {
  await env.clearFirestore();
  const bossDb = env.authenticatedContext(BOSS).firestore();
  const otherBossDb = env.authenticatedContext('another-user').firestore();
  const launcherDb = env.authenticatedContext(LAUNCH).firestore();
  const reqRefBoss = doc(bossDb, 'pedidosSolicitados', 'safe-request');
  const reqRefLauncher = doc(launcherDb, 'pedidosSolicitados', 'safe-request');

  await assertSucceeds(setDoc(reqRefBoss, requestFor('safe-request')));
  await assertFails(getDoc(doc(otherBossDb, 'pedidosSolicitados', 'safe-request')));
  await assertFails(setDoc(doc(bossDb, 'pedidos', 'safe-request'), ORDER));
  await assertFails(setDoc(doc(bossDb, 'fabricaPedidos', 'safe-request'), MIRROR));
  await assertFails(updateDoc(reqRefBoss, { status: 'aprovado', reviewerUid: LAUNCH, reviewedAt: 2 }));

  const pending = await getDocs(query(collection(bossDb, 'pedidosSolicitados'), where('requesterUid', '==', BOSS)));
  assert.equal(pending.size, 1);
  await assertSucceeds(updateDoc(reqRefLauncher, {
    status: 'correcao', reviewerUid: LAUNCH, reviewedAt: 2, correctionNote: 'Confira a medida.',
  }));
  const editedOrder = { ...ORDER, obs: 'medida conferida' };
  await assertSucceeds(updateDoc(reqRefBoss, {
    status: 'pendente', pedido: editedOrder, updatedAt: 3, revision: 2, correctionNote: '',
  }));

  // Missing mirror must reject the entire approval batch, leaving both request and production untouched.
  const brokenBatch = writeBatch(launcherDb);
  brokenBatch.update(reqRefLauncher, { status: 'aprovado', reviewerUid: LAUNCH, reviewedAt: 4, correctionNote: '' });
  brokenBatch.set(doc(launcherDb, 'pedidos', 'safe-request'), editedOrder);
  await assertFails(brokenBatch.commit());
  assert.equal((await getDoc(reqRefBoss)).data().status, 'pendente');
  assert.equal((await getDoc(doc(launcherDb, 'pedidos', 'safe-request'))).exists(), false);

  const goodMirror = { ...MIRROR, obs: editedOrder.obs };
  const batch = writeBatch(launcherDb);
  batch.update(reqRefLauncher, { status: 'aprovado', reviewerUid: LAUNCH, reviewedAt: 5, correctionNote: '' });
  batch.set(doc(launcherDb, 'pedidos', 'safe-request'), editedOrder);
  batch.set(doc(launcherDb, 'fabricaPedidos', 'safe-request'), goodMirror);
  await assertSucceeds(batch.commit());

  const factoryOrder = (await getDoc(doc(launcherDb, 'fabricaPedidos', 'safe-request'))).data();
  assert.equal(factoryOrder.pronto, false);
  assert.deepEqual(factoryOrder.estribosProntos, [false]);
  assert.equal(factoryOrder.temEstribo, true);
  assert.equal((await getDoc(reqRefBoss)).data().status, 'aprovado');
});


test('only requester can cancel pending or correction, not after approval', async () => {
  await env.clearFirestore();
  const bossDb = env.authenticatedContext(BOSS).firestore();
  const otherDb = env.authenticatedContext('another-user').firestore();
  const launchDb = env.authenticatedContext(LAUNCH).firestore();
  const ref = doc(bossDb, 'pedidosSolicitados', 'cancel-test');
  await assertSucceeds(setDoc(ref, requestFor('cancel-test')));
  await assertFails(updateDoc(doc(otherDb, 'pedidosSolicitados', 'cancel-test'), {status:'cancelado', updatedAt:2}));
  await assertFails(updateDoc(ref, {status:'cancelado', updatedAt:2, pedido:{...ORDER, cliente:'changed'}}));
  await assertSucceeds(updateDoc(ref, {status:'cancelado', updatedAt:2}));
  await assertFails(updateDoc(doc(launchDb, 'pedidosSolicitados', 'cancel-test'), {status:'correcao', reviewerUid:LAUNCH, reviewedAt:3, correctionNote:'x'}));
  const staleApproval = writeBatch(launchDb);
  staleApproval.update(doc(launchDb, 'pedidosSolicitados', 'cancel-test'), {status:'aprovado', reviewerUid:LAUNCH, reviewedAt:3, correctionNote:''});
  staleApproval.set(doc(launchDb, 'pedidos', 'cancel-test'), ORDER);
  staleApproval.set(doc(launchDb, 'fabricaPedidos', 'cancel-test'), MIRROR);
  await assertFails(staleApproval.commit());
  assert.equal((await getDoc(doc(launchDb, 'pedidos', 'cancel-test'))).exists(), false);
  assert.equal((await getDoc(doc(launchDb, 'fabricaPedidos', 'cancel-test'))).exists(), false);
  await assertFails(updateDoc(ref, {status:'pendente', updatedAt:3}));
  const second = doc(bossDb, 'pedidosSolicitados', 'correction-test');
  await assertSucceeds(setDoc(second, requestFor('correction-test')));
  await assertSucceeds(updateDoc(doc(launchDb, 'pedidosSolicitados', 'correction-test'), {status:'correcao', reviewerUid:LAUNCH, reviewedAt:2, correctionNote:'corrigir'}));
  await assertSucceeds(updateDoc(second, {status:'cancelado', updatedAt:3}));
  await env.withSecurityRulesDisabled(async (ctx) => setDoc(doc(ctx.firestore(), 'pedidosSolicitados', 'already-approved'), {...requestFor('already-approved'), status:'aprovado'}));
  await assertFails(updateDoc(doc(bossDb, 'pedidosSolicitados', 'already-approved'), {status:'cancelado', updatedAt:4}));
});

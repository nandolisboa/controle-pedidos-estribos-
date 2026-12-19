import { chromium } from 'playwright';
import { initializeApp, deleteApp as deleteAdminApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore as getAdminFirestore } from 'firebase-admin/firestore';
import { initializeApp as initializeClient, deleteApp as deleteClientApp } from 'firebase/app';
import { getAuth as getClientAuth, connectAuthEmulator, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore as getClientFirestore, connectFirestoreEmulator, doc, getDoc, updateDoc, terminate } from 'firebase/firestore';

if (process.env.FIREBASE_AUTH_EMULATOR_HOST !== '127.0.0.1:9099') throw new Error('Auth emulator guard failed');
if (process.env.FIRESTORE_EMULATOR_HOST !== '127.0.0.1:8080') throw new Error('Firestore emulator guard failed');
const baseURL = 'http://127.0.0.1:4173';
const password = 'Demo-only-pass-9284';
const admin = initializeApp({ projectId: 'demo-order-flow' });
for (const [email, uid] of [
  ['arames.br@gmail.com', 'K9kHfZDrN3hRnWaDss49efL4g0N2'],
  ['factory@example.test', 'j4lP0mUvsXdwRGgpKuAejzzYqzz1'],
  ['conference@example.test', '5ptZQgM8lXSbIy9TeqJ2eKpqSOE2'],
]) await getAuth(admin).createUser({ uid, email, password });

const browser = await chromium.launch({ headless: true, args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'] });
const context = await browser.newContext({ serviceWorkers: 'block' });
await context.route('**/*', route => { const url = new URL(route.request().url()); if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') return route.continue(); console.error('BLOCKED external request:', url.origin); return route.abort(); });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (err) => errors.push(err.message));
async function login(email) {
  await page.goto(baseURL);
  await page.locator('#loginEmail').fill(email);
  await page.locator('#loginSenha').fill(password);
  await page.getByRole('button', { name: 'Entrar' }).click();
  // Tela cheia do responsável (arames.br@gmail.com): pedir o nome e seguir
  // ANTES de esperar pelos botoes do app — ela bloqueia tudo ate confirmar.
  const quemTitulo = page.getByRole('heading', { name: 'Quem está lançando?' });
  // A tela cheia pode demorar a aparecer (auth lento): esperar ate 15s.
  const quemApareceu = await quemTitulo.waitFor({ state: 'visible', timeout: 15000 }).then(() => true).catch(() => false);
  if (quemApareceu) {
    await page.locator('#quemLancandoNome').fill('Demo');
    await page.getByRole('button', { name: 'Continuar' }).click();
    await quemTitulo.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
  }
  // Janela por responsavel logo apos confirmar (se abrir): fechar com Continuar.
  const janelaPorResponsavel = page.getByRole('heading', { name: 'Quem lançou cada pedido' });
  if (await janelaPorResponsavel.isVisible().catch(() => false)) {
    await page.getByRole('button', { name: 'Continuar' }).first().click().catch(() => {});
  }
  await page.getByRole('button', { name: 'Sair' }).waitFor({ timeout: 15000 });
}
async function logout() {
  await page.getByRole('button', { name: 'Sair' }).click();
  await page.locator('#loginEmail').waitFor({ timeout: 10000 });
}
async function submitOrder({ client, mlivre = false }) {
  const now = new Date();
  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  await page.locator('#dataEntradaPedido').fill(date);
  if (mlivre) {
    await page.locator('#entregaMLivreHora').fill('17:30');
    await page.getByRole('radio', { name: 'Pacote', exact: true }).click();
  } else {
    await page.locator('#clienteBusca').fill(client);
    await page.locator('#clienteRegiao').fill('São Paulo');
    const due = new Date(now.getTime() + 7 * 86400000);
    await page.locator('#pretensaoEntrega').fill(`${due.getFullYear()}-${String(due.getMonth() + 1).padStart(2, '0')}-${String(due.getDate()).padStart(2, '0')}`);
  }
  await page.locator('#itemMedida').fill(mlivre ? '17x29' : '10x20');
  if (!mlivre) await page.locator('#itemMaterial').fill('4,2');
  await page.locator('#itemQtd').fill('10');
  const addName = mlivre ? 'Adicionar pacote' : 'Adicionar';
  await page.getByRole('button', { name: addName, exact: true }).click();
  await page.getByRole('button', { name: 'Lançar pedido', exact: true }).click();
  // ConfirmLaunchDialog is a native <dialog>; target its open element so
  // the workflow does not depend on browser accessibility-role mapping.
  const dialog = page.locator('dialog[open]');
  await dialog.waitFor({ state: 'visible', timeout: 10000 });
  await dialog.getByRole('button', { name: 'Confirmar', exact: true }).click();
  await page.locator('article').filter({ hasText: mlivre ? '17x29' : client }).first().waitFor({ timeout: 15000 });
}

try {
  await login('arames.br@gmail.com');
  if (!(await page.getByRole('button', { name: 'Lançamentos' }).isVisible())) throw new Error('Launch role tab did not render');
  const client = `DEMO-FUNCIONAL-${Date.now()}`;
  await submitOrder({ client });
  await page.getByRole('button', { name: 'Logística', exact: true }).click();
  await page.getByRole('heading', { name: 'Logística' }).waitFor();
  await page.getByText(client, { exact: true }).waitFor();
  const logisticsSearch = page.getByRole('textbox', { name: 'Buscar cliente ou material' });
  await logisticsSearch.fill('NO-RESULTADO-DEMO');
  await page.getByText('Nenhum lançamento encontrado.', { exact: true }).waitFor();
  // Empty filter: the launch-style flow shows an alert instead of opening a preview.
  await page.getByRole('button', { name: 'PDF', exact: true }).click();
  await page.getByText('Nenhum lançamento encontrado para os filtros atuais.', { exact: true }).waitFor();
  if (await page.getByRole('dialog', { name: 'Prévia do PDF: Logística' }).count()) throw new Error('Empty filtered logistics list unexpectedly opened a PDF preview');
  await logisticsSearch.fill(client);
  await page.getByText(client, { exact: true }).waitFor();
  // Non-empty filter: opens the same A4 preview used by Lançamento (no direct download).
  await page.getByRole('button', { name: 'PDF', exact: true }).click();
  const preview = page.getByRole('dialog', { name: 'Prévia do PDF: Logística' });
  await preview.waitFor({ state: 'visible', timeout: 10000 });
  const previewText = await preview.innerText();
  if (!previewText.includes(client)) throw new Error(`Logistics PDF preview is missing the filtered client; preview=${JSON.stringify(previewText.slice(0, 2000))}`);
  if (!/\d{2}\/\d{2}\/\d{4}/.test(previewText)) throw new Error('Logistics PDF preview is missing its delivery date');
  if (!/PRAZO:/i.test(previewText)) throw new Error('Logistics PDF preview is missing the Prazo label');
  if (previewText.includes('NO-RESULTADO-DEMO')) throw new Error('Filtered-out content leaked into the logistics PDF preview');
  await preview.getByRole('button', { name: /Fechar/ }).click();
  await preview.waitFor({ state: 'hidden', timeout: 10000 });
  await logout();

  await login('factory@example.test');
  await page.getByText(client, { exact: false }).first().waitFor({ timeout: 15000 });
  // Ordem Fábrica: primeiro Produzindo, depois libera o Pronta da medida.
  await page.getByRole('button', { name: /Produzindo/ }).first().click();
  await page.getByRole('button', { name: 'Marcar item pronto' }).first().click();
  await page.getByRole('button', { name: 'Confirmar pedido pronto' }).click();
  await page.getByRole('button', { name: /Prontos/ }).click();
  await page.getByText(client, { exact: false }).first().waitFor({ timeout: 15000 });
  await page.getByText('Pronto', { exact: true }).first().waitFor({ timeout: 15000 });
  await logout();

  await login('arames.br@gmail.com');
  await page.getByRole('button', { name: 'M.Livre' }).click();
  await submitOrder({ mlivre: true });
  await logout();

  await login('conference@example.test');
  await page.getByText('Conferência M.Livre · Somente leitura', { exact: true }).waitFor({ timeout: 15000 });
  if (await page.getByRole('button', { name: 'Logística', exact: true }).count()) throw new Error('Conference user unexpectedly sees the Logistics tab');
  await page.locator('article').filter({ hasText: '17x29' }).first().waitFor({ timeout: 15000 });
  if (await page.getByRole('button', { name: 'Lançar pedido', exact: true }).count()) throw new Error('Conference user unexpectedly sees order-launch action');
  const allOrders = await getAdminFirestore(admin).collection('pedidos').get();
  const ml = allOrders.docs.find(d => d.data().mLivre === true && d.data().itens.some(i => i.medida === '17x29'));
  const normal = allOrders.docs.find(d => d.data().cliente === client);
  if (!ml || !normal) throw new Error('Could not find both emulated orders in Firestore');
  const clientApp = initializeClient({ projectId: 'demo-order-flow', apiKey: 'demo-key', appId: '1:123:web:demo' }, 'permissions-check');
  const clientAuth = getClientAuth(clientApp);
  connectAuthEmulator(clientAuth, 'http://127.0.0.1:9099', { disableWarnings: true });
  const db = getClientFirestore(clientApp);
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
  await signInWithEmailAndPassword(clientAuth, 'conference@example.test', password);
  if (!(await getDoc(doc(db, 'pedidos', ml.id))).exists()) throw new Error('Conference cannot read M.Livre order');
  for (const [description, attempt] of [
    ['writing M.Livre', () => updateDoc(doc(db, 'pedidos', ml.id), { obs: 'UNAUTHORIZED' })],
    ['reading a normal order', () => getDoc(doc(db, 'pedidos', normal.id))],
  ]) {
    let denied = false;
    try { await attempt(); } catch (err) { if (err.code === 'permission-denied') denied = true; else throw err; }
    if (!denied) throw new Error(`Conference unexpectedly succeeded at ${description}`);
  }
  if (errors.length) throw new Error(`Browser runtime errors: ${errors.join(' | ')}`);
  await terminate(db);
  await deleteClientApp(clientApp);
  await getAdminFirestore(admin).terminate();
  await deleteAdminApp(admin);
  console.log('PASS: emulator-only launch, filtered logistics A4 preview with prazo, factory item completion, M.Livre display, and conference role isolation/denials.');
} catch (error) {
  console.error('TEST FAILURE:', error);
  console.error('VISIBLE PAGE:', (await page.locator('body').innerText()).slice(0, 9000));
  console.error('BROWSER ERRORS:', errors);
  throw error;
} finally {
  await browser.close();
}

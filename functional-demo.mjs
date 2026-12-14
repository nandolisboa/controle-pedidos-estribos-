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
  ['launch@example.test', 'K9kHfZDrN3hRnWaDss49efL4g0N2'],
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
  await login('launch@example.test');
  if (!(await page.getByRole('button', { name: 'Lançamentos' }).isVisible())) throw new Error('Launch role tab did not render');
  const client = `DEMO-FUNCIONAL-${Date.now()}`;
  await submitOrder({ client });
  await page.getByRole('button', { name: 'Logística', exact: true }).click();
  await page.getByRole('heading', { name: 'Logística' }).waitFor();
  await page.getByText(client, { exact: true }).waitFor();
  const logisticsSearch = page.getByRole('textbox', { name: 'Buscar cliente ou material' });
  await logisticsSearch.fill('NO-RESULTADO-DEMO');
  await page.getByText('Nenhum lançamento encontrado.', { exact: true }).waitFor();
  const emptyDownloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Baixar PDF', exact: true }).click();
  const emptyDownload = await emptyDownloadPromise;
  const emptyPath = `/tmp/empty-${emptyDownload.suggestedFilename()}`;
  await emptyDownload.saveAs(emptyPath);
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const emptyDoc = await getDocument({ data: new Uint8Array(await (await import('node:fs/promises')).readFile(emptyPath)), useSystemFonts: true }).promise;
  const emptyText = (await (await emptyDoc.getPage(1)).getTextContent()).items.map(item => item.str).join(' ');
  if (!emptyText.includes('Nenhum lançamento encontrado') || emptyText.includes(client)) throw new Error('Filtered-empty PDF does not reflect the current filtered list');
  await logisticsSearch.fill(client);
  await page.getByText(client, { exact: true }).waitFor();
  const pdfDownloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Baixar PDF', exact: true }).click();
  const pdfDownload = await pdfDownloadPromise;
  if (pdfDownload.suggestedFilename() !== 'arames-brasil-logistica.pdf') throw new Error(`Unexpected PDF filename: ${pdfDownload.suggestedFilename()}`);
  const pdfPath = `/tmp/${pdfDownload.suggestedFilename()}`;
  await pdfDownload.saveAs(pdfPath);
  const pdfDoc = await getDocument({ data: new Uint8Array(await (await import('node:fs/promises')).readFile(pdfPath)), useSystemFonts: true }).promise;
  if (pdfDoc.numPages < 1) throw new Error('Downloaded logistics PDF has no pages');
  const pdfText = (await Promise.all(Array.from({ length: pdfDoc.numPages }, async (_, i) => (await (await pdfDoc.getPage(i + 1)).getTextContent()).items.map(item => item.str).join(' ')))).join('\n');
  const normalizedPdfText = pdfText.replace(/\s+/g, '');
  for (const expected of [client, 'Estribo 10x20 cm']) if (!normalizedPdfText.includes(expected.replace(/\s+/g, ''))) throw new Error(`Downloaded logistics PDF is missing expected text: ${expected}; parsed text=${JSON.stringify(pdfText)}`);
  if (!/\d{2}\/\d{2}\/\d{4}/.test(pdfText)) throw new Error('Downloaded logistics PDF is missing its delivery date');
  if (pdfText.includes('NO-RESULTADO-DEMO')) throw new Error('Filtered-out content leaked into the downloaded PDF');
  await logout();

  await login('factory@example.test');
  await page.getByText(client, { exact: false }).first().waitFor({ timeout: 15000 });
  await page.getByRole('button', { name: 'Marcar item pronto' }).first().click();
  await page.getByRole('button', { name: 'Confirmar pedido pronto' }).click();
  await page.getByRole('button', { name: /Prontos/ }).click();
  await page.getByText(client, { exact: false }).first().waitFor({ timeout: 15000 });
  await page.getByText('Pronto', { exact: true }).first().waitFor({ timeout: 15000 });
  await logout();

  await login('launch@example.test');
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
  console.log('PASS: emulator-only launch, filtered logistics PDF download and parsed content, factory item completion, M.Livre display, and conference role isolation/denials.');
} catch (error) {
  console.error('TEST FAILURE:', error);
  console.error('VISIBLE PAGE:', (await page.locator('body').innerText()).slice(0, 9000));
  console.error('BROWSER ERRORS:', errors);
  throw error;
} finally {
  await browser.close();
}

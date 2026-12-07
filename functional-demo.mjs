import { chromium } from 'playwright';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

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
  } else await page.locator('#clienteBusca').fill(client);
  await page.locator('#itemMedida').fill('10x20');
  if (!mlivre) await page.locator('#itemMaterial').fill('4,2');
  await page.locator('#itemQtd').fill('10');
  const addName = mlivre ? 'Adicionar pacote' : 'Adicionar';
  await page.getByRole('button', { name: addName, exact: true }).click();
  await page.getByRole('button', { name: 'Lançar pedido', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Confirmar', exact: true }).click();
  await page.getByText(mlivre ? 'M.LIVRE' : client, { exact: false }).first().waitFor({ timeout: 15000 });
}

try {
  await login('launch@example.test');
  if (!(await page.getByRole('button', { name: 'Lançamentos' }).isVisible())) throw new Error('Launch role tab did not render');
  const client = `DEMO-FUNCIONAL-${Date.now()}`;
  await submitOrder({ client });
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
  await page.getByText('M.LIVRE', { exact: false }).first().waitFor({ timeout: 15000 });
  if (await page.getByRole('button', { name: 'Lançar pedido', exact: true }).count()) throw new Error('Conference user unexpectedly sees order-launch action');
  if (errors.length) throw new Error(`Browser runtime errors: ${errors.join(' | ')}`);
  console.log('PASS: emulator-only login, launch normal order, factory item completion/order-ready, M.Livre launch, conference read-only access.');
} catch (error) {
  console.error('TEST FAILURE:', error);
  console.error('VISIBLE PAGE:', (await page.locator('body').innerText()).slice(0, 9000));
  console.error('BROWSER ERRORS:', errors);
  throw error;
} finally {
  await browser.close();
}

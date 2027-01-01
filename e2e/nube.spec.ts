import { abre } from './ayuda';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
/** Una nube de mentira que vive en la prueba: varios «teléfonos» la comparten. No se toca ningún servidor. */
class Net {
  users = new Map<string, string>(); saves = new Map<string, any>(); down = false; loseReply = false; writes = 0;
  call = async (what: string, uid: string, a: any[]): Promise<any> => {
    if (this.down) return { err: 'net' };
    if (what === 'enter') return this.users.get(a[0]) === a[1] ? { ok: a[0] } : { err: 'bad' };
    if (what === 'join') { if (this.users.has(a[0])) return { err: 'used' }; this.users.set(a[0], a[1]); return { ok: a[0] }; }
    if (what === 'read') return { ok: this.saves.get(uid) ?? null };
    if (what === 'write') { const [expect_, id, raw, level] = a, d = this.saves.get(uid); if (d?.id === id) return { ok: d.rev }; if ((d?.rev ?? 0) !== expect_) return { err: 'taken' }; this.writes++; this.saves.set(uid, { rev: expect_ + 1, id, raw, level }); if (this.loseReply) { this.loseReply = false; return { err: 'net' }; } return { ok: expect_ + 1 }; }
    if (what === 'erase') { if (this.users.get(uid) !== a[0]) return { err: 'bad' }; this.users.delete(uid); this.saves.delete(uid); return { ok: 1 }; }
    return { ok: null };
  };
}
const wire = async (c: BrowserContext, net: Net) => { await c.exposeFunction('__net', net.call); await c.addInitScript(() => {
  const w = window as any, K = 'prueba.sesion', me = () => localStorage.getItem(K) ?? '', go = async (what: string, ...a: any[]) => { const r = await w.__net(what, me(), a); if (r.err) { const e = Object.assign(new w.__CloudError(r.err)); throw e; } return r.ok; }, user = (uid: string) => { localStorage.setItem(K, uid); return { uid, email: uid, verified: true, google: false }; };
  w.__nube = { ready: async () => me() ? user(me()) : null, google: async () => { throw new w.__CloudError('popup'); }, enter: async (m: string, p: string) => user(await go('enter', m, p)), join: async (m: string, p: string) => user(await go('join', m, p)), forgot: async () => {}, verify: async () => {}, leave: async () => localStorage.removeItem(K), read: () => go('read'), write: (...a: any[]) => go('write', ...a), erase: async (p: string) => { await go('erase', p); localStorage.removeItem(K); } };
}); };
const plant = (page: Page, level: number, name = 'Fran') => page.evaluate(([level, name]) => { const p = JSON.parse(JSON.stringify((window as any).__vh.p)); p.hero = { cls: 'hunter', sex: 'm', name, style: 0, skin: 1, hair: 2, cloth: 1, hat: false }; p.level = level; p.runs = 7; p.bank = 143; Object.assign(p.flags, { intro: 1, world: 1, bossKills: 1, news: 4, gate: 1, chapter: 2 }); localStorage.setItem('valdehondo.partida', JSON.stringify(p)); }, [level, name] as const);
const level = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('valdehondo.partida') ?? '{}').level ?? 0);
const open = async (page: Page) => { await page.goto('/'); await page.waitForSelector('[data-e=play]'); };
const account = async (page: Page) => { await page.locator('[data-e=saves]').tap(); await page.locator('[data-k="0"]').tap(); };
const form = async (page: Page, how: 'in' | 'new', pass = 'secreto-largo') => { await account(page); await page.locator('[name=email]').fill('fran@ejemplo.test'); await page.locator('[name=pass]').fill(pass); await page.locator(`[data-${how}]`).tap(); };
const phone = async (page: Page, net: Net) => { const c = await page.context().browser()!.newContext({ locale: 'es-ES', viewport: { width: 390, height: 844 }, hasTouch: true, baseURL: new URL(page.url()).origin }); await wire(c, net); const p = await c.newPage(); await open(p); return p; };

// Varios teléfonos y recargas por prueba: con el PC ocupado no caben en 40 s.
test.describe.configure({ timeout: 90000 });
test('cambiar el nombre llega a la cuenta y al otro teléfono', async ({ page }) => {
  const net = new Net(); await wire(page.context(), net); await open(page); await plant(page, 11); await page.reload(); await form(page, 'new'); await expect.poll(() => net.saves.get('fran@ejemplo.test')?.level).toBe(11); await page.reload(); await page.locator('[data-e=play]').tap(); await expect(page.locator('.menu.home')).toBeVisible();
  await page.waitForTimeout(600); for (let k = 0; k < 8 && await page.locator('[data-skip]').count(); k++) { await page.locator('[data-skip]').first().click({ timeout: 800 }).catch(() => {}); await page.waitForTimeout(200); } await expect.poll(() => page.evaluate(() => (window as any).__vh.busy)).toBe(false);
  await abre(page, 'hero'); await page.locator('[data-name]').tap(); await page.locator('.naming input').fill('Nerea'); await page.locator('.naming .go').tap(); await expect(page.locator('.hero h2')).toHaveText('Nerea');
  // Las subidas se agrupan; al dejar el juego en segundo plano sale lo pendiente.
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await expect.poll(() => JSON.parse(net.saves.get('fran@ejemplo.test')!.raw).hero.name).toBe('Nerea');
  const q = await phone(page, net); await form(q, 'in'); await expect(q.locator('[data-e=play]')).toHaveText('Continuar', { timeout: 20000 }); expect(await q.evaluate(() => JSON.parse(localStorage.getItem('valdehondo.partida')!).hero.name)).toBe('Nerea'); await q.context().close();
});
test('crear cuenta en un teléfono y seguir en otro', async ({ page }) => {
  const net = new Net(); await wire(page.context(), net); await open(page); await plant(page, 11); await page.reload(); await form(page, 'new', 'corta'); await expect(page.locator('.bad')).toContainText('8 caracteres'); await page.locator('[name=pass]').fill('secreto-largo'); await page.locator('[data-new]').tap(); await expect.poll(() => net.saves.get('fran@ejemplo.test')?.level).toBe(11);
  const q = await phone(page, net); await form(q, 'in', 'otra-cosa'); await expect(q.locator('.bad')).toContainText('incorrectos'); await q.locator('[name=pass]').fill('secreto-largo'); await q.locator('[data-in]').tap(); await expect(q.locator('[data-e=play]')).toHaveText('Continuar', { timeout: 20000 }); expect(await level(q)).toBe(11); await q.context().close();
});
test('si se borra el navegador, entrar en la cuenta devuelve la partida', async ({ page }) => {
  const net = new Net(); await wire(page.context(), net); await open(page); await plant(page, 11); await page.reload(); await form(page, 'new'); await expect.poll(() => net.saves.size).toBe(1); await page.evaluate(() => localStorage.clear()); await open(page); await expect(page.locator('[data-e=play]')).toHaveText('Jugar'); await form(page, 'in'); await expect(page.locator('[data-e=play]')).toHaveText('Continuar', { timeout: 20000 }); expect(await level(page)).toBe(11);
});
test('dos teléfonos con progreso distinto: se pregunta y no se pierde ninguna', async ({ page }) => {
  const net = new Net(); await wire(page.context(), net); await open(page); await plant(page, 11); await page.reload(); await form(page, 'new'); await expect.poll(() => net.saves.size).toBe(1);
  const q = await phone(page, net); await plant(q, 6, 'Otra'); await q.reload(); await form(q, 'in'); await expect(q.locator('.card')).toContainText('¿Con cuál sigues?'); expect(await level(q)).toBe(6); expect(net.saves.get('fran@ejemplo.test').level).toBe(11);
  await q.locator('[data-k="1"]').tap(); await expect(q.locator('[data-e=play]')).toBeVisible({ timeout: 20000 }); await expect.poll(() => level(q)).toBe(11); expect(await q.evaluate(() => JSON.parse(localStorage.getItem('valdehondo.partida.borrada')!).level)).toBe(6); await q.context().close();
});
test('al volver a abrir baja lo nuevo, sin red se juega igual, y una respuesta perdida no duplica', async ({ page }) => {
  const net = new Net(); await wire(page.context(), net); await open(page); await plant(page, 11); await page.reload(); net.loseReply = true; await form(page, 'new'); await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('valdehondo.cuenta') ?? '{}').rev)).toBe(1); expect(net.writes).toBe(1);
  const d = net.saves.get('fran@ejemplo.test'), p = JSON.parse(d.raw); p.level = 14; net.saves.set('fran@ejemplo.test', { rev: d.rev + 1, id: 'otro', raw: JSON.stringify(p), level: 14 }); await page.reload(); await expect.poll(() => level(page), { timeout: 20000 }).toBe(14);
  net.down = true; await page.reload(); await expect(page.locator('[data-e=play]')).toHaveText('Continuar', { timeout: 20000 }); await page.locator('[data-e=play]').tap(); await expect(page.locator('.menu.home')).toBeVisible();
});
test('empezar de cero no pisa la partida de la cuenta sin preguntar', async ({ page }) => {
  const net = new Net(); await wire(page.context(), net); await open(page); await plant(page, 20); await page.reload(); await form(page, 'new'); await expect.poll(() => net.saves.size).toBe(1); await page.waitForTimeout(300); await plant(page, 1, 'Nueva'); await page.reload(); await expect(page.locator('.card')).toContainText('¿Con cuál sigues?'); expect(net.saves.get('fran@ejemplo.test').level).toBe(20);
});
test('cerrar sesión conserva la partida aquí; borrar la cuenta pide la contraseña y la quita de la nube', async ({ page }) => {
  const net = new Net(); await wire(page.context(), net); await open(page); await plant(page, 11); await page.reload(); await form(page, 'new'); await expect.poll(() => net.saves.size).toBe(1); await page.waitForTimeout(300); await account(page); await page.locator('[data-k="2"]').tap(); await expect(page.locator('.bad')).toBeAttached(); await page.locator('.card .vault').fill('mal'); await page.locator('[data-d]').tap(); await expect(page.locator('.bad')).toContainText('incorrectos'); await page.locator('.card .vault').fill('secreto-largo'); await page.locator('[data-d]').tap(); await expect.poll(() => net.saves.size).toBe(0); expect(await level(page)).toBe(11);
});
test('la pantalla de cuenta cabe a 320 px y en apaisado', async ({ page }) => {
  await wire(page.context(), new Net()); await open(page); await account(page); await expect(page.locator('[name=email]')).toBeVisible(); for (const [width, height] of [[320, 568], [844, 390]]) { await page.setViewportSize({ width, height }); await page.waitForTimeout(150); expect(await page.evaluate(() => [...document.querySelectorAll('.card, .card *')].every(e => e.getBoundingClientRect().right <= innerWidth + 1))).toBe(true); const x = page.locator('.card [data-x]'); await x.scrollIntoViewIfNeeded(); await expect(x).toBeInViewport(); }
});
test('quien no usa cuenta no carga nada de Firebase ni de Google', async ({ page }) => {
  const seen: string[] = []; page.on('request', r => seen.push(r.url())); await open(page); await plant(page, 5); await page.reload(); await page.locator('[data-e=saves]').tap(); await expect(page.locator('.card')).toContainText('Cuenta'); await page.locator('[data-k="-1"]').tap(); await page.locator('[data-e=play]').tap(); await expect(page.locator('.menu.home')).toBeVisible(); expect(seen.filter(u => !u.startsWith('http://localhost') && !/^(blob|data):/.test(u) || /firebase-/.test(u))).toEqual([]);
});

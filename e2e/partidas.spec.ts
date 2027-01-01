import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
// La Cripta ya se conoce del prólogo: se entra directo, sin camino.
/** Cierre de cada fase del encargo v6: las partidas de antes se abren enteras, y una nueva llega de la primera escena al final de la Cripta sin atascarse. */
const errors: string[] = []; test.beforeEach(({ page }) => { errors.length = 0; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); }); test.afterEach(() => expect(errors).toEqual([]));
const val = <T>(p: Page, e: string) => p.evaluate(`(() => { const g = window.__vh; return ${e}; })()`) as Promise<T>;

for (const name of ['0.25.0', '0.26.0-nueva', '0.26.0-avanzada']) test(`partida ${name}: se abre, se guarda y se reabre sin perder nada`, async ({ page }) => {
  const text = readFileSync(`tests/partida-${name}.json`, 'utf8'), was = JSON.parse(text); await page.goto('/'); await page.waitForSelector('[data-e=play]'); await page.evaluate(s => localStorage.setItem('valdehondo.partida', s), text);
  for (let k = 0; k < 2; k++) {
    await page.reload(); await page.click('[data-e=play]'); await expect.poll(() => val(page, '!g.busy && !!g.room')).toBe(true); const now = await val<any>(page, 'JSON.parse(JSON.stringify(g.p))');
    for (const f of ['hero', 'level', 'iron', 'silver', 'cloth', 'essence', 'gear', 'bag', 'names', 'talents', 'skills', 'mastery', 'build', 'bags']) if (f in was) expect(now[f], f).toEqual(was[f]); expect(now.bank).toBeGreaterThanOrEqual(was.bank); expect(now.seen).toEqual(expect.arrayContaining(was.seen)); expect(now.flags).toMatchObject(Object.fromEntries(Object.entries(was.flags as Record<string, number>).filter(([f]) => !/^(new|last|ad|seen_)/.test(f))));
  }
});
test('partida nueva: prólogo, aldea y las seis salas de la Cripta, sin bloqueos', async ({ page }) => {
  test.setTimeout(150000); await page.goto('/'); await page.click('[data-e=play]'); await page.click('.film-in [data-skip]'); await page.click('[data-ok]'); await expect.poll(() => val(page, '!!g.room')).toBe(true); await page.evaluate(() => { (window as any).__vh.speed = 2; }); await expect.poll(() => val(page, '!g.busy')).toBe(true); await page.keyboard.down('KeyW'); await expect.poll(() => val(page, 'g.room.hold'), { timeout: 20000 }).toBe(false); await page.keyboard.up('KeyW'); const seen: string[] = []; let last = '', still = 0;
  for (let k = 0; k < 900; k++) {
    let closed = false; for (const s of ['[data-skip]', '#modal .pick[data-k="0"]:enabled', '#modal [data-o]', '#modal [data-x]', '#modal .go']) { const b = page.locator(s).first(); if (await b.isVisible()) { await b.click({ timeout: 1500 }).catch(() => {}); closed = true; break; } } if (closed) { await page.waitForTimeout(80); continue; }
    const s = await page.evaluate(() => {
      const g = (window as any).__vh, r = g.room; if (g.busy) return ''; const go = (u: any) => { r.hero.x = u.x + (u.kind === 'crack' ? -Math.sign(u.x) : 0); r.hero.z = u.z + (u.auto ? 0 : 1.3); if (!u.auto) g.press('use'); };
      if (!r.run) { const u = r.region ? r.uses.find((u: any) => u.kind === 'crypt' && !u.used) : r.uses.find((u: any) => u.kind === 'crypt' && (u.ref ?? 'crypt') === 'crypt'); if (g.p.run === null && g.p.runs > 0 && g.p.last) return 'fin'; if (u) go(u); return r.region ? 'camino' : 'aldea'; }
      r.hero.hp = r.st.maxHp; for (const e of r.enemies) if (e.state !== 'spawn' && e.state !== 'dead' && e.kind !== 'debt') { e.gold = 0; r.damage(e, 9999, false); }
      if (r.cleared && !r.alive && !r.picks.some((p: any) => !p.lure)) { const u = r.uses.find((u: any) => !u.used && u.kind === 'chest') ?? r.uses.find((u: any) => !u.used && ['ferran', 'crack'].includes(u.kind)) ?? r.uses.find((u: any) => u.kind === 'door') ?? r.uses.find((u: any) => u.kind === 'exit'); if (u) go(u); }
      return (r.run.prologue ? 'prologo' : r.type) + r.run.depth;
    });
    if (s === 'fin') { seen.push(s); break; } if (s && s !== last) { seen.push(last = s); still = 0; } else still++; expect(still, `parado en ${last}; recorrido: ${seen.join(' ')}`).toBeLessThan(260); await page.waitForTimeout(110);
  }
  const path = seen.join(' '); expect(path).toMatch(/^prologo0.* aldea.* boss5.* fin$/); for (const d of [0, 1, 2, 3, 4, 5]) expect(path, `sala ${d + 1}`).toMatch(new RegExp(`aldea.* [a-z]+${d}\\b`)); expect(await val(page, '[g.room.type, g.p.last.won, g.p.flags.intro]')).toEqual(['village', true, 1]);
});

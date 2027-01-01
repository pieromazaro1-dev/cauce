import { expect, test } from '@playwright/test';
import { BASES, LEGENDS } from '../src/core/data';
const all = [...BASES, ...LEGENDS].map(b => ({ id: b.id, slot: b.slot, cls: b.cls ?? 'warrior', from: b.from }));
test('los objetos tienen icono, ninguno se repite y todos se pueden llevar puestos', async ({ page }) => {
  test.setTimeout(90000); const errors: string[] = []; page.on('pageerror', e => errors.push(e.message)); await page.goto('/'); await page.waitForSelector('[data-e=play]');
  const bad = await page.evaluate(async all => {
    const g = (window as any).__vh, out: string[] = [], px: [string, string, Uint8ClampedArray][] = [], c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true })!; c.width = c.height = 48;
    const look = (cls: string) => ({ cls, sex: 'm', name: '', style: 0, skin: 1, hair: 3, cloth: 1, hat: false });
    for (const b of all) { try { const i = new Image(); i.src = g.stage.icon(b.id, { hero: look(b.cls) }, true); await i.decode(); x.drawImage(i, 0, 0, 48, 48); px.push([b.id, b.slot, x.getImageData(0, 0, 48, 48).data]); } catch (e) { out.push(`${b.id}: sin icono`); } }
    px.forEach(([a, s, p], k) => { const seen = new Set<number>(); for (let i = 0; i < p.length; i += 4) seen.add(p[i] >> 4 << 8 | p[i + 1] >> 4 << 4 | p[i + 2] >> 4); if (seen.size < 8) out.push(`${a}: vacío`); for (const [b, t, q] of px.slice(k + 1)) { if (s !== t) continue; let n = 0; for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 40) n++; if (n < 48 * 48 * 0.03) out.push(`${a} = ${b}`); } });
    for (const b of all) if (b.slot !== 'amulet' && b.slot !== 'pack') try { const q = structuredClone(g.p); q.hero = look(b.cls); const it = { uid: 1, base: b.id, rarity: 1, plus: 0, affixes: [] }; q.gear[b.slot] = it; if (!g.stage.shot(q).body) out.push(`${b.id}: no se viste`); } catch (e) { out.push(`${b.id}: falla puesto, ${(e as Error).message}`); }
    return out;
  }, all); expect(bad).toEqual([]); expect(errors).toEqual([]);
});

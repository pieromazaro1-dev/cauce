import { beforeAll, describe, expect, it, vi } from 'vitest';
beforeAll(() => { const x = { createRadialGradient: () => ({ addColorStop() {} }), fillRect() {}, fillStyle: '' }; vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => x }) }); });
const fx = () => import('../src/view/fx');

describe('partículas con reserva fija', () => {
  it('nunca hay más de las que caben, por muchas que se pidan', async () => { const { Particles } = await fx(), p = new Particles(); for (let k = 0; k < 50; k++) p.burst(0, 1, 0, 0xffffff, 60, 3); expect(p.alive).toBe(320); p.cap = 140; for (let k = 0; k < 40; k++) p.update(0.05); expect(p.alive).toBe(0); for (let k = 0; k < 50; k++) p.burst(0, 1, 0, 0xffffff, 60, 3); expect(p.alive).toBeLessThanOrEqual(140); });
  it('pintar mil estallidos no crea atributos ni mallas nuevas', async () => { const { Particles } = await fx(), p = new Particles(), was = p.points.geometry.getAttribute('position'); for (let k = 0; k < 1000; k++) { p.burst(1, 1, 1, 0xff0000, 5, 2, { dir: 1, fan: 1, size: 0.5, swell: 1 }); p.update(0.016); } expect(p.points.geometry.getAttribute('position')).toBe(was); });
  it('las chispas de un golpe salen hacia donde va el golpe', async () => { const { Particles } = await fx(), p = new Particles(); p.burst(0, 1, 0, 0xffffff, 40, 4, { dir: 0, fan: 1, grav: 0 }); p.update(0.1); const a = p.points.geometry.getAttribute('position'); let z = 0; for (let i = 0; i < a.count; i++) if (a.getY(i) > 0) { expect(a.getZ(i)).toBeGreaterThan(0); z++; } expect(z).toBe(40); });
  it('los arcos se reciclan: cien golpes iguales, una sola malla', async () => { const { Arcs } = await fx(), a = new Arcs(); for (let k = 0; k < 100; k++) { a.add(k, 0, 1, 2 + k % 3, 1.9, 0xffffff, 0.1); a.update(0.2); } expect(a.made).toBe(1); expect(a.group.children).toHaveLength(1); });
});
describe('lente', () => {
  it('las paletas listas y las de cada zona dejan ver: ni apagadas ni quemadas', async () => { const { GRADES, PALETTES, bossTone } = await import('../src/view/lens'); for (const g of [...Object.values(GRADES), ...Object.values(PALETTES), ...Object.values(GRADES).map(bossTone)]) { for (const v of [...g.low, ...g.high]) { expect(v).toBeGreaterThan(0.7); expect(v).toBeLessThan(1.45); } expect(g.tune[1]).toBeGreaterThan(0.9); expect(g.tune[2]).toBeLessThanOrEqual(0.5); } });
  it('hay doce capas, con nombre en los dos idiomas', async () => { const { LAYERS } = await import('../src/view/capas'); expect(LAYERS).toHaveLength(12); expect(new Set(LAYERS.map(l => l[0])).size).toBe(12); for (const [, n, d] of LAYERS) for (const s of [...n, ...d]) expect(s.length).toBeGreaterThan(3); });
});

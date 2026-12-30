import { describe, expect, it } from 'vitest';
import { villageSlot, weatherOf, type Weather } from '../src/core/sky';

const many = (p: 'village' | 'forest' | 'ruins') => { const n: Partial<Record<Weather, number>> = {}; for (let s = 0; s < 4000; s++) { const w = weatherOf(p, s); n[w] = (n[w] ?? 0) + 1; } return n; };
describe('tiempo que hace', () => {
  it('la misma semilla da siempre el mismo tiempo', () => { for (const p of ['village', 'forest', 'ruins'] as const) for (let s = 0; s < 200; s++) expect(weatherOf(p, s)).toBe(weatherOf(p, s)); });
  it('lo más frecuente es que esté despejado', () => { for (const p of ['village', 'forest', 'ruins'] as const) { const n = many(p); expect(Math.max(...Object.values(n))).toBe(n.clear); } });
  it('en las Ruinas nunca llueve y a menudo sopla el viento', () => { const n = many('ruins'); expect(n.rain ?? 0).toBe(0); expect(n.gale! / 4000).toBeGreaterThan(0.2); });
  it('en el Bosque llueve más que en la aldea', () => { expect(many('forest').rain!).toBeGreaterThan(many('village').rain!); });
  it('en la aldea cambia cada tres horas', () => { const t = villageSlot(0); expect(villageSlot(3 * 36e5 - 1)).toBe(t); expect(villageSlot(3 * 36e5)).toBe(t + 1); });
});

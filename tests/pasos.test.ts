import { describe, expect, it } from 'vitest';
import { statSync } from 'node:fs';
import { how, land, nextTake, roll, tread, type Floor } from '../src/audio/pasos';
import type { Synth } from '../src/audio/synth';

const FLOORS: Floor[] = ['slab', 'marble', 'earth', 'grass', 'sand', 'plank'];
describe('pasos y esquiva', () => {
  it('en 200 pasos nunca se repite la misma toma, y salen las seis', () => { let n = 7, old = -1; const seen = new Set<number>(); for (let k = 0; k < 200; k++) { const t = nextTake(6, m => { n = (n * 16807) % 2147483647; return n % m; }); expect(t).not.toBe(old); expect(t).toBeGreaterThanOrEqual(0); expect(t).toBeLessThan(6); seen.add(t); old = t; } expect(seen.size).toBe(6); });
  it('sin la grabación no suena nada: nunca el paso inventado de antes', () => { const none = new Proxy({ take: 'c' }, { get: (_, k) => { throw new Error(`ha usado ${String(k)}`); } }) as unknown as Synth; for (const f of FLOORS) { how.floor = f; for (const v of [0, 0.5, 1]) { tread(none, f, v); tread(none, f, v, 1); roll(none, v); land(none, v); } } });
  it('lo grabado, pasos y agua juntos, pesa menos de 120 KB', () => { expect(statSync('src/audio/pasos.mp3').size + statSync('src/audio/agua.mp3').size).toBeLessThan(120 * 1024); });
});

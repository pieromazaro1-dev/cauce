import { describe, expect, it } from 'vitest';
import { Sim } from '../src/core/sim';
import { C, N, T, World, cx, cy, idx } from '../src/core/world';
import { Rng } from '../src/core/rng';

const DT = 1 / 60;
function calm(seed = 1) { const s = new Sim(seed); s.enemies = []; (s as unknown as { spawnIn: number }).spawnIn = 1e9; return s; }
function go(s: Sim, dx: number, dy: number, cells: number) {
  const x = s.player.x + dx * cells, y = s.player.y + dy * cells;
  for (let k = 0; k < 2000 && s.state === 'play'; k++) {
    if ((dx && (s.player.x - x) * dx >= 0) || (dy && (s.player.y - y) * dy >= 0)) return;
    s.step(DT, dx, dy);
  }
}

describe('mapa', () => {
  it('no deja salir de un anillo mientras su puerta está cerrada', () => {
    for (let seed = 0; seed < 40; seed++) {
      const w = new World(new Rng(seed));
      const seen = new Set([idx(C, C)]), q = [idx(C, C)];
      while (q.length) { const i = q.pop()!; for (const d of [1, -1, N, -N]) if (!w.isSolid(i + d) && !seen.has(i + d)) { seen.add(i + d); q.push(i + d); } }
      expect([...seen].every(i => w.ring[i] === 1)).toBe(true);
    }
  });
  it('abrir las dos puertas conecta el manantial con el mar', () => {
    for (let seed = 0; seed < 40; seed++) {
      const w = new World(new Rng(seed));
      w.gates.forEach(g => w.openGate(g));
      const seen = new Set([idx(C, C)]), q = [idx(C, C)]; let sea = false;
      while (q.length && !sea) { const i = q.pop()!; if (w.cells[i] === T.Sea) sea = true; for (const d of [1, -1, N, -N]) if (!w.isSolid(i + d) && !seen.has(i + d)) { seen.add(i + d); q.push(i + d); } }
      expect(sea).toBe(true);
    }
  });
});

describe('trazo', () => {
  it('volver al agua encierra y hace florecer', () => {
    const s = calm();
    go(s, 1, 0, 8); go(s, 0, 1, 6); go(s, -1, 0, 8); go(s, 0, -1, 6);
    expect(s.trail).toHaveLength(0);
    expect(s.stats.biggest).toBeGreaterThan(15);
    expect(s.world.disconnected()).toHaveLength(0);
  });
  it('cruzar tu propio trazo también cierra', () => {
    const s = calm();
    go(s, 1, 0, 12); go(s, 0, 1, 5); go(s, -1, 0, 5); go(s, 0, -1, 6);
    expect(s.stats.closes).toBe(1);
  });
  it('temblar sobre el trazo no lo asegura gratis', () => {
    const s = calm();
    go(s, 1, 0, 11); go(s, -1, 0, 5); go(s, 1, 0, 5);
    expect(s.trail.length).toBeGreaterThan(5);
    expect(s.stats.closes).toBe(0);
  });
  it('en diagonal el trazo no tiene huecos', () => {
    const s = calm();
    for (let k = 0; k < 90; k++) s.step(DT, 1, 0.83);
    for (let k = 1; k < s.trail.length; k++) {
      const a = s.trail[k - 1], b = s.trail[k];
      expect(Math.abs(cx(a) - cx(b)) + Math.abs(cy(a) - cy(b))).toBe(1);
    }
  });
  it('lo encerrado purifica enemigos', () => {
    const s = calm();
    s.enemies = [{ id: 1, kind: 'wanderer', x: C + 6, y: C + 3, dir: 0, think: 99, stun: 99, dry: 0, ring: 1 }];
    go(s, 1, 0, 9); go(s, 0, 1, 7); go(s, -1, 0, 9); go(s, 0, -1, 7);
    expect(s.stats.purified).toBe(1);
  });
});

describe('daño', () => {
  const cutter = (x: number, y: number) => ({ id: 9, kind: 'hunter' as const, x, y, dir: 0, think: 99, stun: 99, dry: 0, ring: 1 });
  it('cortar el trazo quita una gota y devuelve al agua', () => {
    const s = calm(); go(s, 1, 0, 9);
    s.enemies = [cutter(C + 5, C)]; s.step(DT, 1, 0);
    expect(s.lives).toBe(2); expect(s.trail).toHaveLength(0); expect(s.onWet).toBe(true);
  });
  it('la invulnerabilidad evita perder dos gotas seguidas', () => {
    const s = calm(); go(s, 1, 0, 9);
    s.enemies = [cutter(C + 5, C)]; s.step(DT, 1, 0); go(s, 1, 0, 3);
    expect(s.lives).toBe(2);
  });
  it('sin gotas se pierde y la ronda se detiene', () => {
    const s = calm(); s.lives = 1; go(s, 1, 0, 9);
    s.enemies = [cutter(C + 5, C)]; s.step(DT, 1, 0);
    expect(s.state).toBe('lost'); const t = s.time; s.step(DT, 1, 0); expect(s.time).toBe(t);
  });
});

describe('río conectado', () => {
  it('el agua separada del manantial se seca', () => {
    const s = calm(); go(s, 1, 0, 9); go(s, 0, 1, 3); go(s, -1, 0, 9); go(s, 0, -1, 3);
    const w = s.world;
    for (let y = C - 9; y <= C + 9; y++) w.set(idx(C + 5, y), T.Dry);
    expect(w.disconnected().length).toBeGreaterThan(0);
    (s as unknown as { lost: number[] }).lost = w.disconnected();
    for (let k = 0; k < 60 * 20; k++) s.step(DT, 0, 0);
    expect(w.disconnected()).toHaveLength(0);
  });
});
it('la misma semilla da la misma partida', () => {
  const run = () => { const s = new Sim(7); for (let k = 0; k < 600; k++) s.step(DT, Math.sin(k / 40), Math.cos(k / 40)); return [s.player, s.enemies, s.lives]; };
  expect(run()).toEqual(run());
});

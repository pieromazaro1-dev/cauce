import type { Rng } from './rng';
/** Losas del tributo del Palacio: avisan, se encienden y cobran a quien las pise. */
export interface Slab { x: number; z: number; hw: number; hd: number }
export type TollPhase = 'rest' | 'warn' | 'on';
const LAST: Record<TollPhase, number> = { rest: 5.5, warn: 1.7, on: 4.2 };
/** Cada cuánto cobra y cuántas monedas por vez. */
export const TICK = 0.45, FEE = 2;
const grid = (xs: number[], zs: number[], hw: number, hd: number): Slab[] => zs.flatMap(z => xs.map(x => ({ x, z, hw, hd })));
export const SLABS = grid([-3.8, 0, 3.8], [-5.4, -1.2, 3], 1.65, 1.8), BOSS_SLABS = grid([-5.4, -1.8, 1.8, 5.4], [-6.6, -2.2, 2.2, 6.6], 1.6, 1.9);
export class Toll {
  phase: TollPhase = 'rest'; t = 0; lit: Slab[] = [];
  constructor(readonly slabs: Slab[], public auto: boolean) {}
  /** El Rey cobra cuando quiere. */
  open() { if (this.phase === 'rest') this.t = 1e3; }
  under(x: number, z: number) { return this.phase === 'on' && this.lit.some(s => Math.abs(x - s.x) < s.hw && Math.abs(z - s.z) < s.hd); }
  /** Devuelve la fase en la que acaba de entrar. Al avisar elige la losa del héroe y otras al azar: siempre queda dónde ir. */
  step(dt: number, fight: boolean, at: { x: number; z: number }, n: number, rng: Rng): TollPhase | undefined {
    if (!fight) { const was = this.phase; this.phase = 'rest'; this.t = 0; this.lit = []; return was === 'rest' ? undefined : 'rest'; }
    this.t += dt;
    if (this.phase === 'rest') {
      if (this.t < 1e3 && (!this.auto || this.t < LAST.rest)) return; this.phase = 'warn'; this.t = 0;
      const all = [...this.slabs].sort((a, b) => Math.hypot(a.x - at.x, a.z - at.z) - Math.hypot(b.x - at.x, b.z - at.z)); this.lit = [all.shift()!]; while (this.lit.length < Math.min(n, this.slabs.length >> 1)) this.lit.push(all.splice(rng.int(all.length), 1)[0]); return 'warn';
    }
    if (this.t < LAST[this.phase]) return;
    this.t = 0; if (this.phase === 'warn') return this.phase = 'on'; this.lit = []; return this.phase = 'rest';
  }
}

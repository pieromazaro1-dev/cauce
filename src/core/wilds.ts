import type { Rng } from './rng';
/** Lo que hace distinto el suelo de cada zona al aire libre, y los pinchos de la Cripta. Sin gráficos. */

/** Mata de zarzas. Con `t` negativo todavía está brotando y solo avisa. */
export interface Patch { id: number; x: number; z: number; r: number; t: number; life: number }
export const SPROUT = 1, PRICK = 0.6, MAX_PATCHES = 12;
/** Las zarzas del Bosque: brotan cerca del héroe, frenan y pinchan, y cualquier golpe las corta. */
export class Thorns {
  list: Patch[] = []; private wait = 5; private id = 1;
  constructor(readonly auto: boolean) {}
  grow(x: number, z: number, r: number, life = 8, warn = SPROUT) { this.list.push({ id: this.id++, x, z, r, t: -warn, life }); while (this.list.length > MAX_PATCHES) this.list.shift(); }
  /** Mata ya crecida que cubre este punto. */
  at(x: number, z: number, margin = 0) { return this.list.find(p => p.t >= 0 && Math.hypot(p.x - x, p.z - z) < p.r + margin); }
  /** Quita las que cumplan la condición y las devuelve. Las que aún brotan también se cortan. */
  cut(hit: (p: Patch) => boolean): Patch[] { const out = this.list.filter(hit); if (out.length) this.list = this.list.filter(p => !out.includes(p)); return out; }
  /** Devuelve las que acaban de crecer. */
  step(dt: number, fight: boolean, at: { x: number; z: number }, n: number, rng: Rng, free: (x: number, z: number) => boolean): Patch[] {
    if (!fight) { this.list = []; return []; }
    const up: Patch[] = []; for (const p of this.list) { const was = p.t; p.t += dt; if (was < 0 && p.t >= 0) up.push(p); }
    this.list = this.list.filter(p => p.t < p.life);
    if (this.auto && (this.wait -= dt) <= 0) {
      this.wait = 7; this.grow(at.x, at.z, 1.25);
      for (let k = 1; k < n; k++) for (let j = 0; j < 8; j++) { const a = rng.range(0, 6.283), d = rng.range(2.4, 4), x = at.x + Math.sin(a) * d, z = at.z + Math.cos(a) * d; if (free(x, z)) { this.grow(x, z, 1.25); break; } }
    }
    return up;
  }
}

export type SunPhase = 'rest' | 'warn' | 'sweep';
const SUN: Record<SunPhase, number> = { rest: 7, warn: 1.7, sweep: 6 };
/** El obelisco de las Ruinas: un rayo que da una vuelta entera. Las columnas lo tapan y se puede rodar a través de él. */
export class Sun {
  phase: SunPhase = 'rest'; t = 0; ang = 0; dir = 1; rays = 1;
  constructor(readonly auto: boolean, readonly x = 0, readonly z = 0) {}
  open() { if (this.phase === 'rest') this.t = 1e3; }
  /** Dirección de cada rayo encendido. */
  get beams() { return this.phase === 'rest' ? [] : Array.from({ length: this.rays }, (_, k) => this.ang + k * Math.PI * 2 / this.rays); }
  step(dt: number, fight: boolean, at: { x: number; z: number }, rng: Rng): SunPhase | undefined {
    if (!fight) { const was = this.phase; this.phase = 'rest'; this.t = 0; return was === 'rest' ? undefined : 'rest'; }
    this.t += dt;
    if (this.phase === 'sweep') this.ang += this.dir * dt * Math.PI * 2 / SUN.sweep;
    if (this.phase === 'rest' && this.t < 1e3 && !this.auto || this.t < SUN[this.phase]) return;
    this.t = 0;
    // Empieza a la espalda del héroe: siempre hay media vuelta para buscar sitio.
    if (this.phase === 'rest') { this.ang = Math.atan2(at.x - this.x, at.z - this.z) + Math.PI / this.rays; this.dir = rng.next() < 0.5 ? 1 : -1; return this.phase = 'warn'; }
    return this.phase = this.phase === 'warn' ? 'sweep' : 'rest';
  }
}

export type SpikePhase = 'rest' | 'warn' | 'up';
const SPIKE: Record<SpikePhase, number> = { rest: 2.4, warn: 0.9, up: 0.8 };
/** Medio lado de cada placa de pinchos. */
export const PLATE = 0.95;
/** Pinchos de la Cripta: dos grupos que se turnan. También hieren a los muertos. */
export class Spikes {
  phase: SpikePhase = 'rest'; t = 0; turn = 0;
  constructor(readonly cells: { x: number; z: number; g: 0 | 1 }[]) {}
  on(x: number, z: number) { return this.cells.some(c => c.g === this.turn && Math.abs(x - c.x) < PLATE && Math.abs(z - c.z) < PLATE); }
  step(dt: number, fight: boolean): SpikePhase | undefined {
    if (!fight) { const was = this.phase; this.phase = 'rest'; this.t = 0; return was === 'rest' ? undefined : 'rest'; }
    if ((this.t += dt) < SPIKE[this.phase]) return; this.t = 0;
    if (this.phase === 'up') this.turn = 1 - this.turn;
    return this.phase = this.phase === 'rest' ? 'warn' : this.phase === 'warn' ? 'up' : 'rest';
  }
}

/** Troncos del Bosque y columnas de las Ruinas, como [x, z, radio]. */
export const GROVES: [number, number, number][][] = [
  [[-3.4, -3.2, 0.8], [3.2, -1.2, 0.8], [-1.2, 3, 0.7]], [[-3.6, 1.2, 0.8], [3.6, 1.2, 0.8], [0, -3.4, 0.9]], [[0, 0.4, 1.1]], [[-2.8, -4, 0.7], [3, -3, 0.8], [-3.4, 2.6, 0.8], [2.6, 3.4, 0.7]],
];
export const COLUMNS: [number, number, number][][] = [
  [[-3.6, -3.6, 0.7], [3.6, -3.6, 0.7], [-3.6, 3.6, 0.7], [3.6, 3.6, 0.7]], [[-4, 0, 0.75], [4, 0, 0.75], [0, -4.4, 0.75], [0, 4.4, 0.75]], [[-2.8, -4.6, 0.7], [4.2, -1.2, 0.7], [2.8, 4.4, 0.7], [-4.2, 1.4, 0.7]],
];
/** Salas nuevas de la Cripta: medio ancho, medio fondo, columnas, sarcófagos [x, z, medio ancho, medio fondo] y pinchos. */
export const VAULTS: { hw: number; hd: number; posts: [number, number][]; tombs: [number, number, number, number][]; spikes: [number, number, 0 | 1][] }[] = [
  // Nave estrecha con dos filas de columnas.
  { hw: 5.6, hd: 10.4, posts: [[-3, -5], [3, -5], [-3, 0], [3, 0], [-3, 5], [3, 5]], tombs: [], spikes: [[0, -5, 0], [0, 0, 1], [0, 4.4, 0]] },
  // Osario: sarcófagos que hacen de parapeto.
  { hw: 7, hd: 8.6, posts: [], tombs: [[-3.8, -2.6, 0.85, 1.5], [3.8, -2.6, 0.85, 1.5], [-3.8, 2.8, 0.85, 1.5], [3.8, 2.8, 0.85, 1.5]], spikes: [[0, -2.6, 0], [-1.9, 0.2, 1], [1.9, 0.2, 1]] },
  // Cruce: cuatro esquinas de pinchos alrededor de una tumba.
  { hw: 6.6, hd: 8.6, posts: [], tombs: [[0, 0, 1.5, 0.85]], spikes: [[-3.4, -3, 0], [3.4, -3, 1], [-3.4, 3, 1], [3.4, 3, 0]] },
  // Pasillo de placas.
  { hw: 6, hd: 9.4, posts: [[-3.6, -4], [3.6, 3]], tombs: [[3.4, -3.2, 0.85, 1.4], [-3.4, 3, 0.85, 1.4]], spikes: [[-1.9, 0, 0], [0, 0, 1], [1.9, 0, 0], [0, -4.6, 1]] },
];

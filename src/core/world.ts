import { Rng } from './rng';

export const N = 97;
export const C = 48;
export const enum T { Dry, River, Bloom, Rock, Gate, Sea }

const BARRIERS = [18, 32];
const SEA_R = 44;
const SPRING_R = 3.5;

export interface Gate { ring: 1 | 2; angle: number; cells: number[]; open: boolean; need: number }

export const idx = (x: number, y: number) => y * N + x;
export const cx = (i: number) => i % N;
export const cy = (i: number) => Math.floor(i / N);
const DIRS = [1, -1, N, -N];

/** Mapa por anillos: manantial en el centro, dos barreras con una puerta cada una y mar en el borde. */
export class World {
  cells = new Uint8Array(N * N);
  ring = new Uint8Array(N * N);
  spring = new Uint8Array(N * N);
  gates: Gate[] = [];
  /** Casillas cambiadas desde el último dibujado. */
  dirty = new Set<number>();
  private total = [0, 0, 0, 0];
  private wetCount = [0, 0, 0, 0];
  private mark = new Uint8Array(N * N);
  private queue = new Int32Array(N * N);

  constructor(rng: Rng) {
    const angles = [rng.range(-Math.PI, Math.PI), 0];
    // La segunda puerta queda lejos de la primera para obligar a recorrer el anillo.
    angles[1] = angles[0] + Math.PI * rng.range(0.5, 1.5);
    const gateCells: number[][] = [[], []];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = idx(x, y), dx = x - C, dy = y - C, d = Math.hypot(dx, dy);
      const wave = Math.sin(Math.atan2(dy, dx) * 5 + angles[0]) * 0.8;
      if (d >= SEA_R + wave) { this.cells[i] = T.Sea; continue; }
      const b = BARRIERS.findIndex(r => Math.abs(d - r) <= 1.3);
      if (b >= 0) {
        const da = Math.atan2(Math.sin(Math.atan2(dy, dx) - angles[b]), Math.cos(Math.atan2(dy, dx) - angles[b]));
        const isGate = Math.abs(da) * BARRIERS[b] <= 2.6;
        this.cells[i] = isGate ? T.Gate : T.Rock;
        if (isGate) gateCells[b].push(i);
        continue;
      }
      const r = d < BARRIERS[0] ? 1 : d < BARRIERS[1] ? 2 : 3;
      this.ring[i] = r;
      this.total[r]++;
      if (d <= SPRING_R) { this.spring[i] = 1; this.cells[i] = d <= 1.5 ? T.River : T.Bloom; this.wetCount[r]++; }
    }
    this.gates = [
      { ring: 1, angle: angles[0], cells: gateCells[0], open: false, need: 0.45 },
      { ring: 2, angle: angles[1], cells: gateCells[1], open: false, need: 0.3 },
    ];
  }

  isWet(i: number) { const c = this.cells[i]; return c === T.River || c === T.Bloom; }
  isSolid(i: number) { const c = this.cells[i]; return c === T.Rock || c === T.Gate; }
  wetRatio(ring: number) { return this.wetCount[ring] / this.total[ring]; }
  gateProgress(g: Gate) { return Math.min(1, this.wetRatio(g.ring) / g.need); }

  set(i: number, t: T) {
    const was = this.isWet(i);
    this.cells[i] = t;
    const now = this.isWet(i), r = this.ring[i];
    if (r && was !== now) this.wetCount[r] += now ? 1 : -1;
    this.dirty.add(i);
  }

  openGate(g: Gate) {
    g.open = true;
    for (const i of g.cells) this.set(i, T.Dry);
  }

  /** Casillas secas que quedarían encerradas si `trail` fuese agua. Inunda desde el borde del mapa. */
  enclosed(trail: readonly number[]): number[] {
    const { mark, queue } = this;
    mark.fill(0);
    for (const i of trail) mark[i] = 2;
    let head = 0, tail = 0;
    mark[0] = 1; queue[tail++] = 0; // La esquina siempre es mar.
    while (head < tail) {
      const i = queue[head++], x = i % N;
      for (const d of DIRS) {
        if ((d === 1 && x === N - 1) || (d === -1 && x === 0)) continue;
        const j = i + d;
        if (j < 0 || j >= N * N || mark[j] || this.isWet(j)) continue;
        mark[j] = 1; queue[tail++] = j;
      }
    }
    const out: number[] = [];
    for (let i = 0; i < N * N; i++) if (!mark[i] && this.cells[i] === T.Dry) out.push(i);
    return out;
  }

  /** Agua que ha perdido la conexión con el manantial. */
  disconnected(): number[] {
    const { mark, queue } = this;
    mark.fill(0);
    let head = 0, tail = 0;
    const s = idx(C, C);
    mark[s] = 1; queue[tail++] = s;
    while (head < tail) {
      const i = queue[head++];
      for (const d of DIRS) {
        const j = i + d;
        if (mark[j] || !this.isWet(j)) continue; // El agua nunca toca el borde: allí solo hay mar.
        mark[j] = 1; queue[tail++] = j;
      }
    }
    const out: number[] = [];
    for (let i = 0; i < N * N; i++) if (!mark[i] && this.isWet(i)) out.push(i);
    return out;
  }
}

import { Sim } from '../src/core/sim';
import { C, N, T, cx, cy, idx } from '../src/core/world';

const DIRS = [1, -1, N, -N];
export interface Skill { size: number; care: number }

/** Jugador artificial simple: va por su agua hasta la orilla, traza un rectángulo y vuelve. */
export class Bot {
  private path: number[] = [];
  private age = 0;
  constructor(private skill: Skill) {}

  input(s: Sim, dt: number): [number, number] {
    this.age += dt;
    const p = s.player, here = idx(Math.round(p.x), Math.round(p.y));
    const danger = s.enemies.some(e => Math.hypot(e.x - p.x, e.y - p.y) < this.skill.care
      || s.trail.some(i => Math.hypot(e.x - cx(i), e.y - cy(i)) < this.skill.care * 0.6));
    if (!s.onWet && (danger || this.age > 9)) { if (this.age < 90) { this.path = this.route(s, here, i => s.world.isWet(i)); this.age = 90; } }
    else if (!this.path.length || (s.onWet && this.age > 12)) { this.plan(s, here); this.age = 0; }
    while (this.path.length && Math.hypot(cx(this.path[0]) - p.x, cy(this.path[0]) - p.y) < 0.3) this.path.shift();
    if (!this.path.length) return [0, 0];
    return [cx(this.path[0]) - p.x, cy(this.path[0]) - p.y].map(v => v / Math.max(0.01, Math.hypot(cx(this.path[0]) - p.x, cy(this.path[0]) - p.y))) as [number, number];
  }

  private route(s: Sim, from: number, goal: (i: number) => boolean, pass = (i: number) => !s.world.isSolid(i)): number[] {
    const prev = new Map<number, number>([[from, -1]]), q = [from];
    for (let h = 0; h < q.length; h++) {
      const i = q[h];
      if (i !== from && goal(i)) { const out: number[] = []; for (let k = i; k !== from; k = prev.get(k)!) out.unshift(k); return out; }
      if (cx(i) < 1 || cx(i) > N - 2 || cy(i) < 1 || cy(i) > N - 2) continue;
      for (const d of DIRS) if (!prev.has(i + d) && pass(i + d) && (i !== from || !s.trail.includes(i + d))) { prev.set(i + d, i); q.push(i + d); }
    }
    return [];
  }

  private plan(s: Sim, here: number) {
    const w = s.world, ring = s.activeRing, gate = w.gates[Math.min(ring - 1, 1)];
    const shore: number[] = [];
    for (let i = N; i < N * N - N; i++) if (w.isWet(i) && DIRS.some(d => w.cells[i + d] === T.Dry || w.cells[i + d] === T.Sea)) shore.push(i);
    // Muestrea orillas; prefiere la zona activa, hacia la puerta y lejos de enemigos.
    let best = -1, bs = -1e9;
    for (let k = 0; k < 40; k++) {
      const i = shore[s.rng.int(shore.length)], r = Math.hypot(cx(i) - C, cy(i) - C);
      const near = Math.min(20, ...s.enemies.map(e => Math.hypot(e.x - cx(i), e.y - cy(i))));
      const out = ring === 3 ? r * 2 : w.ring[i] === ring ? 12 : ring > 1 && r > [0, 0, 14, 28][ring] ? 6 : 0;
      const a = Math.atan2(cy(i) - C, cx(i) - C) - gate.angle;
      const score = out + near * 0.6 + Math.cos(a) * (ring > 1 ? 0 : 3) - Math.hypot(cx(i) - s.player.x, cy(i) - s.player.y) * 0.25;
      if (score > bs) { bs = score; best = i; }
    }
    const walk = best === here ? [] : this.route(s, here, i => i === best, i => w.isWet(i));
    const d = DIRS.filter(d => !w.isWet(best + d) && !w.isSolid(best + d));
    if (!d.length) return;
    const o = d[s.rng.int(d.length)], side = (Math.abs(o) === 1 ? N : 1) * (s.rng.next() < 0.5 ? 1 : -1);
    const path = [...walk]; let i = best;
    const go = (step: number, n: number) => { for (let k = 0; k < n; k++) { const j = i + step; if (j < N || j >= N * N - N || w.isSolid(j)) return; path.push(i = j); if (w.cells[j] === T.Sea) return; } };
    go(o, this.skill.size); go(side, this.skill.size); go(-o, this.skill.size + 6);
    this.path = path;
  }
}

export function play(seed: number, skill: Skill, limit = 900, check?: (s: Sim) => void) {
  const s = new Sim(seed), b = new Bot(skill), dt = 1 / 60;
  const marks: Record<string, number> = {};
  while (s.time < limit && (s.state === 'play' || s.state === 'choose')) {
    if (s.state === 'choose') s.pick(s.choices[0]);
    s.step(dt, ...b.input(s, dt));
    for (const e of s.events) {
      if (e.type === 'close' && e.bloomed.length >= 4) marks.close ??= s.time;
      if (e.type === 'level') marks.level ??= s.time;
      if (e.type === 'gate') marks['gate' + e.ring] = s.time;
    }
    s.events.length = 0;
    check?.(s);
  }
  return { s, marks };
}

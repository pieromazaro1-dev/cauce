import { Rng } from './rng';
import { C, N, T, World, cx, cy, idx } from './world';
import { UPGRADES, UPGRADE_IDS, type UpgradeId } from './upgrades';

export type EnemyKind = 'wanderer' | 'hunter' | 'drier';
export interface Enemy { id: number; kind: EnemyKind; x: number; y: number; dir: number; think: number; stun: number; dry: number; ring: number }

export type SimEvent =
  | { type: 'close'; bloomed: number[]; purified: { x: number; y: number; kind: EnemyKind }[] }
  | { type: 'purify'; x: number; y: number; kind: EnemyKind }
  | { type: 'hit'; x: number; y: number; lives: number }
  | { type: 'shield'; x: number; y: number }
  | { type: 'gate'; ring: number }
  | { type: 'level' }
  | { type: 'over'; won: boolean };

const SPEED: Record<EnemyKind, number> = { wanderer: 2.4, hunter: 3.7, drier: 1.9 };
const MAX_LIVES = 3;
const MIN_LOOP = 4;

/** Reglas completas de una ronda, sin gráficos: se puede probar y simular sin navegador. */
export class Sim {
  readonly rng: Rng;
  readonly world: World;
  player = { x: C, y: C };
  trail: number[] = [];
  enemies: Enemy[] = [];
  lives = MAX_LIVES;
  water = 1;
  xp = 0;
  level = 0;
  invuln = 0;
  shields = 0;
  time = 0;
  state: 'play' | 'choose' | 'won' | 'lost' = 'play';
  choices: UpgradeId[] = [];
  up: Record<UpgradeId, number>;
  events: SimEvent[] = [];
  stats = { closes: 0, purified: 0, biggest: 0, bloomed: 0 };

  private trailPos = new Int32Array(N * N).fill(-1);
  private lastWet = idx(C, C);
  private cell = idx(C, C);
  private nextId = 1;
  private spawnIn = 4;
  private witherIn = 0;
  private lost: number[] = [];

  constructor(seed: number) {
    this.rng = new Rng(seed);
    this.world = new World(this.rng);
    this.up = Object.fromEntries(UPGRADE_IDS.map(u => [u, 0])) as Record<UpgradeId, number>;
    this.water = this.maxWater;
    // Dos presas fáciles y visibles junto al manantial: enseñan el bucle sin texto.
    const a = this.rng.range(0, Math.PI * 2);
    for (const off of [0, 2.4]) this.addEnemy('wanderer', C + Math.cos(a + off) * 7.5, C + Math.sin(a + off) * 7.5, 1, 5);
  }

  get maxWater() { return 46 + this.up.reservoir * 16; }
  get xpNeed() { return 35 + this.level * 40; }
  get onWet() { return this.world.isWet(this.cell); }
  get activeRing() { return this.world.gates.filter(g => g.open).length + 1; }
  get thirsty() { return !this.onWet && this.water <= 0; }

  step(dt: number, ix: number, iy: number) {
    if (this.state !== 'play') return;
    this.time += dt;
    this.invuln = Math.max(0, this.invuln - dt);
    this.movePlayer(dt, ix, iy);
    if (this.state !== 'play') return;
    this.moveEnemies(dt);
    if (this.state !== 'play') return;
    this.wither(dt);
    this.spawn(dt);
  }

  pick(id: UpgradeId) {
    if (this.state !== 'choose' || !this.choices.includes(id)) return;
    this.up[id]++;
    if (id === 'drop') this.lives = Math.min(MAX_LIVES, this.lives + 1);
    if (id === 'shield') this.shields = this.up.shield;
    this.choices = [];
    this.state = 'play';
    this.invuln = Math.max(this.invuln, 0.8);
    this.checkLevel();
  }

  private movePlayer(dt: number, ix: number, iy: number) {
    const m = Math.hypot(ix, iy);
    if (this.onWet) this.water = Math.min(this.maxWater, this.water + 60 * dt);
    if (m < 0.15) return;
    const speed = 7 * (1 + this.up.current * 0.1) * (this.onWet ? 1.2 : this.water <= 0 ? 0.55 : 1) * Math.min(1, m);
    const p = this.player;
    const nx = p.x + (ix / m) * speed * dt;
    if (!this.world.isSolid(this.at(nx, p.y))) p.x = nx;
    this.visit(this.at(p.x, p.y));
    if (this.state !== 'play') return;
    const ny = p.y + (iy / m) * speed * dt;
    if (!this.world.isSolid(this.at(p.x, ny))) p.y = ny;
    this.visit(this.at(p.x, p.y));
  }

  private at(x: number, y: number) { return idx(Math.round(x), Math.round(y)); }

  /** Mover primero en X y luego en Y garantiza un trazo sin huecos en diagonal. */
  private visit(i: number) {
    if (i === this.cell) return;
    this.cell = i;
    const w = this.world;
    if (w.cells[i] === T.Sea) {
      if (this.trail.length) this.close();
      this.finish(true);
      return;
    }
    if (w.isWet(i)) {
      if (this.trail.length) this.close();
      this.lastWet = i;
      return;
    }
    const pos = this.trailPos[i];
    if (pos < 0) {
      this.trailPos[i] = this.trail.length;
      this.trail.push(i);
      this.water = Math.max(0, this.water - 1);
    } else if (this.trail.length - pos > 4 && w.enclosed(this.trail).length >= MIN_LOOP) {
      this.close();
      this.lastWet = i;
    }
  }

  private close() {
    const w = this.world;
    const bloomed = w.enclosed(this.trail);
    for (const i of this.trail) w.set(i, T.River);
    for (const i of bloomed) w.set(i, T.Bloom);
    this.clearTrail();
    if (bloomed.length >= MIN_LOOP) for (let k = 0; k < this.up.overflow; k++) this.expand(bloomed);

    const purified = this.enemies.filter(e => w.isWet(this.at(e.x, e.y)) && (e.kind !== 'drier' || bloomed.includes(this.at(e.x, e.y))));
    this.enemies = this.enemies.filter(e => !purified.includes(e));
    if (this.up.thunder && purified.length) for (const e of this.enemies) e.stun = Math.max(e.stun, this.up.thunder * 1.2);

    this.stats.bloomed += bloomed.length;
    this.stats.purified += purified.length;
    if (bloomed.length >= MIN_LOOP) this.stats.closes++;
    this.stats.biggest = Math.max(this.stats.biggest, bloomed.length);
    this.events.push({ type: 'close', bloomed, purified: purified.map(({ x, y, kind }) => ({ x, y, kind })) });
    // Atrapar varios de golpe rinde más: premia el riesgo de la curva grande.
    this.xp += bloomed.length * 0.6 + 12 * purified.length * (1 + 0.25 * Math.max(0, purified.length - 1));
    this.checkGates();
    this.checkLevel();
  }

  private expand(bloomed: number[]) {
    const w = this.world;
    for (const i of [...bloomed]) for (const d of [1, -1, N, -N]) for (const s of [1, 2]) {
      const j = i + d * s;
      if (w.cells[j] === T.Dry) { w.set(j, T.Bloom); bloomed.push(j); }
      else if (!w.isWet(j)) break;
    }
  }

  private checkGates() {
    const g = this.world.gates.find(g => !g.open);
    if (g && this.world.wetRatio(g.ring) >= g.need) {
      this.world.openGate(g);
      this.events.push({ type: 'gate', ring: g.ring });
    }
  }

  private checkLevel() {
    if (this.state !== 'play' || this.xp < this.xpNeed) return;
    this.xp -= this.xpNeed;
    this.level++;
    const pool = UPGRADE_IDS.filter(u => this.up[u] < UPGRADES[u].max && (u !== 'drop' || this.lives < MAX_LIVES));
    this.choices = [];
    while (this.choices.length < 3 && pool.length) this.choices.push(pool.splice(this.rng.int(pool.length), 1)[0]);
    if (!this.choices.length) return;
    this.state = 'choose';
    this.events.push({ type: 'level' });
  }

  private clearTrail() {
    for (const i of this.trail) this.trailPos[i] = -1;
    this.trail = [];
  }

  private hit(by: Enemy) {
    if (this.invuln > 0) return;
    if (this.shields > 0) {
      this.shields--;
      this.invuln = 1;
      this.events.push({ type: 'shield', x: this.player.x, y: this.player.y });
      this.removeEnemy(by);
      return;
    }
    this.lives--;
    this.events.push({ type: 'hit', x: this.player.x, y: this.player.y, lives: this.lives });
    this.clearTrail();
    // El agua vuelve a su cauce: reaparece donde dejó tierra firme, nunca lejos de lo ya ganado.
    this.cell = this.world.isWet(this.lastWet) ? this.lastWet : idx(C, C);
    this.player = { x: cx(this.cell), y: cy(this.cell) };
    this.water = this.maxWater;
    this.shields = this.up.shield;
    this.invuln = 1.6;
    if (this.lives <= 0) this.finish(false);
  }

  private finish(won: boolean) {
    this.state = won ? 'won' : 'lost';
    this.events.push({ type: 'over', won });
  }

  private removeEnemy(e: Enemy) {
    this.enemies = this.enemies.filter(o => o !== e);
    this.stats.purified++;
    this.events.push({ type: 'purify', x: e.x, y: e.y, kind: e.kind });
  }

  private moveEnemies(dt: number) {
    const w = this.world, p = this.player;
    for (const e of [...this.enemies]) {
      const here = this.at(e.x, e.y);
      if (e.kind !== 'drier' && w.isWet(here)) { this.removeEnemy(e); continue; }
      if (e.stun > 0) e.stun -= dt;
      else {
        e.think -= dt;
        if (e.think <= 0) this.think(e);
        let v = SPEED[e.kind] * (1 + this.time / 900);
        if (this.up.mist && this.nearTrail(e, 4)) v *= 1 - 0.25 * this.up.mist;
        const nx = e.x + Math.cos(e.dir) * v * dt, ny = e.y + Math.sin(e.dir) * v * dt;
        if (this.canEnter(e, this.at(nx, e.y))) e.x = nx; else { e.dir = Math.PI - e.dir; e.think = 0.6; }
        if (this.canEnter(e, this.at(e.x, ny))) e.y = ny; else { e.dir = -e.dir; e.think = 0.6; }
      }
      const now = this.at(e.x, e.y);
      if (e.kind === 'drier' && w.isWet(now) && !w.spring[now]) {
        e.dry += dt;
        if (e.dry > 0.3 * (1 + this.up.roots)) { e.dry = 0; w.set(now, T.Dry); this.lost = w.disconnected(); }
      }
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      // En tu agua mandas tú; fuera de ella eres vulnerable.
      if (this.onWet) { if (e.kind === 'drier' && d < 1.1) { this.removeEnemy(e); this.xp += 12; this.checkLevel(); } }
      else if (d < 0.8 || this.trailPos[now] >= 0) this.hit(e);
      if (this.state !== 'play') return;
    }
  }

  private canEnter(e: Enemy, i: number) {
    const w = this.world;
    return !w.isSolid(i) && w.cells[i] !== T.Sea && (e.kind === 'drier' || !w.isWet(i));
  }

  private nearTrail(e: Enemy, r: number) {
    return this.trail.some(i => Math.abs(cx(i) - e.x) < r && Math.abs(cy(i) - e.y) < r);
  }

  private think(e: Enemy) {
    const p = this.player;
    e.think = this.rng.range(0.9, 2);
    e.dir += this.rng.range(-1.1, 1.1);
    if (e.kind === 'hunter' && !this.onWet && Math.hypot(e.x - p.x, e.y - p.y) < 13) {
      let bx = p.x, by = p.y, best = Math.hypot(e.x - bx, e.y - by);
      for (const i of this.trail) {
        const d = Math.hypot(e.x - cx(i), e.y - cy(i));
        if (d < best) { best = d; bx = cx(i); by = cy(i); }
      }
      e.dir = Math.atan2(by - e.y, bx - e.x);
      e.think = 0.35;
    } else if (e.kind === 'drier') {
      e.dir = Math.atan2(C - e.y, C - e.x) + this.rng.range(-0.9, 0.9);
    }
  }

  /** El agua cortada de su fuente se seca poco a poco, con tiempo para reconectarla. */
  private wither(dt: number) {
    if (!this.lost.length || (this.witherIn -= dt) > 0) return;
    this.witherIn = 0.25;
    this.lost = this.world.disconnected();
    for (let k = 0; k < 3 && this.lost.length; k++) {
      const i = this.lost.splice(this.rng.int(this.lost.length), 1)[0];
      if (i !== this.cell) this.world.set(i, T.Dry);
    }
  }

  private spawn(dt: number) {
    if ((this.spawnIn -= dt) > 0) return;
    this.spawnIn = 1.3;
    const active = this.activeRing;
    for (let ring = 1; ring <= active; ring++) {
      const target = ring < active ? 2 : [0, 5, 8, 10][ring] + Math.min(3, Math.floor(this.time / 60));
      if (this.enemies.filter(e => e.ring === ring).length >= target) continue;
      for (let tries = 0; tries < 30; tries++) {
        const i = this.rng.int(N * N);
        if (this.world.ring[i] !== ring || this.world.cells[i] !== T.Dry || this.trailPos[i] >= 0) continue;
        if (Math.hypot(cx(i) - this.player.x, cy(i) - this.player.y) < 9) continue;
        const r = this.rng.next();
        const kind: EnemyKind = ring === 1 ? (this.time > 45 && r < 0.25 ? 'hunter' : 'wanderer')
          : ring === 2 ? (r < 0.45 ? 'wanderer' : r < 0.8 ? 'hunter' : 'drier')
          : r < 0.25 ? 'wanderer' : r < 0.7 ? 'hunter' : 'drier';
        this.addEnemy(kind, cx(i), cy(i), ring, 0);
        break;
      }
    }
  }

  private addEnemy(kind: EnemyKind, x: number, y: number, ring: number, stun: number) {
    this.enemies.push({ id: this.nextId++, kind, x, y, ring, stun, dry: 0, think: 0, dir: this.rng.range(0, Math.PI * 2) });
  }
}

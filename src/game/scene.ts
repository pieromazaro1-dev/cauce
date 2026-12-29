import Phaser from 'phaser';
import { C, N, T, cx, cy, idx } from '../core/world';
import { Sim, type Enemy, type EnemyKind, type SimEvent } from '../core/sim';
import { TILE, TILES, makeTextures } from './textures';
import { readInput, releaseInput } from './input';
import { sfx } from './sfx';
import * as ui from './ui';

const TINT: Record<EnemyKind, number> = { wanderer: 0xf2b266, hunter: 0xff6d85, drier: 0xb58bf0 };
const pos = (v: number) => (v + 0.5) * TILE;
const VIEW_CELLS = 21;

export class GameScene extends Phaser.Scene {
  sim!: Sim;
  paused = false;
  private layer!: Phaser.Tilemaps.TilemapLayer;
  private hero!: Phaser.GameObjects.Image;
  private ink!: Phaser.GameObjects.Graphics;
  private top!: Phaser.GameObjects.Graphics;
  private foes = new Map<number, Phaser.GameObjects.Image>();
  private petals!: Phaser.GameObjects.Particles.ParticleEmitter;
  private reveal: { at: number; i: number }[] = [];
  private clock = 0;
  private flash = { text: '', until: 0 };
  private moved = false;
  private calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private touch = matchMedia('(pointer: coarse)').matches;

  constructor() { super('game'); }

  create() {
    if (!this.textures.exists('tiles')) makeTextures(this);
    const seed = Number(new URLSearchParams(location.search).get('seed')) || Date.now() % 1e9;
    this.sim = new Sim(seed);
    this.foes.clear(); this.reveal = []; this.paused = false; this.clock = 0; this.moved = false; this.flash.until = 0;

    const data = Array.from({ length: N }, (_, y) => Array.from({ length: N }, (_, x) => this.tile(idx(x, y))));
    const map = this.make.tilemap({ data, tileWidth: TILE, tileHeight: TILE });
    const set = map.addTilesetImage('tiles', 'tiles', TILE, TILE, 1, 2)!;
    this.layer = map.createLayer(0, set, 0, 0) as Phaser.Tilemaps.TilemapLayer;
    this.sim.world.dirty.clear();
    this.ink = this.add.graphics().setDepth(1);
    this.hero = this.add.image(0, 0, 'hero').setDepth(4);
    this.petals = this.add.particles(0, 0, 'petal', { speed: { min: 15, max: 60 }, lifespan: 600, scale: { start: 1.3, end: 0 }, emitting: false, maxAliveParticles: 120 }).setDepth(5);
    this.top = this.add.graphics().setDepth(6);
    this.fit();
    this.cameras.main.setBackgroundColor('#1d5f86').centerOn(pos(C), pos(C));
    this.scale.off('resize', this.fit, this).on('resize', this.fit, this);
    ui.applyLang(); ui.close();
  }

  private fit() {
    const { width, height } = this.scale.gameSize;
    this.cameras.main?.setZoom(Math.max(1, Math.round(Math.min(width, height) / (VIEW_CELLS * TILE) * 4) / 4));
  }

  private tile(i: number): number {
    const w = this.sim.world, h = (i * 2654435761 >>> 0) >>> 24;
    switch (w.cells[i] as T) {
      case T.Dry: { const d = Math.hypot(cx(i) - C, cy(i) - C); return TILES.dry + (d < 18 ? 0 : d < 32 ? 4 : 8) + (h % 9 > 3 ? 0 : h % 4); }
      case T.Bloom: return TILES.bloom + (h % 5 ? h % 3 : 3 + h % 3);
      case T.River: return w.spring[i] ? TILES.spring : TILES.river + h % 2;
      case T.Rock: return TILES.rock + h % 3;
      case T.Gate: return TILES.gate;
      default: return TILES.sea + h % 2;
    }
  }

  update(_: number, ms: number) {
    const s = this.sim, dt = Math.min(0.1, ms / 1000);
    this.clock += dt;
    if (!this.paused && s.state === 'play') {
      const [x, y] = readInput();
      if (x || y) this.moved = true;
      for (let left = dt; left > 1e-6; left -= 1 / 30) s.step(Math.min(left, 1 / 30), x, y);
    }
    for (const e of s.events.splice(0)) this.on(e);
    this.paintTiles();
    this.draw();
    ui.hud(s);
    this.hints();
  }

  private paintTiles() {
    const w = this.sim.world, p = this.sim.player;
    for (const i of w.dirty) {
      const wave = w.cells[i] === T.Bloom && !this.calm ? Math.hypot(cx(i) - p.x, cy(i) - p.y) * 0.022 : 0;
      this.reveal.push({ at: this.clock + wave, i });
    }
    w.dirty.clear();
    if (!this.reveal.length) return;
    this.reveal = this.reveal.filter(({ at, i }) => {
      if (at > this.clock) return true;
      this.layer.putTileAt(this.tile(i), cx(i), cy(i));
      return false;
    });
  }

  private draw() {
    const s = this.sim, p = s.player, x = pos(p.x), y = pos(p.y), g = this.ink, o = this.top, tt = this.clock;
    g.clear();
    if (s.trail.length) {
      const pts = s.trail.map(i => ({ x: pos(cx(i)), y: pos(cy(i)) }));
      pts.push({ x, y });
      for (const [w, c] of [[13, 0x0c4f73], [9, 0x36b4e0], [3, 0xc9f4fb]] as const) {
        g.lineStyle(w, c, 1).beginPath().moveTo(pts[0].x, pts[0].y);
        for (let k = 1; k < pts.length - 1; k++) g.lineTo((pts[k].x + pts[k + 1].x) / 2, (pts[k].y + pts[k + 1].y) / 2);
        g.lineTo(x, y).strokePath();
        g.fillStyle(c, 1).fillCircle(x, y, w / 2).fillCircle(pts[0].x, pts[0].y, w / 2);
      }
    }
    this.hero.setPosition(x, y - 2 + Math.sin(tt * 8)).setScale(1.25)
      .setAlpha(s.invuln > 0 && Math.floor(tt * 10) % 2 ? 0.45 : 1);

    const seen = new Set<number>();
    for (const e of s.enemies) { seen.add(e.id); this.drawFoe(e, tt); }
    for (const [id, img] of this.foes) if (!seen.has(id)) { img.destroy(); this.foes.delete(id); }

    o.clear();
    if (!s.onWet) {
      const r = s.water / s.maxWater, a = -Math.PI / 2;
      o.lineStyle(4, 0x0c2530, 0.6).strokeCircle(x, y, 15);
      if (r > 0) o.lineStyle(3, r < 0.25 ? 0xffd45e : 0xffffff, 1).beginPath().arc(x, y, 15, a, a + Math.PI * 2 * r).strokePath();
    }
    for (let k = 0; k < s.shields; k++) o.lineStyle(1.5, 0xc9f4fb, 0.9).strokeCircle(x, y, 19 + k * 3);
    this.arrow(o, x, y);

    const cam = this.cameras.main, f = 1 - Math.pow(0.0015, this.game.loop.delta / 1000);
    cam.scrollX += (x - cam.width / 2 - cam.scrollX) * f;
    cam.scrollY += (y - cam.height / 2 - cam.scrollY) * f;
  }

  private drawFoe(e: Enemy, tt: number) {
    let img = this.foes.get(e.id);
    if (!img) { img = this.add.image(0, 0, e.kind).setDepth(3); this.foes.set(e.id, img); }
    const hop = Math.abs(Math.sin(tt * (e.kind === 'hunter' ? 9 : 6) + e.id));
    img.setPosition(pos(e.x), pos(e.y) - hop * 3).setFlipX(Math.cos(e.dir) < 0)
      .setScale(1.2 + hop * 0.06, 1.26 - hop * 0.06).setAlpha(e.stun > 0 ? 0.65 : 1);
  }

  /** Flecha hacia la puerta, solo cuando ya conviene ir. */
  private arrow(o: Phaser.GameObjects.Graphics, x: number, y: number) {
    const s = this.sim, gates = s.world.gates, last = gates.filter(g => g.open).at(-1);
    if (!last) return;
    let tx = pos(cx(last.cells[last.cells.length >> 1])), ty = pos(cy(last.cells[last.cells.length >> 1]));
    const d = Math.hypot(s.player.x - C, s.player.y - C);
    if (d > (last.ring === 1 ? 19 : 33)) {
      if (last.ring === 1) return;
      const a = Math.atan2(s.player.y - C, s.player.x - C); tx = pos(C + Math.cos(a) * 46); ty = pos(C + Math.sin(a) * 46);
    }
    const a = Math.atan2(ty - y, tx - x), r = 34 + Math.sin(this.clock * 5) * 3;
    const at = (q: number, k: number) => [x + Math.cos(a) * r + Math.cos(a + q) * k, y + Math.sin(a) * r + Math.sin(a + q) * k] as const;
    for (const [k, c] of [[11, 0x0c2530], [8, 0xffd45e]]) o.fillStyle(c, 1).fillTriangle(...at(0, k), ...at(2.5, k), ...at(-2.5, k));
  }

  private burst(x: number, y: number, n: number, tint: number) { this.petals.setParticleTint(tint); this.petals.emitParticleAt(pos(x), pos(y), this.calm ? Math.ceil(n / 3) : n); }

  private on(e: SimEvent) {
    const s = this.sim;
    if (e.type === 'close') {
      if (e.bloomed.length < 4) return;
      sfx.close(e.bloomed.length); navigator.vibrate?.(15);
      const step = Math.max(1, Math.floor(e.bloomed.length / 14));
      for (let k = 0; k < e.bloomed.length; k += step) this.burst(cx(e.bloomed[k]), cy(e.bloomed[k]), 2, k % 2 ? 0xffd45e : 0xffb3c8);
      e.purified.forEach((q, k) => { sfx.purify(k); this.burst(q.x, q.y, 10, TINT[q.kind]); });
    } else if (e.type === 'purify') { sfx.purify(0); this.burst(e.x, e.y, 10, TINT[e.kind]); }
    else if (e.type === 'hit') {
      sfx.hit(); navigator.vibrate?.(60); this.burst(e.x, e.y, 16, 0x5fd4ee);
      if (!this.calm) this.cameras.main.shake(180, 0.008);
      this.flash = { text: 'hintCut', until: this.clock + 2.2 };
    } else if (e.type === 'shield') { sfx.shield(); this.burst(e.x, e.y, 12, 0xc9f4fb); }
    else if (e.type === 'gate') { sfx.gate(); this.flash = { text: 'gate', until: this.clock + 3 }; }
    else if (e.type === 'level') { sfx.level(); releaseInput(); ui.showChoices(s.choices, id => s.pick(id)); }
    else { sfx.over(e.won); releaseInput(); ui.showEnd(s, () => this.scene.restart()); }
  }

  private hints() {
    const s = this.sim, t = ui.t();
    ui.setHint(ui.isOpen() ? ''
      : this.flash.until > this.clock ? t[this.flash.text as 'gate' | 'hintCut']
      : !this.moved ? (this.touch ? t.hintMove : t.hintMoveKeys)
      : s.stats.closes === 0 ? t.hintLoop
      : s.stats.purified === 0 && s.time < 60 ? t.hintEnemy : '');
  }

  togglePause(on = !this.paused) {
    if (this.sim.state !== 'play') return;
    this.paused = on; releaseInput();
    if (on) ui.showPause(() => this.togglePause(false), () => this.scene.restart()); else ui.close();
  }
}

import * as T from 'three';
import { ENEMIES, RARITY, baseOf, type EnemyKind } from '../core/data';
import type { Profile } from '../core/profile';
import type { Enemy, Ev, Pickup, Room } from '../core/room';
import type { Who } from '../core/story';
import { Actor, loaded, piece, prop, type CharId } from './assets';
import { Arcs, Particles, ZoneMark, beam, glow, glowTex } from './fx';
import { dungeon, mark, village, type Place } from './places';

const CAST: Partial<Record<Who, () => Actor>> = {
  hero: () => new Actor('Knight'), brasa: () => { const a = new Actor('Rogue', { tint: 0xffc9a0 }); a.hold('r', 'axe_1handed'); return a; }, tomo: () => { const a = new Actor('Barbarian', { tint: 0xfff0d0 }); a.hold('r', 'mug_full'); return a; },
  agata: () => { const a = new Actor('Mage', { tint: 0xd0ffd0 }); a.hold('l', 'spellbook_open'); return a; }, debt: () => { const a = new Actor('Rogue_Hooded', { tint: 0x9a7ad0 }); a.hold('r', 'Skeleton_Staff'); return a; },
  ferran: () => { const a = new Actor('Skeleton_Minion', { tint: 0xfff0cc, eyes: 0xffd166 }); a.hold('r', 'staff'); return a; }, boss: () => bossActor(),
};
function bossActor() { const a = new Actor('Skeleton_Warrior', { tint: 0xffcf60, eyes: 0xff5030, scale: 1.95 }); a.hold('r', 'axe_2handed', 'armas', 1.1); for (const [bone, x, y, z, s] of [['chest', 0.55, 0.55, 0, 0.42], ['chest', -0.55, 0.55, 0, 0.42], ['chest', 0, 0.2, -0.5, 0.8]] as const) { const c = prop('mazmorra', s > 0.5 ? 'coin_stack_large' : 'coin_stack_medium', s); c.position.set(x, y, z); a.bones.get(bone)!.add(c); } return a; }
export function castNpc(ref: string): Actor {
  if (!ref.startsWith('lost:')) return CAST[ref as Who]!();
  const k = ['marta', 'elias', 'rosaura', 'bruno', 'ines'].indexOf(ref.slice(5)), id = (['Mage', 'Rogue', 'Mage', 'Barbarian', 'Rogue'] as CharId[])[k] ?? 'Rogue';
  return new Actor(id, { tint: [0xffc4d8, 0xc4dcff, 0xe4c8ff, 0xffe0b0, 0xc8fff0][k], scale: 0.92 });
}
const LOOK: Record<Exclude<EnemyKind, 'boss' | 'debt'>, [CharId, string | undefined, string | undefined, number]> = {
  minion: ['Skeleton_Minion', 'Skeleton_Blade', undefined, 0.95], guard: ['Skeleton_Warrior', 'Skeleton_Axe', 'Skeleton_Shield_Large_A', 1.08], stalker: ['Skeleton_Rogue', 'dagger', 'dagger', 0.95], mage: ['Skeleton_Mage', 'Skeleton_Staff', undefined, 1],
};
const TRAIT_GLOW = { swift: 0x1f6fff, armored: 0x8a6a20, explosive: 0xc02a10 };
interface Foe { a: Actor; state: string; x: number; z: number; ring?: T.Sprite; seen: boolean }

export class Stage {
  readonly renderer: T.WebGLRenderer;
  readonly scene = new T.Scene();
  readonly cam = new T.PerspectiveCamera(45, 1, 0.5, 160);
  readonly bits = new Particles(); readonly arcs = new Arcs();
  hero!: Actor;
  private place?: Place; private room?: Room;
  private hemi = new T.HemisphereLight(); private sun = new T.DirectionalLight(); private lamp = new T.PointLight(0xffffff, 0, 13, 1.6); private torches = [0, 1].map(() => new T.PointLight(0xffffff, 0, 13, 1.6));
  private foes = new Map<number, Foe>(); private npcs = new Map<number, Actor>(); private zones = new Map<number, ZoneMark>(); private loot = new Map<number, T.Object3D>();
  private coins: T.InstancedMesh; private bars: T.InstancedMesh; private blobs: T.InstancedMesh;
  private pile = new T.Group(); private gearKey = ''; private pileKey = -1;
  private focus = new T.Vector3(); private shake = 0; private time = 0; private dist = 22; private heroState = '';
  private slowT = 0; private slowN = 0; ratio = 2; shaking = true;
  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = T.PCFShadowMap;
    this.ratio = Math.min(devicePixelRatio, 1.75);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(1024, 1024); Object.assign(this.sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 }); this.sun.shadow.normalBias = 0.05; this.sun.shadow.intensity = 0.65;
    const coin = piece('mazmorra', 'coin').geo, inst = (g: T.BufferGeometry, m: T.Material, n: number) => { const i = new T.InstancedMesh(g, m, n); i.count = 0; i.frustumCulled = false; this.scene.add(i); return i; };
    prop('mazmorra', 'coin'); this.coins = inst(coin, piece('mazmorra', 'coin').mat, 160); this.coins.castShadow = false;
    this.bars = inst(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ depthTest: false, transparent: true, fog: false }), 40); this.bars.renderOrder = 9;
    this.blobs = inst(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: glowTex, color: 0, transparent: true, opacity: 0.55, depthWrite: false }), 30); this.blobs.renderOrder = 1;
    this.scene.add(this.hemi, this.sun, this.sun.target, this.lamp, ...this.torches, this.bits.points, this.arcs.group); this.scene.fog = new T.Fog(0, 20, 50);
    addEventListener('resize', () => this.resize()); this.resize();
  }
  resize() {
    const w = innerWidth, h = innerHeight; this.renderer.setPixelRatio(this.ratio); this.renderer.setSize(w, h, false); this.cam.aspect = w / h; this.dist = (w < h ? 25 : 19.5) * (this.room?.type === 'village' ? 1.1 : 1); this.cam.updateProjectionMatrix();
  }
  start() { this.hero = CAST.hero!(); this.scene.add(this.hero.root); this.hero.bones.get('chest')!.add(this.pile); }

  /** Retratos sacados de los propios modelos: siempre coinciden con el juego. */
  portraits(have: Record<string, string>): Record<string, string> {
    const all = [['hero', 0x35517c, 'Knight'], ['brasa', 0x8a3f26, 'Rogue'], ['tomo', 0x8a6420, 'Barbarian'], ['agata', 0x2f6b45, 'Mage'], ['debt', 0x3c2a63, 'Rogue_Hooded'], ['ferran', 0x4a4a58, 'Skeleton_Minion'], ['boss', 0x7a4412, 'Skeleton_Warrior']] as const, todo = all.filter(([w, , c]) => !have[w] && loaded(c)); if (!todo.length) return have;
    const out: Record<string, string> = { ...have }, s = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 0.1, 30), c = document.createElement('canvas'); c.width = c.height = 144;
    const key = new T.DirectionalLight(0xfff0dd, 2.6); key.position.set(2, 3, 4); s.add(new T.HemisphereLight(0xffffff, 0x665577, 2), key); this.renderer.setPixelRatio(1); this.renderer.setSize(144, 144, false);
    for (const [who, bg] of todo) {
      const a = castNpc(who); a.root.scale.setScalar(1); a.root.rotation.y = 0.35; a.update(0.4); s.background = new T.Color(bg); s.add(a.root); const y = 1.75; cam.position.set(0, y + 0.15, 5.2); cam.lookAt(0, y, 0);
      this.renderer.render(s, cam); c.getContext('2d')!.drawImage(this.renderer.domElement, 0, 0, 144, 144); out[who] = c.toDataURL('image/webp', 0.85); a.dispose();
    }
    this.resize(); return out;
  }

  enter(room: Room, p: Profile) {
    this.leave(); this.room = room; this.resize(); const pl = this.place = room.type === 'village' ? village(room, p) : dungeon(room); this.scene.add(pl.group);
    this.scene.background = new T.Color(pl.bg); const f = this.scene.fog as T.Fog; f.color.set(pl.bg); f.near = pl.fog[0]; f.far = pl.fog[1];
    this.hemi.color.set(pl.hemi[0]); this.hemi.groundColor.set(pl.hemi[1]); this.hemi.intensity = pl.hemi[2]; this.sun.color.set(pl.sun[0]); this.sun.intensity = pl.sun[1]; this.lamp.color.set(pl.hero[0]); this.lamp.intensity = pl.hero[1];
    for (const u of room.uses) { const who = u.kind === 'npc' ? u.ref! : u.kind === 'ferran' ? 'ferran' : u.kind === 'merchant' ? 'debt' : ''; if (who) { const a = castNpc(who); a.root.position.set(u.x, 0, u.z); this.scene.add(a.root); this.npcs.set(u.id, a); if (who === 'ferran') a.play('Interact', { speed: 0.6 }); } }
    this.hero.play('Idle', { again: true }); this.heroState = ''; this.focus.set(room.hero.x, 0, room.hero.z); this.gear(p, true);
  }
  private leave() {
    for (const f of this.foes.values()) f.a.dispose(); for (const n of this.npcs.values()) n.dispose(); for (const z of this.zones.values()) z.dispose(); for (const l of this.loot.values()) l.removeFromParent();
    this.foes.clear(); this.npcs.clear(); this.zones.clear(); this.loot.clear();
    if (this.place) { this.place.group.removeFromParent(); this.place.group.traverse(o => { const m = o as T.Mesh; if (m.userData.own) m.geometry.dispose(); }); }
  }
  /** El arma, el escudo y la armadura equipados se ven en el personaje. */
  gear(p: Profile, force = false) {
    const g = p.gear, key = [g.weapon.uid, g.weapon.plus, g.armor.uid].join(); if (key === this.gearKey && !force) return; this.gearKey = key;
    const w = baseOf(g.weapon.base).weapon!; this.hero.hold('r', w.model); this.hero.hold('l', w.shield);
    this.hero.mat.color.set({ mail: 0xffffff, plate: 0xffe2b0, leather: 0xd8f0c8, leadheart: 0xb9a8d8 }[g.armor.base] ?? 0xffffff);
  }

  event(e: Ev) {
    const h = this.room!.hero, foe = (id: number) => this.foes.get(id);
    switch (e.t) {
      case 'hit': { const f = foe(e.id); if (f) f.a.flash = 1; this.bits.burst(e.x, 1.2, e.z, e.crit ? 0xffd040 : 0xfff2d8, e.crit ? 12 : 6, 4); if (e.crit) this.jolt(0.16); break; }
      case 'block': this.bits.burst(e.x, 1.2, e.z, 0x9fc8ff, 7, 3.5); break;
      case 'hurt': this.hero.flash = 1; this.jolt(0.42); this.bits.burst(h.x, 1.2, h.z, 0xff4030, 14, 4); break;
      case 'guarded': this.bits.burst(h.x, 1.2, h.z, 0x9fd8ff, 20, 5); break;
      case 'die': this.bits.burst(e.x, 1, e.z, e.kind === 'boss' ? 0xffc030 : 0xb8f0ff, e.kind === 'boss' ? 60 : 16, e.kind === 'boss' ? 8 : 3.5, { life: 0.8 }); if (e.kind === 'boss') this.jolt(1); break;
      case 'swing': this.swing(); break;
      case 'skill': this.arcs.add(h.x, h.z, 0, e.r, 6.283, 0x9fd8ff, 0.35, 0.2); this.jolt(0.2); break;
      case 'dodge': this.bits.burst(h.x, 0.3, h.z, 0xcfc4e8, 8, 2, { grav: 1, up: 0.8 }); break;
      case 'boom': this.arcs.add(e.x, e.z, 0, e.r, 6.283, 0xffa040, 0.4, 0.3); this.bits.burst(e.x, 1, e.z, 0xffa040, 24, 7); this.jolt(0.35); break;
      case 'land': this.arcs.add(e.x, e.z, 0, e.r, 6.283, 0xff7a50, 0.25, 0.12, 0.15); this.bits.burst(e.x, 0.3, e.z, 0xffb080, 8, 3); if (e.r > 2.5) this.jolt(0.4); break;
      case 'pick': this.bits.burst(h.x, 1.3, h.z, e.kind === 'heart' ? 0x70ff90 : e.kind === 'iron' ? 0xc0d0e8 : 0xffd050, e.kind === 'coin' ? 3 : 14, 2, { up: 4 }); break;
      case 'level': this.arcs.add(h.x, h.z, 0, 2.4, 6.283, 0xffe080, 0.9, 1, 0.3); this.bits.burst(h.x, 0.4, h.z, 0xffe080, 50, 3, { up: 9, life: 1.1 }); break;
      case 'lured': { const f = this.room!.enemies.find(o => o.id === e.id); if (f) { this.arcs.add(f.x, f.z, 0, 2.2, 6.283, 0xffb52e, 0.8, 0.8, 0.2); this.bits.burst(f.x, 0.5, f.z, 0xffb52e, 30, 4, { up: 6 }); } break; }
      case 'potion': this.bits.burst(h.x, 0.6, h.z, 0x70ff90, 26, 2, { up: 6, life: 0.8 }); break;
      case 'goldbreak': { const b = this.room!.boss; if (b) this.bits.burst(b.x, 2, b.z, 0xffc030, 60, 8, { up: 7, life: 1 }); this.jolt(0.8); break; }
      case 'open': { const m = this.place!.marks.get(e.u.id); if (m) m.traverse(o => { if ((o as T.Sprite).isSprite) o.visible = false; }); this.bits.burst(e.u.x, 1, e.u.z, 0xffd050, 30, 3.5, { up: 6 }); break; }
      case 'saved': this.bits.burst(h.x, 1, h.z, 0xffffff, 50, 6); this.jolt(0.6); break;
      default: break;
    }
  }
  private swing() {
    const h = this.room!.hero, w = baseOf(this.weapon!).weapon!, two = w.model.startsWith('sword_2');
    const n = two ? ['2H_Melee_Attack_Slice', '2H_Melee_Attack_Slice', '2H_Melee_Attack_Chop'] : ['1H_Melee_Attack_Slice_Diagonal', '1H_Melee_Attack_Slice_Horizontal', '1H_Melee_Attack_Chop'];
    this.hero.play(n[h.combo], { once: true, dur: w.dur * 1.15, fade: 0.05, again: true });
    setTimeout(() => this.arcs.add(h.x, h.z, h.face, w.range + 0.35, w.arc, two ? 0xffd9a0 : 0xe8f4ff, 0.18), w.hitAt * 700);
  }
  weapon = 'sword';
  jolt(n: number) { if (this.shaking) this.shake = Math.max(this.shake, n); }

  sync(room: Room, dt: number) {
    this.time += dt; const h = room.hero, H = this.hero, pl = this.place!;
    H.root.position.set(h.x, 0, h.z); H.root.rotation.y = h.face;
    if (h.state === 'dodge') { if (this.heroState !== 'dodge') H.play('Dodge_Forward', { once: true, dur: 0.42, fade: 0.04, again: true }); }
    else if (h.state === 'skill') { if (this.heroState !== 'skill') H.play('2H_Melee_Attack_Spin', { once: true, dur: 0.62, fade: 0.05, again: true }); }
    else if (h.state === 'dead') H.play('Death_A', { once: true });
    else if (h.state === 'free') { if (h.moving > 0.05) H.play(room.burden === 2 ? 'Walking_A' : 'Running_A', { speed: room.burden === 2 ? 1.5 : 0.75 + h.moving * 0.4 }); else if (!H.busy || H.playing.startsWith('Dodge')) H.play(this.weapon === 'greatsword' || this.weapon === 'widow' ? '2H_Melee_Idle' : 'Idle'); }
    this.heroState = h.state; H.root.visible = !(h.inv > 0 && h.state === 'free' && room.type !== 'village' && Math.sin(this.time * 45) > 0.55); H.update(dt); this.coinPile(room);

    let bar = 0, blob = 0; const m = new T.Matrix4(), q = this.cam.quaternion, v = new T.Vector3(), sc = new T.Vector3(), c = new T.Color(), flat = new T.Quaternion();
    const shadow = (x: number, z: number, s: number) => { if (blob < 30) this.blobs.setMatrixAt(blob++, m.compose(v.set(x, 0.045, z), flat, sc.set(s, 1, s))); }; shadow(h.x, h.z, 2);
    for (const f of this.foes.values()) f.seen = false;
    for (const e of room.enemies) {
      const f = this.foes.get(e.id) ?? this.addFoe(e), d = ENEMIES[e.kind], moved = Math.hypot(e.x - f.x, e.z - f.z) / Math.max(dt, 0.001); f.seen = true; f.x = e.x; f.z = e.z;
      const rise = e.state === 'spawn' ? Math.min(0, -2.4 + e.t * 3.4) : e.state === 'dead' ? Math.min(0, -(e.t - 1.3) * 2.2) : 0; f.a.root.position.set(e.x, rise, e.z); f.a.root.rotation.y = e.face;
      if (e.kind === 'stalker' && e.state === 'wind') f.a.root.position.y = Math.max(0, Math.sin(Math.min(1, Math.max(0, (e.t - 0.25) / 0.45)) * Math.PI) * 1.8);
      this.animate(e, f, moved, d.wind); f.a.update(dt);
      if (e.state !== 'dead') {
        shadow(e.x, e.z, d.r * 3.6);
        if (e.kind !== 'boss' && e.kind !== 'debt' && e.hp < e.max && bar < 38) { const y = 2.75 * (e.elite ? 1.25 : 1), w = e.elite ? 1.7 : 1.15, k = Math.max(0, e.hp / e.max); this.bars.setMatrixAt(bar, m.compose(v.set(e.x, y, e.z), q, sc.set(w + 0.12, 0.24, 1))); this.bars.setColorAt(bar++, c.set(0x1a1220)); v.set(-(1 - k) * w / 2, 0, 0.01).applyQuaternion(q); v.x += e.x; v.y += y; v.z += e.z; this.bars.setMatrixAt(bar, m.compose(v, q, sc.set(w * k, 0.13, 1))); this.bars.setColorAt(bar++, c.set(e.elite ? 0xffb52e : 0xff5a4a)); }
      }
    }
    for (const [id, f] of this.foes) if (!f.seen) { f.a.dispose(); f.ring?.removeFromParent(); this.foes.delete(id); }
    for (const u of room.uses) { const n = this.npcs.get(u.id); if (n) { const d = Math.hypot(h.x - u.x, h.z - u.z), a = d < 5 ? Math.atan2(h.x - u.x, h.z - u.z) : 0; n.root.rotation.y += Math.atan2(Math.sin(a - n.root.rotation.y), Math.cos(a - n.root.rotation.y)) * Math.min(1, dt * 5); n.update(dt); shadow(u.x, u.z, 1.9); } if (!pl.marks.has(u.id) && (u.kind === 'door' || u.kind === 'exit')) mark(u, pl.group, pl.marks); }
    this.bars.count = bar; this.bars.instanceMatrix.needsUpdate = true; if (this.bars.instanceColor) this.bars.instanceColor.needsUpdate = true; this.blobs.count = blob; this.blobs.instanceMatrix.needsUpdate = true;

    for (const z of room.zones) { let k = this.zones.get(z.id); if (!k) { k = new ZoneMark(z.shape, z.r, z.len, z.ang, z.x, z.z); this.zones.set(z.id, k); this.scene.add(k.mesh); } k.set(z.t / z.dur); }
    for (const [id, k] of this.zones) if (!room.zones.some(z => z.id === id)) { k.dispose(); this.zones.delete(id); }
    let n = 0; const e = new T.Euler(); const live = new Set<number>();
    for (const p of room.picks) { if (p.kind === 'coin') { if (n < 160) this.coins.setMatrixAt(n++, m.compose(v.set(p.x, p.y + 0.18, p.z), new T.Quaternion().setFromEuler(e.set(1.1, this.time * 3 + p.id, 0)), sc.setScalar(1.35))); } else { live.add(p.id); let o = this.loot.get(p.id); if (!o) { o = this.addLoot(p); this.loot.set(p.id, o); this.scene.add(o); } o.position.set(p.x, p.y, p.z); o.children[0].rotation.y = this.time * 2; o.children[0].position.y = 0.5 + Math.sin(this.time * 3 + p.id) * 0.12; } }
    this.coins.count = n; this.coins.instanceMatrix.needsUpdate = true; for (const [id, o] of this.loot) if (!live.has(id)) { o.removeFromParent(); this.loot.delete(id); }

    const near = [...pl.lights].sort((a, b) => Math.hypot(a[0] - h.x, a[2] - h.z) - Math.hypot(b[0] - h.x, b[2] - h.z)); this.torches.forEach((l, k) => { const s = near[k]; if (s) { l.position.set(s[0] * 0.88, s[1], s[2] * 0.94); l.color.set(s[3]); l.intensity = 34 + Math.sin(this.time * 9 + k * 4) * 3; } else l.intensity = 0; });
    this.lamp.position.set(h.x, 3.4, h.z + 0.6); pl.tick?.(this.time, dt); this.bits.update(dt); this.arcs.update(dt); this.camera(room, dt);
  }
  private camera(room: Room, dt: number) {
    const h = room.hero, w = this.dist * Math.tan(this.cam.fov * Math.PI / 360) * this.cam.aspect, lim = Math.max(0, room.hw + 1.2 - w), k = 1 - Math.exp(-dt * 6); let tx = Math.max(-lim, Math.min(lim, h.x)), tz = Math.max(-room.hd + 5, Math.min(room.hd - 3.5, h.z - 0.6));
    if (room.boss && this.cam.aspect < 1) { tx = tx * 0.75 + room.boss.x * 0.25; tz = tz * 0.75 + room.boss.z * 0.25; }
    this.focus.x += (tx - this.focus.x) * k; this.focus.z += (tz - this.focus.z) * k; this.shake = Math.max(0, this.shake - dt * 2.4); const s = this.shake * this.shake * 0.9;
    this.cam.position.set(this.focus.x + Math.sin(this.time * 61) * s, this.dist * 0.76, this.focus.z + this.dist * 0.65 + Math.cos(this.time * 53) * s); this.cam.lookAt(this.focus.x, 0.6, this.focus.z);
    this.sun.position.copy(this.place!.sun[2]).add(this.focus); this.sun.target.position.copy(this.focus);
  }
  private addFoe(e: Enemy): Foe {
    let a: Actor; if (e.kind === 'boss') a = bossActor(); else if (e.kind === 'debt') a = CAST.debt!(); else { const [id, r, l, s] = LOOK[e.kind]; a = new Actor(id, { scale: s * (e.elite ? 1.3 : 1), eyes: e.elite ? 0xff5030 : 0x7ff0ff }); a.hold('r', r); a.hold('l', l); }
    if (e.elite) a.glow.set(TRAIT_GLOW[e.elite]).multiplyScalar(0.55);
    const f: Foe = { a, state: '', x: e.x, z: e.z, seen: true }; if (e.kind === 'debt') { f.ring = glow(0xa040ff, 6, 0.5); f.ring.position.y = 1.4; a.root.add(f.ring); }
    this.scene.add(a.root); this.foes.set(e.id, f); this.bits.burst(e.x, 0.2, e.z, 0x9a8ac0, 12, 2.5, { up: 3 }); return f;
  }
  private animate(e: Enemy, f: Foe, speed: number, wind: number) {
    const a = f.a, key = e.state + (e.state === 'wind' ? e.move : ''), fresh = f.state !== key; f.state = key;
    if (e.kind === 'boss') a.mat.color.set(e.gold > 0 ? 0xffcf60 : 0xf0e4d4);
    if (e.state === 'dead') { if (fresh) a.play(e.id % 2 ? 'Death_A' : 'Death_B', { once: true, again: true, dur: 0.9 }); }
    else if (e.state === 'stagger') { if (fresh) a.play('Hit_A', { once: true, again: true, dur: 0.5 }); }
    else if (e.state === 'wind') { if (fresh) { const n = { hit: e.kind === 'guard' ? '1H_Melee_Attack_Slice_Horizontal' : '1H_Melee_Attack_Chop', leap: 'Jump_Full_Short', cast: 'Spellcast_Shoot', call: 'Spellcast_Raise', rain: 'Spellcast_Raise', charge: 'Running_B', slam: '2H_Melee_Attack_Chop' }[e.move] ?? 'Idle'; a.play(n, e.move === 'charge' ? { speed: 1.8 } : { once: true, dur: wind * 1.55, again: true }); } }
    else if (e.state === 'move' && speed > 0.4) a.play(e.kind === 'guard' || e.kind === 'boss' || e.kind === 'debt' ? 'Walking_A' : 'Running_A', { speed: e.kind === 'boss' ? 0.8 : 1 });
    else if (!a.busy) a.play('Idle');
  }
  private addLoot(p: Pickup) {
    const g = new T.Group(), inner = new T.Group(); g.add(inner); let color = 0xffd050;
    if (p.kind === 'key') inner.add(prop('mazmorra', 'key', 1.3)); else if (p.kind === 'name') { inner.add(prop('mazmorra', 'coin', 3)); inner.children[0].rotation.x = 1.4; color = 0xfff0b0; }
    else if (p.kind === 'item') { const b = baseOf(p.item!.base); color = new T.Color(RARITY[p.item!.rarity].color).getHex(); inner.add(b.weapon ? prop('armas', b.weapon.model, 0.7) : b.slot === 'armor' ? prop('armas', 'shield_round_color', 0.9) : b.slot === 'pack' ? prop('mazmorra', 'box_small', 0.6) : prop('mazmorra', 'coin', 2)); }
    else { color = p.kind === 'heart' ? 0x60ff80 : 0xb8cce8; inner.add(new T.Mesh(new T.IcosahedronGeometry(p.kind === 'heart' ? 0.26 : 0.24, 0), new T.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.25, flatShading: true }))); }
    const s = glow(color, p.kind === 'item' || p.kind === 'name' ? 2.6 : 1.5, 0.55); s.position.y = 0.5; g.add(s); if (p.kind === 'item' || p.kind === 'name') g.add(beam(color, 0.9, 3 + (p.item?.rarity ?? 2), 0.7)); return g;
  }
  /** La carga se ve: el montón de monedas crece en la espalda. */
  private coinPile(room: Room) {
    const k = room.coins ? Math.min(6, 1 + Math.floor(room.load * 4)) : 0; if (k === this.pileKey) return; this.pileKey = k; this.pile.clear(); if (!k) return;
    const c = prop('mazmorra', k < 3 ? 'coin_stack_small' : k < 5 ? 'coin_stack_medium' : 'coin_stack_large', 0.5 + k * 0.09); c.position.set(0, -0.15, -0.55); c.rotation.x = -0.25; this.pile.add(c);
  }
  /** Posición en pantalla de un punto del mundo, para los rótulos. */
  project(x: number, y: number, z: number, out: { x: number; y: number }) { const v = PV.set(x, y, z).project(this.cam); out.x = (v.x + 1) / 2 * innerWidth; out.y = (1 - v.y) / 2 * innerHeight; }
  render(dt: number) {
    this.renderer.render(this.scene, this.cam);
    // Si el móvil no llega, primero baja la nitidez y luego se quitan las sombras.
    this.slowT += dt; this.slowN++; if (this.slowT > 2.5) { const fps = this.slowN / this.slowT; this.slowT = this.slowN = 0; if (fps < 48 && document.visibilityState === 'visible') { if (this.ratio > 1) { this.ratio = Math.max(1, this.ratio - 0.35); this.resize(); } else if (this.sun.castShadow) this.sun.castShadow = false; } }
  }
}
const PV = new T.Vector3();

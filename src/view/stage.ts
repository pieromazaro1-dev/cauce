import { BOOTS, HELMS, gearFigure } from './wear';
import * as T from 'three';
import { ENEMIES, RARITY, baseOf, isBoss, type EnemyKind } from '../core/data';
import type { Profile } from '../core/profile';
import type { Enemy, Ev, Pickup, Room, Usable } from '../core/room';
import type { Who } from '../core/story';
import { defaultHero, type Hero } from '../core/hero';
import { drawIcon } from './relics';
import { Actor, GHOSTLY, loaded, piece, prop, type CharId, type Wear } from './assets';
import { emblem } from './emblems';
import { Beast, type Figure } from './beast';
import { foeActor } from './foes';
import type { Floor } from '../audio/pasos';
import { ABOVE, Dark } from './dark';
import { GESTURE, HUE, MemoryView } from './memorias';
import { Arcs, Particles, ZoneMark, beam, footprint, glow, glowTex } from './fx';
import { DECK, FLOOD, SINK } from './mine';
import { ripple } from './alive';
import { fauna } from './fauna';
import { dress } from './climate';
import type { Grade } from './lens';
import { villageSlot, weatherOf, type Climate } from '../core/sky';
import { hourOf } from '../core/today';
import { river } from '../core/village';
import { trail } from './trail';
import { dungeon, footing, groundAt, mark, RIVER_Y, village, type Place } from './places';
import { finished, hueOf } from './brillo';
import { AIR, LAMPS, MIST, SKIN, enrich, plain, richer, samples, simpler, surface } from './surface';
import { DEEP, GRADES, Lens, PALETTES, bossTone } from './lens';
import { Film } from './film';
import { GLASS, Mirror, SHINY, reflectable } from './mirror';
import { layer, lite } from './capas';
import type { Ground } from './fisica';

const CAST: Partial<Record<Who, () => Figure>> = {
  olmo: () => { const a = new Actor('Rogue_Hooded', { tint: 0xa8e0d0, scale: 0.95 }); return a; },
  brasa: () => { const a = new Actor('Rogue', { tint: 0xffc9a0 }); a.hold('r', 'axe_1handed'); return a; }, tomo: () => { const a = new Actor('Barbarian', { tint: 0xfff0d0 }); a.hold('r', 'mug_full'); return a; },
  agata: () => { const a = new Actor('Mage', { tint: 0xd0ffd0 }); a.hold('l', 'spellbook_open'); return a; }, debt: () => { const a = new Actor('Rogue_Hooded', { tint: 0x9a7ad0 }); a.hold('r', 'Skeleton_Staff'); return a; },
  ferran: () => { const a = new Actor('Skeleton_Minion', { tint: 0xfff0cc, eyes: 0xffd166 }); a.hold('r', 'staff'); return a; }, boss: () => foeActor('boss'), bell: () => foeActor('bell'), foreman: () => foeActor('foreman'), king: () => foeActor('king'), matron: () => foeActor('matron'), archivist: () => foeActor('archivist'),
  iria: () => new Actor({ cls: 'hunter', sex: 'f', name: '', style: 1, skin: 3, hair: 1, cloth: 2, hat: true }, { scale: 0.96 }),
  teo: () => { const a = new Actor({ cls: 'warrior', sex: 'm', name: '', style: 1, skin: 2, hair: 4, cloth: 4, hat: false }); a.hold('r', '~maul'); return a; },
  brother: () => { const a = new Actor('Barbarian', { tint: 0xe0ecff, scale: 0.96 }); a.hold('r', 'mug_full'); return a; },
  petra: () => { const a = new Actor('Mage', { tint: 0xb8a8d8, scale: 0.95 }); a.hold('r', '~pick'); return a; }, fresno: () => { const a = new Actor('Barbarian', { tint: 0xb8e0a0, scale: 1.02 }); a.hold('r', 'axe_2handed'); return a; },
  salina: () => { const a = new Actor('Rogue', { tint: 0xa0e0e8, scale: 0.96 }); a.hold('r', 'staff'); return a; }, cosme: () => { const a = new Actor('Mage', { tint: 0xffe8a8, scale: 0.93 }); a.hold('l', 'spellbook_open'); return a; },
  nevia: () => new Actor({ cls: 'hunter', sex: 'f', name: '', style: 1, skin: 1, hair: 5, cloth: 1, hat: true }, { scale: 0.97 }),
  lope: () => { const a = new Actor('Barbarian', { tint: 0xffd8b0, scale: 0.98 }); a.hold('r', '~pick'); return a; },
};
let look: Hero = defaultHero();
const twoHanded = (m: string) => m.startsWith('sword_2') || m === 'axe_2handed' || m === '~pick' || m === '~halberd' || m === '~maul';
export function castNpc(ref: string): Figure {
  if (ref === 'hero') return new Actor(look); if (!ref.startsWith('lost:')) return CAST[ref as Who]!();
  const k = ['marta', 'elias', 'rosaura', 'bruno', 'ines'].indexOf(ref.slice(5)), id = (['Mage', 'Rogue', 'Mage', 'Barbarian', 'Rogue'] as CharId[])[k] ?? 'Rogue';
  return new Actor(id, { tint: [0xffc4d8, 0xc4dcff, 0xe4c8ff, 0xffe0b0, 0xc8fff0][k], scale: 0.92 });
}
/** Oficio de cada vecino: gesto, cada cuántos segundos, cuánto dura y hacia dónde mira. */
const JOBS: Record<string, [string, number, number, number]> = { brasa: ['1H_Melee_Attack_Chop', 1.6, 0.9, -2.5], tomo: ['Use_Item', 6, 1.8, 0.3], agata: ['Interact', 4.5, 1.6, 2.6], lope: ['PickUp', 5.5, 1.3, 0.8], teo: ['2H_Melee_Attack_Chop', 2.9, 1.3, -1.2], iria: ['1H_Ranged_Shoot', 5.2, 1, -0.6], olmo: ['Interact', 5, 1.5, 0.2], debt: ['Spellcasting', 8, 2.2, 0], petra: ['2H_Melee_Attack_Chop', 4.4, 1.5, -0.7], fresno: ['2H_Melee_Attack_Chop', 2.8, 1.2, 0.9], salina: ['Interact', 6, 1.8, 0.4], cosme: ['Interact', 4.8, 1.6, 0.5], nevia: ['Interact', 7, 1.6, -0.6] };
interface Foe { /** Lo que falta por recorrer del último empujón. */ ox?: number; oz?: number; kick?: { a: number; k: number }; y?: number; a: Figure; state: string; x: number; z: number; ring?: T.Sprite; seen: boolean }

export class Stage {
  readonly renderer: T.WebGLRenderer;
  readonly scene = new T.Scene();
  readonly cam = new T.PerspectiveCamera(45, 1, 0.5, 160);
  readonly glass = new Mirror(); readonly lens = new Lens(); get calls() { return this.lens.calls; } get tris() { return this.lens.tris; } readonly bits = new Particles(); readonly arcs = new Arcs();
  hero!: Actor;
  private place?: Place; private room?: Room;
  readonly night = new Dark(); private hemi = new T.HemisphereLight(); private sun = new T.DirectionalLight();
  private foes = new Map<number, Foe>(); private npcs = new Map<number, Figure>(); private zones = new Map<number, ZoneMark>(); private loot = new Map<number, T.Object3D>();
  private flying = new Map<number, T.Object3D>(); private shell?: T.Mesh; private mems = new MemoryView(this.bits, this.arcs); private veiled = false;
  private coins: T.InstancedMesh; private bars: T.InstancedMesh; private blobs: T.InstancedMesh; /** Mancha bajo el héroe: más llena que las demás, porque su propio cuerpo tapa el centro. */ private foot = footprint();
  private pile = new T.Group(); private gearKey = ''; private pileKey = -1;
  private focus = new T.Vector3(); private shake = 0; private time = 0; private dist = 22; private heroState = '';
  private lift = 0; private dim = 1; private carts: { m: T.Object3D; t: number; x: number; z: number; ang: number; len: number }[] = []; private slowT = 0; private slowN = 0; ratio = 2; shaking = true;
  constructor(canvas: HTMLCanvasElement) { simpler();
    this.renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = T.PCFShadowMap; this.renderer.shadowMap.autoUpdate = false;
    this.ratio = Math.min(devicePixelRatio, 1.6);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(1024, 1024); Object.assign(this.sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 }); this.sun.shadow.normalBias = 0.05; this.sun.shadow.intensity = 0.65;
    const coin = piece('mazmorra', 'coin').geo, inst = (g: T.BufferGeometry, m: T.Material, n: number) => { const i = new T.InstancedMesh(g, m, n); i.count = 0; i.frustumCulled = false; this.scene.add(i); return i; };
    prop('mazmorra', 'coin'); this.coins = inst(coin, surface({ map: piece('mazmorra', 'coin').mat.map, tint: false, body: true }), 160); // Material propio: si lo compartiera con las salas, se recalcularía en cada fotograma.
    this.coins.castShadow = false;
    this.bars = inst(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ depthTest: false, transparent: true, fog: false }), 40); this.bars.renderOrder = 9;
    this.scene.add(this.foot); this.cam.layers.enable(GHOSTLY);
    // Las señales aparecen al limpiar la sala: su material se prepara con ella, no en ese momento.
    const sign = emblem('home'); sign.visible = false; this.scene.add(sign);
    this.blobs = inst(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: glowTex, color: 0, transparent: true, opacity: 0.8, depthWrite: false }), 30); this.blobs.renderOrder = 1;
    this.scene.add(this.mems.group, this.hemi, this.sun, this.sun.target, this.bits.points, this.arcs.group, this.night.group); for (const l of [this.hemi, this.sun]) l.layers.enable(SHINY); this.scene.fog = new T.Fog(0, 20, 50);
    addEventListener('resize', () => this.resize()); this.resize();
  }
  resize() {
    const w = innerWidth, h = innerHeight; this.renderer.setPixelRatio(this.ratio); this.renderer.setSize(w, h, false); AIR.px.value = h * this.ratio / 2; this.night.least.value = 7 * this.ratio; this.glass.resize(w * 0.42, h * 0.42); this.lens.resize(w * this.ratio, h * this.ratio, this.renderer); this.cam.aspect = w / h; this.dist = (w < h ? 25 : 19.5) * (this.room?.type === 'village' ? 1.1 : 1); this.cam.updateProjectionMatrix();
  }
  start(h: Hero | null) { this.dress(h ?? look); }
  /** Cambia el personaje entero: clase, sexo, peinado y colores. */
  dress(h: Hero, wear: Wear = {}) { look = { ...h }; this.dressed = JSON.stringify(wear); const old = this.hero; this.hero = new Actor(look, { wear }); if (old) { this.hero.root.position.copy(old.root.position); this.hero.root.rotation.copy(old.root.rotation); this.hero.root.visible = old.root.visible; old.dispose(); } this.hero.ghost(); (this.studio?.scene ?? this.scene).add(reflectable(this.hero.root)); this.pile.renderOrder = 1; this.hero.bones.get('chest')!.add(this.pile); this.gearKey = ''; }
  private dressed = '{}'; private icons = new Map<string, string>();
  /** Icono de un objeto. Se pinta una vez y se guarda. */
  icon(base: string, p: Profile, paint = true): string {
    const b = baseOf(base), h = p.hero ?? look, key = b.slot === 'armor' ? base + JSON.stringify(h) : base, hit = this.icons.get(key); if (hit || !paint) return hit ?? '';
    const out = drawIcon(this.renderer, base, h); if (this.icons.size > 120) this.icons.clear(); this.icons.set(key, out); return out;
  }
  private studio?: { scene: T.Scene; cam: T.PerspectiveCamera; spin: number };
  get inStudio() { return !!this.studio; }
  /** Escaparate de la creación: el héroe de frente, con la interfaz debajo o al lado. */
  openStudio() {
    if (this.studio) return; const s = new T.Scene(); s.background = new T.Color(0x1d1830); s.fog = new T.Fog(0x1d1830, 13, 22); const key = new T.DirectionalLight(0xfff0dd, 2.4); key.position.set(3, 5, 6); const back = new T.PointLight(0xffa04a, 30, 12); back.position.set(-2.4, 3, -1.6); s.add(new T.HemisphereLight(0xdfe6ff, 0x4a3a5c, 1.7), key, back);
    for (const x of [-12, -8, -4, 0, 4, 8, 12]) for (const z of [-2, 2]) { const f = prop('mazmorra', 'floor_tile_large'); f.position.set(x, 0, z); s.add(f); } for (const x of [-12, -8, -4, 0, 4, 8, 12]) { const w = prop('mazmorra', x ? 'wall' : 'wall_pillar'); w.position.set(x, 0, -3.4); s.add(w); } for (const x of [-2.3, 2.3]) { const p = prop('mazmorra', 'torch_mounted'); p.position.set(x, 2, -2.85); s.add(p); const g = glow(0xff9a3c, 2.2, 0.7); g.position.set(x, 2.6, -2.5); s.add(g); }
    this.studio = { scene: s, cam: new T.PerspectiveCamera(30, 1, 0.1, 40), spin: 0.3 }; s.add(this.hero.root); this.hero.root.position.set(0, 0.02, 0); this.hero.root.visible = true; this.pile.visible = false;
  }
  closeStudio() { if (!this.studio) return; if (this.room) this.lens.grade(this.tone); this.studio = undefined; this.pile.visible = true; this.scene.add(this.hero.root); this.gearKey = ''; }
  private played = 0; private changing = false;
  /** Con la partida ya en marcha, prepara de fondo el aspecto completo y lo cambia al estar listo: así abrir el juego no tarda más. */
  finish(dt: number) {
    if (this.changing) this.changing = enrich();
    if (this.ready || (this.played += dt) < 1.5) return; this.ready = true; void this.ripen().catch(() => {}).then(() => { richer(); this.changing = true; });
  }
  /** De uno en uno: preparar las seis variantes a la vez ocupa el procesador y el juego da tirones. Solo es completo lo que se pide entre `richer` y `simpler`. */
  private async ripen() { for (const o of [...samples().children]) { richer(); const done = this.lens.ready(this.renderer, o, this.cam, this.scene); simpler(); await done; } }
  private film?: Film; private filmS = 4;
  get inFilm() { return !!this.film; }
  /** Cinemática: ocupa la pantalla entera mientras el juego espera. */
  openFilm() { this.film ??= new Film(); this.lens.grade(GRADES.crypt); this.lens.prepare(this.renderer, this.film.scene, this.film.cam); }
  cut(k: number, seconds: number) { this.film?.show(k); this.filmS = seconds; }
  closeFilm() { this.film?.dispose(); this.film = undefined; if (this.room) this.lens.grade(this.tone); }
  renderFilm(dt: number) { const f = this.film!; f.update(dt, this.filmS, innerWidth, innerHeight); this.lens.render(this.renderer, f.scene, f.cam); }
  hold(weapon: string) { const w = baseOf(weapon).weapon!; this.hero.hold('r', w.model); this.hero.hold('l', w.shield); }
  pose(weapon: string) { this.hold(weapon); this.hero.play('Cheer', { once: true, again: true, speed: 1.1 }); }
  turn(a: number) { if (this.studio) this.studio.spin += a; }
  renderStudio(dt: number) {
    const s = this.studio!, w = innerWidth, h = innerHeight, wide = w > h, H = this.hero; if (!H.busy) H.stand(); H.update(dt); H.root.rotation.y = s.spin + Math.sin((this.time += dt) * 0.7) * 0.12;
    // Se deja libre la zona que ocupa el panel: abajo en vertical, a la derecha en horizontal.
    s.cam.aspect = w / h; s.cam.position.set(0, 1.75, wide ? 7.6 : 12); s.cam.lookAt(0, wide ? 1.3 : 1.35, 0); s.cam.setViewOffset(w, h, wide ? w * 0.22 : 0, wide ? 0 : h * 0.27, w, h); this.lens.grade(); this.lens.render(this.renderer, s.scene, s.cam);
  }

  private shots = new Map<string, { face: string; body: string }>();
  /** Retrato del héroe tal como va vestido: la cara para el marcador y de cuerpo entero para las ventanas. */
  shot(p: Profile): { face: string; body: string } {
    const h = p.hero ?? look, key = [JSON.stringify(h), p.gear.weapon.base, JSON.stringify(wearOf(p)), p.gear.armor.base].join(), hit = this.shots.get(key); if (hit) return hit;
    const a = new Actor(h, { wear: wearOf(p) }), s = new T.Scene(), c = document.createElement('canvas'), x = c.getContext('2d')!; this.wear(a, p); a.stand(twoHanded(baseOf(p.gear.weapon.base).weapon!.model)); a.root.scale.setScalar(1); a.root.rotation.y = 0.35; a.update(0.4); s.add(plain(a.root));
    const key1 = new T.DirectionalLight(0xfff0dd, 2.6); key1.position.set(2, 3, 4); s.add(new T.HemisphereLight(0xffffff, 0x665577, 2), key1); s.background = new T.Color(0x35517c); this.renderer.setPixelRatio(2);
    const take = (w: number, hh: number, fov: number, y: number, dx = 0) => { const cam = new T.PerspectiveCamera(fov, w / hh, 0.1, 30); cam.position.set(dx, y + 0.15, 5.2); cam.lookAt(dx, y, 0); c.width = w; c.height = hh; this.renderer.setSize(w, hh, false); this.renderer.render(s, cam); x.drawImage(this.renderer.domElement, 0, 0, w, hh); return c.toDataURL('image/webp', 0.88); };
    const out = { face: take(144, 144, 26, 1.75), body: take(264, 336, 34, 1.2, -0.16) }; a.dispose(); this.resize(); if (this.shots.size > 30) this.shots.clear(); this.shots.set(key, out); return out;
  }
  /** El héroe de verdad, en reposo, pintado en el lienzo de una ventana. Usa la misma gráfica que el juego, que mientras tanto descansa. */
  model(out: HTMLCanvasElement, p: Profile, still: boolean): Model {
    const s = new T.Scene(), x = out.getContext('2d')!, r = this.renderer, sun = new T.DirectionalLight(0xfff0dd, 2.6), rim = new T.DirectionalLight(0xffc98a, 1.4), cam = new T.PerspectiveCamera(34, 1, 0.1, 30); sun.position.set(2, 3, 4); rim.position.set(-3, 2, -3); s.add(new T.HemisphereLight(0xffffff, 0x665577, 2), sun, rim); s.background = new T.Color(0x35517c);
    const base = new T.Mesh(new T.CylinderGeometry(0.95, 1.05, 0.12, 40), new T.MeshStandardMaterial({ color: 0x2c3040, roughness: 0.9 })), ring = new T.Mesh(new T.TorusGeometry(0.97, 0.025, 8, 48), new T.MeshStandardMaterial({ color: 0xd9a550, emissive: 0x7a5420, roughness: 0.5 })); base.position.y = -0.07; ring.position.y = -0.01; ring.rotation.x = Math.PI / 2; s.add(base, ring);
    let a: Actor | undefined, spin = 0.35, was = 0, over = false, dirty = true, seen = '';
    const wear = (q: Profile) => { const key = JSON.stringify([q.hero ?? look, wearOf(q), q.gear.weapon, q.gear.armor.base]); if (key === seen) return; seen = key; if (a) { s.remove(a.root); a.dispose(); } a = new Actor(q.hero ?? look, { wear: wearOf(q) }); this.wear(a, q); a.stand(twoHanded(baseOf(q.gear.weapon.base).weapon!.model)); a.root.scale.setScalar(1); a.update(0.4); s.add(plain(a.root)); dirty = true; };
    const stop = () => { if (over) return; over = true; removeEventListener('resize', wait); a?.dispose(); for (const m of [base, ring]) { m.geometry.dispose(); m.material.dispose(); } this.resize(); };
    const draw = (t: number) => {
      if (over) return; if (!out.isConnected) return stop(); requestAnimationFrame(draw); if (t - was < 30 || still && !dirty) return; const dt = Math.min(0.1, (t - was) / 1000); was = t;
      const d = Math.min(2, devicePixelRatio), w = Math.round(out.clientWidth * d), h = Math.round(out.clientHeight * d); if (!w || !h) return; if (out.width !== w || out.height !== h) { out.width = w; out.height = h; }
      if (r.domElement.width !== w || r.domElement.height !== h) { r.setPixelRatio(1); r.setSize(w, h, false); } dirty = false; if (!still) a!.update(dt); a!.root.rotation.y = spin; const far = 5.2 * Math.max(1, 0.74 / (w / h)); cam.aspect = w / h; cam.position.set(0, 1.35, far); cam.lookAt(0, 1.16, 0); cam.updateProjectionMatrix(); r.render(s, cam); x.drawImage(r.domElement, 0, 0, w, h); out.dataset.on = '1';
    };
    /** Al girar la pantalla, primero se rehace la foto del fondo. */ const wait = () => { was = performance.now() + 300; dirty = true; }; addEventListener('resize', wait);
    wear(p); requestAnimationFrame(draw); return { wear, turn: n => { spin += n; dirty = true; }, stop, get angle() { return spin; } };
  }
  /** Retratos sacados de las propias figuras 3D: siempre coinciden con el juego. */
  portraits(have: Record<string, string>, guide?: Who): Record<string, string> {
    const all = [...(guide ? [[guide as string, { petra: 0x4a3f6a, fresno: 0x3f6a35, salina: 0x1f5f6a, cosme: 0x8a6a2a, nevia: 0x4a5f8a }[guide as 'petra'], ({ petra: 'Mage', fresno: 'Barbarian', salina: 'Rogue', cosme: 'Mage', nevia: 'Rogue_Hooded' } as const)[guide as 'petra']] as const] : []), ['brasa', 0x8a3f26, 'Rogue'], ['tomo', 0x8a6420, 'Barbarian'], ['agata', 0x2f6b45, 'Mage'], ['debt', 0x3c2a63, 'Rogue_Hooded'], ['ferran', 0x4a4a58, 'Skeleton_Minion'], ['boss', 0x7a4412, 'Skeleton_Warrior'], ['bell', 0x1f5a58, 'Skeleton_Mage'], ['foreman', 0x5a3a20, 'Skeleton_Warrior'], ['lope', 0x5a4a30, 'Barbarian'], ['brother', 0x6a5a30, 'Barbarian'], ['king', 0x4a2a5a, 'Skeleton_Warrior'], ['iria', 0x3f6a30, 'Mage'], ['teo', 0x7a6236, 'Barbarian'], ['matron', 0x4a2a3a, 'Knight'], ['archivist', 0x6a4a28, 'Knight']] as const, todo = all.filter(([w, , c]) => !have[w] && loaded(c)); if (!todo.length) return have;
    const out: Record<string, string> = { ...have }, s = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 0.1, 30), c = document.createElement('canvas'); c.width = c.height = 144;
    const key = new T.DirectionalLight(0xfff0dd, 2.6); key.position.set(2, 3, 4); s.add(new T.HemisphereLight(0xffffff, 0x665577, 2), key); this.renderer.setPixelRatio(2); this.renderer.setSize(144, 144, false);
    for (const [who, bg] of todo) {
      const a = castNpc(who); if (a instanceof Beast) a.portrait(); else a.root.scale.setScalar(1); a.root.rotation.y = 0.35; a.update(0.4); s.background = new T.Color(bg); s.add(plain(a.root)); const y = 1.75; cam.position.set(0, y + 0.15, 5.2); cam.lookAt(0, y, 0);
      this.renderer.render(s, cam); c.getContext('2d')!.drawImage(this.renderer.domElement, 0, 0, 144, 144); out[who] = c.toDataURL('image/webp', 0.85); a.dispose();
    }
    this.resize(); return out;
  }

  /** Retratos del bestiario: se pintan la primera vez que se abre. */
  private mugs = new Map<EnemyKind, string>();
  mug(kind: EnemyKind): string {
    const had = this.mugs.get(kind); if (had || kind === 'debt') return had ?? '';
    const s = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 0.1, 30), c = document.createElement('canvas'), key = new T.DirectionalLight(0xfff0dd, 2.6), a = foeActor(kind); c.width = c.height = 144; key.position.set(2, 3, 4); s.add(new T.HemisphereLight(0xffffff, 0x665577, 2), key, plain(a.root)); s.background = new T.Color(0x33284a);
    const aura = a.root.getObjectByName('aura'); if (aura) aura.visible = false; if (a instanceof Beast) a.portrait(); else a.root.scale.setScalar(1); a.root.rotation.y = 0.4; a.update(0.4); cam.position.set(0, 1.6, 6); cam.lookAt(0, 1.3, 0);
    this.renderer.setPixelRatio(2); this.renderer.setSize(144, 144, false); this.renderer.render(s, cam); c.getContext('2d')!.drawImage(this.renderer.domElement, 0, 0, 144, 144); a.dispose(); this.resize(); const out = c.toDataURL('image/webp', 0.85); this.mugs.set(kind, out); return out;
  }

  /** Hora y tiempo de lo que se está viendo. `forced` los fija, para comparar capturas. */
  /** Vuelve a vestir y a montar el sitio con las capas que haya encendidas. */
  relayer(p: Profile) { if (!this.room || this.studio) return; this.dress(look, wearOf(p)); this.heroState = ''; this.enter(this.room, p); }
  climate: Climate = { hour: 'day', weather: 'clear' }; forced?: Climate; private tone?: Grade; private critters?: (t: number, dt: number) => void;
  private now(room: Room): Climate { if (this.forced) return this.forced; if (room.run?.prologue) return { hour: 'day', weather: 'clear' }; const place = room.type === 'village' ? 'village' : room.place === 'forest' || room.place === 'ruins' ? room.place : undefined; return { hour: hourOf(new Date().getHours()), weather: place ? weatherOf(place, place === 'village' ? villageSlot(Date.now()) : room.run!.seed) : 'clear' }; }
  /** Destello del héroe al recordar algo. */
  recall() { const h = this.room?.hero; if (h) this.mems.recall(h.x, h.z, false); }
  enter(room: Room, p: Profile) {
    this.mems.clear();
    this.leave(); this.room = room; this.calm = 2; this.slowT = this.slowN = this.first = 0; this.resize(); const pl = this.place = room.region ? trail(room, p) : room.type === 'village' ? village(room, p) : dungeon(room); this.scene.add(pl.group);
    const spot = room.region ?? (room.type === 'village' ? 'village' : room.place); this.climate = this.now(room); this.tone = dress(pl, this.climate, spot, layer('color') && room.type === 'boss' ? bossTone(DEEP[spot]) : layer('color') ? DEEP[spot] : GRADES[spot], [room.hw, room.hd]); { const f = fauna(room, room.run ? room.run.seed + room.run.depth : 3, (x, z) => room.region ? 0 : room.type === 'village' ? groundAt(x, z) : room.tide?.onDeck(x, z) ? DECK : 0); if (f) pl.group.add(f.mesh); this.critters = f?.tick; }
    this.scene.background = new T.Color(pl.bg); const f = this.scene.fog as T.Fog; f.color.set(pl.bg); f.near = pl.fog[0]; f.far = pl.fog[1];
    this.hemi.color.set(pl.hemi[0]); this.hemi.groundColor.set(pl.hemi[1]); this.hemi.intensity = pl.hemi[2]; this.sun.color.set(pl.sun[0]); this.sun.intensity = pl.sun[1]; LAMPS.lampHue.value[0].set(pl.hero[0]); LAMPS.lampAt.value[0].w = pl.hero[1]; LAMPS.hall.value.set(room.hw, -room.hd, room.type === 'village' ? 0 : pl.sky?.[0] ? 0.16 : 0.5); AIR.cloud.value = pl.sky?.[0] ?? 0; this.layered(room); this.lens.grade(this.tone); 
    for (const u of room.uses) { const who = u.kind === 'npc' ? u.ref! : u.kind === 'ferran' ? u.ref ?? 'ferran' : u.kind === 'merchant' ? 'debt' : u.kind === 'shop' ? 'olmo' : ''; if (who) { const a = castNpc(who); a.root.position.set(u.x, 0, u.z); this.scene.add(reflectable(a.root)); this.npcs.set(u.id, a); if (who === 'ferran') a.play('Interact', { speed: 0.6 }); } }
    this.hero.play('Idle', { again: true }); this.heroState = ''; this.focus.set(room.hero.x, 0, room.hero.z); this.gear(p, true);
    // Al final, con el héroe ya vestido: si se cambia después, lo preparado se tira.
    this.lens.prepare(this.renderer, this.scene, this.cam);
  }
  private leave() {
    for (const f of this.foes.values()) f.a.dispose(); for (const n of this.npcs.values()) n.dispose(); for (const z of this.zones.values()) z.dispose(); for (const l of this.loot.values()) l.removeFromParent(); for (const m of this.flying.values()) m.removeFromParent();
    for (const c of this.carts.splice(0)) c.m.removeFromParent(); this.lift = 0; this.dim = 1;
    this.flying.clear(); this.tasks.clear(); this.foes.clear(); this.npcs.clear(); this.zones.clear(); this.loot.clear();
    if (this.place) { this.place.group.removeFromParent(); this.place.group.traverse(o => { const m = o as T.Mesh; if (m.userData.own) m.geometry.dispose(); }); }
  }
  /** El arma, el escudo y la armadura equipados se ven en el personaje. */
  gear(p: Profile, force = false) {
    const g = p.gear, key = [g.weapon.uid, g.weapon.plus, g.armor.uid, g.helm?.uid, g.boots?.uid, JSON.stringify(wearOf(p))].join(); if (key === this.gearKey && !force) return; this.gearKey = key;
    const wear = wearOf(p); if (JSON.stringify(wear) !== this.dressed) { this.dress(look, wear); this.heroState = ''; this.gearKey = key; }
    this.wear(this.hero, p);
  }
  /** Una sola forma de vestir al héroe: mundo, HUD y ventanas salen iguales. */
  private wear(a: Actor, p: Profile) {
    const g = p.gear, w = baseOf(g.weapon.base).weapon!; a.hold('r', w.model, 'armas', 1, g.weapon); a.hold('l', w.shield, 'armas', 1, g.weapon); a.finish(g);
    a.tint({ mail: 0xffffff, plate: 0xffe2b0, leather: 0xd8f0c8, leadheart: 0xb9a8d8, lastlight: 0xfff0c8, siege: 0xb8c0d0, wolf: 0xe0cdb8, gilded: 0xffe6a8, oath: 0xfff4dc, stargown: 0xa8b4ff, frostmantle: 0xd4f0ff, lastwinter: 0xffffff, emberrobe: 0xffb898, shade: 0x9c90c0, moonless: 0x7a7296, scales: 0xb8ecd4, scout: 0xf0d8b0 }[g.armor.base] ?? 0xffffff);
  }

  event(e: Ev) {
    const h = this.room!.hero, foe = (id: number) => this.foes.get(id);
    switch (e.t) {
      case 'hit': { const f = foe(e.id); if (f) { f.a.flash = 1; if (layer('physics')) { f.kick = { a: Math.atan2(e.x - h.x, e.z - h.z), k: this.room!.brawn * (e.crit ? 1.35 : 1) }; if (f.a instanceof Actor) f.a.jerk(f.kick.a, 0.42 * f.kick.k); } } this.bits.burst(e.x, 1.2, e.z, e.crit ? 0xffd040 : 0xfff2d8, e.crit ? 14 : 7, 4, { dir: Math.atan2(e.x - h.x, e.z - h.z), fan: e.crit ? 2.4 : 1.7, size: e.crit ? 0.7 : 0.5 }); if (layer('sparks')) this.bits.burst(e.x, 1.1, e.z, e.crit ? 0xffa030 : 0x8a7a68, 1, 0.2, { size: 2.4, swell: 1, grav: 0, up: 0.2, life: 0.18 }); if (e.crit) this.jolt(0.16); break; }
      case 'block': this.bits.burst(e.x, 1.2, e.z, 0x9fc8ff, 10, 4, { dir: Math.atan2(h.x - e.x, h.z - e.z), fan: 2, size: 0.45 }); break;
      case 'hurt': this.hero.flash = 1; if (layer('physics')) this.hero.jerk(e.a ?? h.face + Math.PI, 0.3 + Math.min(0.6, e.n / 45)); this.jolt(0.42); this.bits.burst(h.x, 1.2, h.z, 0xff4030, 14, 4); break;
      case 'guarded': this.bits.burst(h.x, 1.2, h.z, 0x9fd8ff, 20, 5); break;
      case 'die': this.bits.burst(e.x, 1, e.z, isBoss(e.kind) ? 0xffc030 : 0xb8f0ff, isBoss(e.kind) ? 60 : 16, isBoss(e.kind) ? 8 : 3.5, { life: 0.8 }); if (isBoss(e.kind)) this.jolt(1); if (layer('sparks')) { this.bits.burst(e.x, 0.25, e.z, 0x5a5466, 7, 1.6, { size: 1.9, swell: 1.4, grav: 0, up: 0.5, life: 0.7 }); this.bits.burst(e.x, 0.7, e.z, 0x9fe0ff, 5, 0.35, { size: 0.55, grav: -1.6, up: 1.2, life: 1.1 }); } break;
      case 'swing': this.swing(); break;
      case 'cast': { const [n, dur] = GESTURE[e.id]; this.hero.play(n, { once: true, dur, fade: 0.05, again: true }); if (e.id === 'charge') this.bits.burst(h.x, 0.4, h.z, 0xffd9a0, 16, 3); break; }
      case 'skill': { const c = HUE[e.id]; if (e.r) this.arcs.add(e.x, e.z, 0, e.r, 6.283, c, e.id === 'nova' ? 0.55 : 0.35, 0.2); if (e.id === 'meteor' || e.id === 'nova' || e.id === 'blink') this.bits.burst(e.x, 0.8, e.z, c, 34, e.r * 2.2, { life: 0.6 }); if (e.id === 'blink') this.bits.burst(h.x, 1, h.z, c, 18, 3); if (e.r) this.jolt(e.id === 'meteor' ? 0.45 : 0.2); break; }
      case 'burst': { const c = SHOT[e.look === 'trap' ? 'bolt' : e.look]; this.arcs.add(e.x, e.z, 0, e.r, 6.283, c, 0.26, 0.15); this.bits.burst(e.x, 0.9, e.z, c, e.look === 'trap' ? 30 : 12, e.r * 2); if (e.look === 'trap') this.jolt(0.35); break; }
      case 'fizzle': this.bits.burst(e.x, 1.1, e.z, SHOT[e.look], 4, 2, { life: 0.25 }); break;
      case 'ward': this.arcs.add(e.x, e.z, 0, 1.7, 6.283, 0xffd166, 0.25, 0.3); this.bits.burst(e.x, 1.2, e.z, 0xffd166, 14, 5); break;
      case 'ult': { const c = { quake: 0xffb52e, stars: 0xc9a6ff, storm: 0xbfffa0 }[e.id]; this.hero.play(e.id === 'quake' ? '2H_Melee_Attack_Chop' : e.id === 'stars' ? 'Spellcast_Raise' : '2H_Ranged_Shoot', { once: true, dur: 0.7, fade: 0.05, again: true }); this.arcs.add(h.x, h.z, 0, 3, 6.283, c, 0.6, 1.4, 0.3); this.bits.burst(h.x, 0.6, h.z, c, 70, 5, { up: 11, life: 1 }); this.jolt(0.6); break; }
      case 'wave': this.arcs.add(e.x, e.z, 0, e.r, 6.283, 0xffb52e, 0.5, 0.25, 0.25); this.arcs.add(e.x, e.z, 0, e.r * 0.7, 6.283, 0xfff0c0, 0.35, 0.4, 0.4); for (let k = 0; k < 10; k++) this.bits.burst(e.x + Math.sin(k * 0.628) * e.r * 0.8, 0.2, e.z + Math.cos(k * 0.628) * e.r * 0.8, 0xffc070, 4, 1.6, { up: 7 }); this.jolt(0.55); break;
      case 'ready': this.bits.burst(h.x, 0.4, h.z, 0xffb52e, 24, 2, { up: 6 }); break;
      case 'phoenix': this.arcs.add(h.x, h.z, 0, 3, 6.283, 0xff7a30, 0.7, 0.8, 0.4); this.bits.burst(h.x, 0.6, h.z, 0xff7a30, 70, 5, { up: 9, life: 1 }); this.jolt(0.5); break;
      case 'noise': for (const [r, t] of [[1.6, 0.5], [3, 0.8]] as const) this.arcs.add(h.x, h.z, 0, r, 6.283, 0xffd060, t, 0.07, 0.6); this.arcs.add(e.x, e.z, 0, 1.4, 6.283, 0xff5a3c, 0.8, 0.12, 0.4); this.bits.burst(e.x, 0.5, e.z, 0xff7a50, 14, 3, { up: 3 }); break;
      case 'stash': this.bits.burst(e.u.x, 0.5, e.u.z, 0xffd34d, 12, 2.2, { up: 3 }); break;
      case 'bag': this.arcs.add(e.x, e.z, 0, 1.6, 6.283, 0xffd34d, 0.45, 0.1, 0.4); this.bits.burst(e.x, 0.6, e.z, 0xffd34d, 26, 3.4, { up: 5 }); break;
      case 'dodge': this.bits.burst(h.x, 0.25, h.z, layer('sparks') ? 0x6f6880 : 0xcfc4e8, 8, 2, { grav: 1, up: 0.8, size: 1.7, swell: 0.9, dir: Math.atan2(-h.dx, -h.dz), fan: 1.6 }); break;
      case 'boom': this.arcs.add(e.x, e.z, 0, e.r, 6.283, 0xffa040, 0.4, 0.3); this.bits.burst(e.x, 1, e.z, 0xffa040, 24, 7); this.jolt(0.35); break;
      case 'land': this.arcs.add(e.x, e.z, 0, e.r, 6.283, 0xff7a50, 0.25, 0.12, 0.15); this.bits.burst(e.x, 0.3, e.z, 0xffb080, 8, 3); if (e.r > 2.5) this.jolt(0.4); break;
      case 'arrow': for (let k = 1; k < e.len; k++) this.bits.burst(e.x + Math.sin(e.ang) * k, 1, e.z + Math.cos(e.ang) * k, 0xffe0a0, 1, 0.8, { life: 0.35, grav: 0, up: 0.3 }); break;
      case 'cart': { const m = prop('armas', '~cart', 1); m.castShadow = true; this.scene.add(m); this.carts.push({ m, t: 0, x: e.x, z: e.z, ang: e.ang, len: e.len }); this.jolt(0.3); break; }
      case 'tide': if (e.phase === 'rise') { this.jolt(0.35); for (let k = -4; k <= 4; k++) this.bits.burst(k * 1.4, 0.2, h.z - 3 + (k % 3) * 2, 0x9fe8f0, 5, 2.5, { up: 4 }); } break;
      case 'douse': this.bits.burst(e.x, 0.4, e.z, 0xbfe8f0, 16, 2, { up: 4 }); break;
      case 'emerge': this.bits.burst(e.x, 0.3, e.z, 0x7fe8d8, 30, 3.5, { up: 7 }); break;
      case 'crackdeck': this.jolt(0.5); this.bits.burst(e.x, 0.4, e.z, 0xc89060, 20, 4, { up: 4 }); break;
      case 'sink': this.jolt(0.6); this.bits.burst(e.x, 0.4, e.z, 0xc89060, 40, 5, { up: 7, life: 0.9 }); break;
      case 'surge': this.jolt(0.9); for (let k = 0; k < 14; k++) this.bits.burst((k % 5 - 2) * 3, 0.3, (Math.floor(k / 5) - 1) * 5, 0xbff4ff, 8, 5, { up: 8 }); break;
      case 'lamp': this.bits.burst(e.x, 1.6, e.z, 0xffc060, 26, 4, { up: 5, life: 0.8 }); this.arcs.add(e.x, e.z, 0, 4.5, 6.283, 0xffd890, 0.5, 0.2, 0.2); break;
      case 'woke': { const f = foe(e.id); if (f) { this.bits.burst(f.x, 1.6, f.z, 0xff6040, 26, 5, { up: 5 }); this.arcs.add(f.x, f.z, 0, 2.6, 6.283, 0xff6040, 0.4, 0.4); } this.jolt(0.5); break; }
      case 'toll': if (e.phase === 'on') { this.jolt(0.25); for (const s of this.room!.tax!.lit) this.bits.burst(s.x, 0.2, s.z, 0xffc83c, 8, 2.4, { up: 4 }); } break;
      case 'tribute': this.bits.burst(h.x, 0.6, h.z, 0xffc83c, 8, 2.5, { up: 5 }); this.bits.burst(e.x, 1.2, e.z, 0x70ff90, 10, 2, { up: 4 }); break;
      case 'immune': this.bits.burst(e.x, 1.3, e.z, 0xffe08a, 6, 3); break;
      case 'steal': { const f = foe(e.id); this.bits.burst(h.x, 1.3, h.z, 0xff80d0, 24, 4, { up: 4 }); if (f) this.arcs.add(f.x, f.z, 0, 1.6, 6.283, 0xff80d0, 0.4, 0.4); this.jolt(0.35); break; }
      case 'restore': this.bits.burst(e.x, 1, e.z, 0xffd98a, 34, 4, { up: 6 }); this.arcs.add(e.x, e.z, 0, 2, 6.283, 0xffd98a, 0.5, 0.5); break;
      case 'dark': this.bits.burst(h.x, 2, h.z, e.on ? 0x5a70c0 : 0xffd98a, 40, 6, { life: 0.9 }); break;
      case 'flash': this.arcs.add(e.x, e.z, 0, 3.2, 6.283, 0xffe08a, 0.4, 0.3); this.bits.burst(e.x, 1.2, e.z, 0xfff0b0, 30, 6); break;
      case 'cut': this.bits.burst(e.x, 0.5, e.z, 0x9ade60, 14, e.r * 2.4, { up: 4 }); break;
      case 'prick': this.bits.burst(h.x, 0.5, h.z, 0xff6050, 5, 1.6); break;
      case 'crash': this.jolt(0.8); this.bits.burst(e.x, 1.2, e.z, 0xd8b078, 40, 6, { up: 6 }); this.arcs.add(e.x, e.z, 0, 2.6, 6.283, 0xffd98a, 0.45, 0.4); break;
      case 'bounce': this.bits.burst(e.x, 0.7, e.z, 0xffb0d0, 8, 3); this.jolt(0.12); break;
      case 'vanish': this.bits.burst(e.x, 1.2, e.z, 0x80f0ff, 24, 3, { up: 5 }); this.bits.burst(e.tx, 1.2, e.tz, 0x80f0ff, 16, 2, { up: 4 }); break;
      case 'burn': this.bits.burst(e.x, 1, e.z, 0xffa030, 14, 3, { up: 5 }); break;
      case 'sun': if (e.phase === 'sweep') { this.jolt(0.35); this.bits.burst(0, this.room!.type === 'boss' ? 2.2 : 4.4, 0, 0xffd060, 40, 5); } break;
      case 'topple': this.jolt(0.9); this.bits.burst(e.x, 0.8, e.z, 0xe8d0a0, 46, 6, { up: 6, life: 0.9 }); break;
      case 'spikes': if (e.phase === 'up') for (const c of this.room!.spikes!.cells) if (c.g === this.room!.spikes!.turn) this.bits.burst(c.x, 0.3, c.z, 0xd0d8f0, 6, 1.8, { up: 4 }); break;
      case 'mend': this.bits.burst(h.x, 0.5, h.z, 0x90ffa0, 28, 2.6, { up: 3.4, grav: layer('sparks') ? -0.6 : 7, size: 1, life: layer('sparks') ? 0.9 : 0.5 }); break;
      case 'phase': { const b = this.room!.boss; if (b) { this.arcs.add(b.x, b.z, 0, 4, 6.283, 0xff7a30, 0.7, 0.9, 0.3); this.bits.burst(b.x, 1.6, b.z, 0xff7a30, 50, 7, { up: 7, life: 0.9 }); } this.jolt(0.8); break; }
      case 'raised': this.bits.burst(e.x, 0.3, e.z, 0x9a5cff, 26, 2.5, { up: 7 }); break;
      case 'mimic': this.jolt(0.5); break;
      case 'pick': this.bits.burst(h.x, 1.3, h.z, e.kind === 'heart' ? 0x70ff90 : e.kind === 'iron' ? 0xc0d0e8 : 0xffd050, e.kind === 'coin' ? 3 : 14, 2, { up: 4 }); break;
      case 'level': this.arcs.add(h.x, h.z, 0, 2.4, 6.283, 0xffe080, 0.9, 1, 0.3); this.bits.burst(h.x, 0.4, h.z, 0xffe080, 50, 3, { up: 9, life: 1.1 }); break;
      case 'lured': { const f = this.room!.enemies.find(o => o.id === e.id); if (f) { this.arcs.add(f.x, f.z, 0, 2.2, 6.283, 0xffb52e, 0.8, 0.8, 0.2); this.bits.burst(f.x, 0.5, f.z, 0xffb52e, 30, 4, { up: 6 }); } break; }
      case 'potion': this.sip = 0.7; this.bits.burst(h.x, 0.6, h.z, 0x70ff90, 26, 2, { up: 6, life: 0.8 }); break;
      case 'goldbreak': { const b = this.room!.boss; if (b) this.bits.burst(b.x, 2, b.z, 0xffc030, 60, 8, { up: 7, life: 1 }); this.jolt(0.8); break; }
      case 'open': { const m = this.place!.marks.get(e.u.id); if (m) m.traverse(o => { if ((o as T.Sprite).isSprite) o.visible = false; }); this.bits.burst(e.u.x, 1, e.u.z, 0xffd050, 30, 3.5, { up: 6 }); break; }
      case 'mem': this.mems.event(e); if (['rift', 'chime', 'hook', 'howl'].includes(e.id)) this.jolt(e.id === 'rift' ? 0.45 : 0.25); break;
      case 'memory': this.mems.recall(h.x, h.z, e.learned); break;
      case 'caught': this.bits.burst(e.x, 1, e.z, 0xffc870, 18, 3, { up: 4 }); break;
      case 'saved': this.bits.burst(h.x, 1, h.z, 0xffffff, 50, 6); this.jolt(0.6); break;
      default: break;
    }
  }
  private swing() {
    const h = this.room!.hero, w = baseOf(this.weapon!).weapon!, two = twoHanded(w.model); this.heavy = !w.shot && w.dmg >= 20 ? w.hitAt + 0.12 : 0;
    if (w.shot) { this.hero.play(w.model === 'crossbow_2handed' ? '2H_Ranged_Shoot' : w.model === 'crossbow_1handed' ? '1H_Ranged_Shoot' : w.model === 'dagger' || w.model === '~fang' || w.model === '~harpoon' || w.model === '~quill' || w.model === '~disc' ? 'Throw' : 'Spellcast_Shoot', { once: true, dur: w.dur * 1.1, fade: 0.05, again: true }); return; }
    const n = two ? ['2H_Melee_Attack_Slice', '2H_Melee_Attack_Slice', '2H_Melee_Attack_Chop'] : ['1H_Melee_Attack_Slice_Diagonal', '1H_Melee_Attack_Slice_Horizontal', '1H_Melee_Attack_Chop'];
    this.hero.play(n[h.combo], { once: true, dur: w.dur * 1.15, fade: 0.05, again: true });
    setTimeout(() => this.arcs.add(h.x, h.z, h.face, w.range + 0.35, w.arc, two ? 0xffd9a0 : 0xe8f4ff, 0.18), w.hitAt * 700);
  }
  weapon = 'sword';
  /** Lo que las capas de relieve, sombra y niebla necesitan saber de la sala. */
  private layered(room: Room) {
    const run = room.run, s = ((run?.seed ?? 77) * 31 + (run?.depth ?? 0) * 7) >>> 0, on = layer('relief'), doors = room.type === 'village' || room.type === 'boss' ? [] : (run?.next.length ?? 0) === 1 ? [0, 0] : [-3.5, 3.5];
    MIST.vary.value.set(on ? s % 97 * 0.37 : 0, on ? s % 89 * 0.41 : 0, on ? 1 : 0); MIST.ways.value.set(doors[0] ?? 0, doors[1] ?? 0, -room.hd, doors.length ? 1 : 0); this.shades();
  }
  /** Nitidez de la sombra según lo lejos que está la cámara y lo que aguante el aparato. */
  private shades() {
    const on = layer('shadows'), t = this.tier > 5 ? 0 : this.tier, size = !on ? 1024 : lite() || t > 2 ? 768 : this.dist > 22 || t ? 1536 : 2048, sh = this.sun.shadow; MIST.haze.value = layer('fog') && t < 3 ? { forest: 0.5, crypt: 0.45, mines: 0.6, palace: 0.5, village: 0, ruins: 0 }[this.room?.type === 'village' ? 'village' : this.room?.place ?? 'village'] ?? 0 : 0; SKIN.pbr.value = layer('pbr') ? 1 : 0; SKIN.calm.value = layer('bloom') ? 1 : 0; this.lens.bloom = layer('bloom'); this.lens.cine = layer('color'); this.bits.rich = layer('sparks'); this.bits.cap = lite() || t > 3 ? 140 : t > 1 ? 220 : 320; SKIN.wetness.value = layer('mirror') ? 1 : 0; SKIN.ember.value = layer('glow') ? 1 : 0; LAMPS.shade.value = on && !lite() && t < 3 ? 1 : 0; sh.radius = on ? size / 1024 * 1.7 : 1;
    if (sh.mapSize.x !== size) { sh.mapSize.set(size, size); sh.map?.dispose(); sh.map = null; }
  }
  /** Los que tapan la luz de antorchas y hechizos: el héroe y los cinco más cercanos. */
  /** Segundos que quedan de un golpe pesado. */
  private heavy = 0; private seen = new T.Vector3(); private spot = new T.Vector3(); private lost = new T.Vector2();
  /** Qué va tan deprisa que deja estela: esquiva, golpe pesado, tiros rápidos y cámara. Nada más. */
  private rush(room: Room, dt: number) {
    const L = this.lens, h = room.hero; let n = 0; this.heavy = Math.max(0, this.heavy - dt); L.pan.set(0, 0); const moved = this.lost.set(this.focus.x - this.seen.x, this.focus.z - this.seen.z); this.seen.copy(this.focus); if (!layer('blur') || dt <= 0) { L.moving = false; return; }
    const mark = (x: number, y: number, z: number, dx: number, dz: number, r: number, k: number) => { if (n > 3 || k <= 0) return; const p = this.spot.set(x, y, z).project(this.cam), sx = p.x / 2 + 0.5, sy = p.y / 2 + 0.5; if (p.z > 1 || sx < -0.1 || sx > 1.1 || sy < -0.1 || sy > 1.1) return; p.set(x + dx, y, z + dz).project(this.cam); L.rushes[n].set(p.x / 2 + 0.5 - sx, p.y / 2 + 0.5 - sy); L.movers[n++].set(sx, sy, r * 11 / this.dist, k); };
    if (h.state === 'dodge') mark(h.x, 0.9, h.z, -h.dx * 0.85, -h.dz * 0.85, 0.13, Math.min(1, h.t * 12) * (1 - Math.max(0, h.t - 0.2) * 5));
    if (this.heavy > 0 && h.state === 'attack' && this.heavy < 0.24) mark(h.x + Math.sin(h.face) * 1.3, 1, h.z + Math.cos(h.face) * 1.3, Math.cos(h.face) * 0.6, -Math.sin(h.face) * 0.6, 0.12, 0.8);
    for (const s of room.shots) { const v = Math.hypot(s.vx, s.vz); if (v > 13.5) mark(s.x, 1.15, s.z, -s.vx / v * 0.75, -s.vz / v * 0.75, 0.05, Math.min(1, (v - 13) / 5)); }
    const pace = moved.length() / dt; if (pace > 11 && pace < 80) { this.spot.set(this.focus.x, 0.6, this.focus.z).project(this.cam); const x = this.spot.x, y = this.spot.y; this.spot.set(this.focus.x + moved.x / dt * 0.02, 0.6, this.focus.z + moved.y / dt * 0.02).project(this.cam); L.pan.set((this.spot.x - x) / 2, (this.spot.y - y) / 2).multiplyScalar(Math.min(1, (pace - 11) / 8)); }
    for (let k = n; k < 4; k++) L.movers[k].w = 0; L.moving = n > 0 || L.pan.x !== 0 || L.pan.y !== 0;
  }
  private bank = 0; private shore: Grade = { low: [1, 1, 1], high: [1, 1, 1], tune: [1, 1, 0] };
  /** Junto al río, la aldea toma su paleta poco a poco. */
  private riverside(room: Room, dt: number) {
    if (room.type !== 'village' || room.region || !this.tone) return; const want = layer('color') ? Math.max(0, 1 - Math.max(0, Math.abs(room.hero.x - river(room.hero.z)) - 1.5) / 4) : 0, was = this.bank; this.bank += (want - was) * Math.min(1, dt * 2); if (Math.abs(this.bank - was) < 1e-4) return;
    for (const k of ['low', 'high', 'tune'] as const) for (let i = 0; i < 3; i++) this.shore[k][i] = this.tone[k][i] * (1 + (PALETTES.river[k][i] / GRADES.village[k][i] - 1) * this.bank * 0.7); this.lens.grade(this.shore);
  }
  private sip = 0;
  private occlude(room: Room) {
    const o = LAMPS.occ.value, h = room.hero, d = (e: { x: number; z: number }) => Math.hypot(e.x - h.x, e.z - h.z); o[0].set(h.x, h.z, 0.42, 1.9); let n = 1;
    for (const e of room.enemies.filter(e => !e.hide && e.state !== 'dead' && d(e) < 11).sort((a, b) => d(a) - d(b)).slice(0, 5)) o[n++].set(e.x, e.z, ENEMIES[e.kind].r * 0.95, isBoss(e.kind) || e.kind === 'colossus' ? 2.8 : 1.8);
    if (room.type === 'village') for (const u of room.uses.filter(u => this.npcs.has(u.id)).sort((a, b) => d(a) - d(b)).slice(0, 5)) o[n++].set(u.x, u.z, 0.42, 1.9); for (; n < 6; n++) o[n].z = 0;
  }
  private spell = { id: -1, k: 0 };
  /** El hechizo más cercano ocupa el tercer foco mientras vuela: alumbra y da sombra. Entra y sale sin salto. */
  private cast(room: Room, dt: number) {
    const s = this.spell, l = LAMPS.lampAt.value[2]; let best: { x: number; z: number; y: number; c: number; id: number } | undefined, far = 13;
    const h = room.hero, see = (x: number, z: number, y: number, c: number, id: number) => { const d = Math.hypot(x - h.x, z - h.z); if (d < far) { far = d; best = { x, z, y, c, id }; } }; if (layer('shadows')) { for (const q of room.shots) if (q.look === 'orb' || q.look === 'spark') see(q.x, q.z, 1.2, SHOT[q.look], q.id); for (const z of room.zones) if (z.friendly && !z.charge && !z.root) see(z.x + (1 - z.t / z.dur) * 2.4, z.z, 0.5 + (1 - z.t / z.dur) * 9, z.r < 2.2 ? 0xc9a6ff : 0xff8a40, z.id); }
    // Sin hechizo a la vista, el foco libre lo toma el botín bueno, la poción recién bebida o la salida abierta.
    if (layer('glow') && !best) { if (this.sip > 0) { this.sip -= dt; see(h.x, h.z + 0.7, 1, 0x70ff90, -2); } else { for (const q of room.picks) if (q.kind === 'item' && q.item!.rarity > 1) see(q.x, q.z, 1.1, hueOf(q.item!), q.id); if (!best) for (const u of room.uses) if (u.kind === 'exit') see(u.x, u.z, 1.4, 0x8fd8ff, -u.id - 10); } }
    s.k += ((best ? 1 : 0) - s.k) * (1 - Math.exp(-dt * 16)); if (!best || s.k < 0.03) { l.w *= 1 - s.k; return; } l.set(best.x, best.y, best.z, 20 * s.k); LAMPS.lampHue.value[2].set(best.c);
  }
  private solid?: Ground; private solidOf?: Room;
  /** Suelo, muros y columnas de la sala, para lo que cae. */
  private ground(room: Room, y: Ground['y']): Ground { if (this.solidOf !== room) { this.solidOf = room; this.solid = { y, hw: room.hw, hd: room.hd, solid: () => room.obstacles }; } this.solid!.y = y; return this.solid!; }
  /** Un caído se derrumba hacia donde iba el golpe. Como mucho seis a la vez: el resto usa su animación. */
  private topple(e: Enemy, f: Foe, g: Ground) {
    const a = f.kick?.a ?? e.face + Math.PI, k = (f.kick?.k ?? 0.8) * (isBoss(e.kind) || e.kind === 'colossus' ? 0.5 : 1); if (f.a instanceof Beast) { f.a.push(a, k, g); return; }
    let n = 0; for (const o of this.foes.values()) if (o.a instanceof Actor && o.a.doll && !o.a.doll.still) n++; if (f.a instanceof Actor && n < (lite() ? 2 : 6)) f.a.fall(a, 2.6 * k, g);
  }
  jolt(n: number) { if (this.shaking) this.shake = Math.max(this.shake, n); }

  sync(room: Room, dt: number) {
    this.time += dt; AIR.time.value = this.time; const h = room.hero, H = this.hero, pl = this.place!;
    // En las Minas el suelo tiene dos alturas: sobre la tarima, o con los pies en el agua.
    const tide = room.tide, home = room.type === 'village' && !room.region, wet = (x: number, z: number) => home ? groundAt(x, z) < RIVER_Y + 0.02 : !!tide?.wet(x, z), up = (x: number, z: number) => tide ? tide.onDeck(x, z) ? DECK : -SINK * tide.level : home ? groundAt(x, z) : 0, soft = Math.min(1, dt * 12), dark = room.dark ? 0.55 : 1;
    this.dim += (dark - this.dim) * Math.min(1, dt * 5); if (tide || room.lamps.length || this.dim < 0.999) { this.hemi.intensity = pl.hemi[2] * this.dim; this.sun.intensity = pl.sun[1] * this.dim; } this.lift += (up(h.x, h.z) - this.lift) * soft;
    H.root.position.set(h.x, this.lift, h.z); H.root.rotation.y = h.face;
    if (h.state === 'dodge') { if (this.heroState !== 'dodge') H.play('Dodge_Forward', { once: true, dur: 0.42, fade: 0.04, again: true }); }
    else if (h.state === 'skill') { /* la animación la pone el aviso de cada habilidad */ }
    else if (h.state === 'dead') { if (!layer('physics')) H.play('Death_A', { once: true }); else H.fall(h.face + Math.PI, 2.2, this.ground(room, up)); }
    else if (h.state === 'free') { if (h.moving > 0.05) H.move(room.burden === 2, h.moving); else if (!H.busy || H.playing.startsWith('Dodge')) H.stand(twoHanded(baseOf(this.weapon).weapon!.model)); }
    if (this.heroState === 'dodge' && h.state !== 'dodge' && h.state !== 'dead') { if (wet(h.x, h.z)) this.onsplash(); else this.onland(this.floor(room, h.x, h.z)); }
    if (H.doll && h.state !== 'dead') H.rise(); H.windy = pl.sky?.[0] ? 1 : 0.3; this.heroState = h.state; H.root.visible = !(h.inv > 0 && h.state === 'free' && room.type !== 'village' && Math.sin(this.time * 45) > 0.55); H.update(dt); this.coinPile(room);
    // Cada zancada levanta algo del suelo que pisa: polvo, arena, hojas o agua.
    if (H.trod && h.moving > 0.4 && h.state === 'free' && !wet(h.x, h.z)) { this.onstep(this.floor(room, h.x, h.z), home ? 0 : room.load, H.trod); const rain = this.climate.weather === 'rain' && (home || room.place === 'forest'); this.bits.burst(h.x - Math.sin(h.face) * 0.25, 0.1, h.z - Math.cos(h.face) * 0.25, rain ? 0xbcd4e8 : { crypt: 0x8f8aa8, forest: 0x7a9a5a, mines: 0x7c8a8c, ruins: 0xf0d8a0, palace: 0xcabce0 }[home ? 'ruins' : room.place], room.burden === 2 ? 5 : 2, 0.9, { up: rain ? 1.8 : 0.9, life: 0.4, grav: rain ? 9 : 1.5 }); }

    let bar = 0, blob = 0; const m = new T.Matrix4(), q = this.cam.quaternion, v = new T.Vector3(), sc = new T.Vector3(), c = new T.Color(), flat = new T.Quaternion();
    // Las losas llegan a 0,07 y la tierra de mina a 0,13: la mancha va por encima, o no se vería.
    const over = home || room.region || room.place === 'forest' || room.place === 'ruins' ? 0.045 : tide || room.place === 'mines' || room.type === 'story' || room.type === 'secret' ? 0.14 : 0.09, foot = (x: number, z: number) => tide?.onDeck(x, z) ? DECK + 0.045 : over + (home ? up(x, z) : 0);
    const shadow = (x: number, z: number, s: number) => { if (blob < 30 && !wet(x, z)) this.blobs.setMatrixAt(blob++, m.compose(v.set(x, foot(x, z), z), flat, sc.set(s, 1, s))); }; { const w = wet(h.x, h.z), f = this.foot; f.position.set(h.x, w ? (home ? RIVER_Y : FLOOD) + 0.18 : foot(h.x, h.z) + 0.005, h.z); f.material.opacity = w ? 0.72 : 0.78; } this.wade(0, h.x, h.z, wet, home ? RIVER_Y : FLOOD, 0.5, 1); if (H.trod && h.moving > 0.3 && wet(h.x, h.z)) { /* Suena con cada pie, como en seco; los círculos del agua van aparte. */ this.onsplash(); }
    for (const f of this.foes.values()) f.seen = false;
    for (const e of room.enemies) {
      const f = this.foes.get(e.id) ?? this.addFoe(e), d = ENEMIES[e.kind], moved = Math.hypot(e.x - f.x, e.z - f.z) / Math.max(dt, 0.001); const was = { x: f.x, z: f.z }; f.seen = true; f.x = e.x; f.z = e.z;
      const rise = e.state === 'spawn' ? Math.min(0, -2.4 + e.t * 3.4) : e.state === 'dead' ? Math.min(0, -(e.t - 1.3) * 2.2) : 0; f.y = f.y === undefined ? up(e.x, e.z) : f.y + (up(e.x, e.z) - f.y) * soft;
      // El empujón ya está hecho en las reglas; aquí se ve recorrer.
      if (f.kick && moved * dt < 1.6) { f.ox = (f.ox ?? 0) + was.x - e.x; f.oz = (f.oz ?? 0) + was.z - e.z; } if (f.ox || f.oz) { const k = Math.exp(-dt * 13); f.ox! *= k; f.oz! *= k; if (Math.abs(f.ox!) + Math.abs(f.oz!) < 0.004) f.ox = f.oz = 0; }
      f.a.root.position.set(e.x + (f.ox ?? 0), rise + f.y, e.z + (f.oz ?? 0)); f.a.root.rotation.y = e.face;
      if (e.move === 'leap' && e.state === 'wind') f.a.root.position.y = Math.max(0, Math.sin(Math.min(1, Math.max(0, (e.t - 0.25) / 0.45)) * Math.PI) * 1.8); if (e.air) f.a.root.position.y += Math.sin(Math.min(1, e.air * 2) * Math.PI) * 1.1;
      if (e.state === 'dead' && f.state !== 'dead' && layer('physics')) this.topple(e, f, this.ground(room, up)); this.animate(e, f, moved, d.wind); f.a.update(room.halt > 0 && e.state !== 'dead' ? 0 : dt); // Con la hora quieta, ni respiran.
      if (e.state !== 'dead') f.kick = undefined;
      // Solo pisan con ruido los grandes, las élites y los jefes.
      if (f.a.trod && e.state === 'move' && (e.elite || isBoss(e.kind) || e.kind === 'colossus' || e.kind === 'debt') && !wet(e.x, e.z)) { const far = Math.hypot(e.x - h.x, e.z - h.z); if (far < 13) this.onstomp(this.floor(room, e.x, e.z), isBoss(e.kind) ? 1 : e.kind === 'colossus' || e.kind === 'debt' ? 0.75 : 0.4, Math.max(-0.9, Math.min(0.9, (e.x - h.x) / 7)), 1 - far / 15); }
      if (e.state !== 'dead') {
        if (!e.hide) { shadow(e.x, e.z, d.r * 3.6); if (tide) this.wade(e.id, e.x, e.z, wet, FLOOD, 1.3, 0.75); }
        if (!e.hide && !isBoss(e.kind) && e.kind !== 'debt' && e.hp < e.max && bar < 38) { const y = f.a instanceof Beast ? (f.a.tall + 0.35) * (e.elite ? 1.3 : 1) : 2.75 * (e.kind === 'colossus' ? 1.5 : e.kind === 'ringer' ? 1.15 : 1) * (e.elite ? 1.25 : 1), w = e.elite ? 1.7 : 1.15, k = Math.max(0, e.hp / e.max); this.bars.setMatrixAt(bar, m.compose(v.set(e.x, y, e.z), q, sc.set(w + 0.12, 0.24, 1))); this.bars.setColorAt(bar++, c.set(0x1a1220)); v.set(-(1 - k) * w / 2, 0, 0.01).applyQuaternion(q); v.x += e.x; v.y += y; v.z += e.z; this.bars.setMatrixAt(bar, m.compose(v, q, sc.set(w * k, 0.13, 1))); this.bars.setColorAt(bar++, c.set(e.elite ? 0xffb52e : 0xff5a4a)); }
      }
    }
    for (const [id, f] of this.foes) if (!f.seen) { f.a.dispose(); f.ring?.removeFromParent(); this.foes.delete(id); }
    // El cofre que no es un cofre se delata: da un respingo cada poco.
    for (const u of room.uses) if (u.ref === 'mimic') { const g = pl.marks.get(u.id); if (g) { const k = this.time % 2.6; g.visible = !u.used; g.rotation.z = k < 0.35 ? Math.sin(k * 36) * 0.1 : 0; g.position.y = k < 0.35 ? Math.abs(Math.sin(k * 18)) * 0.12 : 0; } }
    for (const u of room.uses) { const n = this.npcs.get(u.id); if (n) { const d = Math.hypot(h.x - u.x, h.z - u.z), a = this.busy(u, n, d, dt) ?? Math.atan2(h.x - u.x, h.z - u.z); n.root.rotation.y += Math.atan2(Math.sin(a - n.root.rotation.y), Math.cos(a - n.root.rotation.y)) * Math.min(1, dt * 5); n.update(dt); shadow(u.x, u.z, 1.9); } if (!pl.marks.has(u.id) && ['door', 'exit', 'bag', 'chest', 'gold', 'note'].includes(u.kind)) mark(u, pl.group, pl.marks); }
    this.bars.count = bar; this.bars.instanceMatrix.needsUpdate = true; if (this.bars.instanceColor) this.bars.instanceColor.needsUpdate = true; this.blobs.count = blob; this.blobs.instanceMatrix.needsUpdate = true;

    for (const z of room.zones) { let k = this.zones.get(z.id); if (!k) { k = new ZoneMark(z.shape, z.r, z.len, z.ang, z.x, z.z, z.friendly, z.inr, z.raise, z.half); if (tide) k.mesh.position.y = DECK + 0.05; if (z.shape === 'flood') k.mesh.visible = false; if (z.disc) k.disc = z; if (z.row) k.mesh.position.y = 0.17; this.zones.set(z.id, k); this.scene.add(k.mesh); } k.set(z.t / z.dur); k.mesh.renderOrder = room.dark ? ABOVE : 2; }
    this.night.sync(room, dt, this.time, id => { const a = this.foes.get(id)?.a; return a instanceof Beast ? a.tall : 2.1 * (a?.root.scale.x ?? 1); }); this.bits.points.renderOrder = this.arcs.group.renderOrder = room.dark ? ABOVE : 0; for (const o of this.flying.values()) o.renderOrder = room.dark ? ABOVE : 0;
    for (const l of room.lamps) if (!l.lit && l.t > 0 && Math.random() < 0.5) this.bits.burst(l.x, 1.6, l.z, 0xffb050, 1, 1.2, { up: 2.4, life: 0.4 });
    for (const [id, k] of this.zones) if (!room.zones.some(z => z.id === id)) { if (k.disc) this.throwDisc(k.disc); k.dispose(); this.zones.delete(id); }
    this.missiles(room); this.mems.update(dt); this.mems.group.renderOrder = room.dark ? ABOVE : 0;
    this.carts = this.carts.filter(c => { c.t += dt / 0.55; const d = -1 + c.t * (c.len + 2); c.m.position.set(c.x + Math.sin(c.ang) * d, 0.1, c.z + Math.cos(c.ang) * d); c.m.rotation.y = c.ang - Math.PI / 2; if (c.t < 1) return true; c.m.removeFromParent(); return false; });
    let n = 0; const e = new T.Euler(); const live = new Set<number>();
    for (const p of room.picks) { if (p.kind === 'coin') { if (n < 160) this.coins.setMatrixAt(n++, m.compose(v.set(p.x, p.y + 0.18 + (tide?.wet(p.x, p.z) ? FLOOD - 0.1 : up(p.x, p.z)), p.z), new T.Quaternion().setFromEuler(e.set(1.1, this.time * 3 + p.id, 0)), sc.setScalar(1.35))); } else { live.add(p.id); let o = this.loot.get(p.id); if (!o) { o = this.addLoot(p); this.loot.set(p.id, o); this.scene.add(o); } o.position.set(p.x, p.y + Math.max(0, up(p.x, p.z)), p.z); o.children[0].rotation.y = this.time * 2; o.children[0].position.y = 0.5 + Math.sin(this.time * 3 + p.id) * 0.12; } }
    this.coins.count = n; this.coins.instanceMatrix.needsUpdate = true; for (const [id, o] of this.loot) if (!live.has(id)) { o.removeFromParent(); this.loot.delete(id); }

    const near = [...pl.lights].sort((a, b) => (room.dark ? (b[4] ?? 0) - (a[4] ?? 0) : 0) || Math.hypot(a[0] - h.x, a[2] - h.z) - Math.hypot(b[0] - h.x, b[2] - h.z)); [0, 1].forEach(k => { const s = near[k], l = LAMPS.lampAt.value[k + 1]; if (s) { l.set(s[0] * 0.88, s[1], s[2] * 0.94, (34 + Math.sin(this.time * 9 + k * 4) * 2 + Math.sin(this.time * 23 + k * 2) * 1.5) * (s[4] ? 1.25 : this.dim > 0.95 ? 1 : this.dim * 0.4)); LAMPS.lampHue.value[k + 1].set(s[3]); } else l.w = 0; }); this.cast(room, dt); this.occlude(room);
    { const l = LAMPS.lampAt.value[0]; l.set(h.x, 3.4, h.z + 0.6, l.w); } AIR.gust.value = (this.place!.sky?.[1] ?? 1) * (1 + 0.35 * Math.sin(this.time * 0.29) + 0.2 * Math.sin(this.time * 0.71)); pl.tick?.(this.time, dt); this.critters?.(this.time, dt); this.bits.update(dt); this.arcs.update(dt); this.camera(room, dt); this.rush(room, dt); this.riverside(room, dt);
  }
  private steps = new Map<number, { x: number; z: number; t: number }>(); onsplash = () => {}; /** Cada pie que toca suelo seco: qué pisa, cuánto lleva encima y qué pie es. */ onstep: (on: Floor, load: number, foot: number) => void = () => {};
  /** El apoyo al salir de la esquiva, y las pisadas de los grandes: tamaño, lado y cercanía. */
  onland: (on: Floor) => void = () => {}; onstomp: (on: Floor, big: number, side: number, near: number) => void = () => {};
  floor(room: Room, x: number, z: number): Floor { return room.type === 'village' && !room.region ? footing(x, z) : room.region ? ({ crypt: 'earth', forest: 'grass', mines: 'grass', ruins: 'sand', palace: 'sand' } as const)[room.region] : room.tide ? 'plank' : ({ crypt: 'slab', forest: 'grass', mines: 'slab', ruins: 'sand', palace: 'marble' } as const)[room.place]; }
  /** De 0 a 1: qué cerca arde algo. */
  /** Las antorchas de la sala oscura crepitan flojo, encendidas o no, por el lado en que están. */
  embers(r: Room): [number, number] { let d = 99, s = 0; for (const l of r.lamps) { const q = Math.hypot(l.x - r.hero.x, l.z - r.hero.z); if (q < d) { d = q; s = (l.x - r.hero.x) / 5; } } return [Math.max(0, 1 - d / 11) * 0.45, Math.max(-0.9, Math.min(0.9, s))]; }
  nearFire(x: number, z: number) { let d = 99; for (const l of this.place?.lights ?? []) d = Math.min(d, Math.hypot(l[0] - x, l[2] - z)); return Math.max(0, 1 - d / 4.5) ** 1.5 * 0.8; }
  /** Quien anda por el agua deja un círculo a cada zancada; quieto, uno flojo de vez en cuando. */
  private wade(id: number, x: number, z: number, wet: (x: number, z: number) => boolean, y: number, every: number, force: number) {
    if (!wet(x, z)) { this.steps.delete(id); return false; } const s = this.steps.get(id), far = s ? Math.hypot(x - s.x, z - s.z) : 9; if (s && far < every && this.time - s.t < 1.7) return false;
    this.steps.set(id, { x, z, t: this.time }); ripple(x, z, far < every ? force * 0.4 : force); if (far < every) return false; this.bits.burst(x, y + 0.08, z, 0xe8fbff, 4, 1.5, { up: 2.4, life: 0.4 }); return true;
  }
  private tasks = new Map<number, { x: number; z: number; next: number; face: number }>();
  /** Lo que hace cada vecino cuando nadie le habla: andar, o su oficio a su ritmo. Devuelve hacia dónde mira. */
  private busy(u: Usable, n: Figure, d: number, dt: number): number | undefined {
    let k = this.tasks.get(u.id); if (!k) this.tasks.set(u.id, k = { x: u.x, z: u.z, next: this.time + 1 + u.id % 5, face: 0 });
    const dx = u.x - k.x, dz = u.z - k.z, v = Math.hypot(dx, dz) / Math.max(dt, 0.001); k.x = u.x; k.z = u.z; n.root.position.set(u.x, 0, u.z);
    if (v > 0.2 && v < 9) { n.play('Walking_A', { speed: 0.8 }); return k.face = Math.atan2(dx, dz); } if (n.playing === 'Walking_A') n.stand();
    const job = JOBS[u.kind === 'shop' ? 'olmo' : u.ref ?? '']; if (d < 3.2) { if (!n.busy) n.stand(); return undefined; } if (!job) return k.face;
    if (this.time > k.next) { k.next = this.time + job[1] * (0.8 + Math.random() * 0.5); n.play(job[0], { once: true, again: true, dur: job[2], fade: 0.15 }); if (u.ref === 'brasa') setTimeout(() => { if (this.room?.type === 'village' && this.npcs.has(u.id)) this.bits.burst(u.x - 0.5, 1, u.z - 0.7, 0xffb050, 7, 2.2, { up: 3 }); }, 420); } else if (!n.busy) n.stand();
    return job[3];
  }
  /** Farolillos de colores al volver con una victoria. */
  party() { let n = 0; const go = () => { if (this.room?.type !== 'village' || n++ > 9) return; const x = (Math.random() - 0.5) * 9, c = [0xffd34d, 0xff7a5c, 0x8fd8ff, 0xa8e07a][n % 4]; this.bits.burst(x, 3.4 + Math.random(), 1 - Math.random() * 5, c, 22, 3.6, { up: 2, life: 1.1, grav: 5 }); setTimeout(go, 520); }; setTimeout(go, 700); }
  /** El disco recorre la línea que acaba de cumplirse. */
  private throwDisc(z: { x: number; z: number; ang: number; len: number; from: number }) { const m = prop('armas', '~disc', 1.5), g = new T.Group(); m.rotation.x = -Math.PI / 2; m.position.y = 1; g.add(m); this.scene.add(g); const back = z.from < 0 && this.room!.place === 'ruins' && !this.room!.boss; this.carts.push({ m: g, t: 0, x: back ? z.x + Math.sin(z.ang) * z.len : z.x, z: back ? z.z + Math.cos(z.ang) * z.len : z.z, ang: back ? z.ang + Math.PI : z.ang, len: z.len }); }
  /** Saetas, orbes, trampas y el muro del guerrero. */
  private missiles(room: Room) {
    const live = new Set<number>(), put = (id: number, make: () => T.Object3D) => { live.add(id); let o = this.flying.get(id); if (!o) { this.flying.set(id, o = make()); this.scene.add(o); } return o; };
    for (const s of room.shots) {
      const o = put(s.id, () => { const g = new T.Group(), c = SHOT[s.look]; if (s.look === 'bolt' || s.look === 'knife') { const m = prop('armas', s.look === 'bolt' ? 'arrow' : ['~disc', '~quill'].find(n => n === baseOf(this.weapon).weapon!.model) ?? 'dagger', s.look === 'bolt' ? 0.9 : 0.75), b = new T.Box3().setFromObject(m), size = b.getSize(new T.Vector3()); m.position.sub(b.getCenter(new T.Vector3())); const inner = new T.Group(); inner.add(m); if (size.y > size.z) inner.rotation.x = Math.PI / 2; g.add(inner); const t = glow(c, 0.7, 0.4); g.add(t); } else { g.add(new T.Mesh(ORB, new T.MeshBasicMaterial({ color: c, fog: false })), glow(c, s.look === 'orb' ? 2.4 : 1.4, 0.8)); g.children[0].scale.setScalar(s.look === 'orb' ? 0.24 : 0.13); } return g; });
      o.position.set(s.x, 1.15, s.z); o.rotation.y = Math.atan2(s.vx, s.vz); if (s.look !== 'bolt' && s.look !== 'knife' && Math.random() < 0.5) this.bits.burst(s.x, 1.1, s.z, SHOT[s.look], 1, 0.6, TRAIL); else if (s.look === 'bolt' && layer('sparks')) this.bits.burst(s.x, 1.15, s.z, 0x9a9468, 1, 0.12, WAKE);
    }
    for (const z of room.zones) if (z.charge) { const o = put(z.id, () => { const g = new T.Group(), k = prop('armas', '~keg', 1.25), f = glow(0xffa040, 0.6, 0.9); k.position.y = 0.42; k.castShadow = true; f.position.y = 1.1; g.add(k, f); return g; }), k = z.t / z.dur; o.position.set(z.x, room.tide?.onDeck(z.x, z.z) ? DECK : 0.02, z.z); o.children[1].scale.setScalar(0.7 + Math.abs(Math.sin(k * k * 26)) * 1.3); o.scale.setScalar(Math.min(1, z.t * 6) * (1 + (k > 0.8 ? (k - 0.8) * 1.2 : 0))); }
    for (const z of room.zones) if (z.friendly && !z.charge && !z.root) { const k = z.t / z.dur, o = put(z.id, () => { const g = new T.Group(), c = z.r < 2.2 ? 0xc9a6ff : 0xff8a40; g.add(new T.Mesh(ORB, new T.MeshBasicMaterial({ color: 0xfff4dc, fog: false })), glow(c, 3.2, 0.9)); g.children[0].scale.setScalar(z.r < 2.2 ? 0.26 : 0.42); return g; }); o.position.set(z.x + (1 - k) * 2.4, 0.3 + (1 - k) * 9, z.z - (1 - k) * 1.5); if (Math.random() < 0.6) this.bits.burst(o.position.x, o.position.y, o.position.z, z.r < 2.2 ? 0xc9a6ff : 0xff8a40, 1, 0.5, { life: 0.35, grav: 0, up: 0.2 }); }
    for (const a of room.allies) this.mems.pose(a, put(a.id, () => this.mems.make(a)), this.time);
    for (const t of room.traps) { const o = put(t.id, () => { const g = new T.Group(), m = new T.Mesh(new T.TorusGeometry(0.5, 0.07, 5, 10).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: 0x9aa4b0, flatShading: true })); g.add(m); for (let k = 0; k < 8; k++) { const s = new T.Mesh(new T.ConeGeometry(0.07, 0.3, 4), m.material); s.position.set(Math.sin(k * 0.785) * 0.42, 0.16, Math.cos(k * 0.785) * 0.42); g.add(s); } const l = glow(0xbfffa0, 1.8, 0.4); l.position.y = 0.2; g.add(l); return g; }); o.position.set(t.x, 0.06, t.z); }
    for (const [id, o] of this.flying) if (!live.has(id)) { o.removeFromParent(); this.flying.delete(id); }
    const h = room.hero; if (h.ward > 0 && !this.shell) { this.shell = new T.Mesh(new T.IcosahedronGeometry(1.45, 1), new T.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.22, blending: T.AdditiveBlending, depthWrite: false, fog: false, wireframe: true })); this.scene.add(this.shell); }
    const veiled = h.veil > 0; if (veiled !== this.veiled) { this.veiled = veiled; this.hero.shade(veiled); } if (veiled && Math.random() < 0.3) this.bits.burst(h.x, 0.8, h.z, 0x6a5a9a, 1, 0.7, { size: 1.6, swell: 1, grav: -0.6, up: 0.8, life: 0.6 });
    if (this.shell) { this.shell.visible = h.ward > 0.6 || h.ward > 0 && Math.sin(this.time * 30) > 0; this.shell.position.set(h.x, 1.1, h.z); this.shell.rotation.y = this.time; }
  }
  private camera(room: Room, dt: number) {
    // Con la sala limpia se mira más hacia el fondo: las señales de las puertas salen de debajo del marcador.
    const ahead = room.cleared && !!room.run && room.type !== 'boss', h = room.hero, w = this.dist * Math.tan(this.cam.fov * Math.PI / 360) * this.cam.aspect, lim = Math.max(0, room.hw + 1.2 - w), k = 1 - Math.exp(-dt * 6); let tx = Math.max(-lim, Math.min(lim, h.x)), tz = Math.max(-room.hd + (ahead ? 3.6 : 5), Math.min(room.hd - 3.5, h.z - (ahead ? 1.9 : 0.6)));
    if (room.boss && (this.cam.aspect < 1 || room.boss.kind === 'matron' || room.boss.kind === 'archivist')) { tx = tx * 0.75 + room.boss.x * 0.25; const q = this.cam.aspect < 1 ? 0.25 : 0.34; tz = tz * (1 - q) + room.boss.z * q; }
    this.focus.x += (tx - this.focus.x) * k; this.focus.z += (tz - this.focus.z) * k; this.shake = Math.max(0, this.shake - dt * 2.4); const s = this.shake * this.shake * 0.9;
    this.cam.position.set(this.focus.x + Math.sin(this.time * 61) * s, this.dist * 0.76, this.focus.z + this.dist * 0.65 + Math.cos(this.time * 53) * s); this.cam.lookAt(this.focus.x, 0.6, this.focus.z);
    // La sombra avanza por casillas enteras de su mapa: así los bordes no tiemblan al andar.
    const at = PV.copy(this.focus); if (layer('shadows')) { const f = LX.copy(this.place!.sun[2]).normalize(), rx = LY.set(0, 1, 0).cross(f).normalize(), uy = LZ.copy(f).cross(rx), cell = 26 / this.sun.shadow.mapSize.x, a = at.dot(rx), b = at.dot(uy); at.addScaledVector(rx, Math.round(a / cell) * cell - a).addScaledVector(uy, Math.round(b / cell) * cell - b); }
    this.sun.position.copy(this.place!.sun[2]).add(at); this.sun.target.position.copy(at);
  }
  private addFoe(e: Enemy): Foe {
    const a = e.kind === 'debt' ? CAST.debt!() : foeActor(e.kind, e.elite, e.echo);
    const f: Foe = { a, state: '', x: e.x, z: e.z, seen: true }; if (e.kind === 'debt') { f.ring = glow(0xa040ff, 6, 0.5); f.ring.position.y = 1.4; a.root.add(f.ring); }
    this.scene.add(reflectable(a.root)); this.foes.set(e.id, f); this.bits.burst(e.x, 0.2, e.z, 0x9a8ac0, 12, 2.5, { up: 3 }); return f;
  }
  private animate(e: Enemy, f: Foe, speed: number, wind: number) {
    const a = f.a, key = e.state + (e.state === 'wind' ? e.move : ''), fresh = f.state !== key; f.state = key;
    if (a instanceof Beast) return a.follow(e, speed);
    // Tras su golpe el Coloso queda expuesto: brilla mientras recibe más daño.
    if (e.kind === 'colossus') a.glow.set(e.weak > 0 ? 0x8a7a20 : 0);
    if (e.kind === 'ringer') { const o = a.root.getObjectByName('aura'); if (o) o.visible = e.state !== 'dead' && e.state !== 'spawn' && e.state !== 'stagger'; }
    if (e.kind === 'snuffer') { const o = a.root.getObjectByName('flame'); if (o) o.visible = !e.calls; }
    if (e.kind === 'thief') { const o = a.root.getObjectByName('loot'); if (o) o.visible = !!e.loot && e.state !== 'dead'; }
    if (e.kind === 'boss') a.mat.color.set(e.gold > 0 ? 0xffcf60 : 0xf0e4d4);
    if (e.asleep) return a.play('Lie_Idle', { speed: 0.6 });
    if (e.state === 'dead') { if (fresh && !(a instanceof Actor && a.doll)) a.play(e.id % 2 ? 'Death_A' : 'Death_B', { once: true, again: true, dur: 0.9 }); }
    else if (e.state === 'stagger') { if (fresh) a.play('Hit_A', { once: true, again: true, dur: 0.5 }); }
    else if (e.state === 'wind') { if (fresh) { const n = { hit: e.kind === 'guard' ? '1H_Melee_Attack_Slice_Horizontal' : '1H_Melee_Attack_Chop', leap: 'Jump_Full_Short', cast: 'Spellcast_Shoot', shoot: '2H_Ranged_Shoot', raise: 'Spellcasting', snuff: 'Spellcasting', plant: 'PickUp', toll: '2H_Melee_Attack_Chop', cross: '2H_Melee_Attack_Spin', fan: '2H_Melee_Attack_Slice', call: 'Spellcast_Raise', rain: 'Spellcast_Raise', charge: 'Running_B', slam: e.kind === 'halberdier' || e.kind === 'king' ? '2H_Melee_Attack_Slice' : '2H_Melee_Attack_Chop' }[e.move] ?? 'Idle'; a.play(n, e.move === 'charge' ? { speed: 1.8 } : { once: true, dur: wind * 1.55, again: true }); } }
    else if (e.state === 'move' && speed > 0.4) a.play(e.kind === 'guard' || e.kind === 'halberdier' || e.kind === 'colossus' || isBoss(e.kind) || e.kind === 'debt' ? 'Walking_A' : 'Running_A', { speed: isBoss(e.kind) || e.kind === 'colossus' ? 0.8 : 1 });
    else if (!a.busy) a.play('Idle');
  }
  private addLoot(p: Pickup) {
    const g = new T.Group(), inner = new T.Group(); g.add(inner); let color = 0xffd050;
    if (p.kind === 'key') inner.add(prop('mazmorra', 'key', 1.3)); else if (p.kind === 'page') { inner.add(new T.Mesh(new T.BoxGeometry(0.5, 0.66, 0.04), new T.MeshLambertMaterial({ color: 0xfff0cc, emissive: 0x8a6a30, emissiveIntensity: 0.4 }))); color = 0xffe6a0; } else if (p.kind === 'name') { inner.add(prop('mazmorra', 'coin', 3)); inner.children[0].rotation.x = 1.4; color = 0xfff0b0; }
    else if (p.kind === 'item') { const b = baseOf(p.item!.base); color = layer('glow') ? hueOf(p.item!) : new T.Color(RARITY[p.item!.rarity].color).getHex(); const thing = b.weapon ? prop('armas', b.weapon.model, 0.7) : b.slot === 'armor' ? prop('armas', 'shield_round_color', 0.9) : b.slot === 'helm' || b.slot === 'boots' ? drop(b.id) : b.slot === 'pack' ? prop('mazmorra', 'box_small', 0.6) : prop('mazmorra', 'coin', 2); inner.add(thing instanceof T.Mesh ? finished(thing, p.item!) : thing); }
    else { color = p.kind === 'heart' ? 0x60ff80 : 0xb8cce8; inner.add(new T.Mesh(new T.IcosahedronGeometry(p.kind === 'heart' ? 0.26 : 0.24, 0), new T.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.25, flatShading: true }))); }
    if (p.kind === 'cloth') { color = 0xe8b88a; inner.clear(); inner.add(new T.Mesh(new T.BoxGeometry(0.46, 0.12, 0.34), new T.MeshLambertMaterial({ color: 0xc8704a })), new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.4, 7).rotateZ(1.571).translate(0, 0.14, 0), new T.MeshLambertMaterial({ color: 0xf0d8b0 }))); }
    if (p.kind === 'essence') { color = 0xd0a0ff; inner.clear(); inner.add(new T.Mesh(new T.IcosahedronGeometry(0.24, 1), new T.MeshLambertMaterial({ color: 0xe8d0ff, emissive: 0x7a3ac0, emissiveIntensity: 0.7 }))); }
    if (p.kind === 'silver') { color = 0x7ff0f0; inner.clear(); inner.add(new T.Mesh(new T.OctahedronGeometry(0.3), new T.MeshLambertMaterial({ color: 0xd8f4f8, emissive: 0x2a8a98, emissiveIntensity: 0.6, flatShading: true }))); }
    const s = glow(color, p.kind === 'item' || p.kind === 'name' || p.kind === 'page' ? 2.6 : 1.5, 0.55); s.position.y = 0.5; g.add(s); if (p.kind === 'item' || p.kind === 'name' || p.kind === 'page') g.add(beam(p.item ? new T.Color(RARITY[p.item.rarity].color).getHex() : color, 0.9, 3 + (p.item?.rarity ?? 2), 0.7)); return g;
  }
  /** La carga se ve: el montón de monedas crece en la espalda. */
  private coinPile(room: Room) {
    const k = room.coins ? Math.min(6, 1 + Math.floor(room.load * 4)) : 0; if (k === this.pileKey) return; this.pileKey = k; this.pile.clear(); if (!k) return;
    const c = prop('mazmorra', k < 3 ? 'coin_stack_small' : k < 5 ? 'coin_stack_medium' : 'coin_stack_large', 0.5 + k * 0.09); c.position.set(0, -0.15, -0.55); c.rotation.x = -0.25; this.pile.add(c);
  }
  /** Posición en pantalla de un punto del mundo, para los rótulos. */
  project(x: number, y: number, z: number, out: { x: number; y: number }) { const v = PV.set(x, y, z).project(this.cam); out.x = (v.x + 1) / 2 * innerWidth; out.y = (1 - v.y) / 2 * innerHeight; }
  private mirrors = true; private ready = false; private beat = 0; private tier = 0; private first = 0; /** Segundos sin medir tras cargar una sala. */ private calm = 3;
  /** Escalones de calidad: nitidez, reflejos, brillo, sombras y otra vez nitidez. Si bajarlos no ayuda, el límite no es el dibujo: se devuelve todo. Solo vale comparar en el mismo sitio: al entrar en otro, `first` se olvida. */
  private tune(fps: number) {
    if (this.tier > 5 || fps > 54) return; if (!this.tier) this.first = fps; else if (this.tier === 4 && this.first && fps < this.first * 1.08) { this.tier = 9; this.quality(0); return; }
    this.quality(++this.tier);
  }
  private quality(t: number) { const top = Math.min(devicePixelRatio, 1.6); this.ratio = t < 1 ? top : t < 4 ? Math.min(top, 1.4) : t < 5 ? Math.min(top, 1.2) : 1; this.mirrors = t < 2; this.lens.glow = t < 3; this.sun.castShadow = t < 5; this.shades(); this.resize(); }
  render(dt: number) {
    const level = this.place?.mirror?.(); GLASS.power.value = level === undefined || !this.mirrors || !layer('mirror') ? 0 : 1; LAMPS.lampOn.value = 1; 
    // Con holgura, reflejos y sombras se pintan en todos los fotogramas: así no van a saltos. Si el móvil va justo, se turnan y cuestan la mitad.
    const turn = this.beat++ % 2, all = this.tier < 1; this.renderer.shadowMap.needsUpdate = all || !turn; if (level !== undefined && this.mirrors && layer('mirror') && (all || turn)) this.glass.render(this.renderer, this.scene, this.cam, level, LAMPS.quick);
    this.lens.render(this.renderer, this.scene, this.cam); LAMPS.lampOn.value = 0;
    // Si el móvil no llega: menos nitidez, luego sin brillo ni reflejos, y al final sin sombras.
    if (this.calm > 0) this.calm -= dt; else { this.slowT += dt; this.slowN++; } if (this.slowT > 2) { const fps = this.slowN / this.slowT; this.slowT = this.slowN = 0; if (document.visibilityState === 'visible') this.tune(fps); }
  }
}
/** Qué se ve puesto. La capucha y las botas de inicio no se dibujan: dejan ver el peinado y el gorro elegidos. */
export interface Model { wear(p: Profile): void; turn(a: number): void; stop(): void; readonly angle: number }
export const wearOf = (p: Profile): Wear => { const id = (s: 'helm' | 'boots') => p.gear[s].base, h = id('helm'), b = id('boots'); return { armor: p.gear.armor.base, ...(h === 'hood' || p.flags.hideHelm ? {} : { helm: h }), ...(b === 'wraps' ? {} : { boots: b }) }; };
const drops = new Map<string, T.Mesh>();
const drop = (id: string) => { let m = drops.get(id); if (!m) drops.set(id, m = gearFigure(HELMS[id] || BOOTS[id] ? id : 'cask')); const o = m.clone(); o.scale.setScalar(HELMS[id] ? 0.5 : 0.9); if (HELMS[id]) o.position.y = -0.4; return o; };
const TRAIL = { life: 0.3, grav: 0, up: 0.3, size: 0.8 }, WAKE = { life: 0.22, grav: 0, up: -0.2, size: 0.45 };
const PV = new T.Vector3(), LX = new T.Vector3(), LY = new T.Vector3(), LZ = new T.Vector3(), ORB = new T.IcosahedronGeometry(1, 1), SHOT = { orb: 0xb58cff, spark: 0x7fd8ff, bolt: 0xf0ffc8, knife: 0xdfe8f4 };

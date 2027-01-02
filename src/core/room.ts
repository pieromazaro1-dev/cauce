import { focus, within } from './focus';
import { nextNote } from './lore';
import { isBoss, BOONS, ENEMIES, LOST, baseOf, type BoonId, type EnemyKind, type Shot, type Trait } from './data';
import { CLASSES, SKILLS, type MemId, type SkillId } from './hero';
import { awaken, isMem, kit, progress, remember } from './memorias';
import { ULTS, type TalentId, type UltId } from './talents';
import { AD, boosted, spendBoost } from './ads';
import { count, lore, repTrack } from './growth';
import { WEIGHT, bagAt, leave } from './bags';
import { STRANGERS, nightGain, nightWeight, type ModId } from './night';
import { classOf, fullSet, gainXp, has, hasTalent, makeItem, skillOpen, stats, taken, type Item, type Profile, type Stats } from './profile';
import { Rng } from './rng';
import { FIGHTS, plan, sub, type P } from './dungeon';
import { DANGER, danger, LAST, NEWCOMERS, WAY, PAGES, roomSeed, steep, ZONES, type RoomType, type ZoneId, type RunState } from './run';
import { FLOOR } from './region';
import { BOSS_DECKS, MINE_ROOMS, Pool, Tide } from './water';
import { COLUMNS, GROVES, PRICK, Spikes, Sun, Thorns, VAULTS, type SpikePhase, type SunPhase } from './wilds';
import { WILD, assault, flinch, lunge, prowl, shelled } from './beasts';
import { BOSS_SLABS, FEE, SLABS, TICK, Toll, type TollPhase } from './toll';

export interface Input { x: number; z: number; dodge?: boolean; skill?: boolean; skill2?: boolean; skill3?: boolean; ult?: boolean; drop?: boolean; use?: boolean; potion?: boolean }
export type Obstacle = { x: number; z: number; r: number } | { x: number; z: number; hw: number; hd: number };
export type EState = 'spawn' | 'move' | 'wind' | 'rest' | 'stagger' | 'dead';
export interface Enemy {
  id: number; kind: EnemyKind; elite?: Trait; x: number; z: number; face: number; hp: number; max: number; state: EState; t: number; cd: number; aim: { x: number; z: number };
  move: string; gold: number; calls: number; slow: number;
  /** Segundos recibiendo un 40 % más de daño. */
  weak: number;
  /** Los jefes cambian de fase a dos tercios y a un tercio de vida. */
  phase: number;
  /** Copia o levantado: no da botín ni experiencia. */
  echo?: boolean;
  /** Qué caído está levantando el Enterrador. */
  lift?: EnemyKind;
  /** A quién protege el Heraldo. */
  ward?: number;
  /** Lo que se llevó el Ladrón: un favor, o monedas si no había. */
  loot?: BoonId | 'coins';
  /** Sentido en que rodea, o segundos hasta que pueda repetir su truco. Lo usa cada criatura a su manera. */
  dir?: number;
  /** Por qué lado está rodeando un sarcófago. */
  side?: number;
  /** Bajo tierra: no se le puede dar. */
  hide?: boolean;
  /** Hecho piedra mientras lo miras. */
  stone?: boolean;
  /** Élite que duerme junto a un tesoro. */
  asleep?: boolean;
  /** Hasta cuándo le dura la última quemadura del obelisco. */
  burn?: number;
  /** Segundos clavado al suelo, huyendo y por los aires. Lo ponen las Memorias; a un jefe, nunca. */
  root: number; fear: number; air: number;
  /** Lo que queda de un tirón: hacia dónde y cuánto. */
  drag?: { vx: number; vz: number; t: number };
  /** Última vez que le quemó una brasa o una luz. */
  singe?: number;
}
export interface Zone { id: number; shape: 'circle' | 'line' | 'ring' | 'flood' | 'arc'; x: number; z: number; r: number; len: number; ang: number; t: number; dur: number; dmg: number; from: number; friendly?: boolean; chill?: boolean;
  /** Hueco interior de un anillo. */
  inr?: number;
  /** Medio ángulo de un barrido. */
  half?: number;
  /** Aviso sin daño: alguien se va a levantar aquí. */
  raise?: boolean;
  /** Carga con mecha: estalla contra todos y el agua la apaga. */
  charge?: boolean;
  /** Vagoneta que cruza la sala. */
  cart?: boolean;
  /** Al caer deja zarzas. */
  seed?: boolean;
  /** Camino de una embestida: el daño lo hace el cuerpo, no la marca. */
  ram?: boolean;
  /** Disco de piedra que recorre la línea, y estantería que cae a lo largo de la sala. */
  disc?: boolean; row?: boolean;
  /** Zona del héroe que clava al suelo estos segundos. */
  root?: number }
/** Proyectil del héroe. `mult` se aplica al daño del arma. */
export interface Missile { id: number; look: Shot['look']; x: number; z: number; vx: number; vz: number; left: number; mult: number; pierce: number; splash: number; stagger: boolean; hit: number[] }
export interface Trap { id: number; x: number; z: number; t: number }
/** Lo que dejan las Memorias en la sala: la luz que sigue, las brasas, los cuervos y el disco. `t`: segundos que quedan. */
export interface Ally { id: number; kind: 'wisp' | 'coal' | 'flock' | 'disc'; x: number; z: number; t: number; tick: number; vx: number; vz: number; /** Solo el disco: de dónde salió, si ya vuelve y a quién ha dado en este viaje. */ ox: number; oz: number; back: boolean; hit: number[] }
export type PickKind = 'coin' | 'iron' | 'silver' | 'cloth' | 'essence' | 'heart' | 'item' | 'key' | 'name' | 'page';
export interface Pickup { id: number; kind: PickKind; x: number; z: number; y: number; vx: number; vz: number; vy: number; age: number; item?: Item; name?: string; lure?: number }
/** Sala oscura: cuánto alumbra cada antorcha y el halo del héroe, y cuánto se tarda en prender. */
export const TORCH = 5, HALO = 1.5, KINDLE = 0.5, /** Y el farol errante. */ WISP = 3;
export type UseKind = 'chest' | 'gold' | 'cursed' | 'altar' | 'merchant' | 'crack' | 'ferran' | 'exit' | 'door' | 'npc' | 'crypt' | 'closed' | 'site' | 'shop' | 'note' | 'hoard' | 'stab' | 'bag' | 'well' | 'road' | 'sign' | 'spot';
export interface Usable { id: number; kind: UseKind; x: number; z: number; r: number; used: boolean; ref?: string; to?: RoomType; auto?: boolean }
export type Ev =
  | { t: 'noise'; x: number; z: number; left: number } | { t: 'stash'; u: Usable; coins: number; lost: number } | { t: 'bag'; coins: number; x: number; z: number }
  | { t: 'hit'; x: number; z: number; n: number; crit: boolean; id: number } | { t: 'block'; x: number; z: number }
  | { t: 'hurt'; n: number; /** Hacia dónde empuja el golpe, si se sabe de quién viene. */ a?: number } | { t: 'guarded' } | { t: 'die'; id: number; x: number; z: number; kind: EnemyKind } | { t: 'swing'; combo: number } | { t: 'skill'; id: SkillId; r: number; x: number; z: number } | { t: 'cast'; id: SkillId } | { t: 'fizzle'; x: number; z: number; look: Shot['look'] } | { t: 'burst'; x: number; z: number; r: number; look: Shot['look'] | 'trap' } | { t: 'ward'; x: number; z: number } | { t: 'dodge' }
  | { t: 'ready' } | { t: 'ult'; id: UltId } | { t: 'wave'; x: number; z: number; r: number } | { t: 'close' } | { t: 'phoenix' }
  | { t: 'pick'; kind: PickKind; name?: string; item?: Item } | { t: 'boom'; x: number; z: number; r: number } | { t: 'land'; x: number; z: number; r: number }
  | { t: 'clear' } | { t: 'level'; ups: number } | { t: 'use'; u: Usable } | { t: 'open'; u: Usable } | { t: 'dead' } | { t: 'saved' } | { t: 'debt'; on: boolean; took: number } | { t: 'potion' } | { t: 'spill'; n: number } | { t: 'goldbreak' } | { t: 'lured'; id: number } | { t: 'phase'; id: number; n: number } | { t: 'arrow'; x: number; z: number; ang: number; len: number } | { t: 'raised'; x: number; z: number } | { t: 'mimic'; id: number } | { t: 'met'; kind: EnemyKind }
  | { t: 'tide'; phase: 'warn' | 'rise' | 'high' | 'fall' | 'dry' } | { t: 'douse'; x: number; z: number } | { t: 'emerge'; x: number; z: number } | { t: 'dark'; on: boolean } | { t: 'crackdeck'; x: number; z: number } | { t: 'sink'; x: number; z: number } | { t: 'surge' } | { t: 'cart'; x: number; z: number; ang: number; len: number } | { t: 'flash'; x: number; z: number }
  | { t: 'lamp'; x: number; z: number; left: number } | { t: 'woke'; id: number } | { t: 'shut' }
  | { t: 'toll'; phase: TollPhase } | { t: 'tribute'; n: number; x: number; z: number } | { t: 'immune'; x: number; z: number } | { t: 'steal'; boon?: BoonId; id: number } | { t: 'restore'; boon?: BoonId; x: number; z: number }
  | { t: 'cut'; x: number; z: number; r: number } | { t: 'prick' } | { t: 'thorns'; x: number; z: number } | { t: 'crash'; x: number; z: number } | { t: 'bounce'; x: number; z: number } | { t: 'vanish'; x: number; z: number; tx: number; tz: number } | { t: 'sun'; phase: SunPhase } | { t: 'burn'; x: number; z: number } | { t: 'topple'; x: number; z: number } | { t: 'spikes'; phase: SpikePhase } | { t: 'mend'; n: number }
  /** Efecto de una Memoria, lo que se descubre o se aprende, y el disco recogido. */
  | { t: 'mem'; id: MemId; x: number; z: number; r: number; ang?: number; len?: number } | { t: 'memory'; id: MemId; learned: boolean } | { t: 'caught'; x: number; z: number };

export const HERO_R = 0.45;
const TAU = Math.PI * 2;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Reglas de una sala: movimiento, combate y botín, sin nada de gráficos. */
export class Room {
  readonly rng: Rng;
  hw = 6; hd = 9;
  obstacles: Obstacle[] = [];
  enemies: Enemy[] = []; zones: Zone[] = []; shots: Missile[] = []; traps: Trap[] = []; allies: Ally[] = []; picks: Pickup[] = []; uses: Usable[] = [];
  events: Ev[] = [];
  hero = { x: 0, z: 7, face: Math.PI, hp: 100, state: 'free' as 'free' | 'attack' | 'dodge' | 'skill' | 'dead', t: 0, dx: 0, dz: 0, atkCd: 0, dodgeCd: 0, skillCd: [0, 0, 0], /** Segundos que quedan de cada impulso. */ rage: 0, swift: 0, edge: 0, stride: 0, /** Sin que lo persigan. */ veil: 0, /** Dejando brasas. */ trail: 0, surge: false, cast: 'spin' as SkillId, ward: 0, again: false, ult: 0, ulting: 0, ultN: 0, inv: 1, moving: 0, chill: 0, combo: 0, struck: false, rammed: new Set<number>() };
  st: Stats;
  cleared = false;
  time = 0;
  near: Usable | null = null; /** Lo único que se nombra, aunque aún no se llegue a tocar. */ facing: Usable | null = null;
  /** Exterior de qué zona es. Se anda en paz, como la aldea, y sin expedición. */
  region?: ZoneId; /** Cuánto se sale de lo andable en los exteriores: positivo, en el monte. */ wall?: (x: number, z: number) => number;
  /** Solo en las salas de pelea de las Minas. */
  tide?: Tide;
  /** Solo en las salas de pelea del Palacio. */
  tax?: Toll; private tollT = 0; private tideCd = 6; private glints = 0;
  /** Antorchas de la sala oscura. `t`: cuánto lleva el héroe prendiéndola. */
  lamps: { x: number; z: number; lit: boolean; t: number }[] = [];
  /** Obstáculos de la propia sala, y los macizos que le dan forma: lo demás son cofres y gente. */
  solid = new Set<Obstacle>(); walls = new Set<Obstacle>(); private spots: P[] = [];
  /** Azar del botín, aparte del de la pelea: esquivar mejor o peor no cambia lo que cae. */
  private fate!: Rng;
  /** Zarzas del Bosque, obelisco de las Ruinas y pinchos de la Cripta. Cada uno solo en su zona. */
  thorns?: Thorns; sun?: Sun; spikes?: Spikes; private prickT = 0; private still = 0; private beats = 0;
  private id = 1;
  private waves: [EnemyKind, Trait?][][] = [];
  private nextWave = 0; private ambush = false;
  private fallen: { kind: EnemyKind; x: number; z: number }[] = [];
  private vigil: boolean;
  private grudge = false;
  /** Segundos que enemigos y golpes llevan parados. */ halt = 0; private line = { left: 0, id: -1 }; private owed = new Set<MemId>(); private swept = false; private scorched = false;
  private heavyFor = 0; private frostCd = 0;
  private hits = 0;
  /** Ruido de la carga, de 0 a 1. Al llenarse acude alguien; quedarse quieto lo baja. */
  noise = 0; private heard = 0;
  private wantDodge = 0; private wantSkill = [0, 0, 0]; private wantUlt = 0; private ultT = 0; private casts = 0; private lured = false;
  /** Quién dio el último golpe, para saber qué mata a los jugadores. */
  lastHit = '';

  constructor(readonly p: Profile, readonly run: RunState | null, readonly type: RoomType) {
    this.rng = run?.gen ? sub(roomSeed(run), 'pelea') : new Rng(run ? roomSeed(run) : 3); this.fate = run?.gen ? sub(roomSeed(run), 'botin') : this.rng;
    this.st = this.numbers();
    this.hero.hp = run ? Math.min(run.hp, this.st.maxHp) : this.st.maxHp;
    this.vigil = this.tal('vigil'); this.hero.ult = run?.ult ?? 0; if (run && type !== 'village' && has(p, 'splitbell')) this.hero.ult = run.ult = Math.min(100, this.hero.ult + 15);
    if (type !== 'village') this.build();
    if (run && bagAt(p, run)) { let x = 2.6, z = this.hd - 3; for (let k = 0; k < 24 && this.blocked(x, z, 0.8); k++) { x = -x; if (k % 2) z -= 0.8; } this.use('bag', x, z, 1.5); }
  }

  private numbers() { const s = stats(this.p, this.run?.boons); if (this.mod('tight')) s.carry = Math.round(s.carry * 0.67); return s; }
  private tal(t: TalentId) { return hasTalent(this.p, t); }
  boon(b: BoonId) { return !!this.run?.boons.includes(b); }
  get danger() { return this.run?.danger ?? danger(this.p); }
  get place() { return this.region ?? this.run?.zone ?? 'crypt'; }
  /** Peligro más lo que pesa la zona: manda en la vida y el daño del enemigo. */
  /** El Palacio ya empieza alto: su peligro sube a la mitad de ritmo. */
  get weight() { return this.run?.night ? nightWeight(this.run.night) : steep(this.danger) * (this.place === 'palace' ? 0.55 : 1) + ZONES[this.place].base; }
  /** Alguien ha apagado la luz de la sala. */
  /** A oscuras solo se ve junto a una antorcha encendida o pegado al héroe. Las reglas preguntan aquí; el dibujo usa los mismos radios. */
  seen(x: number, z: number) { return !this.dark || Math.hypot(x - this.hero.x, z - this.hero.z) < HALO || !this.snuffed && (this.lamps.some(l => l.lit && Math.hypot(x - l.x, z - l.z) < TORCH) || this.allies.some(a => a.kind === 'wisp' && Math.hypot(x - a.x, z - a.z) < WISP)); }
  /** Un Farolero ha soplado: hasta vencerlo no alumbra ninguna luz. */
  get snuffed() { return this.enemies.some(e => e.kind === 'snuffer' && e.calls > 0 && e.state !== 'dead'); }
  get dark() { return this.lamps.some(l => !l.lit) || this.snuffed; }
  /** Defensa contra el suelo de la zona: el bálsamo de Ágata la da para una expedición. */
  private get soft() { return this.run?.remedy === 'balm' ? 0.5 : 1; }
  private wet(o: { x: number; z: number }) { return !!this.tide?.wet(o.x, o.z); }
  get coins() { return this.run?.coins ?? 0; }
  get load() { return this.coins / this.st.carry; }
  /** Soltar solo sirve con monedas encima y peso que quitarse. Manda igual para el botón y para la tecla. */
  get canDrop() { return this.coins > 0 && this.burden > 0; }
  /** Quien va igual de suelto con carga media. */
  get nimble() { return this.tal('lightfoot') || this.tal('drift') || has(this.p, 'bottomless'); }
  /** 0 ligero, 1 cargado, 2 pesado. */
  get burden() { return this.load >= 1 ? 2 : this.load >= 0.5 ? 1 : 0; }
  get alive() { return this.enemies.filter(e => e.state !== 'dead' && e.kind !== 'debt').length; }
  get boss() { return this.enemies.find(e => isBoss(e.kind) && e.state !== 'dead'); }
  /** Regla de la Pesadilla activa en este piso. */
  private mod(m: ModId) { return !!this.run?.mods?.includes(m); }
  /** Botín: el de la Pesadilla sale con la fuerza de su piso. */
  private make(r: Rng, luck: number, min = 0, zone?: ZoneId): Item { const i = makeItem(this.p, r, luck + Math.min(0.12, (this.run?.night ?? 0) * 0.004), min, zone); if (this.run?.night) { i.deep = this.run.night; i.need = Math.min(i.need!, this.p.level); } return i; }
  private known = new Map<EnemyKind, number>();
  /** Más daño contra lo que ya conoces y donde ya has estado. Se calcula una vez por sala. */
  private lore(k: EnemyKind) { let n = this.known.get(k); if (n === undefined) this.known.set(k, n = lore(this.p, k, this.place)); return n; }
  private get foes() { return this.run?.foes ?? 0; }
  /** El Campanero protege a quien tenga cerca mientras siga en pie. */
  guarded(e: Enemy) { return e.kind !== 'ringer' && this.enemies.some(o => o.kind === 'ringer' && o.state !== 'dead' && o.state !== 'spawn' && o.state !== 'stagger' && Math.hypot(o.x - e.x, o.z - e.z) < 5.5); }
  /** Un Heraldo en pie vuelve intocable a quien nombra. */
  warded(e: Enemy) { return this.enemies.some(o => o.kind === 'herald' && o.ward === e.id && o.state !== 'dead' && o.state !== 'spawn' && o.state !== 'stagger'); }
  refresh() { this.st = this.numbers(); this.hero.hp = Math.min(this.hero.hp, this.st.maxHp); }

  // ---------- Construcción ----------
  private build() {
    const s = this.run!, seed = roomSeed(s), made = !!s.gen && !s.prologue && !['boss', 'story', 'secret'].includes(this.type), r = s.gen ? sub(seed, 'oleadas') : this.rng, d = s.depth;
    const swap = r.next() < 0.5 ? 1 : -1;
    const fight = !made && ['combat', 'elite', 'boss'].includes(this.type), v = new Rng(roomSeed(s) + 77), wild = this.place === 'forest', old = this.place === 'ruins';
    // Desde la segunda expedición la Cripta tiene salas nuevas, con sarcófagos y pinchos.
    const vault = this.place === 'crypt' && this.foes && d && !s.prologue && this.type !== 'boss' && fight && v.next() < 0.6 ? VAULTS[v.int(VAULTS.length)] : undefined;
    if (this.type === 'boss') { this.hw = 7.5; this.hd = 10; } else if (vault) { this.hw = vault.hw; this.hd = vault.hd; } else if (wild) { this.hw = 6.8; this.hd = 9.4; } else if (old) this.hw = 6.6;
    this.hero.z = this.hd - 1.6;
    if (fight) {
      const layouts = [[[-3, -2], [3, -2], [-3, 3], [3, 3]], [[0, 0]], [[-3.2, 0.5], [3.2, 0.5]], [[-2.5, -3], [2.5, 2.5]]];
      const l = this.type === 'boss' ? [[-5, -5.5], [5, -5.5], [-5, 4.5], [5, 4.5]] : layouts[r.int(layouts.length)];
      this.obstacles = l.map(([x, z]) => ({ x: x * swap, z, r: 0.75 }));
    }
    if (vault) { this.obstacles = [...vault.posts.map(([x, z]) => ({ x: x * swap, z, r: 0.7 })), ...vault.tombs.map(([x, z, hw, hd]) => ({ x: x * swap, z, hw, hd }))]; this.spikes = new Spikes(vault.spikes.map(([x, z, g]) => ({ x: x * swap, z, g }))); }
    if (wild && fight) { this.obstacles = this.type === 'boss' ? [[-5.4, -6, 0.9], [5.4, -6, 0.9], [-5.6, 3.6, 0.8], [5.6, 3.6, 0.8]].map(([x, z, r]) => ({ x, z, r })) : GROVES[v.int(GROVES.length)].map(([x, z, r]) => ({ x: x * swap, z, r })); this.thorns = new Thorns(this.type !== 'boss'); }
    if (old && fight) { this.obstacles = [{ x: 0, z: 0, r: 0.75 }, ...(this.type === 'boss' ? [[-4.4, -4.4, 0.8], [4.4, -4.4, 0.8], [-4.4, 4.4, 0.8], [4.4, 4.4, 0.8]] : COLUMNS[v.int(COLUMNS.length)]).map(([x, z, r]) => ({ x: x * swap, z, r }))]; this.sun = new Sun(this.type !== 'boss'); }
    if (this.place === 'mines' && fight) {
      const m = MINE_ROOMS[r.int(MINE_ROOMS.length)], big = this.type === 'boss';
      this.obstacles = big ? [] : m.posts.map(([x, z]) => ({ x: x * swap, z, r: 0.55 }));
      this.tide = new Tide((big ? BOSS_DECKS : m.decks).map(([x, z, hw, hd]) => ({ x: x * swap, z, hw, hd })), swap === 1 ? 1 : -1, !big);
    }
    if (this.place === 'palace' && fight) this.tax = new Toll(this.type === 'boss' ? BOSS_SLABS : SLABS, this.type !== 'boss');
    const crack = d === s.secretAt && !s.secretDone && this.type !== 'secret', at: P[] = [[0, -2], [2.2, -2], [0, -5]];
    if (made) {
      const m = plan(seed, this.place, this.type, s.next.length === 1 ? 1 : 2, crack ? swap : 0), hot = FIGHTS.includes(this.type); this.hw = m.hw; this.hd = m.hd; this.hero.z = m.hd - 1.6; this.spots = m.spots; at.splice(0, m.uses.length, ...m.uses);
      this.obstacles = [...m.posts, ...m.tombs, ...m.walls]; this.walls = new Set(m.walls); this.lamps = m.lamps.map(([x, z]) => ({ x, z, lit: false, t: 0 }));
      if (m.spikes.length && this.foes) this.spikes = new Spikes(m.spikes); if (m.slabs.length) this.tax = new Toll(m.slabs, true); if (m.decks.length) this.tide = this.type === 'flood' ? new Pool(m.decks, swap === 1 ? 1 : -1) : new Tide(m.decks, swap === 1 ? 1 : -1, true);
      if (this.place === 'forest' && hot) { this.thorns = new Thorns(true); for (const [x, z, q] of m.briars) this.thorns.grow(x, z, q, 60, 0.4); } if (this.place === 'ruins' && (this.type === 'combat' || this.type === 'elite')) this.sun = new Sun(true);
    }
    this.solid = new Set(this.obstacles);
    const pick = (): EnemyKind => { const n = r.next(); if (s.night && r.next() < 0.3) return STRANGERS[r.int(STRANGERS.length)]; if (wild) return d > 1 && n < 0.16 ? 'stag' : d && n < 0.36 ? 'spitter' : n < 0.7 ? 'wolf' : 'sprout'; if (old) return d && n < 0.2 ? 'seer' : d && n < 0.42 ? 'discus' : n < 0.7 ? 'statue' : 'scarab'; if (this.place === 'palace' && d) return n < 0.26 ? 'minion' : n < 0.48 ? 'stalker' : n < 0.78 ? 'guard' : 'mage'; return d === 0 ? 'minion' : n < 0.42 ? 'minion' : n < 0.62 ? 'stalker' : n < 0.82 ? 'guard' : 'mage'; };
    // Como mucho dos tipos nuevos por sala, para que se entienda la pelea.
    const news = this.foes && d ? wild || old ? [] : NEWCOMERS[this.place].slice(0, this.foes) : []; while (news.length > 2) news.splice(r.int(news.length), 1);
    const group = (n: number): [EnemyKind, Trait?][] => { const w: EnemyKind[] = []; for (let k = 0; k < n; k++) { const x = news.length && r.next() < 0.34 ? news[r.int(news.length)] : undefined; w.push(x && w.filter(y => y === x).length < (x === 'archer' ? 2 : 1) ? x : pick()); }
      // Uno solo de los que mandan en la pelea; los Brotes vienen de dos en dos.
      for (const [one, max, plain] of [['stag', 1, 'wolf'], ['spitter', 2, 'sprout'], ['seer', 1, 'scarab'], ['statue', 2, 'discus'], ['discus', 2, 'scarab']] as const) { let c = 0; w.forEach((x, k) => { if (x === one && ++c > max) w[k] = plain; }); }
      return w.flatMap((x): [EnemyKind, Trait?][] => x === 'sprout' ? [[x], [x]] : [[x]]); };
    const tough = (): EnemyKind => wild ? (['wolf', 'spitter', 'stag'] as const)[r.int(3)] : old ? (['scarab', 'statue', 'discus'] as const)[r.int(3)] : (['guard', 'stalker', 'mage'] as const)[r.int(3)], weakling: EnemyKind = wild ? 'sprout' : old ? 'scarab' : 'minion';
    const trait = (): Trait => { const all: Trait[] = ['swift', 'armored', 'explosive', 'frost', 'twin']; return all[r.int(this.foes ? 5 : 3)]; };
    if (this.type === 'combat') this.waves = d === 0 && wild ? [[['sprout'], ['sprout'], ['sprout']], [['wolf'], ['sprout'], ['sprout']], [['wolf'], ['wolf'], ['sprout']]] : d === 0 && old ? [[['scarab'], ['scarab']], [['statue'], ['scarab']], [['statue'], ['scarab'], ['scarab']]] : d === 0 ? [[['minion'], ['minion']], [['minion'], ['minion'], ['guard']], [['minion'], ['stalker'], ['minion']]] : [group(3 + (d >> 1)), group(4), group(3 + (d >> 1))];
    if (s.prologue) { this.obstacles = [{ x: -3.2, z: -1, r: 0.75 }, { x: 3.2, z: -1, r: 0.75 }]; this.waves = [[['minion']], [['minion'], ['minion']]]; }
    if (this.type === 'dark') this.waves = [group(3), group(3 + (d >> 1))]; if (this.type === 'flood') this.waves = [group(3), group(4)];
    if (this.type === 'elite') this.waves = [[[tough(), trait()], [weakling], [weakling]], group(4)];
    if (this.danger >= 4 && this.waves.length && !s.prologue) for (const w of this.waves) w.push([pick()]);
    if (this.mod('crowd')) for (const w of this.waves) w.push([pick()]);
    if (this.danger >= 8) { if (this.type === 'elite') this.waves[1][0] = [tough(), trait()]; else if (this.type === 'combat') this.waves[0][0] = [this.waves[0][0][0], trait()]; }
    if (this.type === 'boss') this.waves = [[[s.boss ?? 'boss']]];
    if (this.type === 'treasure') { if (!made) at[0] = [-2.2, -2]; this.use('chest', ...at[0]); this.use('cursed', ...at[1]); if (r.next() < 0.6) this.use('gold', ...at[2]); if (this.foes > 1 && this.place === 'crypt' && r.next() < 0.45) this.uses.find(u => u.kind === 'chest')!.ref = 'mimic'; }
    if (this.type === 'shrine') this.use('altar', ...at[0]);
    if (this.type === 'merchant') this.use('merchant', ...(made ? at[0] : [0, -2.4] as P));
    if (this.type === 'hoard') this.use('hoard', ...at[0]);
    // Sala oscura y sala inundada: el cofre se ve desde el principio, pero hay que ganárselo.
    if (this.type === 'dark' || this.type === 'flood') this.use('chest', ...at[0], 1.7, this.type === 'dark' ? { ref: 'lamp' } : {});
    if (this.type === 'sleeper') { const e = this.spawn(tough(), ...at[1], trait()); e.asleep = true; e.state = 'move'; e.face = r.range(0, TAU); this.use('gold', ...at[0], 1.7, { ref: 'free' }); this.use('stab', ...at[1], 1.6); }
    if (this.type === 'story') this.use('ferran', 0, -2, 1.7, { crypt: {}, mines: { ref: 'lope' }, palace: { ref: 'debt' }, forest: { ref: 'iria' }, ruins: { ref: 'teo' } }[this.place]);
    if (this.type === 'secret') { this.use('gold', 0, -4, 1.7); this.drop('key', -2.5, -2); this.drop('name', 2.5, -2); if (!this.p.flags[PAGES[this.place]]) this.drop('page', 0, 0); for (let k = 0; k < 10; k++) this.drop('coin', r.range(-3, 3), r.range(-4, 2)); }
    if (this.waves.length) { this.nextWave = 0; this.wave(); } else this.clear(true);
    if (this.type === 'sleeper') { this.waves = [[[weakling], [weakling]]]; this.nextWave = 0; } if (this.type === 'hoard') { this.waves = [[[tough(), this.danger >= 4 ? trait() : undefined], ...group(2)]]; this.nextWave = 0; }
    if (crack) this.use('crack', (this.hw - 0.5) * swap, -1.5, 1.7);
  }
  private use(kind: UseKind, x: number, z: number, r = 1.7, extra: Partial<Usable> = {}) { const u = { id: this.id++, kind, x, z, r, used: false, ...extra }; this.uses.push(u); if (['chest', 'gold', 'cursed', 'altar', 'merchant', 'ferran', 'hoard'].includes(kind)) this.obstacles.push({ x, z, r: 0.8 }); return u; }
  addUse = this.use.bind(this);
  /** Para lo que solo se ve: saber si un punto está ocupado. */
  blockedAt(x: number, z: number, r: number) { return !!this.blocked(x, z, r); }

  private wave() {
    // Ir cargado llama a una élite por sala: más peligro, mejor botín.
    const clear = this.type === 'dark' ? 5 : 4.5, lure = !this.lured && this.type === 'combat' && this.burden > 0 && !!this.run!.depth;
    for (let [kind, elite] of this.waves[this.nextWave++] ?? []) {
      const call = lure && !this.lured; if (call) { this.lured = true; elite = (['swift', 'armored', 'explosive', 'frost', 'twin'] as const)[this.rng.int(this.foes ? 5 : 3)]; }
      let x = 0, z = -4;
      // Los sitios vienen con la sala; solo se salta el que quede encima del héroe.
      const k = isBoss(kind) ? -1 : this.spots.findIndex(([x, z]) => Math.hypot(x - this.hero.x, z - this.hero.z) > clear); if (k >= 0) { const [q] = this.spots.splice(k, 1); [x, z] = q; this.spots.push(q); }
      else for (let k = 0; k < 20 && !isBoss(kind); k++) { x = this.rng.range(-this.hw + 1.2, this.hw - 1.2); z = this.rng.range(-this.hd + 1.5, 3); if (Math.hypot(x - this.hero.x, z - this.hero.z) > clear && !this.blocked(x, z, 0.7)) break; }
      const e = this.spawn(kind, x, z, elite); if (call) this.events.push({ t: 'lured', id: e.id });
    }
  }
  spawn(kind: EnemyKind, x: number, z: number, elite?: Trait): Enemy {
    const d = ENEMIES[kind], scale = 1.06 * (1 + (this.run?.depth ?? 0) * 0.17 + this.weight * DANGER.hp);
    const max = Math.round(d.hp * (kind === 'debt' ? 1 : scale) * (elite ? 2.2 : 1) * (this.mod('frail') ? 0.7 : this.mod('stout') ? 1.35 : 1));
    const e: Enemy = { id: this.id++, kind, elite, x, z, face: Math.atan2(this.hero.x - x, this.hero.z - z), hp: max, max, state: 'spawn', t: 0, cd: this.rng.range(0.4, 1.2), aim: { x, z }, move: '', gold: kind === 'boss' ? 130 : 0, calls: 0, slow: 0, weak: 0, root: 0, fear: 0, air: 0, phase: 0 };
    if (Object.values(NEWCOMERS).some(l => l.includes(kind)) && !this.p.flags['met-' + kind]) { this.p.flags['met-' + kind] = 1; this.events.push({ t: 'met', kind }); }
    this.enemies.push(e); return e;
  }
  private clear(quiet = false) {
    this.cleared = true; if (this.tide instanceof Pool) this.tide.drain();
    if (!quiet && !this.run!.prologue) { if (this.type === 'elite') progress(this.p, 'elites'); if (this.type === 'boss') progress(this.p, 'bosses'); if (this.swept && !this.scorched) this.awaken('stillhour'); this.recall(); }
    const n = this.run!.next, cure = quiet ? 0 : (has(this.p, 'evergreen') ? 0.12 : 0) + (this.run!.remedy === 'salve' ? 0.08 : 0); if (cure && this.hero.hp < this.st.maxHp) { this.heal(this.st.maxHp * cure); this.events.push({ t: 'mend', n: Math.round(this.st.maxHp * cure) }); }
    if (!this.run!.prologue) { if (this.type !== 'boss') count(this.p, 'r:' + this.type); if (this.burden && !quiet) count(this.p, 'heavy'); }
    if (this.type === 'boss') { this.use('exit', this.run!.night ? -3 : 0, -this.hd + 2, 1.6); if (this.run!.night) this.use('door', 3, -this.hd + 2, 1.4, { to: 'combat', ref: 'deep' }); }
    else {
      n.forEach((to, k) => this.use('door', n.length === 1 ? 0 : k ? 3.5 : -3.5, -this.hd + 0.7, 1.2, { to, auto: true }));
      // Siempre se puede volver a casa desde una sala tranquila: irse también es decidir.
      if (this.run!.prologue) { this.use('exit', 0, -this.hd + 2, 1.6); this.use('chest', 0, -2, 1.7); }
      // En la sala tranquila de la mitad la salida es una piedra de camino: por ella también se vuelve.
      else if (this.run!.depth > 0 || !quiet) this.use('exit', -this.hw + 1.4, this.hd - 1.6, 1.4, this.run!.depth === WAY && this.type !== 'secret' ? { ref: 'way' } : {});
    }
    this.leaf();
    for (const z of this.zones) if (!z.friendly) z.dmg = 0;
    if (!quiet) this.events.push({ t: 'clear' });
  }

  /** Una hoja suelta por expedición, donde no estorbe. No gasta azar de la sala: el botín sale igual con ella o sin ella. */
  private leaf() {
    const s = this.run!, n = nextNote(this.p, this.place); if (!n || s.prologue || this.type === 'boss' || s.depth !== 1 + s.seed % 2 || this.uses.some(u => u.kind === 'note')) return;
    for (const [x, z] of [[-1, 0.1], [1, 0.1], [-1, 0.4], [1, 0.4], [-1, -0.3], [1, -0.3]]) { const at = [x * (this.hw - 1.3), z * this.hd] as const; if (this.blocked(...at, 0.7) || this.uses.some(u => Math.hypot(u.x - at[0], u.z - at[1]) < 2.4)) continue; this.use('note', ...at, 1.5, { ref: n.id }); return; }
  }
  /** El prólogo retiene a los enemigos hasta que se aprende a andar y a esquivar. */
  hold = false;
  /** Rutinas de los vecinos de la aldea. */
  folk?: (dt: number) => void;
  // ---------- Paso ----------
  step(dt: number, i: Input) {
    if (this.hero.state === 'dead') return;
    this.time += dt; if (this.run) this.run.time = (this.run.time ?? 0) + dt;
    if (this.run && !this.run.prologue && this.type !== 'boss') spendBoost(this.p, dt);
    this.stepHero(dt, i);
    this.halt = Math.max(0, this.halt - dt); for (const e of [...this.enemies]) if (!this.halt || e.state === 'dead') this.stepEnemy(e, dt);
    this.loud(this.hero.moving > 0.3 && this.hero.state !== 'dodge' ? WEIGHT.step[this.burden] * dt : this.hero.state === 'dodge' ? 0 : -WEIGHT.hush * dt); this.stepShots(dt); this.stepTraps(dt); this.stepAllies(dt); this.stepTide(dt); this.stepToll(dt); this.stepGround(dt);
    this.stepLamps(dt);
    this.stepZones(dt);
    this.stepPicks(dt);
    this.enemies = this.enemies.filter(e => e.state !== 'dead' || e.t < 2.2);
    if (this.type === 'village') { this.folk?.(dt); return; }
    if (this.hold) return;
    const more = this.nextWave < this.waves.length; if (!this.cleared && this.alive <= (more && this.danger >= 2 ? 1 : 0)) { if (more) this.wave(); else if (this.ambush) { this.ambush = false; this.cleared = true; for (const z of this.zones) z.dmg = 0; } else this.clear(); }
    this.stepDebt(dt);
  }

  private stepHero(dt: number, i: Input) {
    const h = this.hero, m = Math.hypot(i.x, i.z), run = this.run;
    this.frostCd -= dt; h.chill = Math.max(0, h.chill - dt); h.t += dt; h.inv = Math.max(0, h.inv - dt); h.atkCd -= dt; h.dodgeCd = Math.max(0, h.dodgeCd - dt); h.ward = Math.max(0, h.ward - dt); for (const k of [0, 1, 2]) h.skillCd[k] = Math.max(0, h.skillCd[k] - dt);
    h.rage = Math.max(0, h.rage - dt); h.swift = Math.max(0, h.swift - dt); h.edge = Math.max(0, h.edge - dt); h.stride = Math.max(0, h.stride - dt); h.veil = Math.max(0, h.veil - dt);
    const dirx = m > 0.1 ? i.x / m : 0, dirz = m > 0.1 ? i.z / m : 0;
    const slow = (h.chill > 0 ? 0.65 : 1) * (this.thorns?.at(h.x, h.z) && !has(this.p, 'briarheart') ? this.soft < 1 ? 0.8 : 0.6 : 1) * (this.wet(h) && !has(this.p, 'undertow') ? 0.72 : 1) * (this.burden === 1 && this.nimble ? 1 : WEIGHT.walk[this.burden]) * (h.rage > 0 ? 1.15 : 1) * (h.swift > 0 ? 1.15 : 1) * (h.stride > 0 ? 1.25 : 1);
    h.moving = 0;
    if (i.potion && run && this.p.potions > 0 && h.hp < this.st.maxHp && h.state !== 'dodge') { this.p.potions--; this.heal(this.st.maxHp * (run.remedy === 'tonic' ? 0.65 : 0.45)); this.events.push({ t: 'potion' }); }
    if (i.drop && run && this.canDrop) { if (this.canStash) this.stash(); else this.spill(Math.min(8, run.coins)); }
    // Una pulsación un poco adelantada se recuerda: el botón nunca parece fallar.
    this.wantDodge = i.dodge ? 0.16 : Math.max(0, this.wantDodge - dt); [i.skill, i.skill2, i.skill3].forEach((on, k) => { this.wantSkill[k] = on ? 0.16 : Math.max(0, this.wantSkill[k] - dt); });
    this.wantUlt = i.ult ? 0.16 : Math.max(0, this.wantUlt - dt);
    if (this.wantUlt > 0 && run && h.ult >= 100 && !this.cleared) this.startUlt();
    if (h.ulting > 0) this.stepUlt(dt);
    const any = run && h.state !== 'dodge' && h.state !== 'skill' && this.wantSkill.some(n => n > 0), own = any ? kit(this.p) : [], slot = any ? [0, 1, 2].find(k => this.wantSkill[k] > 0 && h.skillCd[k] <= 0 && skillOpen(this.p, own[k])) : undefined;
    if (this.wantDodge > 0 && h.dodgeCd <= 0 && h.state !== 'dodge') {
      this.wantDodge = 0;
      h.state = 'dodge'; h.t = 0; h.dodgeCd = 0.95 * this.st.dodge * (this.boon('shadow') ? 0.75 : 1) * (this.tal('instinct') && h.hp < this.st.maxHp * 0.5 ? 0.55 : 1); if (this.boon('shadow') || has(this.p, 'moonless')) this.grudge = true; if (fullSet(this.p, 'dusk')) h.edge = 2; if (has(this.p, 'longroad')) h.stride = 2; h.inv = Math.max(h.inv, 0.32); h.rammed.clear();
      h.dx = m > 0.1 ? dirx : Math.sin(h.face); h.dz = m > 0.1 ? dirz : Math.cos(h.face); h.face = Math.atan2(h.dx, h.dz);
      if (this.boon('tornbag') && run) this.spill(Math.min(2, run.coins));
      if (run && has(this.p, 'shortfuse') && !this.cleared) this.zone(h.x, h.z, 2, 0.8, this.power(0.6), -1, { friendly: true, charge: true });
      this.events.push({ t: 'dodge' }); this.loud(WEIGHT.roll[this.burden]);
    } else if (slot !== undefined) {
      const id = own[slot]; this.wantSkill[slot] = 0; this.unveil(); if (isMem(id)) this.owed.add(id); if (has(this.p, 'oath')) this.heal(5); h.state = 'skill'; h.t = 0; h.struck = false; h.cast = id; h.skillCd[slot] = SKILLS[id].cd * this.st.skill * (this.boon('whirl') ? 0.65 : 1) * (id === 'nova' && this.tal('winter') ? 0.75 : id === 'leap' && this.tal('nimble') ? 0.7 : 1); h.again = false; h.rammed.clear();
      // Se apunta hacia donde se mueve el dedo; si está quieto, al enemigo más cercano.
      const e = this.nearest(9); if (id === 'charge' || id === 'blink' || id === 'tether') { if (m > 0.1) h.face = Math.atan2(dirx, dirz); else if (e && id !== 'blink') h.face = Math.atan2(e.x - h.x, e.z - h.z); } else if (e) h.face = Math.atan2(e.x - h.x, e.z - h.z);
      h.dx = Math.sin(h.face); h.dz = Math.cos(h.face); if (id === 'charge' || id === 'leap' || id === 'blink' || id === 'tether') h.inv = Math.max(h.inv, 0.42);
      if (classOf(this.p) === 'mage') h.surge = true; if (e && fullSet(this.p, 'stars')) this.zone(e.x, e.z, 1.9, 0.42, this.power(0.7), -1, { friendly: true });
      this.events.push({ t: 'cast', id });
    }
    if (h.state === 'dodge') {
      const v = 12.5 * (this.boon('shadow') || this.burden === 1 && this.nimble ? 1 : WEIGHT.dodge[this.burden]);
      this.slide(h, h.dx * v * dt, h.dz * v * dt, HERO_R);
      if (this.tal('frostwake')) for (const e of this.targets()) if (!h.rammed.has(e.id) && !isBoss(e.kind) && this.gap(e) < 1.1) { h.rammed.add(e.id); this.stagger(e, 1); this.events.push({ t: 'burst', x: e.x, z: e.z, r: 0.8, look: 'spark' }); }
      if (this.tal('ram')) for (const e of this.targets()) if (!h.rammed.has(e.id) && this.gap(e) < 0.4) { h.rammed.add(e.id); this.damage(e, this.st.dmg * 0.6, true); }
      if (h.t > 0.3) { h.state = 'free'; h.t = 0; const e = this.tal('rollshot') && run ? this.nearest(8) : undefined; if (e) { h.face = Math.atan2(e.x - h.x, e.z - h.z); this.volley({ look: 'bolt', speed: 18, n: 1, spread: 0, pierce: 1, splash: 0 }, this.power(0.55), 8, false); } }
    } else {
      const k = h.state === 'attack' ? (h.struck ? 0.85 : 0.5) : h.state === 'skill' ? (h.cast === 'charge' || h.cast === 'leap' || h.cast === 'tether' ? 0 : 0.6) : 1;
      if (m > 0.1) { h.moving = Math.min(1, m) * k; this.slide(h, dirx * this.st.speed * slow * h.moving * dt, dirz * this.st.speed * slow * h.moving * dt, HERO_R); if (h.state === 'free') h.face += wrap(Math.atan2(dirx, dirz) - h.face) * Math.min(1, dt * 16); }
      if (h.state === 'free' && run) this.tryAttack();
      if (h.state === 'attack') {
        const w = baseOf(this.p.gear.weapon.base).weapon!;
        if (!h.struck && h.t >= w.hitAt) { h.struck = true; const surge = h.surge ? 1.5 : 1; h.surge = false; if (w.shot) this.volley(w.shot, surge * (this.tal('overload') && ++this.casts % 5 === 0 ? 2 : 1), w.range + 1.5, w.stagger); else this.strike(w.range, w.arc, (h.combo === 2 && this.tal('momentum') ? 1.6 : 1) * (this.tal('breaker') ? 1.1 : 1), w.stagger || h.combo === 2, this.tal('breaker') || !!w.breaks); if (this.boon('echo') && ++this.hits % 3 === 0) { if (w.shot) this.volley(w.shot, 1, w.range + 1.5, false, 0.12); else this.strike(w.range + 0.6, w.arc, 1, false); } }
        if (h.t >= w.dur) { h.state = 'free'; h.atkCd = w.cd; h.combo = (h.combo + 1) % 3; }
      }
      if (h.state === 'skill') {
        this.stepSkill(h.cast, dt);
      }
    }
    this.near = null; let best = 1e9;
    for (const u of this.uses) { if (u.used) continue; const d = Math.hypot(u.x - h.x, u.z - h.z); if (d < u.r + 0.35 && d < best) { best = d; this.near = u; } }
    if (this.type === 'village') { const f = this.facing = focus(this.uses, h.x, h.z, this.facing); this.near = f && within(f, h.x, h.z) ? f : null; }
    // La grieta es un secreto: no se nombra hasta que se puede empujar.
    else this.facing = this.cleared ? this.near ?? focus(this.uses.filter(u => u.kind !== 'crack' && this.seen(u.x, u.z)), h.x, h.z, this.facing) : null;
    const u = this.near as Usable | null;
    if (u && (this.cleared || this.type === 'village') && ((u.auto && best < 1.1 && !this.dark) || (i.use && !u.auto))) this.activate(u);
  }
  private tryAttack() {
    const h = this.hero, w = baseOf(this.p.gear.weapon.base).weapon!; if (h.atkCd > 0 || h.veil > 0 && h.moving > 0.1) return;
    let best: Enemy | null = null, bd = w.range - 0.15;
    for (const e of this.targets()) { const d = this.gap(e) + (this.warded(e) ? 1.5 : 0); if (!e.asleep && d < bd && (!w.shot || this.sees(e))) { bd = d; best = e; } }
    // Entre zarzas y sin nadie cerca, el arma abre camino.
    if (!best && this.thorns?.at(h.x, h.z)) { h.state = 'attack'; h.t = 0; h.struck = false; this.events.push({ t: 'swing', combo: h.combo }); return; }
    if (!best) return; this.unveil();
    h.state = 'attack'; h.t = 0; h.struck = false; h.face = Math.atan2(best.x - h.x, best.z - h.z);
    this.events.push({ t: 'swing', combo: h.combo });
  }
  /** Entre el héroe y el enemigo no hay columnas: los disparos chocan con ellas. */
  sees(e: Enemy) { const h = this.hero, d = Math.hypot(e.x - h.x, e.z - h.z), n = Math.ceil(d / 0.4); for (let k = 1; k < n; k++) if (this.blocked(h.x + (e.x - h.x) * k / n, h.z + (e.z - h.z) * k / n, 0.12)) return false; return true; }
  private nearest(max: number) { let best: Enemy | undefined, bd = max; for (const e of this.targets()) { if (e.asleep) continue; const d = this.gap(e) + (this.sees(e) ? 0 : 3) + (this.warded(e) ? 4 : 0); if (d < bd) { bd = d; best = e; } } return best; }
  /** Las habilidades pegan igual con cualquier arma de la clase; mejorarla sí cuenta. */
  private power(mult: number) { return mult * (this.boon('whirl') ? 1.3 : 1) * 16 / baseOf(this.p.gear.weapon.base).weapon!.dmg; }
  private volley(s: Shot, mult: number, range: number, stagger: boolean, off = 0, back = false) {
    this.mow(this.hero.x, this.hero.z, 0.3);
    const h = this.hero, comet = has(this.p, 'comet') && s.look === 'orb', all = has(this.p, 'verdict') && s.look === 'bolt';
    for (let k = 0; k < s.n; k++) { const a = h.face + off + (s.n > 1 ? (k / (s.n - 1) - 0.5) * s.spread : 0) + (back ? Math.PI : 0); this.shots.push({ id: this.id++, look: s.look, x: h.x + Math.sin(a) * 0.5, z: h.z + Math.cos(a) * 0.5, vx: Math.sin(a) * s.speed, vz: Math.cos(a) * s.speed, left: range / s.speed, mult, pierce: all ? 99 : s.pierce, splash: comet ? 3 : s.splash, stagger, hit: [] }); }
  }
  private stepSkill(id: SkillId, dt: number) {
    const h = this.hero, big = this.boon('whirl') ? 1.25 : 1, first = (at: number) => !h.struck && h.t >= at && (h.struck = true), done = (at: number) => { if (h.t > at) { h.state = 'free'; h.t = 0; } };
    const area = (x: number, z: number, r: number, mult: number, freeze = 0) => { this.mow(x, z, r); for (const e of this.targets()) if (Math.hypot(e.x - x, e.z - z) - ENEMIES[e.kind].r < r) { this.land(e, this.power(mult), true, true, Math.atan2(e.x - x, e.z - z)); if (freeze && e.state !== 'dead' && !isBoss(e.kind)) this.stagger(e, freeze); } this.events.push({ t: 'skill', id, r, x, z }); };
    if (id === 'spin') { if (first(0.22)) area(h.x, h.z, 3.1 * big, 1.6); if (h.struck && !h.again && h.t >= 0.44 && this.tal('aftershock')) { h.again = true; area(h.x, h.z, 3.1 * big, 0.8); } done(0.6); }
    else if (id === 'nova') { if (first(0.25)) { const r = 3.6 * big * (this.tal('winter') ? 1.25 : 1); if (this.tal('deepfrost')) for (const e of this.targets()) if (this.gap(e) < r) e.weak = 3; area(h.x, h.z, r, 0.8, 1.7); } done(0.55); }
    else if (id === 'ward') { if (first(0)) { h.ward = 3 * big + (this.tal('bastion') ? 2 : 0); this.events.push({ t: 'skill', id, r: 1.6, x: h.x, z: h.z }); } done(0.25); }
    else if (id === 'charge') { this.slide(h, h.dx * 16 * big * dt, h.dz * 16 * big * dt, HERO_R); for (const e of this.targets()) if (!h.rammed.has(e.id) && this.gap(e) < 0.7) { h.rammed.add(e.id); this.land(e, this.power(1.2), true, true, h.face); if (this.tal('stampede')) this.heal(4); } done(0.36); }
    else if (id === 'blink') { if (first(0)) { const x = h.x, z = h.z; for (let k = 0; k < 10; k++) this.slide(h, h.dx * 0.45, h.dz * 0.45, HERO_R); area(x, z, 2.5 * big, 1.6); if (this.tal('twostep')) area(h.x, h.z, 2.5 * big, 1.1); } done(0.22); }
    else if (id === 'meteor') { if (first(0.2)) { const e = this.nearest(9), x = e?.x ?? h.x + h.dx * 4, z = e?.z ?? h.z + h.dz * 4; this.zone(x, z, 2.4 * big, 0.45, this.power(2.2), -1, { friendly: true }); if (this.tal('twin')) this.zone(x, z, 2.4 * big, 0.85, this.power(1.1), -1, { friendly: true }); } done(0.5); }
    else if (id === 'volley') { if (first(0.18)) { this.volley({ look: 'bolt', speed: 18, n: this.tal('dense') ? 10 : 7, spread: 1.0, pierce: 1, splash: 0 }, this.power(0.5), 7.5 * big, true); this.events.push({ t: 'skill', id, r: 0, x: h.x, z: h.z }); } done(0.45); }
    else if (id === 'trap') { if (first(0.15)) { this.traps.push({ id: this.id++, x: h.x + h.dx * 0.9, z: h.z + h.dz * 0.9, t: 0 }); if (this.tal('twintrap')) this.traps.push({ id: this.id++, x: h.x - h.dx * 1.6, z: h.z - h.dz * 1.6, t: 0 }); while (this.traps.length > (this.tal('twintrap') ? 4 : 2)) this.traps.shift(); this.events.push({ t: 'skill', id, r: 0, x: h.x, z: h.z }); } done(0.35); }
    else if (id === 'leap') { if (first(0)) this.volley({ look: 'bolt', speed: 18, n: 3, spread: 0.35, pierce: 1, splash: 0 }, this.power(0.7), 7.5 * big, true); this.slide(h, -h.dx * 13 * dt, -h.dz * 13 * dt, HERO_R); done(0.3); }
    else if (id === 'rift') { if (first(0.24)) { const len = Math.min(7 * big, this.reach(h.x, h.z, h.face, 7 * big)), s = Math.sin(h.face), c = Math.cos(h.face); for (let k = 1; k < len; k++) this.mow(h.x + s * k, h.z + c * k, 0.9); for (const e of this.targets()) { const dx = e.x - h.x, dz = e.z - h.z, f = dx * s + dz * c, r = ENEMIES[e.kind].r; if (f < -0.3 || f > len + r || Math.abs(dx * c - dz * s) > 0.95 + r) continue; this.land(e, this.power(1.35), true, true, h.face); this.credit(id); if (this.holds(e)) { this.stagger(e, 1); e.air = 0.5; } } this.events.push({ t: 'mem', id, x: h.x, z: h.z, r: 0, ang: h.face, len }); } done(0.5); }
    else if (id === 'hook') { if (first(0.18)) { for (const e of this.targets().filter(e => this.gap(e) < 7 * big && this.sees(e)).sort((a, b) => this.gap(a) - this.gap(b)).slice(0, 3)) { const a = Math.atan2(e.x - h.x, e.z - h.z), d = Math.hypot(e.x - h.x, e.z - h.z) - 1.5; this.events.push({ t: 'mem', id, x: e.x, z: e.z, r: 0, ang: a, len: d }); this.land(e, this.power(0.6), true, true, a); this.credit(id); if (e.state === 'dead') continue; e.weak = Math.max(e.weak, isBoss(e.kind) ? 2 : 3); if (this.holds(e) && e.kind !== 'colossus') { this.stagger(e, 0.8); if (d > 0) e.drag = { vx: -Math.sin(a) * d / 0.2, vz: -Math.cos(a) * d / 0.2, t: 0.2 }; } } } done(0.45); }
    else if (id === 'howl') { if (first(0.15)) { const r = 5.5 * big; h.stride = Math.max(h.stride, 3); for (const e of this.targets()) if (this.holds(e) && !e.asleep && this.gap(e) < r) { this.stagger(e, 0.15); e.fear = 2; this.credit(id); } this.events.push({ t: 'mem', id, x: h.x, z: h.z, r }); } done(0.35); }
    else if (id === 'chime') { if (first(0.3)) { for (const e of this.targets()) if (!e.asleep) { this.stagger(e, isBoss(e.kind) ? 0.8 : 1.5); this.credit(id); } this.events.push({ t: 'mem', id, x: h.x, z: h.z, r: 9 }); } done(0.55); }
    else if (id === 'wisp') { if (first(0.15)) { this.allies = this.allies.filter(a => a.kind !== 'wisp'); this.ally('wisp', h.x, h.z, 6); this.events.push({ t: 'mem', id, x: h.x, z: h.z, r: 2.4 * big }); } done(0.35); }
    else if (id === 'roots') { if (first(0.2)) { const e = this.nearest(9), x = e?.x ?? h.x + h.dx * 4, z = e?.z ?? h.z + h.dz * 4; this.zone(x, z, 2.7 * big, 0.3, this.power(0.9), -1, { friendly: true, root: 2.5 }); } done(0.45); }
    else if (id === 'embers') { if (first(0)) { h.trail = 3; this.coalT = 0; this.events.push({ t: 'mem', id, x: h.x, z: h.z, r: 0.95 }); } done(0.15); }
    else if (id === 'stillhour') { if (first(0.15)) { if (this.targets().length) this.credit(id); this.halt = 1.5; this.events.push({ t: 'mem', id, x: h.x, z: h.z, r: 9 }); } done(0.3); }
    else if (id === 'tether') {
      // Con el dedo se apunta; cerca de esa línea manda el enemigo. Sin nadie, hasta el muro.
      if (first(0)) { const e = this.targets().filter(e => this.gap(e) < 9 * big && this.sees(e) && Math.cos(Math.atan2(e.x - h.x, e.z - h.z) - h.face) > 0.8).sort((a, b) => this.gap(a) - this.gap(b))[0]; if (e) { h.face = Math.atan2(e.x - h.x, e.z - h.z); h.dx = Math.sin(h.face); h.dz = Math.cos(h.face); } const len = Math.max(0, e ? this.gap(e) - 0.5 : this.reach(h.x, h.z, h.face, 8 * big) - HERO_R); this.line = { left: len, id: e?.id ?? -1 }; h.inv = Math.max(h.inv, len / 24 + 0.2); this.events.push({ t: 'mem', id, x: h.x, z: h.z, r: 0, ang: h.face, len }); }
      const go = Math.min(this.line.left, 24 * dt); this.slide(h, h.dx * go, h.dz * go, HERO_R); this.line.left -= go;
      if (this.line.left <= 0.01) { const e = this.targets().find(e => e.id === this.line.id); if (e && this.gap(e) < 1.6) { this.land(e, this.power(1.3), true, true, h.face); this.credit(id); } h.edge = Math.max(h.edge, 2); h.state = 'free'; h.t = 0; h.atkCd = 0; }
    }
    else if (id === 'disc') { if (first(0.18)) { const a = this.ally('disc', h.x, h.z, 3); a.vx = h.dx * 14; a.vz = h.dz * 14; this.events.push({ t: 'mem', id, x: h.x, z: h.z, r: 0, ang: h.face, len: 6.5 }); } done(0.4); }
    else if (id === 'fade') { if (first(0)) { if (this.targets().some(e => this.gap(e) < 6)) this.credit(id); h.veil = 2.5; h.stride = Math.max(h.stride, 2.5); this.events.push({ t: 'mem', id, x: h.x, z: h.z, r: 1 }); } done(0.1); }
    else if (id === 'flock') { if (first(0.2)) { const e = this.nearest(8), l = e ? Math.min(4.5, this.gap(e) + 0.4) : 3.5; this.allies = this.allies.filter(a => a.kind !== 'flock'); this.ally('flock', clamp(h.x + h.dx * l, -this.hw + 0.8, this.hw - 0.8), clamp(h.z + h.dz * l, -this.hd + 0.8, this.hd - 0.8), 3); this.events.push({ t: 'mem', id, x: h.x + h.dx * l, z: h.z + h.dz * l, r: 2.4 }); } done(0.4); }
    else { const none: never = id; throw new Error(`Habilidad sin su caso: ${none}`); }
  }
  private coalT = 0;
  /** Ni jefes ni quien ya ha caído: a los demás se les puede clavar, arrastrar o asustar. */
  private holds(e: Enemy) { return e.state !== 'dead' && !isBoss(e.kind); }
  /** Atacar termina el Desvanecerse, y ese golpe es crítico. */
  private unveil() { if (this.hero.veil > 0) { this.hero.veil = 0; this.grudge = true; this.hero.edge = Math.max(this.hero.edge, 2); } }
  /** Cada uso que llega a alguien cuenta una vez, dé a uno o a diez. */
  private credit(id: MemId) { if (!this.owed.delete(id)) return; progress(this.p, 'hits', id); this.recall(); }
  private recall() { for (const id of remember(this.p).learned) this.events.push({ t: 'memory', id, learned: true }); }
  private awaken(id: MemId) { if (awaken(this.p, id)) this.events.push({ t: 'memory', id, learned: false }); }
  private ally(kind: Ally['kind'], x: number, z: number, t: number) { const a: Ally = { id: this.id++, kind, x, z, t, tick: 0, vx: 0, vz: 0, ox: x, oz: z, back: false, hit: [] }; this.allies.push(a); return a; }
  /** Lo que dejan las Memorias en la sala. */
  private stepAllies(dt: number) {
    const h = this.hero; if (!this.allies.length && h.trail <= 0) return; const big = this.boon('whirl') ? 1.25 : 1;
    if (h.trail > 0) { h.trail = Math.max(0, h.trail - dt); if ((this.coalT -= dt) <= 0) { this.coalT = 0.16; this.ally('coal', h.x, h.z, 2.4); this.mow(h.x, h.z, 0.9); } }
    /** Quema como mucho dos veces por segundo, aunque se pisen varias brasas. */
    const singe = (e: Enemy, mult: number, id: MemId) => { if ((e.singe ?? -9) > this.time - 0.5) return; e.singe = this.time; this.land(e, this.power(mult), false, true, Math.atan2(e.x - h.x, e.z - h.z)); this.credit(id); };
    for (const a of [...this.allies]) {
      a.t -= dt; a.tick -= dt; let gone = a.t <= 0 || this.cleared && a.kind !== 'wisp' && a.kind !== 'disc';
      if (a.kind === 'wisp') {
        // Va a un paso del héroe, hacia quien tenga más cerca.
        const e = this.nearest(4), f = e ? Math.atan2(e.x - h.x, e.z - h.z) : h.face + 2.4, k = Math.min(1, dt * 5); a.x += (h.x + Math.sin(f) * 1.3 - a.x) * k; a.z += (h.z + Math.cos(f) * 1.3 - a.z) * k;
        for (const e of this.targets()) if (!e.asleep && Math.hypot(e.x - a.x, e.z - a.z) - ENEMIES[e.kind].r < 1.9 * big) singe(e, 0.18, 'wisp');
      } else if (a.kind === 'coal') { for (const e of this.targets()) if (Math.hypot(e.x - a.x, e.z - a.z) - ENEMIES[e.kind].r < 0.85 * big) singe(e, 0.32, 'embers'); }
      else if (a.kind === 'flock') { if (a.tick <= 0) { a.tick = 0.5; for (const e of this.targets()) if (!e.asleep && Math.hypot(e.x - a.x, e.z - a.z) - ENEMIES[e.kind].r < 2.2 * big) { this.land(e, this.power(0.3), false, true, Math.atan2(e.x - a.x, e.z - a.z)); this.credit('flock'); } } }
      else {
        const n = Math.max(1, Math.ceil(14 * dt / 0.25));
        for (let k = 0; k < n && !gone; k++) {
          a.x += a.vx * dt / n; a.z += a.vz * dt / n; this.mow(a.x, a.z, 0.3); const out = Math.hypot(a.x - a.ox, a.z - a.oz);
          for (const e of this.targets()) if (!a.hit.includes(e.id) && Math.hypot(e.x - a.x, e.z - a.z) < ENEMIES[e.kind].r + 0.55) { a.hit.push(e.id); this.land(e, this.power(0.85), true, true, Math.atan2(a.vx, a.vz)); this.credit('disc'); }
          if (!a.back) { if (out > 6.5 * big || Math.abs(a.x) > this.hw - 0.3 || Math.abs(a.z) > this.hd - 0.3 || this.blocked(a.x, a.z, 0.15)) { a.back = true; a.hit = []; a.vx = -a.vx; a.vz = -a.vz; } }
          else if (Math.hypot(a.x - h.x, a.z - h.z) < 1.1) { gone = true; const s = kit(this.p).indexOf('disc'); if (s >= 0) h.skillCd[s] = Math.max(0, h.skillCd[s] - 4); this.events.push({ t: 'caught', x: a.x, z: a.z }); }
          // Vuelve a donde salió, no a quien lo lanzó: hay que estar allí.
          else if ((a.x - a.ox) * a.vx + (a.z - a.oz) * a.vz > 0 && out > 1.2) { gone = true; this.events.push({ t: 'fizzle', x: a.x, z: a.z, look: 'knife' }); }
        }
      }
      if (gone) this.allies.splice(this.allies.indexOf(a), 1);
    }
  }
  /** La carga sale de pegar, de recibir y de esquivar por poco: quien pelea la consigue antes. */
  private charge(n: number) {
    const h = this.hero; if (!this.run || h.ulting > 0 || h.ult >= 100 || n <= 0) return;
    h.ult = this.run.ult = Math.min(100, h.ult + n * this.st.ult); if (h.ult >= 100) this.events.push({ t: 'ready' });
  }
  private startUlt() {
    const h = this.hero, id = ULTS[classOf(this.p)].id; this.wantUlt = 0; this.unveil(); h.ult = this.run!.ult = 0; h.ultN = 0; h.inv = Math.max(h.inv, 0.8);
    h.ulting = id === 'quake' ? (this.tal('fault') ? 2.3 : 1.4) : id === 'stars' ? (this.tal('constellation') ? 12 : 9) * 0.22 : this.tal('deluge') ? 4.5 : 3;
    if (this.tal('oath')) { this.heal(this.st.maxHp * 0.1); h.ward = Math.max(h.ward, 2); }
    this.events.push({ t: 'ult', id });
  }
  /** Corre en paralelo al movimiento: en el móvil nunca te deja clavado. */
  private stepUlt(dt: number) {
    const h = this.hero, id = ULTS[classOf(this.p)].id; h.ulting = Math.max(0, h.ulting - dt); this.ultT += dt; if (h.ultN === 0) this.ultT = 0.2;
    if (this.cleared) { h.ulting = 0; return; }
    const every = id === 'quake' ? 0.45 : id === 'stars' ? 0.22 : 0.12; if (this.ultT < every && h.ultN > 0) return; this.ultT = 0; const n = h.ultN++;
    if (id === 'quake') {
      const r = 3.2 + n * 0.9; for (const e of this.targets()) if (Math.hypot(e.x - h.x, e.z - h.z) - ENEMIES[e.kind].r < r) this.land(e, this.power(1.6), true, true, Math.atan2(e.x - h.x, e.z - h.z));
      this.events.push({ t: 'wave', x: h.x, z: h.z, r });
    } else if (id === 'stars') {
      const t = this.targets(), e = t[this.rng.int(t.length || 1)], a = this.rng.range(0, TAU);
      this.zone(e ? e.x : h.x + Math.sin(a) * 3, e ? e.z : h.z + Math.cos(a) * 3, 1.9, 0.42, this.power(0.66), -1, { friendly: true, chill: this.tal('zero') });
    } else {
      const t = this.targets().filter(e => this.gap(e) < 9 && this.sees(e)).sort((a, b) => this.gap(a) - this.gap(b)), e = t[n % Math.min(4, t.length || 1)], keep = h.face, hard = this.tal('shrapnel');
      h.face = e ? Math.atan2(e.x - h.x, e.z - h.z) : n * 0.9; this.volley({ look: 'bolt', speed: 19, n: 1, spread: 0, pierce: 1, splash: 0 }, this.power(hard ? 0.5 : 0.4), 9, hard); if (h.state === 'dodge') h.face = keep;
    }
  }
  private stepShots(dt: number) {
    for (const s of [...this.shots]) {
      s.left -= dt; const n = Math.max(1, Math.ceil(Math.hypot(s.vx, s.vz) * dt / 0.3)); let gone = s.left <= 0;
      for (let k = 0; k < n && !gone; k++) {
        s.x += s.vx * dt / n; s.z += s.vz * dt / n; this.mow(s.x, s.z, 0.1); const a = Math.atan2(s.vx, s.vz);
        const e = this.targets().find(e => !s.hit.includes(e.id) && Math.hypot(e.x - s.x, e.z - s.z) < ENEMIES[e.kind].r * (e.elite ? 1.25 : 1) + 0.28);
        if (e) {
          const more = has(this.p, 'verdict') && s.look === 'bolt' ? 1 + s.hit.length * 0.25 : 1; s.hit.push(e.id);
          if (s.splash) { gone = true; for (const o of this.targets()) if (Math.hypot(o.x - s.x, o.z - s.z) - ENEMIES[o.kind].r < s.splash) this.land(o, s.mult * (o === e ? 1 : 0.6), s.stagger, false, a); this.events.push({ t: 'burst', x: s.x, z: s.z, r: s.splash, look: s.look }); }
          else if (!this.land(e, s.mult * more, s.stagger, false, a) || s.pierce-- <= 0) gone = true;
        } else if (Math.abs(s.x) > this.hw || Math.abs(s.z) > this.hd || this.blocked(s.x, s.z, 0.05)) { gone = true; this.events.push({ t: 'fizzle', x: s.x, z: s.z, look: s.look }); }
      }
      if (gone) this.shots.splice(this.shots.indexOf(s), 1);
    }
  }
  private stepTraps(dt: number) {
    for (const t of [...this.traps]) {
      t.t += dt; const on = t.t > 0.35 && this.targets().some(e => Math.hypot(e.x - t.x, e.z - t.z) < ENEMIES[e.kind].r + 0.7);
      if (on) { const r = 2.6 * (this.boon('whirl') ? 1.25 : 1); for (const e of this.targets()) if (Math.hypot(e.x - t.x, e.z - t.z) - ENEMIES[e.kind].r < r) { if (this.tal('venom')) e.weak = 3; this.land(e, this.power(1.6), true, true, Math.atan2(e.x - t.x, e.z - t.z)); if (e.state !== 'dead' && !isBoss(e.kind)) this.stagger(e, 1.6); } this.events.push({ t: 'burst', x: t.x, z: t.z, r, look: 'trap' }); }
      if (on || t.t > 14 || this.cleared) this.traps.splice(this.traps.indexOf(t), 1);
    }
  }
  private targets() { return this.enemies.filter(e => e.state !== 'dead' && e.state !== 'spawn' && e.kind !== 'debt' && !e.hide); }
  /** Corta las zarzas que toque un golpe. */
  private mow(x: number, z: number, r: number, ok?: (dx: number, dz: number) => boolean) { if (!this.thorns?.list.length) return; for (const p of this.thorns.cut(p => Math.hypot(p.x - x, p.z - z) < p.r + r && (!ok || Math.hypot(p.x - x, p.z - z) < p.r || ok(p.x - x, p.z - z)))) { this.p.flags.cuts = (this.p.flags.cuts ?? 0) + 1; this.events.push({ t: 'cut', x: p.x, z: p.z, r: p.r }); } }
  private gap(e: Enemy) { return Math.hypot(e.x - this.hero.x, e.z - this.hero.z) - ENEMIES[e.kind].r * (e.elite ? 1.25 : 1); }

  private strike(range: number, arc: number, mult: number, stagger: boolean, breaks = false) {
    const h = this.hero; this.mow(h.x, h.z, range, (dx, dz) => Math.abs(wrap(Math.atan2(dx, dz) - h.face)) < arc / 2);
    for (const e of this.targets()) {
      const a = Math.atan2(e.x - h.x, e.z - h.z);
      if (this.gap(e) > range || Math.abs(wrap(a - h.face)) > arc / 2) continue;
      this.land(e, mult, stagger, breaks, a);
    }
  }
  /** Un golpe del héroe que llega en dirección `a`. Devuelve falso si lo para un escudo. */
  private land(e: Enemy, mult: number, stagger: boolean, breaks: boolean, a: number): boolean {
      const shielded = !e.asleep && !breaks && (shelled(e) || e.kind === 'guard' && (e.state === 'move' || e.state === 'wind' && e.t < 0.25) && Math.abs(wrap(a + Math.PI - e.face)) < 1.0);
      if (shielded) { this.events.push({ t: 'block', x: e.x, z: e.z }); e.hp = Math.max(1, e.hp - 1); if (e.kind === 'guard') e.face += wrap(a + Math.PI - e.face) * 0.2; return false; }
      const greed = this.boon('greed') ? 1 + 0.25 * Math.min(1, this.load) : 1;
      const low = this.tal('lastbreath') && this.hero.hp < this.st.maxHp * 0.3 ? 1.3 : 1, far = (this.tal('farsight') || this.tal('longshot')) && this.gap(e) > 3.4 ? 1.25 : 1;
      const crit = this.grudge || this.tal('weakspot') && e.hp >= e.max || this.rng.next() < this.st.crit; this.grudge = false;
      this.damage(e, this.st.dmg * mult * greed * (crit ? this.st.critDmg + (this.boon('fortune') ? 0.5 : 0) : 1) * this.lore(e.kind) * WEIGHT.hit[this.run!.prologue ? 0 : this.burden] * this.rng.range(0.92, 1.08) * (this.boon('ember') ? 1.25 : 1) * low * far * (has(this.p, 'headsman') && e.hp < e.max / 2 ? 1.5 : 1) * (e.weak > 0 ? 1.4 : 1) * (has(this.p, 'paidoff') ? 1 + Math.min(0.2, Math.floor(this.coins / 10) * 0.04) : 1) * (has(this.p, 'kingsbane') && (e.elite || isBoss(e.kind)) ? 1.2 : 1) * (has(this.p, 'undertow') ? this.wet(this.hero) ? 1.3 : 1.08 : 1) * (this.hero.rage > 0 ? 1.15 : 1) * (this.hero.edge > 0 ? 1.3 : 1) * (e.state === 'stagger' && fullSet(this.p, 'frost') ? 1.3 : 1) * (has(this.p, 'highbrow') && this.hero.hp > this.st.maxHp * 0.8 ? 1.15 : 1), stagger, crit);
      if (crit && fullSet(this.p, 'hunt')) for (const k of [0, 1, 2]) this.hero.skillCd[k] = Math.max(0, this.hero.skillCd[k] - 0.4);
      if (has(this.p, 'lastlight') && ++this.glints >= 10) { this.glints = 0; const h = this.hero; for (const o of this.targets()) if (!isBoss(o.kind) && this.gap(o) < 3.2) this.stagger(o, 1.2); this.events.push({ t: 'flash', x: h.x, z: h.z }); }
      if (has(this.p, 'sundisc') && ++this.beats >= 10) { this.beats = 0; this.volley({ look: 'spark', speed: 20, n: 1, spread: 0, pierce: 9, splash: 0 }, this.power(1.4), 11, false); }
      this.charge(mult * baseOf(this.p.gear.weapon.base).weapon!.dmg / 16 * 2.6);
      if (crit && this.boon('spark')) { const o = this.targets().find(o => o !== e && Math.hypot(o.x - e.x, o.z - e.z) < 4); if (o) this.damage(o, this.st.dmg, false); }
      return true;
  }
  /** Con la física apagada todos empujan igual, como siempre. */
  static physics = true;
  /** Cuánto empujan sus golpes fuertes según la Fuerza: hasta un 60 % más. Los ligeros no cambian, para no alejar a quien se pelea de cerca. */
  get brawn() { return Room.physics ? 1 + Math.min(0.6, this.p.attrs.str * 0.03) : 1; }
  damage(e: Enemy, n: number, stagger: boolean, crit = false) {
    if (e.state === 'dead' || e.kind === 'debt') return;
    if (n < 1e5 && this.warded(e)) { this.events.push({ t: 'immune', x: e.x, z: e.z }); return; }
    if (e.elite === 'armored') n *= 0.65; if (e.stone) n *= 0.5;
    if (this.guarded(e)) n *= 0.45; if (e.asleep) { n *= 2; this.wake(e); }
    n = Math.max(1, Math.round(n));
    if (e.gold > 0) {
      // El Tesorero lleva una armadura de monedas: romperla las reparte por el suelo.
      const before = e.gold; e.gold -= n; for (let k = 0; k < Math.floor(before / 13) - Math.floor(Math.max(0, e.gold) / 13); k++) this.drop('coin', e.x, e.z);
      n = Math.max(1, Math.round(n * 0.3)); if (e.gold <= 0) { this.stagger(e, 2.6); this.events.push({ t: 'goldbreak' }); }
    }
    e.hp -= n; this.events.push({ t: 'hit', x: e.x, z: e.z, n, crit, id: e.id });
    if (e.hp <= 0) return this.kill(e); flinch(this, e);
    if (isBoss(e.kind)) { const ph = e.hp > e.max * 0.66 ? 0 : e.hp > e.max * 0.33 ? 1 : 2; if (ph > e.phase) this.turn(e, ph); }
    if (e.state === 'wind' && e.move === 'raise') this.stagger(e, 0.9);
    if (!isBoss(e.kind)) {
      const a = Math.atan2(e.x - this.hero.x, e.z - this.hero.z), big = e.kind === 'colossus', k = (stagger ? 0.55 * this.brawn : 0.18) * (e.elite ? 0.5 : 1) * (big ? 0.2 : 1);
      this.slide(e, Math.sin(a) * k, Math.cos(a) * k, ENEMIES[e.kind].r);
      if (stagger && !big && !shelled(e) && !e.hide && !(e.elite && this.rng.next() < 0.5)) this.stagger(e, 0.55);
    }
  }
  stagger(e: Enemy, t: number) { e.state = 'stagger'; e.t = -t; this.zones = this.zones.filter(z => z.from !== e.id || z.friendly); }
  /** Un jefe cambia de fase: aparta al héroe, y el Tesorero vuelve a fundir su armadura al final. */
  private turn(e: Enemy, ph: number) {
    e.phase = ph; e.state = 'rest'; e.t = 0; this.zones = this.zones.filter(z => z.from !== e.id || z.friendly);
    this.zone(e.x, e.z, 3.4, 0.9, ENEMIES[e.kind].dmg * 0.6 * (1 + this.weight * DANGER.dmg), -1); if (e.kind === 'foreman') { this.tideCd = 0; this.smash(); } if (e.kind === 'boss' && ph === 2) e.gold = 60; if (e.kind === 'king') { this.tideCd = 0; if (ph === 2 && this.tax) this.tax.auto = true; }
    if (e.kind === 'matron') for (let k = 0; k < 6; k++) this.thorns?.grow(e.x + Math.sin(k * 1.047) * 3.4, e.z + Math.cos(k * 1.047) * 3.4, 1.05, 10);
    // En la última fase derriba dos columnas: queda menos sitio donde taparse del sol.
    if (e.kind === 'archivist') { this.tideCd = 0; if (ph === 2) for (const o of this.obstacles.filter(o => o.z < 0).slice(0, 2)) { this.obstacles = this.obstacles.filter(q => q !== o); this.events.push({ t: 'topple', x: o.x, z: o.z }); } }
    this.events.push({ t: 'phase', id: e.id, n: ph });
  }
  private kill(e: Enemy) {
    e.state = 'dead'; e.t = 0; this.zones = this.zones.filter(z => z.from !== e.id);
    const d = ENEMIES[e.kind], r = this.fate, luck = this.st.luck + (this.boon('fortune') ? 0.06 : 0) + this.burden * 0.05 + this.danger * DANGER.luck + ZONES[this.place].luck;
    this.run!.kills++; if (fullSet(this.p, 'wolves')) this.hero.rage = 3; if (classOf(this.p) === 'hunter') this.hero.swift = 3; if (this.tal('well')) for (const k of [0, 1, 2]) this.hero.skillCd[k] = Math.max(0, this.hero.skillCd[k] - 1);
    this.events.push({ t: 'die', id: e.id, x: e.x, z: e.z, kind: e.kind });
    if (e.kind === 'bell') this.awaken('chime');
    if (e.kind === 'snuffer' && e.calls) { if (!this.dark) this.events.push({ t: 'dark', on: false }); this.drop('heart', e.x, e.z); }
    if (e.loot) { const b = e.loot === 'coins' ? undefined : e.loot; if (b) { if (!this.boon(b)) this.run!.boons.push(b); this.refresh(); } else for (let k = 0; k < 4; k++) this.drop('coin', e.x, e.z); this.events.push({ t: 'restore', boon: b, x: e.x, z: e.z }); }
    if (e.kind === 'sprout') this.thorns?.grow(e.x, e.z, 1, 5, 0.7);
    if (e.echo) return;
    this.p.slain[e.kind] = (this.p.slain[e.kind] ?? 0) + 1;
    if (!e.elite && !isBoss(e.kind) && e.kind !== 'mimic' && e.kind !== 'digger') { this.fallen.push({ kind: e.kind, x: e.x, z: e.z }); if (this.fallen.length > 4) this.fallen.shift(); }
    if (this.danger >= 6 && !isBoss(e.kind)) this.zone(e.x, e.z, 1.4, 1, 12 * (1 + this.weight * DANGER.dmg), -1);
    if (e.elite === 'twin') for (const s of [-1, 1]) { const c = this.spawn(e.kind, clamp(e.x + s * 0.9, -this.hw + 0.6, this.hw - 0.6), e.z); c.echo = true; c.hp = c.max = Math.round(e.max * 0.3); }
    let n = Math.round((d.coins[0] + r.int(d.coins[1] - d.coins[0] + 1)) * this.st.coins * (e.elite ? 2.2 : 1)) + (has(this.p, 'collector') ? 1 : 0);
    while (n-- > 0) this.drop('coin', e.x, e.z);
    if (r.next() < (e.elite || e.kind === 'guard' ? 0.6 : 0.16)) this.drop('iron', e.x, e.z);
    if (r.next() < 0.24) this.drop('cloth', e.x, e.z);
    for (let k = isBoss(e.kind) ? 3 : e.elite && r.next() < 0.6 ? 1 : 0; k > 0; k--) this.drop('essence', e.x, e.z);
    if (r.next() < (this.tal('forager') ? 0.18 : 0.09)) this.drop('heart', e.x, e.z);
    if (e.elite || isBoss(e.kind) || e.kind === 'mimic' || r.next() < 0.05 + luck) this.drop('item', e.x, e.z, this.make(r, luck + (isBoss(e.kind) ? 0.3 : e.elite ? 0.1 : 0), isBoss(e.kind) ? 2 : e.elite || e.kind === 'mimic' ? 1 : 0, this.place));
    const rare = isBoss(e.kind) ? 2 : e.elite && r.next() < 0.5 ? 1 : 0, find = ZONES[this.place].find; if (find) for (let k = find === 'cloth' ? rare * 2 : rare; k > 0; k--) this.drop(find, e.x, e.z);
    // La primera victoria en el Bosque y en las Ruinas trae seguro una legendaria de allí.
    if (isBoss(e.kind) && (e.kind === 'matron' || e.kind === 'archivist') && this.p.slain[e.kind] === 1) { let i: Item; do i = this.make(r, 0, 3, this.place); while (baseOf(i.base).zone !== this.place); this.drop('item', e.x, e.z, i); }
    if (e.elite && r.next() < 0.7) this.drop('key', e.x, e.z);
    if (isBoss(e.kind)) { this.drop('name', e.x, e.z); for (let k = 0; k < 3; k++) this.drop('iron', e.x, e.z); for (const o of this.enemies) if (o.state !== 'dead' && o.kind !== 'debt') { o.hide = false; this.damage(o, 1e6, false); } }
    if (this.st.leech) this.heal(this.st.leech);
    if (e.elite === 'explosive') this.zone(e.x, e.z, 2.6, 0.9, 22, -1);
    if (has(this.p, 'widow') && this.burden > 0) { this.events.push({ t: 'boom', x: e.x, z: e.z, r: 2.6 }); for (const o of this.targets()) if (Math.hypot(o.x - e.x, o.z - e.z) < 2.6) this.damage(o, this.st.dmg * 0.8, true); }
    const ups = gainXp(this.p, d.xp * (e.elite ? 2.5 : 1) * WEIGHT.xp[this.run!.prologue ? 0 : this.burden] * nightGain(this.run!.night ?? 0) * (this.type === 'boss' || isBoss(e.kind) ? 1 : boosted(this.p)) * (1 + repTrack(this.p, 'road').gain / 100)); if (e.elite) count(this.p, 'elite');
    if (ups) { this.refresh(); this.heal(this.st.maxHp * 0.3); this.events.push({ t: 'level', ups }); }
  }
  private heal(n: number) { this.hero.hp = Math.min(this.st.maxHp, this.hero.hp + n); }

  /** Lo que pega ahora mismo un enemigo, con la zona, la sala y el peligro. */
  blow(e: Enemy) { return ENEMIES[e.kind].dmg * (1 + (this.run?.depth ?? 0) * 0.08) * (1 + this.weight * DANGER.dmg) * (e.elite ? 1.25 : 1) * (this.lamps.some(l => !l.lit) ? 1.25 : 1) * (this.mod('frail') ? 1.3 : this.mod('stout') ? 0.8 : 1); }
  /** Choque de una embestida contra el héroe. */
  touch(e: Enemy) { if (this.gap(e) < 0.4) { if (this.hero.state === 'dodge') { if (this.hero.t < 0.05) { this.charge(8); this.events.push({ t: 'close' }); } } else this.hurt(this.blow(e), e); } }
  /** Distancia libre desde un punto en una dirección. */
  reach(x: number, z: number, a: number, max: number) { let l = 0.5; while (l < max && !this.blocked(x + Math.sin(a) * l, z + Math.cos(a) * l, 0.05) && Math.abs(x + Math.sin(a) * l) < this.hw && Math.abs(z + Math.cos(a) * l) < this.hd) l += 0.25; return l; }
  sunReady() { if (this.tideCd > 0) return false; this.tideCd = 17; return true; }
  private hurt(n: number, from: Enemy | undefined, by = 'zona') {
    const h = this.hero; if (h.inv > 0 || n <= 0 || h.state === 'dead') return;
    // Camino de una zona: avisa y quita, pero nunca tumba.
    if (!this.run) { h.hp = Math.min(h.hp, Math.max(Math.ceil(this.st.maxHp * FLOOR), Math.round(h.hp - n * taken(this.st.armor)))); h.inv = 0.7; this.events.push({ t: 'hurt', n: Math.round(n) }); return; }
    if (by === 'sol') this.scorched = true; if (this.vigil) { this.vigil = false; n *= 0.45; this.events.push({ t: 'guarded' }); }
    const warded = h.ward > 0; if (warded) { n *= 0.3; this.events.push({ t: 'ward', x: h.x, z: h.z }); if (from) this.land(from, this.power(1.2), true, true, Math.atan2(from.x - h.x, from.z - h.z)); }
    n = Math.max(1, Math.round(n * taken(this.st.armor) * (has(this.p, 'leadheart') && this.burden === 2 ? 0.65 : 1) * (has(this.p, 'stoneface') && this.still > 0.8 ? 0.6 : 1) * (this.boon('thorns') ? 0.88 : 1) * (classOf(this.p) === 'warrior' ? 1 - 0.05 * Math.min(4, this.targets().filter(e => this.gap(e) < 3).length) : 1) * (this.tal('lastbreath') && h.hp < this.st.maxHp * 0.3 ? 0.8 : 1))); this.lastHit = from ? from.kind + (from.elite ? '+' : '') : by;
    for (const l of this.lamps) l.t = 0; h.hp -= n; h.inv = 0.7; this.charge(n / this.st.maxHp * 40); this.events.push({ t: 'hurt', n, ...(from ? { a: Math.atan2(h.x - from.x, h.z - from.z) } : {}) });
    if (this.frostCd <= 0 && has(this.p, 'lastwinter')) { this.frostCd = 6; for (const e of this.targets()) if (!isBoss(e.kind) && this.gap(e) < 3) this.stagger(e, 1.5); this.events.push({ t: 'skill', id: 'nova', r: 3, x: h.x, z: h.z }); }
    if (from?.kind === 'thief' && !from.loot && from.state !== 'dead') this.steal(from);
    if (from?.elite === 'frost' || from?.kind === 'drowned') h.chill = 1.6;
    if (this.tal('grudge')) this.grudge = true;
    if (from && this.boon('thorns')) this.damage(from, 35, false);
    if (from && has(this.p, 'briarheart')) this.damage(from, this.st.dmg * 0.5, false);
    if (from && fullSet(this.p, 'siege')) this.damage(from, this.st.dmg * 0.8, false);
    if (this.run!.prologue) h.hp = Math.max(25, h.hp);
    if (h.hp > 0) return;
    if (has(this.p, 'nameless') && !this.run!.spared && this.coins > 0) { this.run!.spared = true; h.hp = this.st.maxHp * 0.35; h.inv = 2; this.spill(this.coins, true); this.events.push({ t: 'saved' }); return; }
    if (this.tal('phoenix') && !this.run!.phoenix) { this.run!.phoenix = true; h.hp = this.st.maxHp * 0.25; h.inv = 2; this.events.push({ t: 'phoenix' }); return; }
    h.hp = 0; h.state = 'dead'; h.t = 0; this.events.push({ t: 'dead' });
  }

  /** Se puede levantar una vez por expedición; ni ante un jefe, ni en la semilla compartida, ni en la Pesadilla, ni si la caída sale gratis. */
  get canRise() { const r = this.run; return !!r && this.hero.state === 'dead' && !r.prologue && !r.helped && !r.shared && !r.night && this.type !== 'boss' && this.p.deaths > 0; }
  /** Se levanta con parte de la vida y de las monedas, y un respiro alrededor. */
  rise() {
    if (!this.canRise) return false; const h = this.hero, r = this.run!; r.helped = true; r.coins = Math.floor(r.coins * AD.keep); h.hp = Math.round(this.st.maxHp * AD.life); h.state = 'free'; h.t = 0; h.inv = 3; this.zones = []; for (const e of this.targets()) if (!isBoss(e.kind) && this.gap(e) < 5) this.stagger(e, 1.5); return true;
  }

  // ---------- Enemigos ----------
  zone(x: number, z: number, r: number, dur: number, dmg: number, from: number, extra: Partial<Zone> = {}) { this.zones.push({ id: this.id++, shape: 'circle', x, z, r, len: 0, ang: 0, t: 0, dur, dmg, from, ...extra }); }
  private steal(e: Enemy) {
    const b = this.run!.boons; if (b.length) { e.loot = b.splice(this.rng.int(b.length), 1)[0]; this.refresh(); this.events.push({ t: 'steal', boon: e.loot, id: e.id }); return; }
    if (this.coins < 1) return; e.loot = 'coins'; this.run!.coins -= Math.min(4, this.coins); this.events.push({ t: 'steal', id: e.id });
  }
  private stepEnemy(e: Enemy, dt: number) {
    e.t += dt; e.slow = Math.max(0, e.slow - dt); e.weak = Math.max(0, e.weak - dt); if (e.root > 0) e.root = Math.max(0, e.root - dt); if (e.air > 0) e.air = Math.max(0, e.air - dt); if (e.fear > 0) e.fear = Math.max(0, e.fear - dt);
    if (e.drag && e.state !== 'dead') { const d = Math.min(dt, e.drag.t); this.slide(e, e.drag.vx * d, e.drag.vz * d, ENEMIES[e.kind].r); if ((e.drag.t -= dt) <= 0) e.drag = undefined; }
    if (e.state === 'dead') return;
    // Con la carga ligera se puede pasar a su lado; el tintineo y las volteretas lo despiertan.
    if (e.asleep) { const n = Math.hypot(this.hero.x - e.x, this.hero.z - e.z); if (n < (this.hero.state === 'dodge' ? 3.4 : [0, 2.4, 4.2][this.burden])) this.wake(e); return; }
    if (e.state === 'spawn') { if (e.t > (isBoss(e.kind) ? 1.6 : 0.8)) { e.state = 'move'; e.t = 0; } return; }
    if (e.state === 'stagger') { if (e.t >= 0) { e.state = 'move'; e.t = 0; e.cd = Math.max(e.cd, 0.4); } return; }
    // El Heraldo nombra al jefe si lo hay; si no, al más duro. Nunca a otro Heraldo.
    if (e.kind === 'herald' && !this.enemies.some(o => o.id === e.ward && o.state !== 'dead')) e.ward = this.enemies.filter(o => o.state !== 'dead' && o.kind !== 'herald' && o.kind !== 'debt').sort((a, b) => +isBoss(b.kind) - +isBoss(a.kind) || b.max - a.max)[0]?.id;
    const h = this.hero, d = ENEMIES[e.kind], fast = e.elite === 'swift' ? 1.35 : 1;
    // Las monedas del suelo distraen un momento a los muertos: también quieren sus nombres.
    const lure = isBoss(e.kind) || e.kind === 'debt' ? undefined : this.allies.find(a => a.kind === 'flock' && Math.hypot(a.x - e.x, a.z - e.z) < 6) ?? this.picks.find(p => p.lure && p.lure > p.age && Math.hypot(p.x - e.x, p.z - e.z) < 5);
    const gx = lure ? lure.x : h.x, gz = lure ? lure.z : h.z, dx = gx - e.x, dz = gz - e.z, dist = Math.hypot(dx, dz) || 0.01, a = Math.atan2(dx, dz);
    if (e.state === 'wind') {
      if (WILD.has(e.kind) && lunge(this, e, dt, d.wind / fast)) return;
      if (e.move === 'leap' && e.t > 0.3) { const k = Math.min(1, (e.t - 0.3) / 0.35) * 0.35; e.x += (e.aim.x - e.x) * k; e.z += (e.aim.z - e.z) * k; }
      if (e.move === 'charge' && e.t > 0.75) this.slide(e, Math.sin(e.face) * 17 * dt, Math.cos(e.face) * 17 * dt, d.r);
      if (e.t >= (e.move === 'charge' ? 1.25 : e.move === 'raise' ? 1.6 : d.wind / fast)) { if (e.move === 'raise' && e.lift) { e.calls++; const c = this.spawn(e.lift, e.aim.x, e.aim.z); c.echo = true; c.hp = c.max = Math.max(1, Math.round(c.max * 0.5)); this.events.push({ t: 'raised', x: c.x, z: c.z }); } if (e.kind === 'colossus') e.weak = d.rest; if (e.move === 'snuff') { e.calls = 1; this.events.push({ t: 'dark', on: true }); } e.state = 'rest'; e.t = 0; }
      return;
    }
    if (e.state === 'rest') { if (e.t >= d.rest / fast * (e.phase === 2 ? 0.65 : e.phase === 1 ? 0.8 : 1)) { e.state = 'move'; e.t = 0; } return; }
    if (e.kind !== 'debt') {
      // Huye de espaldas al héroe; desvanecido, nadie sabe adónde ir.
      if (e.fear) { const [x, z] = this.steer(e, -Math.sin(a), -Math.cos(a)); e.face += wrap(Math.atan2(x, z) - e.face) * Math.min(1, dt * 12); this.slide(e, x * d.speed * 1.25 * dt, z * d.speed * 1.25 * dt, d.r); return; }
      if (h.veil > 0) { e.face += dt * (e.id % 2 ? 1.1 : -1.1); return; }
      if (e.root) { e.face += wrap(a - e.face) * Math.min(1, dt * 6); e.cd -= dt; if (e.cd <= 0 && !WILD.has(e.kind) && !['stalker', 'mimic', 'drowned'].includes(e.kind) && dist < d.reach + HERO_R) this.attack(e, a, dist, fast); return; }
    }
    if (!e.stone) e.face += wrap(a - e.face) * Math.min(1, dt * (e.kind === 'guard' ? 3.2 : e.kind === 'colossus' ? 2.2 : 8));
    e.cd -= dt;
    if (e.kind === 'debt') { const [x, z] = this.steer(e, Math.sin(a), Math.cos(a)); this.slide(e, x * d.speed * dt, z * d.speed * dt, d.r); return; }
    if (e.kind === 'digger' && !lure && e.cd <= 0 && e.calls < 2) {
      const k = this.fallen.findIndex(f => Math.hypot(f.x - e.x, f.z - e.z) < 9);
      if (k >= 0) { const [f] = this.fallen.splice(k, 1); e.aim = { x: f.x, z: f.z }; e.lift = f.kind; e.state = 'wind'; e.t = 0; e.move = 'raise'; e.cd = 1.5; e.face = Math.atan2(f.x - e.x, f.z - e.z); this.zone(f.x, f.z, 1, 1.6, 0, e.id, { raise: true }); return; }
    }
    const reach = d.reach * (e.elite ? 1.15 : 1);
    if (WILD.has(e.kind) && e.kind !== 'sprout') { if (!prowl(this, e, dt, a, dist, fast) && dist < reach + HERO_R) this.attack(e, a, dist, fast); return; }
    if (!lure && e.cd <= 0 && !(e.kind === 'thief' && e.loot) && dist < reach + HERO_R && (e.kind !== 'archer' || this.sees(e))) { this.attack(e, a, dist, fast); return; }
    let mx = Math.sin(a), mz = Math.cos(a), v = d.speed * fast * (this.wet(e) ? e.kind === 'drowned' ? 1.7 : isBoss(e.kind) ? 1 : 0.8 : 1);
    if (e.kind === 'ringer' || e.kind === 'digger') { if (dist < 4) { mx = -mx; mz = -mz; v *= 0.8; } else if (dist < 6.5) { [mx, mz] = [mz, -mx]; v *= 0.6; } }
    else if (e.kind === 'bell' || e.kind === 'foreman' || e.kind === 'king') { if (dist < 3) v = 0; }
    // Con el botín encima huye pegado a las paredes, algo más lento que tú.
    else if (e.kind === 'thief' && e.loot) { const edge = Math.abs(e.x) > this.hw - 1.3 || Math.abs(e.z) > this.hd - 1.3; [mx, mz] = edge ? [-mx * 0.4 + mz, -mz * 0.4 - mx] : [-mx, -mz]; if (dist > 6) v *= 0.5; }
    else if (e.kind === 'miner') { if (e.cd > 0.5) { mx = -mx; mz = -mz; } else if (dist < 3) v = 0; }
    else if (e.kind === 'archer') { if (!this.sees(e)) { [mx, mz] = [mx * 0.5 + mz, mz * 0.5 - mx]; } else if (dist < 4.5) { mx = -mx; mz = -mz; } else if (dist < 8) { [mx, mz] = [-mz, mx]; v *= 0.5; } }
    else if (e.kind === 'mage' || e.kind === 'snuffer' || e.kind === 'herald') { if (dist < 5) { mx = -mx; mz = -mz; } else if (dist < 7.5) { [mx, mz] = [mz, -mx]; v *= 0.6; } }
    else if (dist < reach * 0.7 && e.kind !== 'stalker' && e.kind !== 'mimic' || lure && dist < 0.8) v = 0;
    for (const o of this.enemies) if (o !== e && o.state !== 'dead') { const ox = e.x - o.x, oz = e.z - o.z, od = Math.hypot(ox, oz); if (od < 1.3 && od > 0.01) { mx += ox / od * 0.7; mz += oz / od * 0.7; } }
    if (v) [mx, mz] = this.steer(e, mx, mz); this.slide(e, mx * v * dt, mz * v * dt, d.r);
  }
  /** Quien tiene delante un sarcófago o una columna los rodea por el lado más corto y no cambia de idea. En las columnas se resbala, pero empujando de frente no se avanza. */
  steer(e: { x: number; z: number; side?: number }, mx: number, mz: number): [number, number] {
    if (!this.obstacles.length) return [mx, mz]; const free = (a: number) => !this.blocked(e.x + Math.sin(a) * 0.9, e.z + Math.cos(a) * 0.9, 0.45), a = Math.atan2(mx, mz), m = Math.hypot(mx, mz);
    if (free(a)) { if (free(a + 0.5) && free(a - 0.5)) e.side = undefined; return [mx, mz]; }
    for (let k = 1; k < 5; k++) for (const s of e.side ? [e.side] : [1, -1]) if (free(a + s * k * 0.45)) { e.side = s; return [Math.sin(a + s * k * 0.45) * m, Math.cos(a + s * k * 0.45) * m]; }
    e.side = undefined; return [mx, mz];
  }
  private attack(e: Enemy, a: number, dist: number, fast: number) {
    const d = ENEMIES[e.kind], h = this.hero, dmg = this.blow(e), wind = d.wind / fast;
    e.state = 'wind'; e.t = 0; e.face = a; e.cd = this.rng.range(0.3, 0.9); e.move = 'hit';
    const at = (k: number) => [e.x + Math.sin(a) * k, e.z + Math.cos(a) * k] as const;
    if (assault(this, e, a, dist, wind, dmg)) return;
    if (e.kind === 'minion') this.zone(...at(1.1), 1.05, wind, dmg, e.id);
    else if (e.kind === 'guard') this.zone(...at(1.3), 1.5, wind, dmg, e.id);
    else if (e.kind === 'digger') this.zone(...at(1.1), 1.2, wind, dmg, e.id);
    else if (e.kind === 'miner') { e.move = 'plant'; e.cd = 2.4; const k = Math.min(dist, 3); this.zone(...at(k), 2, 1.7 / fast, dmg, -1, { charge: true }); }
    else if (e.kind === 'drowned') { const k = Math.min(dist, 2.4); e.aim = { x: clamp(e.x + Math.sin(a) * k, -this.hw + 0.6, this.hw - 0.6), z: clamp(e.z + Math.cos(a) * k, -this.hd + 0.6, this.hd - 0.6) }; e.move = 'leap'; this.zone(e.aim.x, e.aim.z, 1.25, wind, dmg, e.id); }
    else if (e.kind === 'snuffer') { if (!e.calls && !this.dark) e.move = 'snuff'; else { e.move = 'cast'; for (let k = 0; k < 2; k++) this.zone(h.x + Math.sin(h.face) * k * 2.2, h.z + Math.cos(h.face) * k * 2.2, 1.3, wind + k * 0.3, dmg, e.id); } }
    else if (e.kind === 'foreman') this.command(e, a, dist, wind, dmg);
    else if (e.kind === 'king') this.decree(e, a, dist, wind, dmg);
    else if (e.kind === 'halberdier') { e.move = 'slam'; this.zone(e.x, e.z, 4, wind, dmg, e.id, { shape: 'arc', ang: a, half: 1.15, inr: 1.35 }); }
    else if (e.kind === 'herald') { e.move = 'cast'; this.zone(h.x, h.z, 1.5, wind, dmg, e.id); }
    else if (e.kind === 'thief') this.zone(...at(0.9), 1.05, wind, dmg, e.id);
    else if (e.kind === 'ringer') { e.move = 'toll'; this.zone(e.x, e.z, 2.6, wind, dmg, e.id); }
    else if (e.kind === 'colossus') { e.move = 'slam'; this.zone(...at(2), 2.5, wind, dmg, e.id); }
    else if (e.kind === 'archer') { e.move = 'shoot'; let len = 1; while (len < 14 && !this.blocked(e.x + Math.sin(a) * len, e.z + Math.cos(a) * len, 0.05) && Math.abs(e.x + Math.sin(a) * len) < this.hw && Math.abs(e.z + Math.cos(a) * len) < this.hd) len += 0.25; this.zone(e.x, e.z, 0.4, wind, dmg, e.id, { shape: 'line', ang: a, len }); }
    else if (e.kind === 'stalker' || e.kind === 'mimic') { const k = Math.min(dist, 5); e.aim = { x: clamp(e.x + Math.sin(a) * k, -this.hw + 0.6, this.hw - 0.6), z: clamp(e.z + Math.cos(a) * k, -this.hd + 0.6, this.hd - 0.6) }; e.move = 'leap'; this.zone(e.aim.x, e.aim.z, 1.3, wind, dmg, e.id); }
    else if (e.kind === 'mage') {
      if (e.calls < 2 && this.alive < 9 && this.rng.next() < 0.35) { e.calls++; e.move = 'call'; this.spawn('minion', ...at(1.5)); }
      else { e.move = 'cast'; this.zone(h.x, h.z, 1.6, wind, dmg, e.id); if (e.elite) this.zone(h.x + h.dx * 2, h.z + h.dz * 2 - 2, 1.4, wind + 0.35, dmg, e.id); }
    } else if (e.kind === 'boss') {
      const n = this.rng.next(), rage = e.phase > 0;
      if (e.calls < e.phase) { e.calls++; e.move = 'call'; for (const s of [-1, 1]) this.spawn(e.calls === 1 ? 'minion' : 'stalker', s * 5, -3); }
      else if (dist > 4.2 || n < 0.25) { e.move = 'charge'; this.zone(e.x, e.z, 1.35, 0.95, dmg, e.id, { shape: 'line', ang: a, len: 9 }); }
      else if (n < 0.6) { e.move = 'rain'; const c = 5 + e.phase * 2; for (let k = 0; k < c; k++) this.zone(k ? this.rng.range(-this.hw + 1.5, this.hw - 1.5) * 0.5 + h.x * 0.5 : h.x, k ? this.rng.range(-this.hd + 1.5, this.hd - 1.5) * 0.5 + h.z * 0.5 : h.z, 1.4, 0.9 + k * 0.12, dmg * 0.8, -1); }
      else if (rage && n < 0.78) { e.move = 'fan'; const c = e.phase + 1; for (let k = -c; k <= c; k++) this.zone(e.x, e.z, 0.5, wind, dmg * 0.8, e.id, { shape: 'line', ang: a + k * 0.38, len: 11 }); }
      else { e.move = 'slam'; this.zone(...at(1.6), 3.1, wind, dmg, e.id); if (rage) this.zone(...at(1.6), 4.6, wind + 0.55, dmg * 0.8, -1); }
    } else if (e.kind === 'bell') this.toll(e, a, wind, dmg);
  }
  private toll(e: Enemy, a: number, wind: number, dmg: number) {
    const n = this.rng.next(), ph = e.phase;
    if (e.calls < ph) { e.calls++; e.move = 'call'; this.spawn('ringer', 5, -4); if (ph === 2) this.spawn('archer', -5, -4); }
    else if (n < 0.42) { e.move = 'toll'; const rings = [[0, 2.7], [2.7, 5.2], [5.2, 8]]; if (ph === 2 && this.rng.next() < 0.5) rings.reverse(); rings.forEach(([inr, r], k) => this.zone(e.x, e.z, r, wind + k * 0.6, dmg, k ? -1 : e.id, inr ? { shape: 'ring', inr } : {})); }
    else if (n < 0.72) { e.move = 'cross'; for (let t = 0; t < (ph ? 2 : 1); t++) for (let k = 0; k < 4; k++) this.zone(e.x, e.z, 0.65, wind + t * 0.6, dmg * 0.9, t ? -1 : e.id, { shape: 'line', ang: a + k * Math.PI / 2 + t * Math.PI / 4, len: 14 }); }
    else { e.move = 'rain'; const h = this.hero; for (let k = 0; k < 3 + ph * 2; k++) this.zone(h.x + (k ? this.rng.range(-3.2, 3.2) : 0), h.z + (k ? this.rng.range(-3.2, 3.2) : 0), 1.35, wind + k * 0.22, dmg * 0.8, -1); }
  }
  /** El Capataz: vagonetas, cargas, pico y las compuertas. */
  private command(e: Enemy, a: number, dist: number, wind: number, dmg: number) {
    const n = this.rng.next(), ph = e.phase, h = this.hero, t = this.tide;
    // Mientras viene la ola no pega: lo único que importa es subirse.
    if (this.zones.some(z => z.shape === 'flood')) { e.state = 'rest'; return; }
    if (ph && t?.phase === 'dry' && this.tideCd <= 0) { this.tideCd = 22; t.open(); e.move = 'call'; }
    else if (e.calls < ph) { e.calls++; e.move = 'call'; this.spawn('miner', 4.6, -6); if (ph === 2) this.spawn('drowned', -4.6, -6); }
    else if (n < 0.34) { e.move = 'rain'; const first = h.z, seen: number[] = []; for (let k = 0; k < 2 + ph; k++) { let z = k ? this.rng.range(-this.hd + 1.4, this.hd - 1.4) : first; for (let j = 0; j < 60 && seen.some(o => Math.abs(o - z) < 2.8); j++) z = this.rng.range(-this.hd + 1.4, this.hd - 1.4); seen.push(z); const s = k % 2 ? 1 : -1; this.zone(s * this.hw, z, 1.05, wind + 0.15 + k * 0.28, dmg, -1, { shape: 'line', ang: -s * Math.PI / 2, len: this.hw * 2, cart: true }); } }
    else if (n < 0.6 || dist > 5) { e.move = 'rain'; for (let k = 0; k < 3 + ph; k++) this.zone(clamp(h.x + (k ? this.rng.range(-4, 4) : 0), -this.hw + 1, this.hw - 1), clamp(h.z + (k ? this.rng.range(-4, 4) : 0), -this.hd + 1, this.hd - 1), 1.7, 1.35 + k * 0.14, dmg * 0.85, -1, { charge: true }); }
    else { e.move = 'slam'; const x = e.x + Math.sin(a) * 1.7, z = e.z + Math.cos(a) * 1.7; this.zone(x, z, 3, wind, dmg, e.id); if (ph === 2) this.zone(x, z, 5.4, wind + 0.6, dmg * 0.8, -1, { shape: 'ring', inr: 3 }); }
  }
  /** El Rey: cobra según la carga, barre con el cetro, llama a sus Heraldos y enciende las losas. */
  private decree(e: Enemy, a: number, dist: number, wind: number, dmg: number) {
    const n = this.rng.next(), ph = e.phase, h = this.hero;
    if (e.calls < ph) { e.calls++; e.move = 'call'; this.spawn('herald', 5, -7); this.spawn(ph === 2 ? 'herald' : 'halberdier', -5, -7); }
    else if (this.tax?.phase === 'rest' && this.tideCd <= 0) { this.tideCd = 15; this.tax.open(); e.move = 'call'; }
    else if (n < 0.32) { e.move = 'rain'; const c = 3 + ph + Math.round(4 * Math.min(1, this.load)); for (let k = 0; k < c; k++) this.zone(clamp(h.x + (k ? this.rng.range(-4, 4) : 0), -this.hw + 1, this.hw - 1), clamp(h.z + (k ? this.rng.range(-4, 4) : 0), -this.hd + 1, this.hd - 1), 1.35, wind + k * 0.17, dmg * 0.62, -1); }
    else if (n < 0.52) { e.move = 'fan'; const c = 1 + ph; for (let k = -c; k <= c; k++) this.zone(e.x, e.z, 0.5, wind, dmg * 0.66, e.id, { shape: 'line', ang: a + k * 0.36, len: 13 }); }
    else if (dist > 5.6 || ph && n < 0.68) { e.move = 'toll'; [[0, 3], [3, 6], ...(ph ? [[6, 9]] : [])].forEach(([inr, r], k) => this.zone(e.x, e.z, r, wind + k * 0.6, dmg, k ? -1 : e.id, inr ? { shape: 'ring', inr } : {})); }
    else { e.move = 'slam'; this.zone(e.x, e.z, 5.6, wind, dmg, e.id, { shape: 'arc', ang: a, half: 1.2, inr: 1.35 }); if (ph) this.zone(e.x, e.z, 5.6, wind + 0.65, dmg * 0.9, -1, { shape: 'arc', ang: a + Math.PI, half: 1.2, inr: 1.35 }); }
  }
  /** Las losas encendidas cobran: monedas y, si no hay, vida. Lo cobrado cura al enemigo más herido. */
  private stepToll(dt: number) {
    const t = this.tax, h = this.hero; if (!t) return; if (t.phase === 'rest') this.tideCd -= dt;
    const now = t.step(dt, !this.cleared && this.alive > 0, h, 3 + (this.danger >= 4 ? 1 : 0) + (this.type === 'boss' ? 2 : 0), this.rng); if (now) { this.events.push({ t: 'toll', phase: now }); this.tollT = 0; }
    if (!t.under(h.x, h.z) || h.state === 'dodge' || this.hero.hp <= 0) { this.tollT = 0; return; }
    if ((this.tollT += dt) < TICK) return; this.tollT = 0;
    const n = Math.min(FEE, this.coins); if (n) this.run!.coins -= n; else h.hp = Math.max(1, h.hp - Math.ceil(this.st.maxHp * 0.03));
    const e = this.targets().filter(e => e.hp < e.max).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (e) e.hp = Math.min(e.max, e.hp + Math.round(e.max * (isBoss(e.kind) ? 0.006 : 0.08)));
    this.events.push({ t: 'tribute', n, x: e?.x ?? h.x, z: e?.z ?? h.z });
  }
  /** Rompe la tarima más cercana al héroe. Siempre quedan al menos dos. */
  private smash() {
    const t = this.tide, h = this.hero, whole = t?.decks.filter(d => !d.breaking) ?? []; if (whole.length <= 2) return;
    const d = whole.sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z))[0]; d.breaking = 1.6; this.events.push({ t: 'crackdeck', x: d.x, z: d.z });
  }
  private stepTide(dt: number) {
    const t = this.tide; if (!t) return; const boss = this.boss, now = t.step(dt, !this.cleared && this.alive > 0); if (t.phase === 'dry') this.tideCd -= dt;
    if (now) this.events.push({ t: 'tide', phase: now });
    for (const d of [...t.decks]) if (d.breaking && (d.breaking -= dt) <= 0) { t.decks.splice(t.decks.indexOf(d), 1); this.events.push({ t: 'sink', x: d.x, z: d.z }); }
    if (t.level > 0.6) for (const z of [...this.zones]) if (z.charge && !z.friendly && this.wet(z)) { this.zones.splice(this.zones.indexOf(z), 1); this.events.push({ t: 'douse', x: z.x, z: z.z }); }
    if (now !== 'high') return;
    // Con la sala inundada, el Capataz lanza una ola: solo se libra quien esté en alto.
    if (boss?.kind === 'foreman') { this.zone(0, 0, 40, 2.4, ENEMIES.foreman.dmg * (1 + this.weight * DANGER.dmg), -1, { shape: 'flood' }); return; }
    if (this.foes > 1 && t.count <= 2 && this.alive < 6) for (let k = 0; k < (this.danger >= 4 ? 2 : 1); k++) {
      const h = this.hero; for (let j = 0; j < 24; j++) { const a = this.rng.range(0, TAU), r = this.rng.range(3, 5), x = h.x + Math.sin(a) * r, z = h.z + Math.cos(a) * r; if (Math.abs(x) > this.hw - 0.8 || Math.abs(z) > this.hd - 0.8 || t.onDeck(x, z) || this.blocked(x, z, 0.6)) continue; this.spawn('drowned', x, z); this.events.push({ t: 'emerge', x, z }); break; }
    }
  }
  /** Zarzas, rayo del obelisco y pinchos. */
  private stepGround(dt: number) {
    const h = this.hero, on = !this.cleared && this.alive > 0, foul = 1 + this.weight * DANGER.dmg; this.still = h.moving > 0.05 || h.state === 'dodge' ? 0 : this.still + dt;
    if (this.thorns) {
      for (const p of this.thorns.step(dt, on, h, this.danger >= 4 ? 3 : 2, this.rng, (x, z) => Math.abs(x) < this.hw - 1 && Math.abs(z) < this.hd - 1 && !this.blocked(x, z, 0.4))) this.events.push({ t: 'thorns', x: p.x, z: p.z });
      if (!this.thorns.at(h.x, h.z) || h.state === 'dodge' || has(this.p, 'briarheart')) this.prickT = PRICK * 0.5;
      else if ((this.prickT += dt) >= PRICK) { this.prickT = 0; h.hp = Math.max(1, h.hp - Math.ceil(this.st.maxHp * 0.04 * this.soft)); this.events.push({ t: 'prick' }); }
    }
    if (this.sun) {
      const s = this.sun; if (s.phase === 'rest') this.tideCd -= dt; const now = s.step(dt, on, h, this.rng); if (now) this.events.push({ t: 'sun', phase: now }); if (now === 'sweep') this.swept = true;
      if (s.phase === 'sweep') for (const a of s.beams) {
        const lit = (o: { x: number; z: number }, r: number) => { const dx = o.x - s.x, dz = o.z - s.z, f = dx * Math.sin(a) + dz * Math.cos(a); return f > 0.8 && Math.abs(dx * Math.cos(a) - dz * Math.sin(a)) < 0.3 + r && this.ray(a) > f - r; };
        if (lit(h, HERO_R * 0.6) && h.state !== 'dodge') this.hurt(12 * foul * this.soft, undefined, 'sol');
        for (const e of this.targets()) if (!isBoss(e.kind) && (e.burn ?? -9) < this.time - 1.5 && lit(e, ENEMIES[e.kind].r * 0.6)) { e.burn = this.time; this.events.push({ t: 'burn', x: e.x, z: e.z }); this.damage(e, e.max * 0.2, true); }
      }
    }
    if (this.spikes) {
      const s = this.spikes, now = s.step(dt, on); if (now) this.events.push({ t: 'spikes', phase: now });
      if (now === 'up') for (const e of this.targets()) if (!isBoss(e.kind) && s.on(e.x, e.z)) this.damage(e, e.max * 0.3, true);
      if (s.phase === 'up' && h.state !== 'dodge' && s.on(h.x, h.z)) this.hurt(16 * foul * this.soft, undefined, 'pinchos');
    }
  }
  /** Hasta dónde llega el rayo del obelisco: las columnas lo cortan. */
  ray(a: number) { const s = this.sun!; let l = 0.9; for (; l < 16; l += 0.2) { const x = s.x + Math.sin(a) * l, z = s.z + Math.cos(a) * l; if (Math.abs(x) > this.hw || Math.abs(z) > this.hd || this.obstacles.some(o => 'r' in o && (o.x !== s.x || o.z !== s.z) && Math.hypot(x - o.x, z - o.z) < o.r || this.walls.has(o) && 'hw' in o && Math.abs(x - o.x) < o.hw && Math.abs(z - o.z) < o.hd)) break; } return l; }
  /** ¿Alcanzaría al héroe donde está ahora? */
  private inside(z: Zone) {
    const h = this.hero, dx = h.x - z.x, dz = h.z - z.z, far = Math.hypot(dx, dz);
    if (z.shape === 'flood') return !this.tide?.onDeck(h.x, h.z);
    if (z.shape === 'line') { const f = dx * Math.sin(z.ang) + dz * Math.cos(z.ang), s = Math.abs(dx * Math.cos(z.ang) - dz * Math.sin(z.ang)); return f > -0.5 && f < z.len && s < z.r + HERO_R * 0.6; }
    return far < z.r + HERO_R * 0.6 && !(z.inr && far < z.inr) && !(z.shape === 'arc' && Math.abs(wrap(Math.atan2(dx, dz) - z.ang)) > z.half!);
  }
  /** El golpe marcado en el suelo que le daría si no se mueve. */
  get threat() { return this.zones.find(z => !z.friendly && z.dmg > 0 && this.inside(z)); }
  private stepZones(dt: number) {
    const h = this.hero;
    for (const z of [...this.zones]) {
      if (this.halt && !z.friendly) continue; z.t += dt; if (z.t < z.dur) continue;
      this.zones.splice(this.zones.indexOf(z), 1);
      if (z.friendly) { this.mow(z.x, z.z, z.r); for (const e of this.targets()) if (Math.hypot(e.x - z.x, e.z - z.z) - ENEMIES[e.kind].r < z.r) { this.land(e, z.dmg, true, true, Math.atan2(e.x - z.x, e.z - z.z)); if (z.chill && e.state !== 'dead' && !isBoss(e.kind)) this.stagger(e, 1); if (z.root) { this.credit('roots'); if (this.holds(e)) e.root = z.root; } } this.events.push(z.root ? { t: 'mem', id: 'roots', x: z.x, z: z.z, r: z.r } : z.charge ? { t: 'boom', x: z.x, z: z.z, r: z.r } : { t: 'skill', id: 'meteor', r: z.r, x: z.x, z: z.z }); continue; }
      const inside = this.inside(z);
      if (z.seed) this.thorns?.grow(z.x, z.z, 1.1, 6, 0.15);
      if (z.charge) { this.events.push({ t: 'boom', x: z.x, z: z.z, r: z.r }); for (const e of this.targets()) if (!isBoss(e.kind) && Math.hypot(e.x - z.x, e.z - z.z) < z.r) this.damage(e, e.max * 0.45, true); }
      else if (z.shape === 'flood') this.events.push({ t: 'surge' });
      else if (z.cart) this.events.push({ t: 'cart', x: z.x, z: z.z, ang: z.ang, len: z.len });
      else if (z.dmg > 0) this.events.push(z.shape === 'line' && z.r < 0.9 ? { t: 'arrow', x: z.x, z: z.z, ang: z.ang, len: z.len } : { t: 'land', x: z.x, z: z.z, r: z.r });
      if (inside && z.dmg > 0 && h.state === 'dodge') { this.charge(8); this.events.push({ t: 'close' }); }
      if (inside) this.hurt(z.dmg, this.enemies.find(e => e.id === z.from));
    }
  }

  // ---------- Botín ----------
  drop(kind: PickKind, x: number, z: number, item?: Item) {
    const a = this.rng.range(0, TAU), v = this.rng.range(1, 3.4);
    this.picks.push({ id: this.id++, kind, x, z, y: 0.6, vx: Math.sin(a) * v, vz: Math.cos(a) * v, vy: this.rng.range(3.5, 6), age: 0, item });
  }
  /** Con la sala tranquila, soltar es dejar la bolsa entera a la vista del mapa. En plena pelea sigue siendo tirar un puñado. */
  get canStash() { return this.cleared && !this.run!.prologue && !['boss', 'secret'].includes(this.type) && !this.uses.some(u => u.kind === 'bag' && !u.used); }
  private stash() {
    const s = this.run!, h = this.hero, coins = s.coins, lost = leave(this.p, { zone: this.place, depth: s.depth, coins, run: this.p.runs })?.coins ?? 0; s.coins = 0; this.use('bag', h.x, h.z, 1.5, { ref: 'mine' }); this.events.push({ t: 'stash', u: this.uses.at(-1)!, coins, lost });
  }
  private loud(n: number) {
    if (n > 0 && (this.cleared || !this.run || this.run.prologue || !this.burden || this.type === 'boss' || this.heard >= WEIGHT.most || !this.alive)) return; this.noise = clamp(this.noise + n, 0, 1); if (this.noise < 1) return;
    this.noise = 0; this.heard++; const h = this.hero, x = h.x > 0 ? -this.hw + 1.2 : this.hw - 1.2, z = clamp(h.z - 5, -this.hd + 1.6, this.hd - 2), kind = ({ crypt: 'minion', forest: 'wolf', mines: 'miner', ruins: 'scarab', palace: 'halberdier' } as const)[this.place]; let q = z; for (let k = 0; k < 12 && this.blocked(x, q, 0.7); k++) q = clamp(q + 1.1, -this.hd + 1.6, this.hd - 1.6);
    // Quien acude no trae nada encima: hacer ruido a propósito no sale a cuenta.
    this.spawn(kind, x, q).echo = true; this.events.push({ t: 'noise', x, z: q, left: WEIGHT.most - this.heard });
  }
  spill(n: number, lost = false) {
    if (n <= 0 || !this.run) return;
    this.run.coins -= n; this.events.push({ t: 'spill', n });
    if (lost) return;
    for (let k = 0; k < n; k++) { this.drop('coin', this.hero.x, this.hero.z); this.picks.at(-1)!.lure = this.run.prologue ? 1e9 : 3.2; }
  }
  private stepPicks(dt: number) {
    const h = this.hero;
    for (const p of [...this.picks]) {
      p.age += dt;
      p.x = clamp(p.x + p.vx * dt, -this.hw + 0.4, this.hw - 0.4); p.z = clamp(p.z + p.vz * dt, -this.hd + 0.4, this.hd - 0.4);
      p.y += p.vy * dt; p.vy -= 18 * dt; if (p.y < 0.12) { p.y = 0.12; p.vy *= -0.4; p.vx *= 0.6; p.vz *= 0.6; if (Math.abs(p.vy) < 0.8) p.vy = 0; }
      if (p.lure && this.boon('ember') && p.age < 3.2) for (const e of this.targets()) if (Math.hypot(e.x - p.x, e.z - p.z) < 0.9 && e.slow <= 0) { e.slow = 0.5; this.damage(e, 16, false); }
      // La corriente se lleva las monedas al desagüe; las que llegan, se pierden.
      if (p.kind === 'coin' && !this.cleared && this.wet(p)) { const s = this.tide!.side; p.x = clamp(p.x + s * 1.8 * dt, -this.hw + 0.4, this.hw - 0.4); if (Math.abs(p.x) > this.hw - 0.5 && p.x * s > 0) { this.picks.splice(this.picks.indexOf(p), 1); continue; } }
      const d = Math.hypot(p.x - h.x, p.z - h.z);
      if (p.age < (p.lure ?? 0.45)) continue;
      if (d < (p.kind === 'coin' ? 3 : 2) || p.age > 9 || this.cleared && p.age > 0.9) { const k = Math.min(d, (this.cleared ? 19 : 13) * dt); p.x += (h.x - p.x) / (d || 1) * k; p.z += (h.z - p.z) / (d || 1) * k; }
      if (d < 0.6) { this.picks.splice(this.picks.indexOf(p), 1); this.take(p); }
    }
  }
  /** Recoge de golpe lo que quede por el suelo: nada se pierde al volver a casa. */
  sweep() { const n = this.events.length; for (const p of this.picks.splice(0)) this.take(p); this.events.length = n; }
  /** Cofres que se podrían abrir y siguen cerrados. */
  get shut() { return this.uses.filter(u => !u.used && (u.kind === 'chest' || u.kind === 'hoard' || u.kind === 'gold' && (u.ref === 'free' || !!this.run?.keys))).length; }
  private take(p: Pickup) {
    const r = this.run; if (!r) return;
    let name: string | undefined;
    if (p.kind === 'coin') r.coins++; else if (p.kind === 'iron') r.iron++; else if (p.kind === 'silver') r.silver = (r.silver ?? 0) + 1; else if (p.kind === 'cloth' || p.kind === 'essence') r[p.kind] = (r[p.kind] ?? 0) + 1; else if (p.kind === 'key') r.keys++;
    else if (p.kind === 'page') this.p.flags[PAGES[this.place]] = 1; else if (p.kind === 'heart') this.heal(18); else if (p.kind === 'item') r.items.push(p.item!);
    else { const l = LOST.find(l => !this.p.names.includes(l.id) && !r.names.includes(l.id)); if (l) { r.names.push(l.id); name = l.name; } else r.coins += 5; }
    this.events.push({ t: 'pick', kind: p.kind, item: p.item, name });
  }
  private activate(u: Usable) {
    const r = this.run;
    if (u.kind === 'bag') { const b = bagAt(this.p, r!); u.used = true; if (b) { this.p.bags = this.p.bags.filter(o => o !== b); r!.coins += b.coins; this.events.push({ t: 'bag', coins: b.coins, x: u.x, z: u.z }); } return; }
    if (u.kind === 'stab') { const e = this.enemies.find(e => e.asleep); u.used = true; if (e) { this.hero.face = Math.atan2(e.x - this.hero.x, e.z - this.hero.z); this.events.push({ t: 'swing', combo: 2 }); this.damage(e, e.max * 0.14, true, true); } return; }
    if (u.ref === 'lamp' && (this.dark || !this.cleared)) { this.events.push({ t: 'shut' }); return; }
    if (u.kind === 'gold' && this.type !== 'secret' && u.ref !== 'free') { if (!r!.keys) { this.events.push({ t: 'use', u }); return; } r!.keys--; }
    if (u.kind === 'chest' && u.ref === 'mimic') { u.used = true; this.obstacles = this.obstacles.filter(o => o.x !== u.x || o.z !== u.z); const e = this.spawn('mimic', u.x, u.z); this.cleared = false; this.ambush = true; this.events.push({ t: 'mimic', id: e.id }); return; }
    if (['chest', 'gold', 'cursed'].includes(u.kind)) {
      u.used = true; const luck = this.st.luck + this.danger * DANGER.luck + ZONES[this.place].luck;
      const gloom = u.ref === 'lamp', [coins, items, min] = gloom ? [15, 1, 2] : u.kind === 'chest' ? [7, 1, 0] : u.kind === 'gold' ? [12, 1, 2] : [Math.max(14, Math.round(this.st.carry * 0.8)), 2, 1];
      for (let k = 0; k < (this.run!.prologue ? Math.max(coins, Math.ceil(this.st.carry * 1.05) - this.coins) : coins); k++) this.drop('coin', u.x, u.z + 0.9);
      if (this.run!.prologue) { this.drop('item', u.x, u.z + 0.9, { uid: this.p.nextUid++, base: CLASSES[classOf(this.p)].gift, rarity: 1, plus: 0, affixes: [['crit', 5]], need: 1 }); this.events.push({ t: 'open', u }); return; }
      for (let k = 0; k < items; k++) this.drop('item', u.x, u.z + 0.9, this.make(this.fate, luck + (gloom ? 0.12 : 0.05), min, this.place));
      const find = ZONES[this.place].find; if (find && (gloom || u.kind === 'gold')) this.drop(find, u.x, u.z + 0.9); if (gloom) for (let k = 0; k < 2; k++) this.drop('essence', u.x, u.z + 0.9);
      if (u.kind === 'chest' && this.fate.next() < 0.5) this.drop('key', u.x, u.z + 0.9);
      this.events.push({ t: 'open', u }); return;
    }
    if (u.auto) u.used = true;
    this.events.push({ t: 'use', u });
  }
  /** Despierta a la élite: la sala se cierra hasta que caiga. */
  private wake(e: Enemy) { if (!e.asleep) return; e.asleep = false; e.state = 'stagger'; e.t = -0.7; for (const u of this.uses) if (u.kind === 'stab') u.used = true; this.cleared = false; this.ambush = true; this.events.push({ t: 'woke', id: e.id }); }
  /** Tesoro pesado: la mitad se va sin ruido; entero, cierra la sala y pesa tanto que llama al Cobrador. */
  haul(all: boolean) {
    const u = this.uses.find(u => u.kind === 'hoard' && !u.used); if (!u) return; u.used = true; for (let k = Math.round(this.st.carry * (all ? 1.15 : 0.45)); k > 0; k--) this.drop('coin', u.x, u.z + 0.9); this.events.push({ t: 'open', u });
    if (all) { const luck = this.st.luck + this.danger * DANGER.luck + ZONES[this.place].luck; this.drop('item', u.x, u.z + 0.9, this.make(this.fate, luck + 0.05, 1, this.place)); this.cleared = false; this.ambush = true; this.wave(); }
  }
  /** Las antorchas prenden tras medio segundo a su lado; un golpe lo interrumpe. El fogonazo aturde a quien esté cerca. */
  private stepLamps(dt: number) { for (const l of this.lamps) if (!l.lit) { const by = this.hero.state !== 'dead' && Math.hypot(l.x - this.hero.x, l.z - this.hero.z) < 1.5 || this.allies.some(a => a.kind === 'wisp' && Math.hypot(l.x - a.x, l.z - a.z) < WISP); l.t = by ? l.t + dt : Math.max(0, l.t - dt * 2); if (l.t < KINDLE) continue; l.lit = true; this.events.push({ t: 'lamp', x: l.x, z: l.z, left: this.lamps.filter(o => !o.lit).length }); for (const e of this.targets()) if (!e.asleep && Math.hypot(e.x - l.x, e.z - l.z) < 4.5) this.stagger(e, 1.1); } }
  /** Cargar demasiado tiempo demasiado peso atrae al Cobrador. */
  private stepDebt(dt: number) {
    const e = this.enemies.find(e => e.kind === 'debt'), h = this.hero;
    if (!e) { this.heavyFor = this.burden === 2 && !this.run!.prologue && this.type !== 'boss' && this.run!.depth < LAST ? this.heavyFor + dt : 0; if (this.heavyFor > 10) { this.heavyFor = -25; this.spawn('debt', h.x > 0 ? -this.hw + 1 : this.hw - 1, h.z > 0 ? -this.hd + 2 : this.hd - 2); this.events.push({ t: 'debt', on: true, took: 0 }); } return; }
    const touch = Math.hypot(e.x - h.x, e.z - h.z) < 1.1 && e.state === 'move';
    if (touch || this.burden < 2) { const took = touch ? Math.min(this.coins, Math.ceil(this.coins * 0.4)) : 0; this.run!.coins -= took; this.enemies = this.enemies.filter(o => o !== e); this.events.push({ t: 'debt', on: false, took }); this.heavyFor = -15; }
  }

  // ---------- Colisiones ----------
  /** En los exteriores el borde empuja hacia dentro: se resbala por él, sin trabarse. */
  private shove(b: { x: number; z: number }, r: number) { const w = this.wall; if (!w) return; for (let k = 0; k < 3; k++) { const d = w(b.x, b.z) + r; if (d <= 0) return; const e = 0.05, gx = w(b.x + e, b.z) - w(b.x - e, b.z), gz = w(b.x, b.z + e) - w(b.x, b.z - e), l = Math.hypot(gx, gz) || 1; b.x -= gx / l * d; b.z -= gz / l * d; } }
  blocked(x: number, z: number, r: number) { return !!this.wall && this.wall(x, z) > -r || this.obstacles.some(o => 'r' in o ? Math.hypot(x - o.x, z - o.z) < o.r + r : Math.abs(x - o.x) < o.hw + r && Math.abs(z - o.z) < o.hd + r); }
  slide(b: { x: number; z: number }, dx: number, dz: number, r: number) {
    b.x += dx; b.z += dz; this.shove(b, r);
    for (const o of this.obstacles) {
      if ('r' in o) { const ox = b.x - o.x, oz = b.z - o.z, d = Math.hypot(ox, oz), m = o.r + r; if (d < m) { b.x = o.x + (d > 0.001 ? ox / d : 1) * m; b.z = o.z + (d > 0.001 ? oz / d : 0) * m; } }
      else { const ox = b.x - o.x, oz = b.z - o.z, px = o.hw + r - Math.abs(ox), pz = o.hd + r - Math.abs(oz); if (px > 0 && pz > 0) { if (px < pz) b.x += (ox < 0 ? -1 : 1) * px; else b.z += (oz < 0 ? -1 : 1) * pz; } }
    }
    b.x = clamp(b.x, -this.hw + r, this.hw - r); b.z = clamp(b.z, -this.hd + r, this.hd - r);
  }
  offerBoons(): BoonId[] { const pool = (Object.keys(BOONS) as BoonId[]).filter(b => !this.boon(b)), out: BoonId[] = []; while (out.length < 3 && pool.length) out.push(pool.splice(this.favor.int(pool.length), 1)[0]); return out; }
  private get favor() { return this.boonRng ??= this.run?.gen ? sub(roomSeed(this.run), 'favor') : this.rng; } private boonRng?: Rng;
}

import { BOONS, type BoonId, type EnemyKind, type Tx } from './data';
import type { Item, Profile } from './profile';
import { Rng } from './rng';
import { GEN, route, SEED_MAX, sub, type Shared } from './dungeon';

export type RoomType = 'combat' | 'elite' | 'treasure' | 'shrine' | 'merchant' | 'story' | 'secret' | 'boss' | 'village' | 'dark' | 'flood' | 'sleeper' | 'hoard';
export const LAST = 5;
export type ZoneId = 'crypt' | 'forest' | 'mines' | 'ruins' | 'palace';
/** Orden de dificultad. Las Minas son un desvío: no hacen falta para llegar al Palacio. */
export const ORDER: ZoneId[] = ['crypt', 'forest', 'mines', 'ruins', 'palace'];
export type BossKind = 'boss' | 'bell' | 'foreman' | 'king' | 'matron' | 'archivist';
/** Sala tranquila de la mitad, con la piedra de camino. */
export const WAY = 3;
export interface RunState {
  seed: number; depth: number; type: RoomType; hp: number; coins: number; iron: number; items: Item[]; boons: BoonId[]; keys: number; names: string[];
  secretAt: number; secretDone: boolean; spared: boolean; kills: number; next: RoomType[];
  /** Equipo con el que se salió de casa: es lo que queda si se cae. */
  home?: Profile['gear']; prologue?: boolean;
  /** Carga de la definitiva (0–100) y si el Fénix ya se usó. */
  ult?: number; phoenix?: boolean;
  /** Nivel de peligro elegido al bajar. Falta en expediciones empezadas antes de la 0.4.0. */
  danger?: number;
  /** Cuántos tipos de enemigo nuevos pueden salir, y qué jefe espera. Faltan antes de la 0.5.0. */
  foes?: number; boss?: BossKind;
  /** Zona de la expedición y plata encontrada. Faltan antes de la 0.6.0: entonces es la Cripta. */
  zone?: ZoneId; silver?: number;
  /** Retales y esencia encontrados. Faltan antes de la 0.8.0. */
  cloth?: number; essence?: number;
  /** Remedio de Ágata para esta expedición. Falta antes de la 0.9.0. */
  remedy?: RemedyId;
  /** Versión del generador de salas. Sin ella, la expedición empezó antes de la 0.12.0 y sigue con las salas de entonces. */
  gen?: number;
  /** Piso de la Pesadilla y sus reglas. */
  night?: number; mods?: string[];
  /** Segundos de juego, y si se saltó parte del camino: entonces no hay récord de tiempo. */
  time?: number; cut?: boolean;
  /** Se ha vuelto atrás a por una bolsa, y si ya se había vencido al jefe. */
  back?: boolean; won?: boolean;
  /** Nivel, experiencia y zonas abiertas al salir: para contar lo ganado. Falta antes de la 0.26.0. */
  from?: import('./outcome').Start;
  /** Se empezó con el código de otra persona. */
  shared?: boolean;
  /** Se levantó una vez con un anuncio: no vuelve a ofrecerse ni cuenta para récords. */ helped?: boolean;
}
export type RemedyId = 'salve' | 'tonic' | 'balm';
export const MAX_DANGER = 10;
/** Cada victoria en el peligro más alto abre el siguiente. Una partida anterior a la 0.4.0 empieza cerca de la dificultad que ya tenía. */
const crypt = (p: Profile) => p.flags.danger ?? Math.min(2, Math.ceil((p.flags.bossKills ?? 0) / 3));
/** Cada zona lleva su propio peligro. Quien ya domina la Cripta no empieza las Minas desde el principio. */
export const danger = (p: Profile, z: ZoneId = 'crypt'): number => z === 'crypt' ? crypt(p) : p.flags[ZONES[z].flag] ?? Math.max(0, (z === 'palace' ? Math.max(danger(p, 'mines'), p.flags.ruinKills ? danger(p, 'ruins') : 0) : z === 'ruins' ? danger(p, 'forest') : crypt(p)) - 2);
export const raise = (p: Profile, s: RunState) => { const z = s.zone ?? 'crypt', top = danger(p, z); p.flags[ZONES[z].flag] = Math.min(MAX_DANGER, (s.danger ?? top) >= top ? top + 1 : top); };
/** Lo que suma cada nivel: vida y daño del enemigo, y suerte en el botín. */
/** Desde el 6 el peligro ya trae reglas nuevas: vida y daño suben más despacio para que siga siendo jugable. */
export const steep = (d: number) => d <= 5 ? d : 5 + (d - 5) * 0.35;
export const DANGER = { hp: 0.9, dmg: 0.55, luck: 0.015 };
/** `base` es lo que ya pesa la zona por estar más lejos: se suma al peligro para la vida y el daño, no para las reglas. */
export const ZONES: Record<ZoneId, { name: Tx; flag: string; base: number; luck: number;
  /** Casilla donde se cuentan sus jefes vencidos, y material que dan allí las élites, los jefes y los cofres dorados. */
  kills: string; find?: 'cloth' | 'silver' | 'essence'; open: (p: Profile) => boolean }> = {
  crypt: { name: ['Cripta del Borde', 'Border Crypt'], flag: 'danger', base: 0, luck: 0, kills: 'bossKills', open: () => true },
  forest: { name: ['Bosque de la Umbría', 'Umbra Wood'], flag: 'dangerForest', base: 1.4, luck: 0.02, kills: 'forestKills', find: 'cloth', open: p => !!p.flags.bossKills },
  mines: { name: ['Minas Ahogadas', 'Drowned Mines'], flag: 'dangerMines', base: 2.75, luck: 0.03, kills: 'mineKills', find: 'silver', open: p => !!p.flags.bossKills },
  ruins: { name: ['Ruinas del Archivo', 'Archive Ruins'], flag: 'dangerRuins', base: 2.1, luck: 0.04, kills: 'ruinKills', find: 'essence', open: p => !!p.flags.forestKills },
  // Quien ya lo tenía abierto antes de la 0.9.0, por las Minas, lo conserva.
  palace: { name: ['Palacio del Rey', 'The King\'s Palace'], flag: 'dangerPalace', base: 3.7, luck: 0.05, kills: 'kingKills', find: 'silver', open: p => !!p.flags.ruinKills || !!p.flags.palaceKept },
};
/** Reglas que se suman al alcanzar cada nivel: el peligro cambia cómo se juega, no solo los números. */
export const RULES: { at: number; name: Tx; text: Tx }[] = [
  { at: 2, name: ['Sin descanso', 'No rest'], text: ['La siguiente oleada llega antes.', 'The next wave comes sooner.'] },
  { at: 4, name: ['Multitud', 'Crowd'], text: ['Un enemigo más por oleada.', 'One more enemy per wave.'] },
  { at: 6, name: ['Suelo maldito', 'Cursed ground'], text: ['Los caídos estallan. Apártate.', 'The fallen burst. Step away.'] },
  { at: 8, name: ['Doble élite', 'Double elite'], text: ['Una élite en cada combate; dos en su sala.', 'An elite in every fight; two in their room.'] },
];
/** Orden en que se presentan los enemigos nuevos: uno por expedición. El Mímico sale desde la segunda novedad. */
export const NEWS: EnemyKind[] = ['archer', 'ringer', 'digger', 'colossus'];
/** Los de las Minas, en el orden en que se presentan. */
export const DEEP: EnemyKind[] = ['miner', 'drowned', 'snuffer'];
/** Los del Palacio. */
export const COURT: EnemyKind[] = ['halberdier', 'herald', 'thief'];
/** Los del Bosque y las Ruinas salen desde el principio: allí no hay esqueletos de relleno. */
export const GROVE: EnemyKind[] = ['sprout', 'wolf', 'spitter', 'stag'], STONE: EnemyKind[] = ['scarab', 'statue', 'discus', 'seer'];
export const NEWCOMERS: Record<ZoneId, EnemyKind[]> = { crypt: NEWS, forest: GROVE, mines: DEEP, ruins: STONE, palace: COURT };
/** En qué casilla de la partida se cuenta cuántos se han presentado. */
const MET: Record<ZoneId, string> = { crypt: 'news', forest: 'grove', mines: 'deep', ruins: 'stone', palace: 'court' };
const BOSS: Record<Exclude<ZoneId, 'crypt'>, BossKind> = { forest: 'matron', mines: 'foreman', ruins: 'archivist', palace: 'king' };
export function startRun(p: Profile, seed: number, hp: number, level?: number, zone: ZoneId = 'crypt', way = false, from?: Shared): RunState {
  if (from) { seed = from.seed; level = from.danger; zone = from.zone; }
  level ??= danger(p, zone);
  const r = new Rng(seed);
  // Un enemigo nuevo por expedición, empiece la partida de cero o venga de antes.
  if (zone !== 'crypt' || p.runs > 1) p.flags[MET[zone]] = Math.min(NEWCOMERS[zone].length, (p.flags[MET[zone]] ?? 0) + 1);
  const gift = Object.values(p.gear).some(i => i.base === 'ownname') ? [(Object.keys(BOONS) as BoonId[])[new Rng(seed + 9).int(Object.keys(BOONS).length)]] : [];
  const s: RunState = { seed, depth: 0, type: 'combat', hp, coins: 0, iron: 0, items: [], boons: gift, keys: 0, names: [], secretAt: 1 + r.int(3), secretDone: false, spared: false, kills: 0, next: [], home: structuredClone(p.gear), danger: level, zone, foes: p.flags[MET[zone]] ?? 0, boss: zone !== 'crypt' ? BOSS[zone] : level > 0 && (p.flags.bossKills ?? 0) % 2 ? 'bell' : 'boss' };
  s.gen = GEN; if (from) { s.foes = from.foes; s.shared = true; } if (zone === 'crypt' && s.foes) s.boss = bossOf(seed, level);
  // Por la piedra de camino se empieza en la sala tranquila, con un favor en vez de los de las salas saltadas.
  if (way && wayOpen(p, zone)) { s.depth = WAY; s.type = 'shrine'; s.secretDone = true; s.cut = true; }
  if (p.remedy) { s.remedy = p.remedy; delete p.remedy; }
  s.next = doors(p, s); return s;
}
/** En la Cripta, qué jefe espera también sale de la semilla. */
export const bossOf = (seed: number, level: number): BossKind => level > 0 && sub(seed, 'jefe').next() < 0.5 ? 'bell' : 'boss';
/** Semilla nueva. En la Cripta se busca una que traiga al jefe que toca: así siguen turnándose. */
export function newSeed(p: Profile, from: number, level: number, zone: ZoneId): number { let s = sub(from, 'nueva').int(SEED_MAX); if (zone === 'crypt') { const want: BossKind = level > 0 && (p.flags.bossKills ?? 0) % 2 ? 'bell' : 'boss'; for (let k = 0; k < 40 && bossOf(s, level) !== want; k++) s = (s + 1) % SEED_MAX; } return s; }
/** Lo que hace falta para repetir esta expedición. */
export const shareOf = (s: RunState): Shared | undefined => s.gen && !s.prologue && !s.night && s.foes ? { zone: s.zone ?? 'crypt', danger: s.danger ?? 0, foes: s.foes, seed: s.seed } : undefined;
/** Piedra de camino encendida: se llegó a ella, o ya se venció a su jefe antes de que existiera. */
export const wayOpen = (p: Profile, z: ZoneId) => !!p.zones[z]?.way || !!p.flags[ZONES[z].kills];
/** Cuenta la expedición en su zona. */
export function logRun(p: Profile, s: RunState, won: boolean) { if (s.prologue) return; const z = p.zones[s.zone ?? 'crypt'] ??= { runs: 0, best: 0, wins: 0 }; z.runs++; z.best = Math.max(z.best, s.depth + 1); if (won) z.wins++; }
/** Una página secreta por zona, tras los muros agrietados. Las tres abren el segundo final. */
export const PAGES: Record<ZoneId, string> = { crypt: 'pageCrypt', forest: 'pageForest', mines: 'pageMines', ruins: 'pageRuins', palace: 'pagePalace' };
/** Bastan tres de las cinco: el final secreto no obliga a pasar por todas las zonas. */
export const pages = (p: Profile) => Math.min(3, Object.values(PAGES).filter(f => p.flags[f]).length);
/** Primer minuto del juego: se aprende peleando, y no se puede perder. */
export function prologue(p: Profile, hp: number): RunState { return { ...startRun(p, 4242, hp), gen: undefined, prologue: true, danger: 0, foes: 0, ult: 70, secretAt: 9, next: [] }; }
/** A quién se encuentra en la sala tranquila de cada zona. */
export const FOUND: Record<ZoneId, string> = { crypt: 'metFerran', forest: 'metIria', mines: 'metLope', ruins: 'metTeo', palace: 'metClerk' };
/** Dos puertas por sala, siempre con un camino seguro y otro más arriesgado. */
export function doors(p: Profile, s: RunState): RoomType[] {
  if (s.gen && s.foes) {
    const out = route(s.seed, s.depth + 1, !!s.night || !!p.flags[FOUND[s.zone ?? 'crypt']]), to: RoomType | undefined = s.mods?.includes('gloom') ? 'dark' : s.mods?.includes('deluge') ? 'flood' : undefined;
    return to && !out.includes(to) ? out.map(t => t === 'combat' ? to : t) : out;
  }
  const r = new Rng(s.seed + s.depth * 977 + 5);
  switch (s.depth + 1) {
    case 1: return ['combat', 'treasure'];
    case 2: return r.next() < 0.5 ? ['elite', 'combat'] : ['elite', 'treasure'];
    case 3: return p.flags[FOUND[s.zone ?? 'crypt']] ? ['shrine', 'merchant'] : ['story'];
    case 4: return ['elite', r.next() < 0.5 ? 'shrine' : 'merchant'];
    case LAST: return ['boss'];
    default: return [];
  }
}
export function advance(p: Profile, s: RunState, to: RoomType) {
  if (to === 'secret') { s.secretDone = true; s.type = 'secret'; return; }
  s.depth++; s.type = to; s.next = doors(p, s);
  if (s.depth === WAY) (p.zones[s.zone ?? 'crypt'] ??= { runs: 0, best: 0, wins: 0 }).way = true;
}
export const roomSeed = (s: RunState) => s.seed + s.depth * 7919 + (s.type === 'secret' ? 31 : 0);

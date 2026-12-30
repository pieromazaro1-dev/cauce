/** Mazmorras por semilla: la forma de cada sala, dónde está cada cosa y el código para compartirlas. Sin gráficos. */
import { Rng } from './rng';
import type { RoomType, ZoneId } from './run';

/** Versión del generador. Si cambia lo que sale de una semilla, sube: los códigos viejos se rechazan en vez de mentir. */
export const GEN = 1;
/** Un azar aparte para cada cosa: añadir una tirada de botín nunca cambia la forma de la sala. */
export function sub(seed: number, tag: string, n = 0): Rng {
  let h = (seed ^ 0x9e3779b9) >>> 0; for (const c of `${tag}:${n}`) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0; h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0; return new Rng((h ^ (h >>> 16)) >>> 0);
}

// ---------- Código para compartir ----------
const ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', ZONE: ZoneId[] = ['crypt', 'forest', 'mines', 'ruins', 'palace'];
export const SEED_MAX = 2 ** 30;
export interface Shared { zone: ZoneId; danger: number; foes: number; seed: number }
const check = (meta: number, seed: number) => sub(seed, 'codigo' + GEN, meta).int(64);
/** Nueve letras: zona, peligro y novedades, la semilla, y una comprobación que lleva dentro la versión del generador. */
export function encode(s: Shared): string {
  const meta = ZONE.indexOf(s.zone) + 5 * (s.danger + 11 * s.foes), seed = s.seed % SEED_MAX; let v = (BigInt(meta) << 36n) | (BigInt(seed) << 6n) | BigInt(check(meta, seed)), out = '';
  for (let k = 0; k < 9; k++) { out = ABC[Number(v & 31n)] + out; v >>= 5n; } return `${out.slice(0, 3)}-${out.slice(3, 6)}-${out.slice(6)}`;
}
/** Devuelve nada si no es un código de esta versión. Admite minúsculas, espacios y las letras que se confunden. */
export function decode(text: string): Shared | undefined {
  const t = text.toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1'); if (t.length !== 9 || [...t].some(c => !ABC.includes(c))) return;
  let v = 0n; for (const c of t) v = (v << 5n) | BigInt(ABC.indexOf(c)); const meta = Number(v >> 36n), seed = Number((v >> 6n) & 0x3fffffffn), foes = Math.floor(meta / 55), danger = Math.floor(meta / 5) % 11;
  if (Number(v & 63n) !== check(meta, seed) || foes > 4) return; return { zone: ZONE[meta % 5], danger, foes, seed };
}

// ---------- Forma de la sala ----------
export type P = [number, number];
interface Box { x: number; z: number; hw: number; hd: number }
export interface Plan {
  hw: number; hd: number; shape: Shape; posts: { x: number; z: number; r: number }[]; /** Macizos pegados al muro: dan la forma. */ walls: Box[]; tombs: Box[];
  spikes: { x: number; z: number; g: 0 | 1 }[]; decks: Box[]; slabs: Box[]; briars: [number, number, number][]; lamps: P[];
  /** Sitios para cofres, altar o quien espere en la sala. */
  uses: P[]; /** Por dónde pueden aparecer los enemigos: siempre lejos de la entrada. */ spots: P[];
  /** Intentos que hicieron falta; con 0 posibles sale una sala vacía. */ tries: number;
}
export type Shape = 'rect' | 'ell' | 'tee' | 'steps' | 'waist' | 'hook';
export const FIGHTS: RoomType[] = ['combat', 'elite', 'boss', 'dark', 'flood'];
const HERO = 0.45;
const inBox = (b: Box, x: number, z: number, m: number) => Math.abs(x - b.x) < b.hw + m && Math.abs(z - b.z) < b.hd + m;
const hits = (p: Plan, x: number, z: number, m: number) => p.posts.some(o => Math.hypot(o.x - x, o.z - z) < o.r + m) || p.walls.some(b => inBox(b, x, z, m)) || p.tombs.some(b => inBox(b, x, z, m));
/** Puertas, salida, entrada y muro agrietado: por ahí hay que poder pasar siempre. */
export const exits = (p: { hw: number; hd: number }, doors: number): P[] => [...(doors === 1 ? [[0, -p.hd + 1.1] as P] : [[-3.5, -p.hd + 1.1] as P, [3.5, -p.hd + 1.1] as P]), [-p.hw + 1.4, p.hd - 1.6]];
export const start = (p: { hd: number }): P => [0, p.hd - 1.6];

/** Cuadrícula de medio metro que se inunda desde la entrada: qué se puede pisar de verdad. */
export function reach(p: Plan, m = HERO + 0.1): (x: number, z: number) => boolean {
  const S = 0.5, nx = Math.floor(p.hw / S), nz = Math.floor(p.hd / S), W = nx * 2 + 1, seen = new Uint8Array(W * (nz * 2 + 1)), id = (i: number, k: number) => (k + nz) * W + i + nx, free = (i: number, k: number) => Math.abs(i * S) <= p.hw - HERO && Math.abs(k * S) <= p.hd - HERO && !hits(p, i * S, k * S, m);
  const [sx, sz] = start(p), todo: P[] = [[Math.round(sx / S), Math.round(sz / S)]]; while (todo.length) { const [i, k] = todo.pop()!; if (Math.abs(i) > nx || Math.abs(k) > nz || seen[id(i, k)] || !free(i, k)) continue; seen[id(i, k)] = 1; todo.push([i + 1, k], [i - 1, k], [i, k + 1], [i, k - 1]); }
  return (x, z) => { const i = Math.round(x / S), k = Math.round(z / S); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (Math.abs(i + a) <= nx && Math.abs(k + b) <= nz && seen[id(i + a, k + b)]) return true; return false; };
}

const SIZE: Partial<Record<RoomType, number>> = { treasure: 3, shrine: 1, merchant: 1, sleeper: 2, hoard: 1, dark: 1, flood: 1 };
/** Una sala entera a partir de su semilla. `crack` es el lado del muro agrietado, o 0. */
export function plan(seed: number, zone: ZoneId, type: RoomType, doors: number, crack = 0): Plan {
  for (let t = 0; t < 14; t++) { const p = attempt(sub(seed, 'sala', t), zone, type, doors, crack); p.tries = t + 1; if (sound(p, type, doors, crack)) return p; }
  const p: Plan = { ...blank(6.6, 9.2), tries: 0 }; if (zone === 'mines' && FIGHTS.includes(type) || type === 'flood') p.decks.push({ x: 0, z: 0, hw: 2.2, hd: 1.7 }); if (zone === 'ruins' && FIGHTS.includes(type) && type !== 'flood' && type !== 'dark') p.posts.push({ x: 0, z: 0, r: 0.75 }); finish(sub(seed, 'llano'), p, type); return p;
}
const blank = (hw: number, hd: number): Plan => ({ hw, hd, shape: 'rect', posts: [], walls: [], tombs: [], spikes: [], decks: [], slabs: [], briars: [], lamps: [], uses: [], spots: [], tries: 1 });
/** Lo que toda sala tiene que cumplir antes de darse por buena. */
export function sound(p: Plan, type: RoomType, doors: number, crack = 0): boolean {
  const ok = reach(p), must: P[] = [...exits(p, doors), ...(crack ? [[crack * (p.hw - 1.2), -1.5] as P] : [])]; if (!must.every(([x, z]) => ok(x, z)) || p.uses.length < (SIZE[type] ?? 0) || p.spots.length < 12) return false;
  return p.uses.every(([x, z]) => [[1.3, 0], [-1.3, 0], [0, 1.3]].some(([a, b]) => ok(x + a, z + b))) && p.lamps.every(([x, z]) => ok(x, z)) && (type !== 'dark' || p.lamps.length === 3) && (type !== 'flood' && !p.decks.length || p.decks.reduce((n, d) => n + d.hw * d.hd * 4, 0) >= 13);
}
function attempt(r: Rng, zone: ZoneId, type: RoomType, doors: number, crack: number): Plan {
  const fight = FIGHTS.includes(type), narrow = r.next() < 0.3, p = blank(+(fight ? narrow ? r.range(5.7, 6.4) : r.range(6.6, 8.2) : r.range(5.8, 7)).toFixed(1), +(fight ? narrow ? r.range(9.8, 11) : r.range(8.4, 10) : r.range(7.6, 9)).toFixed(1));
  // Los macizos van siempre pegados al muro: no dejan rincones donde nadie se enganche.
  const wide = p.hw - 5, shapes: Shape[] = ['rect', 'ell', 'tee', 'steps', 'waist', 'hook']; p.shape = shapes[r.int(shapes.length)];
  const corner = (sx: number, sz: number, w: number, l: number) => p.walls.push({ x: sx * (p.hw + 0.5 - w / 2), z: sz * (p.hd + 0.5 - l / 2), hw: w / 2, hd: l / 2 });
  const back = () => doors === 1 ? r.range(1.8, 3) : Math.max(1, wide + 0.4), long = () => r.range(2.2, 4), side = r.next() < 0.5 ? -1 : 1;
  if (p.shape === 'ell') corner(side, -1, back(), long()); if (p.shape === 'tee') { const w = back(), l = long(); corner(-1, -1, w, l); corner(1, -1, w, l); }
  if (p.shape === 'steps') { corner(-1, -1, back(), long()); corner(1, 1, r.range(1.6, 3), long()); } if (p.shape === 'hook') corner(1, 1, r.range(2, 3.4), r.range(3, 5));
  if (p.shape === 'waist') for (const s of [-1, 1]) if (s !== crack) { const w = r.range(1.4, 2.4), l = r.range(1.6, 3); p.walls.push({ x: s * (p.hw + 0.5 - w / 2), z: r.range(-1.4, 1.4), hw: w / 2, hd: l / 2 }); }
  const [sx, sz] = start(p), doorsAt = exits(p, doors), clearOf = (x: number, z: number, m: number) => Math.hypot(x - sx, z - sz) > 2.6 + m && doorsAt.every(([a, b]) => Math.hypot(x - a, z - b) > 1.7 + m) && !(crack && Math.hypot(x - crack * (p.hw - 0.5), z + 1.5) < 2 + m);
  // Dejar sitio de sobra entre obstáculos: hasta el enemigo más ancho pasa por cualquier hueco.
  const fits = (x: number, z: number, m: number) => Math.abs(x) < p.hw - m - 1.5 && Math.abs(z) < p.hd - m - 1.5 && clearOf(x, z, m) && !hits(p, x, z, m + 1.9);
  const sym = r.int(3), twins = (x: number, z: number): P[] => sym === 0 && Math.abs(x) > 1.6 ? [[x, z], [-x, z]] : sym === 1 && Math.hypot(x, z) > 1.6 ? [[x, z], [-x, -z]] : [[x, z]];
  const scatter = (n: number, size: number, put: (x: number, z: number) => void) => { let got = 0; for (let k = 0; k < 60 && got < n; k++) { const x = r.range(-p.hw + 2, p.hw - 2), z = r.range(-p.hd + 2, p.hd - 3.5); for (const [a, b] of twins(x, z)) if (got < n && fits(a, b, size)) { put(a, b); got++; } } return got; };
  const soaked = type === 'flood', wet = soaked || zone === 'mines' && fight && type !== 'dark';
  if (zone === 'ruins' && (type === 'combat' || type === 'elite')) {
    // El obelisco en el centro y, en cada cuarto de la sala, al menos una columna donde taparse.
    p.posts.push({ x: 0, z: 0, r: 0.75 }); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (let k = 0; k < 12; k++) { const x = a * r.range(2.4, p.hw - 2.2), z = b * r.range(2.4, Math.min(5, p.hd - 3)); if (Math.hypot(x, z) > 3.4 && fits(x, z, 0.7)) { p.posts.push({ x, z, r: +r.range(0.65, 0.8).toFixed(2) }); break; } }
  }
  if (wet) { const n = 1 + r.int(3); let area = 0; for (let k = 0; k < 40 && (p.decks.length < n || area < 14); k++) { if (p.decks.length > 3) break; const d = { x: r.range(-p.hw + 2.6, p.hw - 2.6), z: r.range(-p.hd + 2.8, p.hd - 4.6), hw: +r.range(1.3, 2.3).toFixed(2), hd: +r.range(1.4, 2.6).toFixed(2) }; for (const [x, z] of twins(d.x, d.z)) if (Math.abs(x) + d.hw < p.hw - 0.5 && Math.abs(z) + d.hd < p.hd - 0.8 && ![...p.decks, ...p.walls].some(o => Math.abs(o.x - x) < o.hw + d.hw + 0.9 && Math.abs(o.z - z) < o.hd + d.hd + 0.9)) { p.decks.push({ ...d, x, z }); area += d.hw * d.hd * 4; } } }
  const off = (x: number, z: number, m: number) => !p.decks.some(d => inBox(d, x, z, m));
  if (fight) {
    const size = zone === 'mines' ? 0.55 : zone === 'forest' ? 0.85 : 0.72; if (zone === 'crypt' && r.next() < 0.55) scatter(1 + r.int(3), 1.2, (x, z) => { const flat = r.next() < 0.4; p.tombs.push({ x, z, hw: flat ? 1.45 : 0.85, hd: flat ? 0.85 : 1.45 }); });
    if (zone !== 'ruins' || p.posts.length < 1) scatter(2 + r.int(4), size, (x, z) => { if (off(x, z, size + 0.4)) p.posts.push({ x, z, r: +(size + r.range(-0.1, 0.12)).toFixed(2) }); });
  } else scatter(r.int(3), 0.7, (x, z) => p.posts.push({ x, z, r: 0.7 }));
  if (zone === 'crypt' && fight && type !== 'flood' && r.next() < 0.75) { let g = 0; scatter(2 + r.int(4), 0, (x, z) => { if (!p.spikes.some(s => Math.max(Math.abs(s.x - x), Math.abs(s.z - z)) < 2)) p.spikes.push({ x, z, g: (g++ % 2) as 0 | 1 }); }); }
  if (zone === 'forest' && fight) scatter(1 + r.int(4), 0.6, (x, z) => p.briars.push([x, z, +r.range(0.8, 1.3).toFixed(2)]));
  if (zone === 'palace' && fight && type !== 'flood') { const cols = p.hw > 7 ? 4 : 3, rows = 3 + r.int(2), w = p.hw / cols, l = (p.hd - 1.6) / rows, gap = r.range(0.2, 0.45); for (let i = 0; i < cols; i++) for (let k = 0; k < rows; k++) { const s = { x: -p.hw + w * (2 * i + 1), z: -p.hd + 0.8 + l * (2 * k + 1), hw: w - gap, hd: l - gap }; if (!p.walls.some(b => Math.abs(b.x - s.x) < b.hw + s.hw && Math.abs(b.z - s.z) < b.hd + s.hd)) p.slabs.push(s); } }
  finish(r, p, type); return p;
}
/** Reparte lo que va encima de la forma: sitios de uso, faroles y puntos de aparición. */
function finish(r: Rng, p: Plan, type: RoomType) {
  const ok = reach(p, 0.9), n = SIZE[type] ?? 0, [sx, sz] = start(p), taken: P[] = [...p.uses, [-3.5, -p.hd + 1.1], [3.5, -p.hd + 1.1], [0, -p.hd + 1.1], [-p.hw + 1.4, p.hd - 1.6]];
  // Dos metros libres alrededor de cada cosa: se rodea por cualquier lado sin rincones donde engancharse.
  const apart = (x: number, z: number, m: number) => taken.every(([a, b]) => Math.hypot(a - x, b - z) > m), pick = (m: number, z0: number, z1: number, edge: number): P | undefined => { for (let k = 0; k < 80; k++) { const x = +r.range(-p.hw + edge, p.hw - edge).toFixed(2), z = +r.range(z0, z1).toFixed(2); if (ok(x, z) && !hits(p, x, z, 2.1) && apart(x, z, m) && Math.hypot(x - sx, z - sz) > 3) return [x, z]; } return undefined; };
  for (let k = 0; k < n; k++) { const at = type === 'sleeper' && k ? ([[2.7, 0], [-2.7, 0], [0, -2.7], [0, 2.7]] as P[]).map(([a, b]): P => [p.uses[0][0] + a, p.uses[0][1] + b]).find(([x, z]) => Math.abs(x) < p.hw - 1.3 && Math.abs(z) < p.hd - 2 && ok(x, z) && !hits(p, x, z, 1)) : pick(2.7, -p.hd + 2.4, FIGHTS.includes(type) ? 2 : 1.5, 1.8); if (!at) return; p.uses.push(at); taken.push(at); }
  if (type === 'dark') for (let k = 0; k < 3; k++) { const at = pick(3.6, -p.hd + 1.8, p.hd - 3.4, 1.4); if (at) { p.lamps.push(at); taken.push(at); } }
  for (let k = 0; k < 160 && p.spots.length < 32; k++) { const x = r.range(-p.hw + 1.2, p.hw - 1.2), z = r.range(-p.hd + 1.5, p.hd - 4); if (Math.hypot(x - sx, z - sz) > 5 && ok(x, z) && !hits(p, x, z, 0.9) && [...p.uses, ...p.lamps].every(([a, b]) => Math.hypot(a - x, b - z) > 1.7)) p.spots.push([+x.toFixed(2), +z.toFixed(2)]); }
}

// ---------- Camino de la expedición ----------
export const EVENTS: RoomType[] = ['dark', 'flood', 'sleeper', 'hoard'];
/** Dos puertas por sala. Los cuatro sucesos se barajan y salen repartidos; mercader y altar se ofrecen siempre. `met` dice si ya se conoce a quien espera en la zona. */
export function route(seed: number, depth: number, met: boolean): RoomType[] {
  const r = sub(seed, 'camino'), bag = [...EVENTS], ev = () => bag.splice(r.int(bag.length), 1)[0], coin = () => r.next() < 0.5;
  const one: RoomType[] = ['combat', coin() ? 'treasure' : ev()], two: RoomType[] = [coin() ? 'elite' : ev(), coin() ? 'treasure' : coin() ? ev() : 'combat'], quiet: RoomType = coin() ? 'shrine' : 'merchant', four: RoomType[] = ['elite', met ? ev() : quiet];
  const all: Record<number, RoomType[]> = { 1: one, 2: two, 3: met ? ['shrine', 'merchant'] : ['story'], 4: four, 5: ['boss'] }, out = all[depth] ?? []; return out.length === 2 && sub(seed, 'puerta', depth).next() < 0.5 ? [out[1], out[0]] : out;
}

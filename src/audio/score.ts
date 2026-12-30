/**
 * Partituras originales del juego, escritas nota a nota como datos. Sin archivos ni muestras: todo lo toca `synth.ts`.
 * Cada compás es una cadena: una cifra hexadecimal es un grado de la escala (7 = la octava), `-` alarga la nota y `.` calla.
 */
export type Inst = 'harp' | 'bell' | 'flute' | 'reed' | 'pad' | 'organ' | 'brass' | 'quill' | 'mallet' | 'bass' | 'kick' | 'tom' | 'shaker' | 'rim' | 'anvil' | 'clap';
/** Cama: siempre suena. Canto: la melodía. Peligro: entra con el combate, encima y al mismo pulso. */
export type Layer = 'bed' | 'lead' | 'danger';
export interface Note { inst: Inst; midi: number; /** En pasos. */ len: number; vel: number; layer: Layer }
interface Track {
  name: [string, string]; /** Pasos por minuto. */ rate: number; /** Pasos por compás. */ per: 6 | 8; root: number; scale: number[];
  A: string[]; B: string[]; cA: number[]; cB: number[]; lead: Inst; second: Inst; pad: Inst;
  /** Arpegio y bajo: índice dentro del acorde, o `.`. */ arp: string; harp: Inst; bass: string; /** Percusión suave de la cama. */ soft: Partial<Record<Inst, string>>;
  /** Percusión y motivo que entran con el peligro. */ drums: Partial<Record<Inst, string>>; drive: string; driver: Inst;
}
export type TrackId = 'village' | 'forest' | 'ruins' | 'crypt' | 'mines' | 'palace' | 'boss' | 'victory' | 'title';
const MAJOR = [0, 2, 4, 5, 7, 9, 11], DORIAN = [0, 2, 3, 5, 7, 9, 10], MINOR = [0, 2, 3, 5, 7, 8, 10], HARMONIC = [0, 2, 3, 5, 7, 8, 11], DESERT = [0, 1, 4, 5, 7, 8, 10], DARK = [0, 1, 3, 5, 7, 8, 10];
const village: Track = {
  name: ['El camino de vuelta', 'The way back'], rate: 184, per: 6, root: 62, scale: MAJOR, lead: 'flute', second: 'harp', pad: 'pad', harp: 'harp', arp: '0.1.2.', bass: '0.....', soft: { shaker: '..x.x.' },
  A: ['4-5-4-', '1-...2', '0-1-2-', '3---..', '4-5-7-', '5-4-3-', '1-4-1-', '0---..'], cA: [0, 4, 5, 3, 0, 3, 4, 0], B: ['5-7-9-', '9-6-4-', '5---7-', '4-2-..', '5-7-9-', '8-5-3-', '4-6-8-', '8---..'], cB: [5, 2, 3, 0, 5, 1, 4, 4],
  drums: { kick: 'x.....', rim: '..x.x.' }, drive: '000000', driver: 'bass',
};
export const TRACKS: Record<TrackId, Track> = {
  village,
  title: { ...village, name: ['Cada moneda fue una persona', 'Every coin was a person'], rate: 132, lead: 'bell', second: 'bell', soft: {}, arp: '0..1..' },
  forest: {
    name: ['Umbría', 'Umbra'], rate: 168, per: 8, root: 64, scale: DORIAN, lead: 'flute', second: 'reed', pad: 'pad', harp: 'harp', arp: '0.2.1.2.', bass: '0.....0.', soft: { shaker: '....x...', tom: 'x.......' },
    A: ['0--2--4-', '4-..3-2-', '3--5--7-', '4---....', '6--8--6-', '5--3--5-', '4-3-2-1-', '0---....'], cA: [0, 0, 3, 0, 6, 3, 0, 0], B: ['4--6--9-', '8--6----', '7--5--3-', '4---..2-', '4--6--b-', 'a--8----', '8-6-4-1-', '4---....'], cB: [2, 6, 3, 0, 2, 6, 4, 4],
    drums: { tom: 'x..x..x.', shaker: 'x.xxx.xx', rim: '....x...' }, drive: '0.00.02.', driver: 'bass',
  },
  ruins: {
    name: ['Archivo de arena', 'Archive of sand'], rate: 152, per: 8, root: 57, scale: DESERT, lead: 'reed', second: 'quill', pad: 'organ', harp: 'quill', arp: '0...2.1.', bass: '0...0...', soft: { tom: 'x..x....', rim: '......x.' },
    A: ['0---1-2-', '3-2-1-0-', '1---3-5-', '4---....', '7---5-4-', '6-5-4-3-', '5-3-2-1-', '0---....'], cA: [0, 0, 1, 0, 0, 6, 1, 0], B: ['3-5-7-5-', '3---....', '4-7-9-7-', '4---....', '8-7-5-3-', '1---2-3-', '6-5-3-1-', '0---....'], cB: [3, 3, 0, 0, 1, 1, 6, 0],
    drums: { tom: 'x..x..x.', clap: '..x...x.', shaker: 'xxxxxxxx' }, drive: '0..0.12.', driver: 'bass',
  },
  crypt: {
    name: ['Los sin nombre', 'The nameless'], rate: 120, per: 6, root: 60, scale: MINOR, lead: 'bell', second: 'organ', pad: 'organ', harp: 'bell', arp: '0.....', bass: '0.....', soft: {},
    A: ['0---2-', '4----.', '5--4--', '3---..', '2---4-', '0---..', '1--3--', '1----.'], cA: [0, 0, 5, 3, 0, 5, 6, 4], B: ['7---5-', '4----.', '5---7-', '6---4-', 'a--7--', '9---7-', '8--6--', '4---..'], cB: [3, 0, 5, 2, 3, 0, 4, 4],
    drums: { kick: 'x..x..', tom: '.....x', rim: '...x..' }, drive: '000200', driver: 'bass',
  },
  mines: {
    name: ['Quien golpea la roca', 'Who strikes the rock'], rate: 144, per: 8, root: 59, scale: MINOR, lead: 'mallet', second: 'reed', pad: 'pad', harp: 'mallet', arp: '0..1..2.', bass: '0..0....', soft: { anvil: '....x...' },
    A: ['0-.04-..', '3-2-0---', '5-.57-..', '6---3---', '7-.74-..', '3-2-0---', '3-5-7-5-', '4---....'], cA: [0, 0, 5, 6, 0, 0, 3, 4], B: ['7--5--0-', '5---....', '6--4--2-', '4---....', 'a--7--5-', '7---....', '8--6--4-', '1---....'], cB: [5, 5, 2, 2, 3, 3, 4, 4],
    drums: { kick: 'x...x...', anvil: '..x...x.', shaker: 'x.x.x.x.' }, drive: '00.00.0.', driver: 'bass',
  },
  palace: {
    name: ['Vals de la deuda', 'Waltz of the debt'], rate: 208, per: 6, root: 55, scale: HARMONIC, lead: 'quill', second: 'flute', pad: 'organ', harp: 'quill', arp: '..1.2.', bass: '0.....', soft: { rim: '..x.x.' },
    A: ['0-2-4-', '6-4-1-', '2-4-7-', '6---4-', '5-7-a-', '9-7-4-', '8-6-4-', '7---..'], cA: [0, 4, 0, 4, 3, 0, 4, 0], B: ['c-9-7-', '5---..', 'a-7-5-', '3---..', '9-7-4-', '2-4-7-', '8-6-4-', '1---..'], cB: [5, 5, 3, 3, 0, 0, 4, 4],
    drums: { kick: 'x.....', clap: '..x.x.', shaker: 'x.xxxx' }, drive: '0.0.0.', driver: 'bass',
  },
  boss: {
    name: ['Lo que pesa', 'What weighs'], rate: 276, per: 8, root: 60, scale: DARK, lead: 'brass', second: 'brass', pad: 'pad', harp: 'quill', arp: '0.1.2.1.', bass: '0..0..0.', soft: { kick: 'x...x...', tom: '..x..x..', shaker: 'x.x.x.x.' },
    A: ['0--0--1-', '2---1-0-', '1--1--3-', '5---3-1-', '4--4--5-', '7---5-4-', '5-4-2-0-', '1-3-6---'], cA: [0, 0, 1, 1, 0, 0, 5, 6], B: ['7---5---', '7-8-9---', '8---6---', '8-9-a---', 'a---7---', '5-7-a---', 'b---8---', '6-8-b---'], cB: [5, 5, 6, 6, 3, 3, 4, 4],
    drums: { kick: '..x...x.', clap: '....x...', anvil: '......x.' }, drive: '00000000', driver: 'bass',
  },
  victory: {
    name: ['Nombre recuperado', 'A name regained'], rate: 200, per: 8, root: 62, scale: MAJOR, lead: 'brass', second: 'flute', pad: 'pad', harp: 'harp', arp: '0.1.2.1.', bass: '0...0...', soft: { kick: 'x...x...', shaker: '..x...x.' },
    A: ['0-2-4-7-', '5---7-5-', '4-6-8---', '9---7---', 'a-9-8-7-', '8-6-8-b-', '9-----7-', '7-------'], cA: [0, 3, 4, 0, 3, 4, 0, 0], B: ['4-5-7-..', '5-3-0-..', '4-6-8-..', '7---....', '5-7-a-..', '8-6-4-..', '7-------', '........'], cB: [0, 3, 4, 0, 3, 4, 0, 0],
    drums: {}, drive: '........', driver: 'bass',
  },
};
/** Vueltas: la melodía descansa para no cansar, y al volver la toca otro instrumento. */
const FORM = ['A', 'a', 'B', 'A', '', 'b', 'a', ''] as const;
export const SECTION = 8;
/** El jefe de cada zona cambia de tono y de motor. */
const TINT: Record<string, { up: number; lead?: Inst; harp?: Inst; scale?: number[] }> = { crypt: { up: 0, harp: 'bell' }, forest: { up: 4, scale: DORIAN, lead: 'reed', harp: 'harp' }, mines: { up: -1, harp: 'mallet' }, ruins: { up: -3, scale: DESERT, lead: 'reed' }, palace: { up: -5, scale: HARMONIC, harp: 'quill' } };
const cell = (c: string) => c === '.' || c === '-' || c === undefined ? -1 : parseInt(c, 16);
const pitch = (root: number, scale: number[], deg: number) => root + scale[((deg % 7) + 7) % 7] + 12 * Math.floor(deg / 7);
export interface Air { /** De noche la aldea se queda en voz baja. */ hush?: boolean; /** Zona del jefe. */ zone?: string }
/** Lo que suena en un paso. Sin azar: el mismo paso da siempre las mismas notas. */
export function notesAt(id: TrackId, step: number, air: Air = {}): Note[] {
  const t = TRACKS[id], tint = id === 'boss' ? TINT[air.zone ?? ''] : undefined, root = t.root + (tint?.up ?? 0), scale = tint?.scale ?? t.scale, out: Note[] = [], bar = Math.floor(step / t.per), at = step % t.per, k = bar % SECTION, turn = FORM[id === 'boss' ? [0, 2, 3, 5][Math.floor(bar / SECTION) % 4] : Math.floor(bar / SECTION) % FORM.length], isB = turn === 'B' || turn === 'b', chord = (isB ? t.cB : t.cA)[k], tone = (n: number) => pitch(root, scale, chord + n * 2);
  if (!at) for (const n of [0, 1, 2]) out.push({ inst: t.pad, midi: tone(n) - (n ? 0 : 12), len: t.per, vel: 0.34, layer: 'bed' });
  const a = cell(t.arp[at]); if (a >= 0) out.push({ inst: tint?.harp ?? t.harp, midi: tone(a), len: 2, vel: at ? 0.3 : 0.4, layer: 'bed' });
  const b = cell(t.bass[at]); if (b >= 0) out.push({ inst: 'bass', midi: tone(b) - 24, len: Math.min(3, t.per - at), vel: 0.5, layer: 'bed' });
  if (!air.hush) for (const [i, p] of Object.entries(t.soft)) if (p[at] === 'x') out.push({ inst: i as Inst, midi: 0, len: 1, vel: at ? 0.32 : 0.5, layer: 'bed' });
  if (turn) { const line = (isB ? t.B : t.A)[k], c = cell(line[at]); if (c >= 0) { let len = 1; while (line[at + len] === '-') len++; const low = turn === 'a' || turn === 'b'; out.push({ inst: air.hush ? 'bell' : low ? t.second : tint?.lead ?? t.lead, midi: pitch(root, scale, c), len, vel: at ? 0.46 : 0.54, layer: 'lead' }); } }
  for (const [i, p] of Object.entries(t.drums)) if (p[at] === 'x') out.push({ inst: i as Inst, midi: 0, len: 1, vel: at ? 0.55 : 0.75, layer: 'danger' });
  const d = cell(t.drive[at]); if (d >= 0) out.push({ inst: t.driver, midi: tone(d) - (tone(d) > 62 ? 24 : 12), len: 1, vel: at % 2 ? 0.36 : 0.5, layer: 'danger' });
  return out;
}
/** Segundos que dura un paso y vuelta entera de la pieza. */
export const stepTime = (id: TrackId) => 60 / TRACKS[id].rate;
export const loopSteps = (id: TrackId) => TRACKS[id].per * SECTION * (id === 'victory' ? 1 : id === 'boss' ? 4 : FORM.length);

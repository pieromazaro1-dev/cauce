/**
 * Partituras originales del juego, escritas nota a nota como datos. Sin archivos ni muestras: todo lo toca `synth.ts`.
 * Cada compás es una cadena: una cifra hexadecimal es un grado de la escala (7 = la octava), `-` alarga la nota y `.` calla.
 */
export type Inst = 'harp' | 'bell' | 'flute' | 'reed' | 'pad' | 'organ' | 'brass' | 'quill' | 'mallet' | 'bass' | 'kick' | 'tom' | 'shaker' | 'rim' | 'anvil' | 'clap' | 'strings' | 'taiko' | 'snare' | 'crash';
/** Cama: siempre suena. Canto: la melodía. Peligro: entra con el combate, encima y al mismo pulso. Furia: solo en apuros y en las últimas fases de un jefe. */
export type Layer = 'bed' | 'lead' | 'danger' | 'fury';
export interface Note { inst: Inst; midi: number; /** En pasos. */ len: number; vel: number; layer: Layer; /** Retraso dentro del paso: 0.5 es medio paso. */ off?: number; /** Adorno de la calma: se calla cuando entra la furia. */ calm?: boolean }
/** Figuras de combate, en medios pasos. `str` son cuerdas (0–2, notas del acorde; 3, la octava) y `stab`, golpes de metal con el acorde entero. */
type War = Partial<Record<Inst | 'str' | 'stab', string>>;
interface Track {
  name: [string, string]; /** Pasos por minuto. */ rate: number; /** Pasos por compás. */ per: 6 | 8; root: number; scale: number[];
  A: string[]; B: string[]; cA: number[]; cB: number[]; lead: Inst; second: Inst; pad: Inst;
  /** Arpegio y bajo: índice dentro del acorde, o `.`. */ arp: string; harp: Inst; bass: string; /** Percusión suave de la cama. */ soft: Partial<Record<Inst, string>>;
  /** Percusión y motivo que entran con el peligro. */ drums: Partial<Record<Inst, string>>; drive: string; driver: Inst; /** Cuánto se acelera con el peligro al máximo. */ push?: number; war?: War; fury?: War;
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
    push: 0.2, war: { str: '0.00200.0.002010', taiko: 'x.....x...x.....', snare: '....x.......x...' }, fury: { stab: 'x.....x.....x...', rim: 'x.xxx.xxx.xxx.xx' },
  },
  ruins: {
    name: ['Archivo de arena', 'Archive of sand'], rate: 152, per: 8, root: 57, scale: DESERT, lead: 'reed', second: 'quill', pad: 'organ', harp: 'quill', arp: '0...2.1.', bass: '0...0...', soft: { tom: 'x..x....', rim: '......x.' },
    A: ['0---1-2-', '3-2-1-0-', '1---3-5-', '4---....', '7---5-4-', '6-5-4-3-', '5-3-2-1-', '0---....'], cA: [0, 0, 1, 0, 0, 6, 1, 0], B: ['3-5-7-5-', '3---....', '4-7-9-7-', '4---....', '8-7-5-3-', '1---2-3-', '6-5-3-1-', '0---....'], cB: [3, 3, 0, 0, 1, 1, 6, 0],
    drums: { tom: 'x..x..x.', clap: '..x...x.', shaker: 'xxxxxxxx' }, drive: '0..0.12.', driver: 'bass',
    push: 0.25, war: { str: '0.010.030.010.20', taiko: 'x..x..x.x..x..x.', snare: '....x..x....x...' }, fury: { stab: 'x.......x.x.....', clap: '..x..x....x..x..' },
  },
  crypt: {
    name: ['Los sin nombre', 'The nameless'], rate: 120, per: 6, root: 60, scale: MINOR, lead: 'bell', second: 'organ', pad: 'organ', harp: 'bell', arp: '0.....', bass: '0.....', soft: {},
    A: ['0---2-', '4----.', '5--4--', '3---..', '2---4-', '0---..', '1--3--', '1----.'], cA: [0, 0, 5, 3, 0, 5, 6, 4], B: ['7---5-', '4----.', '5---7-', '6---4-', 'a--7--', '9---7-', '8--6--', '4---..'], cB: [3, 0, 5, 2, 3, 0, 4, 4],
    drums: { kick: 'x..x..', tom: '.....x', rim: '...x..' }, drive: '000200', driver: 'bass',
    push: 0.35, war: { str: '0.02000.0100', taiko: 'x..x..x.x.x.', snare: '......x.....' }, fury: { stab: 'x.....x.x...', snare: '..........xx', shaker: 'x.xxx.x.xxx.' },
  },
  mines: {
    name: ['Quien golpea la roca', 'Who strikes the rock'], rate: 144, per: 8, root: 59, scale: MINOR, lead: 'mallet', second: 'reed', pad: 'pad', harp: 'mallet', arp: '0..1..2.', bass: '0..0....', soft: { anvil: '....x...' },
    A: ['0-.04-..', '3-2-0---', '5-.57-..', '6---3---', '7-.74-..', '3-2-0---', '3-5-7-5-', '4---....'], cA: [0, 0, 5, 6, 0, 0, 3, 4], B: ['7--5--0-', '5---....', '6--4--2-', '4---....', 'a--7--5-', '7---....', '8--6--4-', '1---....'], cB: [5, 5, 2, 2, 3, 3, 4, 4],
    drums: { kick: 'x...x...', anvil: '..x...x.', shaker: 'x.x.x.x.' }, drive: '00.00.0.', driver: 'bass',
    push: 0.25, war: { str: '0000.000.0002010', taiko: 'x...x.x.x...x.x.', snare: '....x.......x..x' }, fury: { stab: 'x..x..x.........', anvil: '..x...x...x...x.' },
  },
  palace: {
    name: ['Vals de la deuda', 'Waltz of the debt'], rate: 208, per: 6, root: 55, scale: HARMONIC, lead: 'quill', second: 'flute', pad: 'organ', harp: 'quill', arp: '..1.2.', bass: '0.....', soft: { rim: '..x.x.' },
    A: ['0-2-4-', '6-4-1-', '2-4-7-', '6---4-', '5-7-a-', '9-7-4-', '8-6-4-', '7---..'], cA: [0, 4, 0, 4, 3, 0, 4, 0], B: ['c-9-7-', '5---..', 'a-7-5-', '3---..', '9-7-4-', '2-4-7-', '8-6-4-', '1---..'], cB: [5, 5, 3, 3, 0, 0, 4, 4],
    drums: { kick: 'x.....', clap: '..x.x.', shaker: 'x.xxxx' }, drive: '0.0.0.', driver: 'bass',
    push: 0.1, war: { str: '0.1020.10203', taiko: 'x.......x...', snare: '....x...x...' }, fury: { stab: '....x...x...', shaker: 'xxx.xxx.xxx.' },
  },
  boss: {
    name: ['Lo que pesa', 'What weighs'], rate: 276, per: 8, root: 60, scale: DARK, lead: 'brass', second: 'brass', pad: 'pad', harp: 'quill', arp: '0.1.2.1.', bass: '0..0..0.', soft: { kick: 'x...x...', tom: '..x..x..', shaker: 'x.x.x.x.' },
    A: ['0--0--1-', '2---1-0-', '1--1--3-', '5---3-1-', '4--4--5-', '7---5-4-', '5-4-2-0-', '1-3-6---'], cA: [0, 0, 1, 1, 0, 0, 5, 6], B: ['7---5---', '7-8-9---', '8---6---', '8-9-a---', 'a---7---', '5-7-a---', 'b---8---', '6-8-b---'], cB: [5, 5, 6, 6, 3, 3, 4, 4],
    drums: { kick: '..x...x.', clap: '....x...', anvil: '......x.' }, drive: '00000000', driver: 'bass',
    push: 0.08, war: { str: '0.0.1.0.2.0.3.2.', taiko: 'x.....x.....x...', snare: '....x.......x...' }, fury: { stab: 'x.....x.....x...', snare: '..............x.', rim: '..x...x...x...x.' },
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
export interface Air { /** De noche la aldea se queda en voz baja. */ hush?: boolean; /** Zona del jefe. */ zone?: string; /** Fase del jefe: cada una sube el tono. */ phase?: number }
const LIFT = [0, 2, 3];
/** Lo que suena en un paso. Sin azar: el mismo paso da siempre las mismas notas. */
export function notesAt(id: TrackId, step: number, air: Air = {}): Note[] {
  const t = TRACKS[id], tint = id === 'boss' ? TINT[air.zone ?? ''] : undefined, root = t.root + (tint?.up ?? 0) + (id === 'boss' ? LIFT[air.phase ?? 0] : 0), scale = tint?.scale ?? t.scale, out: Note[] = [], bar = Math.floor(step / t.per), at = step % t.per, k = bar % SECTION, turn = FORM[id === 'boss' ? [0, 2, 3, 5][Math.floor(bar / SECTION) % 4] : Math.floor(bar / SECTION) % FORM.length], isB = turn === 'B' || turn === 'b', chord = (isB ? t.cB : t.cA)[k], tone = (n: number) => pitch(root, scale, chord + n * 2);
  if (!at) for (const n of [0, 1, 2]) out.push({ inst: t.pad, midi: tone(n) - (n ? 0 : 12), len: t.per, vel: 0.34, layer: 'bed' });
  const a = cell(t.arp[at]); if (a >= 0) out.push({ inst: tint?.harp ?? t.harp, midi: tone(a), len: 2, vel: at ? 0.3 : 0.4, layer: 'bed', calm: true });
  const b = cell(t.bass[at]); if (b >= 0) out.push({ inst: 'bass', midi: tone(b) - 24, len: Math.min(3, t.per - at), vel: 0.5, layer: 'bed' });
  if (!air.hush) for (const [i, p] of Object.entries(t.soft)) if (p[at] === 'x') out.push({ inst: i as Inst, midi: 0, len: 1, vel: at ? 0.32 : 0.5, layer: 'bed', calm: true });
  if (turn) { const line = (isB ? t.B : t.A)[k], c = cell(line[at]); if (c >= 0) { let len = 1; while (line[at + len] === '-') len++; const low = turn === 'a' || turn === 'b'; out.push({ inst: air.hush ? 'bell' : low ? t.second : tint?.lead ?? t.lead, midi: pitch(root, scale, c), len, vel: at ? 0.46 : 0.54, layer: 'lead' }); } }
  for (const [i, p] of Object.entries(t.drums)) if (p[at] === 'x') out.push({ inst: i as Inst, midi: 0, len: 1, vel: at ? 0.55 : 0.75, layer: 'danger' });
  const d = cell(t.drive[at]); if (d >= 0) out.push({ inst: t.driver, midi: tone(d) - (tone(d) > 62 ? 24 : 12), len: 1, vel: at % 2 ? 0.36 : 0.5, layer: 'danger' });
  battle(t, step, turn, k, at, tone, out, () => { const c = cell((isB ? t.B : t.A)[k][at]); return c < 0 ? -1 : pitch(root, scale, c); });
  return out;
}
const within = (m: number, low: number) => { while (m >= low + 12) m -= 12; while (m < low) m += 12; return m; };
/** Lo que añade el combate. Casi todo vive por encima de 200 Hz: los graves solos no salen por el altavoz de un móvil. */
function battle(t: Track, step: number, turn: string, k: number, at: number, tone: (n: number) => number, out: Note[], tune: () => number) {
  if (!t.war) return; const fill = k % 4 === 3 && at >= t.per / 2;
  for (const layer of ['danger', 'fury'] as const) for (const [i, p] of Object.entries((layer === 'danger' ? t.war : t.fury) ?? {})) for (const half of [0, 1]) {
    const c = p[at * 2 + half], off = half / 2; if (c === '.') continue; const first = !at && !half;
    if (i === 'str') { const n = parseInt(c, 16), up = n === 3; out.push({ inst: 'strings', midi: within(tone(up ? 0 : n), 57) + (up ? 12 : 0), len: 0.5, vel: first ? 0.95 : half ? 0.62 : 0.78, layer, off }); }
    else if (i === 'stab') for (const n of [0, 1, 2]) out.push({ inst: 'brass', midi: within(tone(n), 60), len: 0.8, vel: 0.62, layer, off });
    else if (!fill || i !== 'snare') out.push({ inst: i as Inst, midi: 0, len: 1, vel: first ? 1 : 0.8, layer, off });
  }
  // Cada cuatro compases un redoble empuja hacia el siguiente, que entra con platillo.
  if (fill) for (const half of t.per * t.rate > 1800 ? [0] : [0, 1]) out.push({ inst: 'snare', midi: 0, len: 1, vel: 0.35 + 0.6 * (at + half / 2 - t.per / 2) / (t.per / 2), layer: 'danger', off: half / 2 });
  if (!at && k % 4 === 0 && step) out.push({ inst: 'crash', midi: 0, len: 2, vel: k ? 0.5 : 0.8, layer: 'fury' });
  // En furia el metal dobla la melodía; y si le tocaba descansar, la canta él.
  const m = tune(); if (m >= 0) out.push({ inst: 'brass', midi: within(m, 64), len: 1, vel: turn ? 0.55 : 0.75, layer: 'fury' });
}
/** Segundos que dura un paso y vuelta entera de la pieza. */
export const stepTime = (id: TrackId) => 60 / TRACKS[id].rate;
export const loopSteps = (id: TrackId) => TRACKS[id].per * SECTION * (id === 'victory' ? 1 : id === 'boss' ? 4 : FORM.length);

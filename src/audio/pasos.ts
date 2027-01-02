import { split } from './agua';
import url from './pasos.mp3';
import type { Synth } from './synth';

/** Pisadas, roces y telas grabados, uno detrás de otro y en este orden. Origen y licencia en LICENCIAS.md; se montan con herramientas/v6/pasos.py. */
export const BANK = { body: 6, stone: 6, sand: 6, cloth: 2, leather: 2, mail: 2 } as const;
type Clip = keyof typeof BANK;
export type Floor = 'slab' | 'marble' | 'earth' | 'grass' | 'sand' | 'plank';
let clips: Partial<Record<Clip, AudioBuffer[]>> = {}, job: Promise<void> | undefined;
/** Llega con el primer toque, como el agua. Mientras no esté, no suena nada: nunca un paso inventado. */
export const loadSteps = () => job ??= (async () => {
  const c = new OfflineAudioContext(1, 1, 44100), b = await c.decodeAudioData(await (await fetch(url)).arrayBuffer()), d = b.getChannelData(0), all = split(d, b.sampleRate), want = Object.values(BANK).reduce((a, n) => a + n, 0);
  if (all.length !== want) throw new Error(`pasos: ${all.length} tomas y deberían ser ${want}`);
  const out: typeof clips = {}; let k = 0; for (const n of Object.keys(BANK) as Clip[]) out[n] = all.slice(k, k += BANK[n]).map(([a, z]) => { const s = c.createBuffer(1, z - a, b.sampleRate); s.copyToChannel(d.slice(a, z), 0); return s; }); clips = out;
})().catch(() => { job = undefined; });

/** Quién pisa y dónde: lo pone el juego antes de cada sonido. */
export const how = { foot: 1, /** Lo que roza al moverse. */ wear: 'mail' as 'mail' | 'cloth' | 'leather', /** Sala de piedra: eco corto. */ hall: false, /** Hacia dónde va o de dónde viene, de −1 a 1. */ side: 0, floor: 'slab' as Floor };
interface Layer { clip: Clip; /** Toma concreta; si falta, una al azar. */ k?: number; rate: number; vol: number; lp?: number; hp?: number; at?: number; len?: number }
/** Cada suelo, sus capas: golpe del tacón, cuerpo grave y roce de la suela. La piedra tiene tres propuestas; en el juego suena la C. */
const SLAB: Record<string, Layer[]> = {
  a: [{ clip: 'body', rate: 0.95, vol: 0.5, lp: 3200 }, { clip: 'stone', rate: 1.1, vol: 0.05, hp: 1500, len: 0.06 }],
  b: [{ clip: 'stone', rate: 0.84, vol: 0.28, lp: 6500 }, { clip: 'body', rate: 0.8, vol: 0.28, lp: 420 }],
  c: [{ clip: 'stone', rate: 1.08, vol: 0.13, hp: 1600, len: 0.055 }, { clip: 'body', rate: 0.88, vol: 0.42, lp: 2200 }, { clip: 'stone', rate: 0.92, vol: 0.085, hp: 800, lp: 5200, at: 0.05, len: 0.15 }],
};
const FLOOR: Record<Exclude<Floor, 'slab'>, Layer[]> = {
  marble: [{ clip: 'stone', rate: 1.24, vol: 0.16, hp: 1900, len: 0.05 }, { clip: 'body', rate: 1.08, vol: 0.4, lp: 3400 }, { clip: 'stone', rate: 1.15, vol: 0.04, hp: 2500, at: 0.05, len: 0.1 }],
  earth: [{ clip: 'body', rate: 0.84, vol: 0.44, lp: 950 }, { clip: 'sand', rate: 0.8, vol: 0.085, lp: 3200 }],
  grass: [{ clip: 'sand', rate: 1.12, vol: 0.13, hp: 1400, lp: 7500 }, { clip: 'body', rate: 0.82, vol: 0.27, lp: 620 }],
  sand: [{ clip: 'sand', rate: 0.84, vol: 0.2, lp: 5200 }, { clip: 'body', rate: 0.74, vol: 0.22, lp: 420 }],
  plank: [{ clip: 'body', rate: 0.72, vol: 0.52, lp: 1500 }, { clip: 'body', rate: 1.35, vol: 0.13, hp: 500, lp: 2600, at: 0.012 }],
};
/** Volumen de conjunto: los pasos quedan por debajo de golpes y avisos, y lejos del limitador. */
const TREAD = 0.24, ROLLED = 0.19;
const halls = new WeakMap<BaseAudioContext, AudioNode>();
/** Eco de sala de piedra: un cuarto de segundo, apagado de agudos. */
function hall(s: Synth) {
  let n = halls.get(s.ctx); if (n) return n; const c = s.ctx, len = Math.floor(c.sampleRate * 0.28), b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0), src = s.noise.getChannelData(0); let y = 0;
  for (let i = 0; i < len; i++) { y += (src[i] - y) * 0.35; d[i] = i < c.sampleRate * 0.012 ? 0 : y * (1 - i / len) ** 3.2; } const v = c.createConvolver(), g = c.createGain(); v.normalize = true; v.buffer = b; g.gain.value = 0.34; v.connect(g).connect(s.out); halls.set(c, v); return n = v;
}
let last = -1;
/** Qué toma toca: nunca la misma dos veces seguidas. */
export function nextTake(n: number, pick: (n: number) => number) { const old = last >= 0 && last < n; let i = pick(n - (old ? 1 : 0)); if (old && i >= last) i++; return last = i; }
function lay(s: Synth, l: Layer, take: number, rate: number, vol: number, side: number, echo: boolean) {
  const all = clips[l.clip]; if (!all) return; const n = all.length;
  // Las tomas de piedra y arena vienen por pies: pares izquierdo, impares derecho.
  const k = l.k ?? (n === 6 && l.clip !== 'body' ? (take % 3) * 2 + (how.foot > 0 ? 0 : 1) : take % n); s.sample(all[k], l.rate * rate, l.vol * vol, { lp: l.lp, hp: l.hp, at: l.at, len: l.len, side, send: echo ? hall(s) : undefined });
}
/** Pisada. `v` es el peso, de 0 a 1: más grave, más lenta y más llena. `big`, alguien grande; `near`, lo cerca que está. */
export function tread(s: Synth, floor: Floor, v: number, big = 0, side = 0, near = 1) {
  if (!clips.body) return; const take = nextTake(6, n => s.pick(n)), rate = (1 + how.foot * 0.025) * s.vary(0.04) * (1 - v * 0.16) * (1 - big * 0.34), vol = (1 + v * 0.45) * s.vary(0.22) * (1 - how.foot * 0.05) * (big ? 0.5 + big * 0.5 : 1) * near * TREAD;
  for (const l of floor === 'slab' ? SLAB[s.take] : FLOOR[floor]) lay(s, l, take, rate, vol, side, how.hall);
  if (!big && how.wear === 'mail') lay(s, { clip: 'mail', rate: 1.25, vol: 0.06, hp: 2500, at: 0.03, len: 0.09 }, take, s.vary(0.08), TREAD, 0, false);
}
const ROLL: Record<string, { scrape: number; cloth: number; air: number; land: number }> = { a: { scrape: 0.34, cloth: 0.2, air: 0.05, land: 0.95 }, b: { scrape: 0.13, cloth: 0.62, air: 0.15, land: 0.5 }, c: { scrape: 0.24, cloth: 0.42, air: 0.1, land: 0.75 } };
/** Esquiva, primeros dos momentos: la bota rasca al impulsarse, y la ropa y el aire van hacia el lado del movimiento. */
export function roll(s: Synth, v: number) {
  if (!clips.body) return; const r = ROLL[s.take], take = nextTake(6, n => s.pick(n)), k = s.vary(0.05) * (1 - v * 0.16), w = how.wear;
  lay(s, { clip: how.floor === 'sand' || how.floor === 'grass' || how.floor === 'earth' ? 'sand' : 'stone', rate: 0.78, vol: r.scrape, hp: 250, lp: 3800, len: 0.13 }, take, k, ROLLED, -how.side * 0.3, false); lay(s, { clip: 'body', rate: 1.05, vol: r.scrape * 0.8, lp: 900 }, take, k, ROLLED, 0, false);
  lay(s, { clip: 'cloth', rate: w === 'cloth' ? 1.25 : 1.45, vol: r.cloth * (w === 'cloth' ? 1.15 : 0.8), at: 0.035, len: 0.24 }, take, k, ROLLED, how.side, false); if (w !== 'cloth') lay(s, { clip: w, rate: w === 'mail' ? 0.95 : 1.1, vol: r.cloth * (w === 'mail' ? 0.16 : 0.6), hp: w === 'mail' ? 1200 : undefined, at: 0.06, len: 0.16 }, take, k, ROLLED, how.side, false);
  s.hiss(320 * k, 760 * k, 0.24, r.air * ROLLED * (1 + v * 0.4), { q: 0.7, rise: 0.09, at: 0.02 });
}
/** Tercer momento: un apoyo firme sobre el suelo que toque. */
export function land(s: Synth, v: number) {
  if (!clips.body) return; const f = how.floor, take = nextTake(6, n => s.pick(n)), k = s.vary(0.04) * (1 - v * 0.14), vol = ROLL[s.take].land * (1 + v * 0.3) * ROLLED; lay(s, { clip: 'body', rate: 0.8, vol, lp: f === 'slab' || f === 'marble' ? 2000 : 900, len: 0.13 }, take, k, 1, how.side * 0.4, how.hall);
  lay(s, { clip: f === 'slab' || f === 'marble' || f === 'plank' ? 'stone' : 'sand', rate: 0.95, vol: vol * 0.2, hp: 600, len: 0.12 }, take, k, 1, how.side * 0.4, false);
}

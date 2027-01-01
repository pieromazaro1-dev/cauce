import type { Synth } from './synth';

const up = (f: number, n: number) => f * 2 ** (n / 12);
let run = 0, when = 0, side = 1;
/** Efectos del juego. `v` va de 0 a 1 y significa algo distinto en cada uno: peso, rareza o vida que queda. */
export const SFX = {
  // Armas, por clase.
  swing: (s: Synth, v: number) => { const k = s.vary(0.1); s.hiss(900 * k, 2600 * k, 0.13 + v * 0.09, 0.5 + v * 0.14, { q: 1.2 }); if (v > 0.5) s.tone(150, 70, 0.16, 0.14); },
  shoot: (s: Synth, v: number) => { const k = s.vary(0.07); s.tone(520 * k, 140, 0.07, 0.2, { type: 'square' }); s.hiss(2600, 700, 0.09, 0.26, { q: 1.4 }); if (v > 0.5) s.tone(130, 60, 0.12, 0.24); },
  knife: s => { const k = s.vary(0.1); s.hiss(3400 * k, 5200 * k, 0.08, 0.6, { q: 3 }); s.tone(2100 * k, 1700, 0.06, 0.09); },
  cast: (s: Synth) => { const k = s.vary(0.06); s.tone(520 * k, 980 * k, 0.16, 0.14, { type: 'triangle' }); s.hiss(1800, 3600, 0.14, 0.1, { q: 2 }); },
  // Impactos según de qué está hecho quien recibe.
  bone: (s, v) => { const k = s.vary(0.12); s.hiss(2300 * k, 700, 0.07, 0.34, { q: 1.6 }); s.tone(620 * k, 320, 0.05, 0.26, { type: 'triangle' }); s.tone(760 * k, 420, 0.04, 0.12, { type: 'triangle', at: 0.03 }); if (v) crit(s); },
  stone: (s, v) => { const k = s.vary(0.1); s.hiss(900 * k, 260, 0.12, 0.42, { q: 0.8 }); s.tone(170 * k, 80, 0.12, 0.3, { type: 'triangle' }); s.hiss(3200, 1600, 0.05, 0.14, { q: 3, at: 0.05 }); if (v) crit(s); },
  wet: (s, v) => { const k = s.vary(0.12); s.hiss(700 * k, 240, 0.13, 0.42, { q: 1.2 }); s.tone(260 * k, 90, 0.1, 0.28); if (v) crit(s); },
  plant: (s, v) => { const k = s.vary(0.12); for (const a of [0, 0.03, 0.055]) s.hiss(3600 * k, 1500, 0.05, 0.24, { q: 1.1, at: a }); s.tone(210 * k, 90, 0.09, 0.24, { type: 'triangle' }); if (v) crit(s); },
  metal: (s, v) => { const k = s.vary(0.06); s.tone(1150 * k, 1080, 0.2, 0.12, { type: 'triangle' }); s.tone(1870 * k, 1800, 0.14, 0.08); s.hiss(2800, 900, 0.07, 0.32); if (v) crit(s); },
  block: (s: Synth) => { const k = s.vary(0.05); s.tone(1400 * k, 1100, 0.18, 0.14, { type: 'square' }); s.tone(2100 * k, 1900, 0.12, 0.09, { type: 'square' }); s.tone(300, 160, 0.09, 0.2, { type: 'triangle' }); },
  hurt: (s: Synth) => { s.tone(240 * s.vary(0.06), 70, 0.26, 0.32, { type: 'sawtooth' }); s.hiss(600, 150, 0.2, 0.42); },
  die: (s: Synth) => { const k = s.vary(0.1); for (let i = 0; i < 4; i++) s.hiss((1600 - i * 250) * k, 500, 0.06, 0.3, { q: 4, at: i * 0.05 }); s.tone(300 * k, 90, 0.22, 0.14, { type: 'triangle' }); },
  dodge: (s, v) => { s.hiss(500 - v * 200, 1800 - v * 900, 0.18 + v * 0.06, 0.34, { q: 0.8, rise: 0.03 }); if (v > 0.3) for (let i = 0; i < 2 + v * 3; i++) clink(s, 0.05 + i * 0.045, 0.05 + v * 0.03); },
  // Habilidades: cada una con su gesto.
  spin: (s: Synth) => { for (const a of [0, 0.1, 0.2]) s.hiss(700, 2800, 0.14, 0.3, { q: 1.3, at: a }); s.tone(180, 320, 0.3, 0.16, { type: 'triangle' }); },
  charge: (s: Synth) => { s.hiss(260, 1500, 0.36, 0.42, { q: 0.7, rise: 0.2 }); s.tone(110, 240, 0.3, 0.16, { type: 'sawtooth' }); for (const a of [0, 0.09, 0.18]) s.tone(120, 60, 0.07, 0.26, { at: a }); },
  ward: (s: Synth) => { s.tone(196, 196, 0.6, 0.16, { type: 'triangle' }); s.tone(294, 294, 0.7, 0.13, { type: 'triangle', at: 0.05 }); s.tone(1180, 1160, 0.35, 0.08); s.hiss(3000, 1200, 0.12, 0.2); },
  meteor: (s: Synth) => { s.tone(1500, 180, 0.6, 0.14, { type: 'triangle' }); s.hiss(4200, 500, 0.62, 0.3, { q: 0.9, rise: 0.4 }); },
  nova: (s: Synth) => { s.hiss(5200, 1800, 0.45, 0.24, { q: 3 }); [1568, 1976, 2349].forEach((f, k) => s.tone(f, f * 0.98, 0.4, 0.06, { type: 'triangle', at: k * 0.05 })); },
  blink: (s: Synth) => { s.tone(300, 2400, 0.1, 0.13, { type: 'triangle' }); s.tone(2400, 500, 0.16, 0.12, { type: 'triangle', at: 0.11 }); s.hiss(6000, 2000, 0.2, 0.12, { q: 2 }); },
  volley: (s: Synth) => { for (let i = 0; i < 6; i++) { s.tone(560 - i * 30, 150, 0.06, 0.13, { type: 'square', at: i * 0.025 }); s.hiss(3000, 900, 0.07, 0.16, { q: 1.6, at: i * 0.025 }); } },
  trap: (s: Synth) => { s.tone(900, 500, 0.06, 0.2, { type: 'square' }); s.tone(500, 700, 0.05, 0.15, { type: 'square', at: 0.09 }); s.hiss(1800, 900, 0.05, 0.2, { at: 0.09 }); },
  leap: (s: Synth) => { s.hiss(500, 3000, 0.24, 0.26, { q: 0.9, rise: 0.08 }); s.tone(300, 760, 0.18, 0.12, { type: 'triangle' }); },
  // Definitivas, una por clase.
  ultWarrior: (s: Synth) => { s.tone(80, 220, 0.45, 0.24, { type: 'sawtooth' }); s.hiss(300, 3200, 0.5, 0.42, { q: 0.8 }); for (const f of [196, 294, 392]) s.tone(f, f, 0.8, 0.12, { type: 'sawtooth', at: 0.3 }); },
  ultMage: (s: Synth) => { [523, 659, 880, 1319].forEach((f, k) => s.tone(f, f * 1.5, 0.7, 0.1, { type: 'triangle', at: k * 0.07 })); s.hiss(1200, 7000, 0.7, 0.26, { q: 1.6, rise: 0.4 }); s.tone(110, 55, 0.7, 0.34); },
  ultHunter: (s: Synth) => { for (let i = 0; i < 9; i++) s.hiss(1400 + i * 420, 3000 + i * 300, 0.09, 0.2, { q: 2.4, at: i * 0.035 }); s.tone(330, 990, 0.35, 0.14, { type: 'square' }); s.tone(82, 60, 0.4, 0.36); },
  ready: (s: Synth) => [784, 1175, 1568].forEach((f, k) => s.tone(f, f, 0.35, 0.13, { type: 'triangle', at: k * 0.06 })),
  boom: (s: Synth) => { s.tone(150, 44, 0.45, 0.36); s.hiss(700, 90, 0.4, 0.5, { q: 0.7 }); s.tone(300, 90, 0.12, 0.2, { type: 'triangle' }); },
  quake: (s: Synth) => { s.tone(110, 36, 0.42, 0.5); s.hiss(460, 100, 0.38, 0.5, { q: 0.7 }); for (const a of [0.08, 0.17, 0.27]) s.hiss(1500, 500, 0.05, 0.18, { q: 2, at: a }); },
  // Pasos por suelo: `v` es el peso.
  earth: (s, v) => step(s, v, 520, 200, 0.75, 0.2), grass: (s, v) => { step(s, v, 380, 200, 0.6, 0.1); s.hiss(3800 * s.vary(0.15), 2400, 0.09, 0.07, { q: 0.8, rise: 0.02 }); }, sand: (s, v) => { step(s, v, 300, 160, 0.5, 0.07); s.hiss(2700 * s.vary(0.12), 1500, 0.13, 0.1, { q: 0.6, rise: 0.03 }); },
  slab: (s, v) => { step(s, v, 900, 380, 1.2, 0.18); s.tone(330 * s.vary(0.1), 190, 0.035, 0.08, { type: 'triangle' }); }, plank: (s, v) => { step(s, v, 420, 210, 1.6, 0.16); s.tone(190 * s.vary(0.08) - v * 40, 120, 0.09, 0.16, { type: 'triangle' }); }, marble: (s, v) => { step(s, v, 1500, 700, 1.6, 0.12); s.tone(620 * s.vary(0.05), 420, 0.04, 0.07, { type: 'triangle' }); },
  // Un pie y luego el otro: cada uno con su tono y su fuerza, así dos pasos seguidos nunca son iguales. Entra suave y baja con la carga.
  splash: (s, v) => { side = -side; const deep = 1 - v * 0.34, k = (1 + side * 0.09) * s.vary(0.05) * deep, g = (1 - side * 0.07) * s.vary(0.05); s.hiss(720 * k, 240 * k, 0.21 + v * 0.1, (0.37 + v * 0.13) * g, { type: 'lowpass', q: 0.6, rise: 0.022 }); s.tone(170 * k, 290 * k, 0.09, (0.038 + v * 0.035) * g, { at: 0.035 + s.vary(0.3) * 0.02 }); s.hiss(1300 * k, 700 * k, 0.15, 0.05 * g, { q: 0.6, at: 0.05, rise: 0.04 }); },
  // Dinero y botín. La moneda sube de tono al encadenar y baja con la bolsa llena.
  coin: (s, v) => { const n = s.now; run = n - when < 0.35 ? Math.min(12, run + 1) : 0; when = n; const f = up(880, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28][run] - v * 7); s.tone(f, f, 0.12, 0.09, { type: 'triangle' }); s.tone(f * 1.5, f * 1.5, 0.16, 0.07, { type: 'triangle', at: 0.04 }); if (v > 0.6) s.tone(f / 3, f / 3.4, 0.07, 0.12, { type: 'triangle' }); },
  jingle: (s, v) => { for (let i = 0; i < 1 + Math.round(v * 2); i++) clink(s, i * 0.04, 0.02 + v * 0.045); },
  item: (s, v) => { [523, 659, 988].forEach((f, k) => s.tone(f, f, 0.3, 0.15, { type: 'triangle', at: k * 0.08 })); if (v > 0.4) s.tone(1319, 1319, 0.5, 0.12, { type: 'triangle', at: 0.24 }); },
  legend: (s: Synth) => { s.hiss(800, 7000, 0.7, 0.16, { q: 1.2, rise: 0.55 }); s.tone(98, 98, 1.6, 0.14, { type: 'triangle', at: 0.55 }); [392, 494, 587, 784, 988, 1175].forEach((f, k) => { s.tone(f, f, 1.5 - k * 0.08, 0.12, { type: 'triangle', at: 0.55 + k * 0.07 }); s.tone(f * 2.76, f * 2.75, 0.5, 0.03, { at: 0.55 + k * 0.07 }); }); },
  pay: (s: Synth) => { s.tone(1320, 660, 0.12, 0.12, { type: 'triangle' }); s.tone(990, 495, 0.14, 0.1, { type: 'triangle', at: 0.05 }); }, steal: (s: Synth) => { s.tone(880, 180, 0.35, 0.18, { type: 'sawtooth' }); s.hiss(2600, 600, 0.25, 0.2, { q: 2 }); },
  // Puertas y mecanismos.
  door: (s: Synth) => { s.tone(120 * s.vary(0.05), 86, 0.5, 0.16, { type: 'sawtooth' }); for (let i = 0; i < 5; i++) s.hiss(620 + i * 60, 420, 0.06, 0.16, { q: 5, at: i * 0.07 + s.vary(0.5) * 0.02 }); s.tone(150, 62, 0.2, 0.17, { at: 0.46 }); s.hiss(700, 260, 0.16, 0.26, { at: 0.46 }); },
  open: (s: Synth) => { s.hiss(1500, 800, 0.04, 0.24, { q: 3 }); s.tone(150, 240, 0.24, 0.2, { type: 'square', at: 0.05 }); s.hiss(700, 1800, 0.3, 0.2, { at: 0.05 }); }, wood: (s: Synth) => { for (let k = 0; k < 5; k++) s.hiss(900 - k * 90, 180, 0.09, 0.42, { q: 3, at: k * 0.06 }); },
  water: (s: Synth) => { s.hiss(180, 900, 1.3, 0.35, { q: 0.6, rise: 0.4 }); s.tone(98, 74, 1.1, 0.16); }, whistle: (s: Synth) => { s.tone(1240, 1320, 0.34, 0.11, { type: 'square' }); s.tone(1240, 1180, 0.5, 0.11, { type: 'square', at: 0.4 }); }, douse: (s: Synth) => s.hiss(5200, 700, 0.4, 0.3, { q: 0.8 }),
  toll: (s: Synth) => [523, 392].forEach((f, k) => { s.tone(f, f * 0.99, 0.9, 0.2, { type: 'triangle', at: k * 0.22 }); s.tone(f * 2.76, f * 2.7, 0.4, 0.06, { at: k * 0.22 }); }), debt: (s: Synth) => { s.tone(98, 70, 1.2, 0.17, { type: 'sawtooth' }); s.tone(103, 73, 1.2, 0.14, { type: 'sawtooth' }); s.hiss(300, 120, 0.8, 0.3); },
  // Avisos y momentos.
  level: (s: Synth) => [392, 523, 659, 784, 1047].forEach((f, k) => s.tone(f, f, 0.45, 0.16, { type: 'triangle', at: k * 0.09 })), clear: (s: Synth) => [523, 784].forEach((f, k) => s.tone(f, f, 0.5, 0.15, { type: 'triangle', at: k * 0.14 })), dead: (s: Synth) => [330, 262, 196, 131].forEach((f, k) => s.tone(f, f, 0.8, 0.2, { type: 'triangle', at: k * 0.24 })), win: (s: Synth) => [523, 659, 784, 1047, 1319].forEach((f, k) => s.tone(f, f, 0.9, 0.15, { type: 'triangle', at: k * 0.14 })),
  ui: (s: Synth) => s.tone(620, 760, 0.07, 0.07, { type: 'triangle' }), forge: (s: Synth) => { for (const k of [0, 0.22, 0.44]) { s.tone(1700, 1500, 0.25, 0.16, { type: 'square', at: k }); s.hiss(4000, 2000, 0.08, 0.28, { at: k }); } }, name: (s: Synth) => [659, 988, 1319, 1568].forEach((f, k) => s.tone(f, f, 1.2, 0.12, { at: k * 0.18 })), talk: (s: Synth) => s.tone(300 * s.vary(0.15), 260, 0.045, 0.05, { type: 'triangle' }), potion: (s: Synth) => [300, 380, 480, 640].forEach((f, k) => s.tone(f, f * 1.2, 0.12, 0.15, { at: k * 0.06 })),
} satisfies Record<string, (s: Synth, v: number) => void>;
export type Sound = keyof typeof SFX;
/** Golpes que apartan un momento la música para oírse también en un altavoz pequeño. */
export const LOUD: Partial<Record<Sound, number>> = { ultWarrior: 0.45, ultMage: 0.45, ultHunter: 0.45, boom: 0.7, quake: 0.7, legend: 0.25, level: 0.45, hurt: 0.75, debt: 0.5, win: 0.4, name: 0.5 };
function crit(s: Synth) { s.tone(1320, 2640, 0.09, 0.1, { type: 'triangle' }); s.tone(150, 52, 0.18, 0.36); s.hiss(4200, 900, 0.13, 0.3); }
function clink(s: Synth, at: number, vol: number) { const f = 2300 * s.vary(0.22); s.tone(f, f * 0.98, 0.08, vol, { type: 'triangle', at }); s.tone(f * 1.52, f * 1.5, 0.05, vol * 0.6, { at }); }
/** Pisada: cuanto más peso, más grave, larga y fuerte. */
function step(s: Synth, v: number, from: number, to: number, q: number, vol: number) { const k = s.vary(0.14) * (1 - v * 0.28); s.hiss(from * k, to * k, 0.055 + v * 0.045, vol * (1 + v * 0.9), { q }); if (v > 0.3) s.tone(150 * k, 70, 0.07, 0.07 + v * 0.12); }
/** De qué está hecho cada enemigo, para su golpe. */
const STUFF: Record<string, Sound> = { guard: 'metal', colossus: 'stone', halberdier: 'metal', herald: 'metal', king: 'metal', statue: 'stone', discus: 'stone', archivist: 'stone', seer: 'stone', scarab: 'metal', wolf: 'wet', stag: 'plant', sprout: 'plant', spitter: 'plant', matron: 'plant', drowned: 'wet', mimic: 'plant', debt: 'metal', thief: 'wet', foreman: 'metal', bell: 'metal' };
export const hitOf = (kind?: string): Sound => STUFF[kind ?? ''] ?? 'bone';

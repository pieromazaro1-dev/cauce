import { settings } from './store';
let ctx: AudioContext | undefined, out: GainNode, music: GainNode, noise: AudioBuffer, stream: { g: GainNode; pan?: StereoPannerNode } | undefined;
/** Los navegadores solo permiten sonido tras un gesto del jugador. */
export function unlock() {
  try {
    if (!ctx) { ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = 0.8; const c = ctx.createDynamicsCompressor(); out.connect(c).connect(ctx.destination); music = ctx.createGain(); music.gain.value = 0.5; music.connect(out); noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; setInterval(compose, 200); }
    if (ctx.state === 'suspended') void ctx.resume();
  } catch { /* sin audio */ }
}
export function hush(on: boolean) { if (ctx) void (on ? ctx.suspend() : ctx.resume()); }
/** Agua cercana: dos ruidos largos de distinta duración, uno grave y otro que borbotea. Nunca coinciden igual, así que no se oye la vuelta. */
function brook() {
  const c = ctx!, g = c.createGain(), pan = c.createStereoPanner?.(); g.gain.value = 0; if (pan) g.connect(pan).connect(out); else g.connect(out);
  for (const [len, f, q, vol, wob, rate] of [[5.3, 420, 0.5, 0.5, 90, 0.13], [3.7, 1350, 0.9, 0.2, 420, 0.37], [4.1, 2600, 1.4, 0.07, 700, 0.71]] as const) {
    const b = c.createBuffer(1, Math.floor(len * c.sampleRate), c.sampleRate), d = b.getChannelData(0), tail = Math.floor(c.sampleRate * 0.4); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // El final se funde con el principio: el bucle no hace clic.
    for (let i = 0; i < tail; i++) { const k = i / tail; d[d.length - tail + i] = d[d.length - tail + i] * Math.cos(k * 1.571) + (i ? d[i - 1] : 0) * Math.sin(k * 1.571); }
    const s = c.createBufferSource(), bp = c.createBiquadFilter(), v = c.createGain(), o = c.createOscillator(), og = c.createGain(); s.buffer = b; s.loop = true; s.loopStart = 0.4; bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; v.gain.value = vol; o.frequency.value = rate; og.gain.value = wob; o.connect(og).connect(bp.frequency); s.connect(bp).connect(v).connect(g); s.start(); o.start();
  }
  return { g, pan };
}
let near = 0, side = 0;
/** Volumen del agua según lo cerca que esté, y por qué lado suena. Se llama en cada fotograma. */
export function river(v: number, x = 0) { if (!ctx || ctx.state !== 'running') return; const goal = settings.sound ? v : 0; if (!stream) { if (goal < 0.01) return; stream = brook(); near = side = 0; } if (Math.abs(goal - near) > 0.004 || !goal && near) { near = goal; stream.g.gain.setTargetAtTime(goal * 0.34, ctx.currentTime, 0.18); } if (stream.pan && Math.abs(x - side) > 0.02) { side = x; stream.pan.pan.setTargetAtTime(x, ctx.currentTime, 0.18); } }
function tone(f: number, to: number, at: number, len: number, vol: number, type: OscillatorType = 'sine', bus = out, abs = false) {
  const t = (abs ? 0 : ctx!.currentTime) + at, o = ctx!.createOscillator(), g = ctx!.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.012, len / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(bus); o.start(t); o.stop(t + len + 0.02);
}
function hiss(freq: number, to: number, len: number, vol: number, q = 1, at = 0) { const t = ctx!.currentTime + at, s = ctx!.createBufferSource(), f = ctx!.createBiquadFilter(), g = ctx!.createGain(); s.buffer = noise; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + len); }
let coinK = 0, coinT = 0;
const S = {
  swing: () => hiss(900, 2600, 0.14, 0.22, 1.2), hit: () => { hiss(1800, 300, 0.1, 0.4); tone(190, 70, 0, 0.12, 0.3, 'triangle'); }, crit: () => { hiss(3200, 400, 0.16, 0.5); tone(320, 80, 0, 0.2, 0.35, 'square'); }, block: () => { tone(1400, 1100, 0, 0.18, 0.16, 'square'); tone(2100, 1900, 0, 0.12, 0.1, 'square'); },
  hurt: () => { tone(220, 60, 0, 0.3, 0.4, 'sawtooth'); hiss(500, 120, 0.2, 0.4); }, die: () => { for (let k = 0; k < 4; k++) hiss(1600 - k * 250, 500, 0.06, 0.3, 4, k * 0.05); }, dodge: () => hiss(500, 1700, 0.18, 0.2, 0.8), skill: () => { hiss(400, 3000, 0.35, 0.4, 0.8); tone(160, 420, 0, 0.3, 0.2, 'triangle'); },
  shoot: () => { hiss(2600, 700, 0.09, 0.28, 1.4); tone(420, 160, 0, 0.08, 0.14, 'square'); }, cast: () => { tone(520, 980, 0, 0.16, 0.13, 'triangle'); hiss(1800, 3600, 0.14, 0.1, 2); }, frost: () => { hiss(5200, 1800, 0.5, 0.25, 3); [1568, 1976, 2349].forEach((f, k) => tone(f, f * 0.98, k * 0.05, 0.4, 0.07, 'triangle')); }, trap: () => { tone(900, 500, 0, 0.06, 0.2, 'square'); tone(500, 700, 0.09, 0.05, 0.15, 'square'); },
  ready: () => [784, 1175, 1568].forEach((f, k) => tone(f, f, k * 0.06, 0.35, 0.14, 'triangle')), ult: () => { tone(70, 260, 0, 0.45, 0.4, 'sawtooth'); hiss(300, 4200, 0.5, 0.45, 0.8); tone(392, 784, 0.1, 0.6, 0.16, 'square'); }, quake: () => { tone(95, 32, 0, 0.42, 0.55, 'sine'); hiss(420, 90, 0.35, 0.5); },
  coin: () => { const n = performance.now(); coinK = n - coinT < 350 ? Math.min(12, coinK + 1) : 0; coinT = n; const f = 880 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28][coinK] / 12); tone(f, f, 0, 0.12, 0.09, 'triangle'); tone(f * 1.5, f * 1.5, 0.04, 0.16, 0.07, 'triangle'); },
  toll: () => { [523, 392].forEach((f, k) => { tone(f, f * 0.99, k * 0.22, 0.9, 0.2, 'triangle'); tone(f * 2.76, f * 2.7, k * 0.22, 0.4, 0.06); }); }, pay: () => { tone(1320, 660, 0, 0.12, 0.12, 'triangle'); tone(990, 495, 0.05, 0.14, 0.1, 'triangle'); }, steal: () => { tone(880, 180, 0, 0.35, 0.2, 'sawtooth'); hiss(2600, 600, 0.25, 0.2, 2); },
  water: () => { hiss(180, 900, 1.3, 0.35, 0.6); tone(98, 74, 0, 1.1, 0.16, 'sine'); }, whistle: () => { tone(1240, 1320, 0, 0.34, 0.12, 'square'); tone(1240, 1180, 0.4, 0.5, 0.12, 'square'); }, douse: () => hiss(5200, 700, 0.4, 0.3, 0.8), wood: () => { for (let k = 0; k < 5; k++) hiss(900 - k * 90, 180, 0.09, 0.45, 3, k * 0.06); },
  splash: () => { hiss(1500 + Math.random() * 500, 420, 0.16, 0.1, 0.9); hiss(3400, 1800, 0.07, 0.05, 1.5, 0.03); },
  item: () => [523, 659, 988].forEach((f, k) => tone(f, f, k * 0.08, 0.3, 0.16, 'triangle')), level: () => [392, 523, 659, 784, 1047].forEach((f, k) => tone(f, f, k * 0.09, 0.45, 0.17, 'triangle')), open: () => { tone(120, 220, 0, 0.25, 0.25, 'square'); hiss(700, 1800, 0.3, 0.2); }, boom: () => { tone(110, 32, 0, 0.5, 0.55); hiss(500, 80, 0.4, 0.5); },
  clear: () => [523, 784].forEach((f, k) => tone(f, f, k * 0.14, 0.5, 0.15, 'triangle')), dead: () => [330, 262, 196, 131].forEach((f, k) => tone(f, f, k * 0.24, 0.8, 0.2, 'triangle')), win: () => [523, 659, 784, 1047, 1319].forEach((f, k) => tone(f, f, k * 0.14, 0.9, 0.17, 'triangle')), ui: () => tone(620, 760, 0, 0.07, 0.1, 'triangle'), forge: () => { for (const k of [0, 0.22, 0.44]) { tone(1700, 1500, k, 0.25, 0.2, 'square'); hiss(4000, 2000, 0.08, 0.3, 1, k); } }, name: () => [659, 988, 1319, 1568].forEach((f, k) => tone(f, f, k * 0.18, 1.2, 0.13)), debt: () => { tone(70, 55, 0, 1.4, 0.5, 'sawtooth'); tone(74, 58, 0, 1.4, 0.4, 'sawtooth'); }, talk: () => tone(300 + Math.random() * 90, 260, 0, 0.045, 0.05, 'triangle'), potion: () => [300, 380, 480, 640].forEach((f, k) => tone(f, f * 1.2, k * 0.06, 0.12, 0.15)),
};
export type Sound = keyof typeof S;
const last: Partial<Record<Sound, number>> = {};
export function play(s: Sound) { if (!ctx || !settings.sound || ctx.state !== 'running') return; const n = performance.now(); if (n - (last[s] ?? 0) < 35) return; last[s] = n; S[s](); }

/** Música generativa original: pocas notas, cambia según el lugar y la tensión. */
export type Mood = 'none' | 'village' | 'calm' | 'fight' | 'boss';
let mood: Mood = 'none', beat = 0, next = 0;
/** Cada zona nueva cambia la escala: el Bosque es más cálido y las Ruinas suenan a desierto. */
const FEEL: Record<string, { root: number; scale: number[] }> = { forest: { root: 165, scale: [0, 2, 3, 7, 9, 12, 14] }, ruins: { root: 156, scale: [0, 1, 4, 5, 7, 8, 12] } }; let feel: typeof FEEL[string] | undefined;
export const setMood = (m: Mood, zone = '') => { mood = m; feel = m === 'village' ? undefined : FEEL[zone] ?? (zone ? undefined : feel); };
const M: Record<Exclude<Mood, 'none'>, { bpm: number; root: number; scale: number[]; chords: number[] }> = { village: { bpm: 76, root: 196, scale: [0, 2, 4, 7, 9, 12, 14, 16], chords: [0, 5, 9, 7] }, calm: { bpm: 58, root: 147, scale: [0, 3, 5, 7, 10, 12, 15], chords: [0, 0, 8, 7] }, fight: { bpm: 112, root: 147, scale: [0, 3, 5, 7, 10, 12], chords: [0, 0, 8, 10] }, boss: { bpm: 132, root: 131, scale: [0, 1, 3, 7, 8, 12], chords: [0, 1, 0, 8] } };
function compose() {
  if (!ctx || mood === 'none' || !settings.music || ctx.state !== 'running') { next = 0; return; }
  const m = { ...M[mood], ...feel }, step = 30 / m.bpm; if (next < ctx.currentTime) next = ctx.currentTime + 0.05;
  while (next < ctx.currentTime + 0.45) {
    const c = m.chords[(beat >> 4) % 4], hz = (n: number) => m.root * 2 ** (n / 12), hot = mood === 'fight' || mood === 'boss';
    if (beat % 16 === 0) for (const n of [0, 7]) tone(hz(c + n) / 2, hz(c + n) / 2, next, step * 15, 0.09, 'triangle', music, true);
    if (hot && beat % 2 === 0) tone(hz(c) / 4 * (beat % 8 === 6 ? 1.5 : 1), hz(c) / 4, next, step * 1.6, 0.22, 'sawtooth', music, true);
    if (hot && beat % 4 === 0) tone(120, 40, next, 0.16, 0.5, 'sine', music, true);
    if (Math.random() < (hot ? 0.4 : mood === 'village' ? 0.42 : 0.22)) { const n = m.scale[Math.floor(Math.random() * m.scale.length)]; tone(hz(n) * 2, hz(n) * 2, next, 0.7, 0.07, hot ? 'square' : 'triangle', music, true); }
    beat++; next += step;
  }
}

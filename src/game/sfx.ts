import { save } from './store';
let ctx: AudioContext | undefined;
/** Los navegadores solo permiten sonido tras un gesto del jugador. */
export function unlock() { try { ctx ??= new AudioContext(); if (ctx.state === 'suspended') void ctx.resume(); } catch { /* sin audio */ } }
function tone(f: number, to: number, at: number, len: number, vol: number, type: OscillatorType = 'sine') {
  if (!ctx || !save.sound) return;
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len);
}
const SCALE = [392, 440, 523, 587, 659, 784, 880, 1047];
export const sfx = {
  close(size: number) { const n = Math.min(6, 2 + Math.floor(size / 18)); for (let k = 0; k < n; k++) tone(SCALE[k], SCALE[k] * 1.01, k * 0.055, 0.28, 0.13); },
  purify(k: number) { tone(700 + k * 120, 1500 + k * 120, k * 0.07, 0.16, 0.1, 'triangle'); },
  hit() { tone(260, 70, 0, 0.35, 0.22, 'sawtooth'); },
  shield() { tone(500, 900, 0, 0.18, 0.15, 'triangle'); },
  gate() { [262, 330, 392, 523].forEach((f, k) => tone(f, f, k * 0.12, 0.5, 0.14, 'triangle')); },
  level() { tone(523, 1047, 0, 0.3, 0.13, 'triangle'); },
  over(won: boolean) { (won ? [523, 659, 784, 1047] : [392, 330, 262]).forEach((f, k) => tone(f, f, k * 0.16, 0.5, 0.15, 'triangle')); },
};

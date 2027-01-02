import { loadWater } from '../audio/agua';
import { how, loadSteps, tread, type Floor } from '../audio/pasos';
import { Ambience, type Around } from '../audio/ambience';
import { Band } from '../audio/band';
import type { TrackId } from '../audio/score';
import { LOUD, SFX, hitOf, type Sound } from '../audio/sfx';
import { Synth } from '../audio/synth';
import { settings } from './store';
export { hitOf, how, type Sound };

/** Mesa de mezclas: tres grupos con su volumen, un canal que aparta la música en los golpes fuertes y un limitador al final. */
export class Desk {
  readonly synth: Synth; readonly band: Band; readonly around: Ambience; private g: Record<'music' | 'fx' | 'amb', GainNode>; private duck: GainNode; private master: GainNode;
  constructor(readonly ctx: BaseAudioContext, rnd?: () => number) {
    const gain = (to: AudioNode, v = 1) => { const n = ctx.createGain(); n.gain.value = v; n.connect(to); return n; }, limit = ctx.createDynamicsCompressor(), low = ctx.createBiquadFilter(); limit.threshold.value = -9; limit.knee.value = 6; limit.ratio.value = 12; limit.attack.value = 0.003; limit.release.value = 0.18; const roof = ctx.createWaveShaper(); roof.curve = Float32Array.from({ length: 1025 }, (_, i) => { const x = i / 512 - 1, m = Math.abs(x); return Math.sign(x) * (m < 0.6 ? m : 0.6 + 0.22 * Math.tanh((m - 0.6) / 0.22)); }); limit.connect(roof).connect(ctx.destination);
    // Por debajo de 55 Hz un móvil solo gasta batería: se quita antes de limitar.
    low.type = 'highpass'; low.frequency.value = 55; low.connect(limit); this.master = gain(low); this.duck = gain(this.master); this.g = { music: gain(this.duck), fx: gain(this.master), amb: gain(this.master) };
    this.synth = new Synth(ctx, this.g.fx, rnd); this.band = new Band(this.synth, this.g.music); this.around = new Ambience(this.synth, this.g.amb); this.mix(true);
  }
  /** El volumen va al cuadrado: así cada paso del control se nota igual. */
  /** Con una ventana abierta la música queda por debajo, sin cortarse. */
  low = false;
  mix(now = false) { const t = this.ctx.currentTime, set = (n: GainNode, v: number, soft = 0.03) => now ? n.gain.setValueAtTime(v, t) : n.gain.setTargetAtTime(v, t, soft), v = settings.vol, k = (x: number) => (x / 10) ** 2; set(this.g.music, k(v.music) * (this.low ? 0.4 : 0.8), 0.12); set(this.g.fx, k(v.fx) * 2.7); set(this.g.amb, k(v.amb) * 1.9); set(this.master, settings.mute ? 0 : 1.2); }
  play(s: Sound, v = 0) { SFX[s](this.synth, v); const loud = LOUD[s]; if (loud) { const d = loud * (1 - this.band.level * 0.45); const t = this.ctx.currentTime, g = this.duck.gain; g.cancelScheduledValues(t); g.setTargetAtTime(d, t, 0.03); g.setTargetAtTime(1, t + (d < 0.5 ? 0.9 : 0.25), 0.35); } }
}
let desk: Desk | undefined, live: AudioContext | undefined;
/** En iPhone, «playback» hace que el juego suene aunque el interruptor lateral esté en silencio. Silenciado en el juego, deja sonar la música de otras aplicaciones. */
const session = () => { const s = (navigator as { audioSession?: { type: string } }).audioSession; try { if (s) s.type = settings.mute ? 'ambient' : 'playback'; } catch { /* sin permiso */ } };
/**
 * Los navegadores solo permiten sonido tras un gesto del jugador. Con el dedo, el gesto vale al levantarlo:
 * `pointerdown` no cuenta, así que hay que llamarla desde `pointerup`, `touchend` o `click`.
 */
export function unlock() {
  try {
    if (!live) { session(); live = new AudioContext(); void loadWater(); void loadSteps(); desk = new Desk(live); score(); setInterval(() => { if (live!.state === 'running' && !settings.mute) { if (settings.vol.music) desk!.band.run(); if (settings.vol.amb) desk!.around.run(); } }, 110); }
    // iPhone usa además «interrupted», tras una llamada o al bloquear la pantalla.
    if (live.state !== 'running' && !document.hidden) live.resume().catch(() => {});
  } catch { /* sin audio */ }
}
export function hush(on: boolean) { if (live) (on ? live.suspend() : live.resume()).catch(() => {}); }
/** Para las pruebas: si la música está ahora por debajo. */
export const softened = () => !!desk?.low;
export function soften(on: boolean) { if (desk && desk.low !== on) { desk.low = on; desk.mix(); } }
/** Aplica los volúmenes elegidos en Sonido. */
export const mix = () => { session(); desk?.mix(); };
const last: Partial<Record<Sound, number>> = {};
export function play(s: Sound, v = 0) { if (!desk || settings.mute || !settings.vol.fx || live!.state !== 'running') return; const n = performance.now(); if (n - (last[s] ?? 0) < 35) return; last[s] = n; desk.play(s, v); }
let heavy: number[] = [];
/** Pisada de alguien grande, por el lado en que está. Tres a la vez como mucho. */
export function stomp(on: Floor, big: number, side: number, near: number) { if (!desk || settings.mute || !settings.vol.fx || live!.state !== 'running') return; const n = performance.now(); heavy = heavy.filter(t => n - t < 170); if (heavy.length >= 3) return; heavy.push(n); tread(desk.synth, on, 0, big, side, near); }
export function around(a: Around) { if (desk && live!.state === 'running') desk.around.set(a); }

export type Mood = 'none' | 'village' | 'calm' | 'fight' | 'boss' | 'victory' | 'title';
let mood: Mood = 'none', zone = 'crypt', night = false;
const TRACK: Record<string, TrackId> = { crypt: 'crypt', forest: 'forest', ruins: 'ruins', mines: 'mines', palace: 'palace' };
function score() { if (!desk) return; const b = desk.band, own = TRACK[zone] ?? 'crypt'; b.after = () => { if (mood === 'victory') { mood = 'calm'; score(); } }; b.threat(mood === 'fight' ? 0.85 : mood === 'boss' ? 0.6 : 0); b.play(mood === 'none' ? undefined : mood === 'village' ? 'village' : mood === 'boss' || mood === 'victory' || mood === 'title' ? mood : own, mood === 'boss' ? { zone } : { hush: mood === 'village' && night }); }
export function setMood(m: Mood, z = '') { mood = m; if (z) zone = z; score(); }
/** De noche la aldea baja la voz. */
export function setNight(on: boolean) { if (night !== on) { night = on; if (mood === 'village') score(); } }
/** Cuánto aprieta el combate, de 0 a 1: sube la percusión sin cambiar de pieza. */
export function threat(v: number) { if (mood === 'fight' || mood === 'boss') desk?.band.threat(v); }
/** El jefe cambia de fase: la música lo acusa en el siguiente compás. */
export function bossPhase(n: number) { if (mood === 'boss') desk?.band.phase(n); }
/** Lo que suena ahora, para las pruebas. */
export const nowPlaying = () => ({ track: desk?.band.playing, danger: desk?.band.level ?? 0, phase: desk?.band.air.phase ?? 0, state: live?.state, mood });
/** Graba sin altavoz: para medir el volumen y escuchar cada pieza fuera del juego. */
export async function record(seconds: number, act: (d: Desk, at: number) => void, rate = 44100): Promise<Float32Array> { await Promise.all([loadWater(), loadSteps()]); let n = 7; const rnd = () => { n = (n * 16807) % 2147483647; return n / 2147483647; }, off = new OfflineAudioContext(1, Math.ceil(seconds * rate), rate), d = new Desk(off, rnd); act(d, 0); for (let t = 0.128 * 2; t < seconds; t += 0.128 * 2) void off.suspend(t).then(() => { act(d, off.currentTime); return off.resume(); }); return (await off.startRendering()).getChannelData(0); }

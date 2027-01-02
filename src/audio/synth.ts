import type { Inst } from './score';

/** Timbres: peso de cada armónico. Una sola onda por nota suena llena y cuesta lo mismo que un tono puro. */
const TIMBRE = { harp: [1, 0.5, 0.28, 0.14, 0.08, 0.05], flute: [1, 0.22, 0.09, 0.03], reed: [1, 0.12, 0.62, 0.1, 0.42, 0.07, 0.24, 0.04, 0.1], pad: [1, 0.5, 0.33, 0.24, 0.18, 0.14, 0.1, 0.08], organ: [1, 0.6, 0.05, 0.42, 0.02, 0.05, 0.02, 0.22], brass: [0.8, 1, 0.8, 0.6, 0.45, 0.32, 0.22, 0.14, 0.1], quill: [1, 0.8, 0.7, 0.55, 0.5, 0.4, 0.32, 0.26, 0.2, 0.14], strings: [1, 0.72, 0.55, 0.42, 0.34, 0.27, 0.22, 0.17, 0.13, 0.1], bass: [1, 0.75, 0.45, 0.22, 0.12] } as const;
type Tone = { type?: OscillatorType; at?: number; out?: AudioNode };
/** Toca notas y ruidos en cualquier contexto: el del juego o uno que graba sin altavoz para medir. */
export class Synth {
  readonly noise: AudioBuffer; private waves = new Map<string, PeriodicWave>(); private wobble: Float32Array;
  constructor(readonly ctx: BaseAudioContext, readonly out: AudioNode, private rnd: () => number = Math.random) {
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1;
    for (const [k, h] of Object.entries(TIMBRE)) { const im = new Float32Array(h.length + 1); h.forEach((v, i) => { im[i + 1] = v; }); this.waves.set(k, ctx.createPeriodicWave(new Float32Array(im.length), im)); }
    this.wobble = Float32Array.from({ length: 24 }, (_, i) => Math.sin(i * 1.05) * 14 * Math.min(1, i / 9));
  }
  get now() { return this.ctx.currentTime; }
  /** Pequeña diferencia entre repeticiones: el oído nota enseguida un golpe idéntico al anterior. */
  vary(k = 0.05) { return 1 + (this.rnd() * 2 - 1) * k; }
  pick(n: number) { return Math.floor(this.rnd() * n); }
  tone(from: number, to: number, len: number, vol: number, o: Tone = {}) {
    const t = this.now + (o.at ?? 0), c = this.ctx, s = c.createOscillator(), g = c.createGain(); s.type = o.type ?? 'sine'; s.frequency.setValueAtTime(from, t); s.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.008, len / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(g).connect(o.out ?? this.out); s.start(t); s.stop(t + len + 0.02);
  }
  hiss(from: number, to: number, len: number, vol: number, o: { q?: number; at?: number; type?: BiquadFilterType; out?: AudioNode; rise?: number } = {}) {
    const t = this.now + (o.at ?? 0), c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; f.type = o.type ?? 'bandpass'; f.Q.value = o.q ?? 1; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len);
    if (o.rise) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + o.rise); } else g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f).connect(g).connect(o.out ?? this.out); s.start(t, this.rnd() * 0.5); s.stop(t + len + 0.02);
  }
  /** Propuesta de paso y esquiva que suena: en el juego, la C. Las otras solo las usa la página para comparar. */
  take: 'a' | 'b' | 'c' = 'c';
  /** Un sonido grabado, más lento y grave si `rate` baja de 1. `len` lo apaga antes de que acabe; `send` lleva una copia al eco. */
  sample(b: AudioBuffer, rate: number, vol: number, o: { at?: number; lp?: number; hp?: number; len?: number; side?: number; send?: AudioNode } = {}) {
    const c = this.ctx, t = this.now + (o.at ?? 0), s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate; let n: AudioNode = s;
    for (const [type, f] of [['lowpass', o.lp], ['highpass', o.hp]] as const) if (f) { const q = c.createBiquadFilter(); q.type = type; q.frequency.value = f; q.Q.value = 0.6; n.connect(q); n = q; }
    g.gain.setValueAtTime(vol, t); if (o.len) { g.gain.setValueAtTime(vol, t + o.len * 0.45); g.gain.linearRampToValueAtTime(0, t + o.len); } n.connect(g); if (o.send) g.connect(o.send);
    const p = o.side ? c.createStereoPanner?.() : undefined; if (p) { p.pan.value = Math.max(-1, Math.min(1, o.side!)); g.connect(p).connect(this.out); } else g.connect(this.out); s.start(t); if (o.len) s.stop(t + o.len + 0.02);
  }
  /** Una nota de la partitura en el segundo `t`, con `len` segundos de duración. */
  note(inst: Inst, midi: number, t: number, len: number, vel: number, out: AudioNode) {
    const at = t - this.now, hz = 440 * 2 ** ((midi - 69) / 12), c = this.ctx;
    switch (inst) {
      case 'kick': this.tone(150, 46, 0.2, vel * 0.8, { at, out }); this.hiss(1800, 500, 0.025, vel * 0.3, { at, out }); return;
      case 'tom': this.tone(210, 105, 0.24, vel * 0.55, { at, out }); this.tone(420, 190, 0.07, vel * 0.18, { at, out, type: 'triangle' }); this.hiss(700, 300, 0.05, vel * 0.2, { at, out }); return;
      case 'taiko': this.tone(128, 62, 0.28, vel * 0.42, { at, out }); this.tone(390, 170, 0.13, vel * 0.55, { at, out, type: 'triangle' }); this.hiss(1100, 420, 0.07, vel * 0.5, { at, out, q: 0.7 }); return;
      case 'snare': this.tone(340, 190, 0.09, vel * 0.3, { at, out, type: 'triangle' }); this.hiss(2300, 1700, 0.15, vel * 0.75, { at, out, q: 0.6 }); return;
      case 'crash': this.hiss(5200, 3600, 1.3, vel * 0.3, { at, out, q: 0.5 }); return;
      case 'shaker': this.hiss(6200, 5200, 0.06, vel * 0.16, { at, out, q: 0.8, rise: 0.012 }); return;
      case 'rim': this.tone(860, 720, 0.045, vel * 0.22, { at, out, type: 'triangle' }); this.hiss(2600, 1800, 0.03, vel * 0.2, { at, out, q: 2 }); return;
      case 'clap': for (const k of [0, 0.011, 0.024]) this.hiss(1500, 1100, k ? 0.1 : 0.03, vel * 0.3, { at: at + k, out, q: 1.3 }); return;
      case 'anvil': this.tone(1180, 1170, 0.4, vel * 0.09, { at, out }); this.tone(1960, 1950, 0.28, vel * 0.07, { at, out }); this.tone(3140, 3120, 0.16, vel * 0.05, { at, out }); this.hiss(4200, 2600, 0.03, vel * 0.16, { at, out }); return;
      case 'bell': this.tone(hz, hz, Math.max(1.3, len * 1.6), vel * 0.26, { at, out }); this.tone(hz * 2.76, hz * 2.75, 0.55, vel * 0.075, { at, out }); return;
      case 'mallet': this.tone(hz, hz, 0.42, vel * 0.34, { at, out }); this.tone(hz * 3.93, hz * 3.9, 0.09, vel * 0.12, { at, out }); return;
      default: break;
    }
    const s = c.createOscillator(), g = c.createGain(); s.setPeriodicWave(this.waves.get(inst)!); s.frequency.setValueAtTime(hz, t); let end = t + len;
    const pluck = (vol: number, tail: number) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + tail); end = t + tail; };
    const held = (vol: number, up: number, down: number) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(up, len * 0.5)); g.gain.setValueAtTime(vol, t + Math.max(up, len - down * 0.4)); g.gain.linearRampToValueAtTime(0, t + len + down); end = t + len + down; };
    if (inst === 'harp') pluck(vel * 0.3, 1.1); else if (inst === 'quill') pluck(vel * 0.24, 0.55); else if (inst === 'strings') pluck(vel * 0.56, Math.max(0.15, len * 1.6)); else if (inst === 'bass') pluck(vel * 0.42, Math.max(0.28, len * 1.3));
    else if (inst === 'flute') { held(vel * 0.3, 0.05, 0.12); if (len > 0.45) s.detune.setValueCurveAtTime(this.wobble, t + 0.02, len); }
    else if (inst === 'reed') { held(vel * 0.2, 0.04, 0.1); s.detune.setValueAtTime(-70, t); s.detune.linearRampToValueAtTime(0, t + 0.09); }
    else if (inst === 'brass') held(vel * 0.2, 0.035, 0.09); else if (inst === 'organ') held(vel * 0.2, 0.35, 0.5); else { held(vel * 0.24, 0.5, 0.6); s.detune.value = midi % 2 ? 5 : -5; }
    if (inst === 'pad' || inst === 'brass') { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(inst === 'pad' ? 900 : 700, t); if (inst === 'brass') f.frequency.linearRampToValueAtTime(3200, t + 0.12); s.connect(f).connect(g); } else s.connect(g);
    g.connect(out); s.start(t); s.stop(end + 0.03);
  }
}

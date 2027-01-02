import type { Synth } from './synth';

/** Lo que rodea al héroe, de 0 a 1. `side` dice por qué lado llega el agua. */
export interface Around { river: number; side: number; fire: number; /** Por qué lado cruje el fuego. */ hearth?: number; wind: number; rain: number; /** Quién canta: aves de día, grillos de noche, gotas bajo tierra. */ life: 'birds' | 'night' | 'drips' | 'crypt' | 'none' }
type Bed = { g: GainNode; pan?: StereoPannerNode; at: number };
/** Ruidos largos de duración distinta que nunca coinciden igual: no se oye la vuelta. */
const BEDS: Record<'river' | 'wind' | 'rain' | 'fire', { max: number; parts: [len: number, freq: number, q: number, vol: number, wobble: number, rate: number][] }> = {
  river: { max: 0.34, parts: [[5.3, 420, 0.5, 0.5, 90, 0.13], [3.7, 1350, 0.9, 0.2, 420, 0.37], [4.1, 2600, 1.4, 0.07, 700, 0.71]] }, wind: { max: 0.3, parts: [[6.1, 480, 1.1, 0.5, 260, 0.09], [4.7, 1050, 2.2, 0.16, 480, 0.17]] },
  rain: { max: 0.26, parts: [[4.3, 5200, 0.5, 0.26, 300, 0.11], [5.9, 1500, 0.4, 0.22, 200, 0.07]] }, fire: { max: 0.34, parts: [[4.9, 330, 0.7, 0.5, 90, 0.53], [3.3, 900, 0.9, 0.12, 260, 1.3]] },
};
export class Ambience {
  private beds = new Map<string, Bed>(); private next = 0; private crackle = 0; private now: Around = { river: 0, side: 0, fire: 0, wind: 0, rain: 0, life: 'none' };
  constructor(private s: Synth, private out: AudioNode) {}
  private bed(k: keyof typeof BEDS): Bed {
    const c = this.s.ctx, g = c.createGain(), pan = c.createStereoPanner?.(); g.gain.value = 0; if (pan) g.connect(pan).connect(this.out); else g.connect(this.out);
    for (const [len, f, q, vol, wob, rate] of BEDS[k].parts) {
      const b = c.createBuffer(1, Math.floor(len * c.sampleRate), c.sampleRate), d = b.getChannelData(0), tail = Math.floor(c.sampleRate * 0.4), n = this.s.noise.getChannelData(0), from = this.s.pick(n.length); for (let i = 0; i < d.length; i++) d[i] = n[(from + i * 3 + Math.floor(i / n.length)) % n.length];
      // El final se funde con el principio: el bucle no hace clic.
      for (let i = 0; i < tail; i++) { const m = i / tail; d[d.length - tail + i] = d[d.length - tail + i] * Math.cos(m * 1.571) + d[i] * Math.sin(m * 1.571); }
      const s = c.createBufferSource(), bp = c.createBiquadFilter(), v = c.createGain(), o = c.createOscillator(), og = c.createGain(); s.buffer = b; s.loop = true; s.loopStart = 0.4; bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; v.gain.value = vol; o.frequency.value = rate; og.gain.value = wob; o.connect(og).connect(bp.frequency); s.connect(bp).connect(v).connect(g); s.start(); o.start();
    }
    const made = { g, pan, at: 0 }; this.beds.set(k, made); return made;
  }
  set(a: Around) {
    const t = this.s.now; for (const k of ['river', 'wind', 'rain', 'fire'] as const) { let b = this.beds.get(k); if (!b) { if (a[k] < 0.01) continue; b = this.bed(k); } if (Math.abs(a[k] - b.at) > 0.01 || !a[k] && b.at) { b.at = a[k]; b.g.gain.setTargetAtTime(a[k] * BEDS[k].max, t, 0.25); } }
    const f = this.beds.get('fire'); if (f?.pan && Math.abs((a.hearth ?? 0) - (this.now.hearth ?? 0)) > 0.02) f.pan.pan.setTargetAtTime(a.hearth ?? 0, t, 0.12);
    const r = this.beds.get('river'); if (r?.pan && Math.abs(a.side - this.now.side) > 0.02) r.pan.pan.setTargetAtTime(a.side, t, 0.18); this.now = { ...a };
  }
  /** Sonidos sueltos: un ave, un grillo, una gota, el chasquido de un leño. */
  run() {
    const s = this.s, t = s.now, a = this.now, out = this.out; if (a.fire > 0.08 && t > this.crackle) { this.crackle = t + 0.08 + Math.abs(s.vary(1) - 0.3) * 0.5; const f = 1800 * s.vary(0.5); s.hiss(f, f * 0.6, 0.018, a.fire * 0.3, { q: 2, out: this.beds.get('fire')?.pan ?? out }); }
    if (t < this.next) return; const k = s.pick(4), wait = (n: number) => { this.next = t + n * (0.6 + s.vary(0.5) * 0.5); };
    if (a.life === 'birds') { wait(2.6); if (a.rain > 0.3) return; const f = 2300 + k * 420, n = 2 + s.pick(4), v = 0.028 + s.pick(3) * 0.009; for (let i = 0; i < n; i++) s.tone(f * (k % 2 ? 1 : 1.25 - i * 0.05), f * (k % 2 ? 1.3 : 0.95), 0.07 + k * 0.012, v, { at: i * (0.1 + k * 0.02), out }); }
    else if (a.life === 'night') { wait(1.5); if (k < 3) for (let i = 0; i < 3; i++) s.tone(4300 + k * 160, 4250 + k * 160, 0.045, 0.014, { at: i * 0.07, out }); else for (const [f, at] of [[392, 0], [349, 0.42]]) s.tone(f, f * 0.96, 0.34, 0.034, { type: 'triangle', at, out }); }
    else if (a.life === 'drips') { wait(1.7); const f = 900 + k * 260; s.tone(f, f * 1.7, 0.06, 0.05, { out }); s.tone(f, f * 1.7, 0.06, 0.016, { at: 0.24, out }); }
    else if (a.life === 'crypt') { wait(6); if (k < 2) s.tone(196 - k * 22, 185 - k * 22, 1.6, 0.03, { type: 'triangle', out }); else { s.hiss(1700, 700, 0.05, 0.05, { q: 3, out }); s.hiss(1300, 600, 0.05, 0.03, { q: 3, at: 0.16, out }); } }
    else wait(3);
  }
}

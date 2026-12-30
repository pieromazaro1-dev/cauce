import { loopSteps, notesAt, stepTime, type Air, type Layer, type TrackId } from './score';
import type { Synth } from './synth';

const LEVEL: Record<Layer, number> = { bed: 1, lead: 1, danger: 1 };
/** Toca una pieza por capas. El peligro sube y baja de volumen sin cortar la melodía ni perder el compás. */
export class Band {
  private bus: Record<Layer, GainNode>; private all: GainNode; private id?: TrackId; private step = 0; private at = 0; private danger = 0; air: Air = {}; /** Qué sigue cuando la pieza no se repite. */ after?: () => void;
  constructor(private s: Synth, out: AudioNode) {
    const c = s.ctx, all = this.all = c.createGain(), echo = c.createDelay(1), back = c.createGain(), soft = c.createBiquadFilter(), send = c.createGain(); all.connect(out);
    // Un solo eco compartido da sitio a la música sin el coste de una reverberación.
    echo.delayTime.value = 0.33; back.gain.value = 0.34; soft.type = 'lowpass'; soft.frequency.value = 2200; send.gain.value = 0.3; send.connect(echo); echo.connect(soft).connect(back).connect(echo); soft.connect(all);
    const mk = (k: Layer) => { const g = c.createGain(); g.gain.value = k === 'danger' ? 0 : LEVEL[k]; g.connect(all); return g; }; this.bus = { bed: mk('bed'), lead: mk('lead'), danger: mk('danger') }; this.bus.lead.connect(send); this.bus.bed.connect(send);
  }
  get playing() { return this.id; }
  get level() { return this.danger; }
  /** Cambia de pieza con un fundido corto; pedir la que suena no la reinicia. */
  play(id?: TrackId, air: Air = {}) {
    const same = id === this.id && air.zone === this.air.zone; this.air = air; if (same) return; const t = this.s.now, g = this.all.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0, t, 0.09); if (id) g.setTargetAtTime(1, t + 0.4, 0.05); this.id = id; this.step = 0; this.at = t + 0.45;
  }
  /** De 0 a 1. Sube enseguida y se retira despacio. */
  threat(v: number) { if (Math.abs(v - this.danger) < 0.02) return; const t = this.s.now, g = this.bus.danger.gain; g.setTargetAtTime(v, t, v > this.danger ? 0.25 : 1.1); this.bus.lead.gain.setTargetAtTime(1 - v * 0.25, t, 0.6); this.danger = v; }
  /** Escribe lo que toca hasta `ahead` segundos. Se llama varias veces por segundo. */
  run(ahead = 0.4) {
    if (!this.id) return; const s = this.s; if (this.at < s.now) this.at = s.now + 0.03;
    while (this.id && this.at < s.now + ahead) {
      const d = stepTime(this.id); if (this.id === 'victory' && this.step >= loopSteps('victory')) { this.id = undefined; this.after?.(); return; }
      for (const n of notesAt(this.id, this.step, this.air)) if (n.layer !== 'danger' || this.danger > 0.02) s.note(n.inst, n.midi, this.at, n.len * d, n.vel * s.vary(0.08), this.bus[n.layer]);
      this.step++; this.at += d;
    }
  }
}

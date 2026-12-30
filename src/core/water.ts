/** Agua que sube en las Minas: avisa, sube, se queda un rato y baja. Las tarimas quedan secas. */
export interface Deck { x: number; z: number; hw: number; hd: number; /** Segundos hasta que se hunde. */ breaking?: number }
export type TidePhase = 'dry' | 'warn' | 'rise' | 'high' | 'fall';
const LAST: Record<TidePhase, number> = { dry: 11, warn: 2.6, rise: 1, high: 8, fall: 1.2 };
const NEXT: Record<TidePhase, TidePhase> = { dry: 'warn', warn: 'rise', rise: 'high', high: 'fall', fall: 'dry' };

export class Tide {
  phase: TidePhase = 'dry'; t = 0; level = 0; count = 0;
  /** `side` es el muro donde está el desagüe: hacia allí arrastra el agua. */
  constructor(readonly decks: Deck[], readonly side: 1 | -1, private readonly auto: boolean) {}
  onDeck(x: number, z: number) { return this.decks.some(d => Math.abs(x - d.x) < d.hw + 0.15 && Math.abs(z - d.z) < d.hd + 0.15); }
  wet(x: number, z: number) { return this.level > 0.5 && !this.onDeck(x, z); }
  /** El jefe abre las compuertas cuando quiere. */
  open() { if (this.phase === 'dry') { this.phase = 'warn'; this.t = 0; } }
  /** Devuelve la fase en la que acaba de entrar, si cambió. Con la sala en calma, el agua se va. */
  step(dt: number, fight: boolean): TidePhase | undefined {
    this.t += dt; const p = this.phase;
    if (!fight && (p === 'warn' || p === 'dry')) { this.phase = 'dry'; this.t = 0; }
    else if (!fight && (p === 'rise' || p === 'high')) { this.phase = 'fall'; this.t = 0; }
    else if (this.t >= LAST[p] && (p !== 'dry' || this.auto)) { this.phase = NEXT[p]; this.t = 0; if (this.phase === 'high') this.count++; }
    const goal = this.phase === 'rise' || this.phase === 'high' ? 1 : 0; this.level = Math.max(0, Math.min(1, this.level + (goal > this.level ? dt / LAST.rise : -dt / LAST.fall)));
    return this.phase !== p ? this.phase : undefined;
  }
}
/** Agua que ya estaba: no sube ni baja hasta que la sala queda en calma, y entonces se va. */
export class Pool extends Tide {
  private gone = false;
  constructor(decks: Deck[], side: 1 | -1) { super(decks, side, false); this.phase = 'high'; this.level = 1; this.count = 9; }
  drain() { this.gone = true; }
  override step(dt: number): TidePhase | undefined { return this.gone ? super.step(dt, false) : undefined; }
}
/** Cuatro formas de sala: tarimas a salvo y puntales que estorban, como [x, z, medio ancho, medio fondo]. */
export const MINE_ROOMS: { decks: [number, number, number, number][]; posts: [number, number][] }[] = [
  { decks: [[0, 0, 2.2, 1.7]], posts: [[-3.6, -3.4], [3.6, -3.4], [-3.6, 3.4], [3.6, 3.4]] },
  { decks: [[-3.9, 0, 1.5, 2.4], [3.9, 0, 1.5, 2.4]], posts: [[0, -2.6], [0, 2.6]] },
  { decks: [[0, -0.5, 1.3, 4]], posts: [[-3.4, -1.5], [3.4, 1.5]] },
  { decks: [[-3.2, -3.4, 1.8, 1.6], [3.2, 2.8, 1.8, 1.6]], posts: [[3, -3], [-3, 2.6]] },
];
export const BOSS_DECKS: [number, number, number, number][] = [[-4.4, -4.6, 1.7, 1.5], [4.4, -4.6, 1.7, 1.5], [-4.4, 3.6, 1.7, 1.5], [4.4, 3.6, 1.7, 1.5]];

/** El prólogo enseña haciendo: cada paso acaba cuando el jugador hace lo que se le pide, y ninguno puede bloquear la partida. */
import type { Tx } from './data';
import type { Room } from './room';

export type Step = 'move' | 'dodge' | 'fight' | 'chest' | 'load' | 'home' | 'done';
/** `k`: la frase para quien juega con teclado. */
export const COACH: Record<Exclude<Step, 'done'>, { t: Tx; k?: Tx; press?: string }> = {
  move: { t: ['Arrastra el dedo para andar', 'Drag your finger to walk'], k: ['Camina con W, A, S, D', 'Walk with W, A, S, D'] },
  dodge: { t: ['¡Sal del círculo rojo!', 'Get out of the red circle!'], press: 'dodge' },
  fight: { t: ['Acércate: atacas solo', 'Get close: you attack automatically'] },
  chest: { t: ['Abre el cofre', 'Open the chest'] },
  load: { t: ['Pesan. Suelta unas pocas', 'They are heavy. Drop a few'], press: 'drop' },
  home: { t: ['Sal por la luz', 'Leave through the light'] },
};
export class Lesson {
  step: Step = 'move'; t = 0; tries = 0; private x: number; private z: number; private hp = 0; private zone = 0;
  constructor(readonly room: Room) { room.hold = true; this.x = room.hero.x; this.z = room.hero.z; }
  private to(s: Step) { this.step = s; this.t = 0; if (s === 'fight') this.room.hold = false; }
  /** Avanza y dice si el paso ha cambiado. */
  update(dt: number): boolean {
    const r = this.room, h = r.hero, was = this.step; this.t += dt;
    // Quien ya pelea o ya ha limpiado la sala no necesita los pasos anteriores.
    if (r.cleared && ['move', 'dodge', 'fight'].includes(this.step)) this.to('chest');
    switch (this.step) {
      case 'move': if (Math.hypot(h.x - this.x, h.z - this.z) > 1.8) { this.to('dodge'); this.warn(); } break;
      case 'dodge':
        if (r.zones.some(z => z.id === this.zone)) break;
        // Si le da, se repite una vez más despacio; luego se sigue igual.
        if (h.hp < this.hp && ++this.tries < 2) { this.t = 0; this.warn(); } else this.to('fight');
        break;
      case 'chest': if (r.uses.every(u => u.kind !== 'chest' || u.used)) this.to('load'); break;
      case 'load': if (this.t > 1.5 && r.burden < 2 && !r.picks.some(p => p.kind === 'coin' && !p.lure) || this.t > 14) this.to('home'); break;
      default: break;
    }
    return was !== this.step;
  }
  private warn() { const h = this.room.hero; this.hp = h.hp; this.room.zone(h.x, h.z, 1.7, 1.9 + this.tries * 0.5, 9, -1); this.zone = this.room.zones.at(-1)!.id; }
}

/** Lecciones de las primeras expediciones: como mucho una cosa nueva por sala, y solo cuando hace falta. Lo aprendido se anota en la partida. */
import type { Tx } from './data';
import { SKILLS, type SkillId } from './hero';
import { kit, slotOpen } from './memorias';
import { classOf, type Profile } from './profile';
import type { Ev, Room } from './room';
import { ULTS } from './talents';

export type Tip = 'skill' | 'skill2' | 'skill3' | 'potion' | 'drop' | 'ult';
export const TIPS_ALL: Tip[] = ['potion', 'ult', 'skill', 'drop', 'skill2', 'skill3'];
const NEED: Record<Tip | 'equip', number> = { skill: 2, skill2: 2, skill3: 2, potion: 1, drop: 1, ult: 1, equip: 1 }, SLOT = { skill: 0, skill2: 1, skill3: 2 } as const, BORED = 12;
/** `learn`: 1, aprendiendo; 2, ya sabe. Las partidas con expediciones hechas empiezan sabiendo. */
export const learning = (p: Profile) => (p.flags.learn ??= p.runs > 0 || p.flags.bossKills ? 2 : 1) === 1;
export const knows = (p: Profile, k: Tip | 'equip') => !learning(p) || (p.flags['ya_' + k] ?? 0) >= NEED[k];
/** Lo que dura el momento de recordar algo, en segundos. */
export const MOMENT = 1.2;
/** Un botón no enseñado no se ve, y su tecla tampoco hace nada: llegan juntos. Soltar monedas ya lo enseña el prólogo. */
export const shown = (p: Profile, k: Tip) => !learning(p) || !!p.flags['ver_' + k] || knows(p, k) || k === 'drop' && !!p.flags.intro;
/** Lo que se guarda aunque se recargue a mitad de sala. */
export const lessons = (p: Profile) => Object.fromEntries(Object.entries(p.flags).filter(([k]) => k === 'learn' || /^(ya|ver)_/.test(k)));
export function knowAll(p: Profile) { p.flags.learn = 2; }
export function again(p: Profile) { for (const k of Object.keys(lessons(p))) delete p.flags[k]; p.flags.learn = 1; }

/** A qué distancia viene a cuento cada habilidad. Una nueva sin su número no compila. */
export const REACH: Record<SkillId, number> = { spin: 2.8, charge: 5, ward: 4, meteor: 8, nova: 3.2, blink: 3, volley: 7, trap: 4, leap: 7, rift: 6, hook: 7, howl: 5, chime: 9, wisp: 4, roots: 8, embers: 3.5, stillhour: 6, tether: 8, disc: 6, fade: 6, flock: 6 };
export class Tutor {
  tip?: Tip; /** Recién recordado: espera a que se diga. */ born: Tip[] = []; private rest = 0; /** Segundos que otra ayuda sigue en pantalla: una cada vez. */ wait = 0; private used = false; private t = 0; private on = false;
  constructor(readonly room: Room, readonly p: Profile, private readonly keep: () => void = () => {}) { if (room.type === 'boss' && learning(p)) this.show(...TIPS_ALL.filter(k => k !== 'skill3' || this.open(2))); }
  private open(k: number) { return slotOpen(this.p, k); }
  private show(...all: Tip[]) { let some = false; for (const k of all) if (!this.p.flags['ver_' + k]) { if (!shown(this.p, k)) this.born.push(k); this.p.flags['ver_' + k] = 1; some = true; } if (some) this.keep(); }
  /** Quien lo usa, lo aprende: también con la tecla, antes de que se le enseñe. */
  saw(e: Ev) {
    const p = this.p; if (!learning(p) || this.room.run?.prologue) return; let k: Tip | undefined;
    if (e.t === 'potion') k = 'potion'; else if (e.t === 'ult') k = 'ult'; else if (e.t === 'spill' && this.room.burden < 2 && this.room.hero.state !== 'dead') k = 'drop';
    else if (e.t === 'cast') { const n = kit(p).indexOf(e.id); if (n >= 0 && this.near(e.id === 'ward' ? 4 : this.far(n)) > 0) k = (['skill', 'skill2', 'skill3'] as const)[n]; }
    if (!k) return; const had = knows(p, k); p.flags['ya_' + k] = Math.min(NEED[k], (p.flags['ya_' + k] ?? 0) + 1); this.show(k); if (!had) this.keep();
  }
  private far(k: number) { return REACH[kit(this.p)[k]]; }
  private near(r: number) { const h = this.room.hero; return this.room.enemies.filter(e => e.state !== 'dead' && e.state !== 'spawn' && Math.hypot(e.x - h.x, e.z - h.z) < r + 0.5).length; }
  /** ¿Viene a cuento ahora mismo? `first`: para empezar se pide más que para seguir. */
  private fits(k: Tip, first: boolean) {
    const r = this.room, h = r.hero; if (r.cleared || h.state === 'dead') return false;
    if (k === 'potion') return this.p.potions > 0 && h.hp < r.st.maxHp * (first ? 0.5 : 0.9);
    if (k === 'ult') return h.ult >= 100 && this.near(first ? 5 : 8) > 0;
    // En una sala limpia el mismo botón deja toda la bolsa: por eso se enseña en plena sala, sin nadie encima.
    if (k === 'drop') return r.burden === 2 && this.near(first ? 3.5 : 1.5) === 0;
    const n = SLOT[k]; return this.open(n) && h.skillCd[n] <= 0 && this.near(first ? this.far(n) : 9) >= (first && k === 'skill' ? 3 : first ? 2 : 1);
  }
  private next(k: Tip) { return k === 'skill2' ? knows(this.p, 'skill') : k === 'skill3' ? knows(this.p, 'skill2') : true; }
  /** Cuándo se recuerda. La definitiva, nada más llenarse; soltar, con la primera carga que pesa. */
  private due(k: Tip) { const r = this.room; return k === 'ult' ? r.hero.ult >= 100 && r.hero.state !== 'dead' : k === 'drop' ? r.burden > 0 : this.fits(k, true); }
  update(dt: number) {
    const p = this.p, r = this.room; if (!learning(p) || !r.run || r.run.prologue || r.type === 'boss') { this.tip = undefined; return; }
    if (this.tip && knows(p, this.tip)) this.tip = undefined;
    // El botón nace en cuanto hace falta, de uno en uno y nunca con un golpe encima; la frase que lo explica sí es una por sala.
    this.rest = Math.max(0, this.rest - dt); if (!this.rest && !r.threat) { const k = TIPS_ALL.find(k => !shown(p, k) && this.next(k) && this.due(k)); if (k) { this.show(k); this.rest = MOMENT; } }
    this.wait = Math.max(0, this.wait - dt); if (!this.tip && !this.used && !this.wait) { const k = TIPS_ALL.find(k => shown(p, k) && !knows(p, k) && this.next(k) && this.fits(k, true)); if (k) { this.tip = k; this.used = true; this.t = 0; this.show(k); } }
    // Si no se le hace caso, la frase se retira y el botón se queda.
    this.on = !!this.tip && this.t < BORED && this.fits(this.tip, false); if (this.on) this.t += dt;
  }
  /** Lo que se dice ahora, si se dice algo. */
  get say(): { text: Tx; press: Tip } | undefined {
    const k = this.tip; if (!k || !this.on) return; const p = this.p, u = ULTS[classOf(p)].name;
    if (k === 'potion') return { press: k, text: ['Bebe una poción', 'Drink a potion'] }; if (k === 'drop') return { press: k, text: ['Suelta monedas para correr', 'Drop coins to run'] };
    if (k === 'ult') return { press: k, text: [`¡Lanza ${u[0]}!`, `Cast ${u[1]}!`] }; const n = SKILLS[kit(p)[SLOT[k]]].name; return { press: k, text: k === 'skill' ? [`Usa ${n[0]}`, `Use ${n[1]}`] : [`Prueba ${n[0]}`, `Try ${n[1]}`] };
  }
}

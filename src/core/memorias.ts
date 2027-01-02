/** Memorias: habilidades que viven dentro de un objeto y se acaban aprendiendo.
 *  `p.skills` guarda solo las tres de clase; las Memorias van encima, en `flags`. Así, al quitarse el objeto asoma sola la de debajo, cambiar de clase no toca nada y una versión anterior del juego conserva lo que no conoce. */
import { BASES, SLOTS, baseOf, type Base, type Tx } from './data';
import { SKILLS, type ClassId, type MemId, type SkillId } from './hero';
import { classOf, setSkill, skillOpen, type Item, type Profile } from './profile';

export interface Memory { cls: ClassId; /** Nivel que pide para aprenderla. */ level: number; /** Nada la delata hasta que se descubre: se consigue con una hazaña, no al ponerse el objeto. */ hidden?: boolean }
export const MEMORIES: Record<MemId, Memory> = {
  rift: { cls: 'warrior', level: 8 }, hook: { cls: 'warrior', level: 11 }, howl: { cls: 'warrior', level: 5 }, chime: { cls: 'warrior', level: 9, hidden: true },
  wisp: { cls: 'mage', level: 8 }, roots: { cls: 'mage', level: 6 }, embers: { cls: 'mage', level: 5 }, stillhour: { cls: 'mage', level: 10, hidden: true },
  tether: { cls: 'hunter', level: 8 }, disc: { cls: 'hunter', level: 9 }, fade: { cls: 'hunter', level: 5 }, flock: { cls: 'hunter', level: 10, hidden: true },
};
export const MEMS = Object.keys(MEMORIES) as MemId[];
export const isMem = (s: SkillId): s is MemId => s in MEMORIES;
/** Lo que se pide para quedársela. */
export const ASK = { hits: 40, elites: 3, bosses: 1, plus: 3 };
type Count = 'hits' | 'elites' | 'bosses' | 'plus' | 'at';
const KEY = (id: MemId, c: Count) => `mem_${id}_${c}`;
const get = (p: Profile, id: MemId, c: Count) => p.flags[KEY(id, c)] ?? 0;

export type Known = 'hidden' | 'borrowed' | 'learned';
export const known = (p: Profile, id: MemId): Known => (['hidden', 'borrowed', 'learned'] as const)[Math.min(2, p.flags['mem_' + id] ?? 0)];
/** Lo que se lleva puesto y la enseña. */
export const teacher = (p: Profile, id: MemId): Item | undefined => SLOTS.map(s => p.gear[s]).find(i => i && baseOf(i.base)?.memory === id);
/** Se puede usar: aprendida, o prestada con el objeto puesto. Siempre de la clase. */
export const usable = (p: Profile, id: MemId) => MEMORIES[id].cls === classOf(p) && (known(p, id) === 'learned' || known(p, id) === 'borrowed' && !!teacher(p, id));
/** Las descubiertas por la clase de ahora: las demás ni se nombran. */
export const recalled = (p: Profile) => MEMS.filter(id => MEMORIES[id].cls === classOf(p) && known(p, id) !== 'hidden');
/** Cuántas se han recordado entre todas las clases. */
export const anyRecalled = (p: Profile) => MEMS.some(id => known(p, id) !== 'hidden');

/** Las de cada clase, con sus claves ya escritas: `kit` se pregunta en cada fotograma. */
const MINE = MEMS.reduce((o, id) => { (o[MEMORIES[id].cls] ??= []).push({ id, mem: 'mem_' + id, at: KEY(id, 'at') }); return o; }, {} as Record<ClassId, { id: MemId; mem: string; at: string }[]>);
/** Las tres que se llevan de verdad en los botones: la Memoria si se puede usar; si no, la de clase que hay debajo. */
export function kit(p: Profile): readonly SkillId[] {
  let out: SkillId[] | undefined; const f = p.flags;
  for (const m of MINE[classOf(p)]) { const at = f[m.at]; if (at && f[m.mem] && slotOpen(p, at - 1) && usable(p, m.id)) (out ??= [...p.skills])[at - 1] = m.id; }
  return out ?? p.skills;
}
/** El tercer hueco se abre con su nivel, lleve lo que lleve. */
export const slotOpen = (p: Profile, k: number) => skillOpen(p, p.skills[k]);
/** Dónde está una Memoria, o −1. */
export const slotOf = (p: Profile, id: MemId) => kit(p).indexOf(id);
/** Pone una Memoria en un hueco. Cada una ocupa uno, y cada hueco lleva una de esta clase. */
export function place(p: Profile, id: MemId, slot: 0 | 1 | 2) {
  if (!usable(p, id) || !slotOpen(p, slot)) return false;
  for (const o of MEMS) if (MEMORIES[o].cls === MEMORIES[id].cls && get(p, o, 'at') === slot + 1) delete p.flags[KEY(o, 'at')];
  p.flags[KEY(id, 'at')] = slot + 1; return true;
}
/** Deja ver la de clase que hay debajo de un hueco. */
export function uncover(p: Profile, slot: number) { for (const o of MEMS) if (MEMORIES[o].cls === classOf(p) && get(p, o, 'at') === slot + 1) delete p.flags[KEY(o, 'at')]; }

export interface Need { name: Tx; have: number; of: number; done: boolean }
/** Los tres requisitos, con su barra. El segundo vale con élites o con un jefe; el tercero pide la mejora y el nivel. */
export function needsOf(p: Profile, id: MemId): Need[] {
  const hits = Math.min(ASK.hits, get(p, id, 'hits')), el = Math.min(ASK.elites, get(p, id, 'elites')), boss = get(p, id, 'bosses') >= ASK.bosses, plus = Math.min(ASK.plus, get(p, id, 'plus')), lv = MEMORIES[id].level, tall = p.level >= lv;
  return [
    { name: ['Usarla con acierto', 'Land it'], have: hits, of: ASK.hits, done: hits >= ASK.hits },
    { name: boss ? ['Jefe vencido con ella', 'Boss beaten with it'] : ['Salas de élite con ella, o 1 jefe', 'Elite rooms with it, or 1 boss'], have: boss ? 1 : el, of: boss ? 1 : ASK.elites, done: boss || el >= ASK.elites },
    { name: tall ? [`Objeto mejorado a +${ASK.plus}`, `Item upgraded to +${ASK.plus}`] : [`Objeto a +${ASK.plus} y nivel ${lv}`, `Item at +${ASK.plus} and level ${lv}`], have: plus, of: ASK.plus, done: plus >= ASK.plus && tall },
  ];
}
export const ready = (p: Profile, id: MemId) => needsOf(p, id).every(n => n.done);

/** Repasa lo puesto: descubre lo que se ve a simple vista, apunta la mejora y da por aprendido lo cumplido. Se puede llamar las veces que haga falta: cada cosa se cuenta una vez. */
export function remember(p: Profile): { found: MemId[]; learned: MemId[] } {
  const found: MemId[] = [], learned: MemId[] = []; if (!p.hero) return { found, learned };
  for (const id of MEMS) {
    if (MEMORIES[id].cls !== classOf(p)) continue; const i = teacher(p, id);
    if (i && !MEMORIES[id].hidden && known(p, id) === 'hidden') { p.flags['mem_' + id] = 1; found.push(id); }
    if (known(p, id) !== 'borrowed') continue; if (i && i.plus > get(p, id, 'plus')) p.flags[KEY(id, 'plus')] = i.plus;
    if (ready(p, id)) { p.flags['mem_' + id] = 2; learned.push(id); }
  }
  return { found, learned };
}
/** La hazaña que despierta una escondida. Solo cuenta con su objeto puesto y en su clase. */
export function awaken(p: Profile, id: MemId) { if (!MEMORIES[id].hidden || known(p, id) !== 'hidden' || MEMORIES[id].cls !== classOf(p) || !teacher(p, id)) return false; p.flags['mem_' + id] = 1; return true; }
/** Apunta un acierto, una sala de élite o un jefe. Solo avanza lo que se lleva en un botón y aún no se sabe. */
export function progress(p: Profile, what: 'hits' | 'elites' | 'bosses', only?: MemId) { for (const id of kit(p)) if (isMem(id) && known(p, id) === 'borrowed' && (!only || id === only)) p.flags[KEY(id, what)] = Math.min(99, get(p, id, what) + 1); }

/** Las que esperan a que se elija su botón. */
export const unplaced = (p: Profile) => recalled(p).filter(id => usable(p, id) && !p.flags[`mem_${id}_asked`]);
export const asked = (p: Profile, id: MemId) => { p.flags[`mem_${id}_asked`] = 1; };

/** Qué decir en la ficha de un objeto: nada a quien no le enseña nada, y nada tampoco de una escondida. */
export function teaches(p: Profile, b: Base): { id?: MemId; text: Tx } | undefined {
  const id = b.memory; if (!id || MEMORIES[id].cls !== classOf(p)) return; if (known(p, id) === 'hidden') return MEMORIES[id].hidden ? undefined : { text: ['Guarda una memoria', 'Holds a memory'] };
  const n = SKILLS[id].name, own = known(p, id) === 'learned'; return { id, text: own ? [`${n[0]}: ya es tuya`, `${n[1]}: already yours`] : [`Enseña: ${n[0]}`, `Teaches: ${n[1]}`] };
}
/** El objeto corriente que la guarda; las legendarias hechas con él también la enseñan. */
export const holder = (id: MemId) => BASES.find(b => b.memory === id)!;
const LA: readonly MemId[] = ['hook', 'howl', 'chime', 'roots', 'embers', 'fade', 'flock'];
/** «el Pico de veta», «la Vara viva»: para meterlo en una frase. */
export const theItem = (id: MemId): Tx => { const n = holder(id).name; return [`${id === 'disc' ? 'los' : LA.includes(id) ? 'la' : 'el'} ${n[0]}`, `the ${n[1]}`]; };
/** Por qué no se puede poner en un botón, o nada si se puede. */
export function barred(p: Profile, id: MemId): Tx | undefined { if (usable(p, id)) return; const n = theItem(id); return [`Ponte ${n[0]} o termina de aprenderla`, `Wear ${n[1]} or finish learning it`]; }
/** ¿Queda algo por recordar en esta clase? Ni cuántas ni cuáles. */
export const strays = (p: Profile) => MEMS.some(id => MEMORIES[id].cls === classOf(p) && known(p, id) === 'hidden');
/** Elige una habilidad de clase para un botón; si lo tapaba una Memoria, se aparta. */
export function choose(p: Profile, slot: 0 | 1 | 2, s: SkillId) { setSkill(p, slot, s); uncover(p, slot); }

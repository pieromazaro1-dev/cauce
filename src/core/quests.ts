import type { Tx } from './data';
import { makeItem, type Item, type Profile } from './profile';
import { Rng } from './rng';

export interface Quest { id: string; from: Tx; text: Tx; reward: Tx; have: (p: Profile) => number; need: number; give: (p: Profile) => Item | void }
const f = (p: Profile, k: string) => p.flags[k] ?? 0;
export const QUESTS: Quest[] = [
  { id: 'ferran', from: ['Tomo', 'Tomo'], text: ['Encuentra en la cripta a quien tararea', 'Find the one who hums in the crypt'], reward: ['Hablar con Tomo', 'Talk to Tomo'], need: 1, have: p => f(p, 'metFerran'), give: () => {} },
  { id: 'iron', from: ['Brasa', 'Brasa'], text: ['Trae hierro a la aldea', 'Bring iron to the village'], reward: ['Un arma épica', 'An epic weapon'], need: 6, have: p => f(p, 'iron'), give: p => { let i: Item; const r = new Rng(p.nextUid * 7 + 1); do i = makeItem(p, r, 0, 2); while (i.rarity > 2 || !['sword', 'greatsword', 'axe'].includes(i.base)); p.bag.push(i); return i; } },
  { id: 'names', from: ['Ágata', 'Agata'], text: ['Devuelve nombres perdidos', 'Bring lost names home'], reward: ['25 monedas y 4 de hierro', '25 coins and 4 iron'], need: 2, have: p => p.names.length, give: p => { p.bank += 25; p.iron += 4; } },
  { id: 'boss', from: ['Valdehondo', 'Valdehondo'], text: ['Derrota al jefe de la Cripta', 'Defeat the Crypt boss'], reward: ['Hablar con todos', 'Talk to everyone'], need: 1, have: p => f(p, 'bossKills'), give: () => {} },
];
export const questDone = (p: Profile, q: Quest) => !!p.flags['q_' + q.id];
/** Entrega lo conseguido y dice qué misiones se acaban de cumplir. */
export function claim(p: Profile) { return QUESTS.filter(q => !questDone(p, q) && q.have(p) >= q.need).map(q => { p.flags['q_' + q.id] = 1; return { q, item: q.give(p) || undefined }; }); }

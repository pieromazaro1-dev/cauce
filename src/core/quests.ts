import { ENEMIES, baseOf, type EnemyKind, type Tx } from './data';
import { makeItem, type Item, type Profile } from './profile';
import { Rng } from './rng';
import { COURT, DEEP, NEWS, ZONES, pages } from './run';

export interface Quest { id: string; from: Tx; text: Tx; reward: Tx; have: (p: Profile) => number; need: number; give: (p: Profile) => Item | void;
  /** Se enseña solo cuando toca, para no contar de más. */
  when?: (p: Profile) => boolean }
const f = (p: Profile, k: string) => p.flags[k] ?? 0;
export const QUESTS: Quest[] = [
  { id: 'ferran', from: ['Tomo', 'Tomo'], text: ['Encuentra en la cripta a quien tararea', 'Find the one who hums in the crypt'], reward: ['Hablar con Tomo', 'Talk to Tomo'], need: 1, have: p => f(p, 'metFerran'), give: () => {} },
  { id: 'iron', from: ['Brasa', 'Brasa'], text: ['Trae hierro a la aldea', 'Bring iron to the village'], reward: ['Un arma épica', 'An epic weapon'], need: 6, have: p => f(p, 'iron'), give: p => { let i: Item; const r = new Rng(p.nextUid * 7 + 1); do i = makeItem(p, r, 0, 2); while (i.rarity > 2 || baseOf(i.base).slot !== 'weapon'); i.need = Math.min(i.need!, p.level); p.bag.push(i); return i; } },
  { id: 'names', from: ['Ágata', 'Agata'], text: ['Devuelve nombres perdidos', 'Bring lost names home'], reward: ['25 monedas y 4 de hierro', '25 coins and 4 iron'], need: 2, have: p => p.names.length, give: p => { p.bank += 25; p.iron += 4; } },
  { id: 'boss', from: ['Valdehondo', 'Valdehondo'], text: ['Derrota al jefe de la Cripta', 'Defeat the Crypt boss'], reward: ['Hablar con todos', 'Talk to everyone'], need: 1, have: p => f(p, 'bossKills'), give: () => {} },
  { id: 'lope', from: ['Tomo', 'Tomo'], text: ['Busca en las Minas a quien golpea la roca', 'Find the one who knocks on rock in the Mines'], reward: ['20 monedas y 4 de hierro', '20 coins and 4 iron'], need: 1, have: p => f(p, 'metLope'), give: p => { p.bank += 20; p.iron += 4; } },
  { id: 'foreman', from: ['Ágata', 'Agata'], text: ['Derrota al Capataz y trae la segunda hoja', 'Defeat the Foreman and bring the second page'], reward: ['3 de plata ahogada', '3 drowned silver'], need: 1, have: p => f(p, 'mineKills'), give: p => { p.silver += 3; } },
  { id: 'guards', when: p => ZONES.palace.open(p), from: ['Brasa', 'Brasa'], text: ['Vence a cinco Alabarderos: llevan mi acero', 'Beat five Halberdiers: they carry my steel'], reward: ['4 de plata ahogada y 6 de hierro', '4 drowned silver and 6 iron'], need: 5, have: p => p.slain.halberdier ?? 0, give: p => { p.silver += 4; p.iron += 6; } },
  { id: 'clerk', when: p => ZONES.palace.open(p), from: ['Ágata', 'Agata'], text: ['Averigua quién tiene la luz encendida en el Palacio', 'Find out who keeps a light on in the Palace'], reward: ['30 monedas', '30 coins'], need: 1, have: p => f(p, 'metClerk'), give: p => { p.bank += 30; } },
  { id: 'king', when: p => ZONES.palace.open(p), from: ['Ágata', 'Agata'], text: ['Derrota al Rey y lee la tercera hoja', 'Defeat the King and read the third page'], reward: ['El final de la historia', 'The end of the story'], need: 1, have: p => f(p, 'kingKills'), give: () => {} },
  { id: 'pages', when: p => !!p.flags.metClerk || pages(p) > 0, from: ['El Cobrador', 'The Collector'], text: ['Páginas arrancadas, tras los muros agrietados de cada zona', 'Torn pages, behind the cracked walls of each zone'], reward: ['Otra forma de terminar', 'Another way to end'], need: 3, have: pages, give: () => {} },
];
/** Encargos que se renuevan. Cuentan desde que se aceptan y nunca se acaban. */
export interface Bounty { text: Tx; reward: Tx; have: number; need: number; coins: number; silver: number }
const TOLD = [['minion', 12], ['guard', 5], ['stalker', 6], ['mage', 4]] as const;
export function bounty(p: Profile): Bounty | null {
  if (!p.flags.bossKills) return null;
  const n = f(p, 'bounties'), r = new Rng(n * 131 + 17), all: [EnemyKind, number][] = [...TOLD.map(([k, c]): [EnemyKind, number] => [k, c]), ...NEWS.filter(k => p.slain[k]).map((k): [EnemyKind, number] => [k, 3]), ...(ZONES.mines.open(p) ? DEEP : []).filter(k => p.slain[k]).map((k): [EnemyKind, number] => [k, 4]), ...(ZONES.palace.open(p) ? COURT : []).filter(k => p.slain[k]).map((k): [EnemyKind, number] => [k, 4])];
  // Se guarda al enemigo elegido: la lista crece y el encargo en marcha no puede cambiar.
  if (p.flags.bountyFor === undefined) { const [kind] = all[r.int(all.length)]; p.flags.bountyFor = KINDS.indexOf(kind); p.flags.bountyFrom = p.slain[kind] ?? 0; }
  const kind = KINDS[p.flags.bountyFor], need = all.find(a => a[0] === kind)?.[1] ?? 4, tier = 1 + +ZONES.mines.open(p) + +ZONES.palace.open(p), coins = 14 + tier * 8, silver = tier > 1 ? 1 : 0;
  return { text: [`Vence a ${need}: ${ENEMIES[kind].name[0]}`, `Beat ${need}: ${ENEMIES[kind].name[1]}`], reward: [`${coins} monedas${silver ? ' y 1 de plata ahogada' : ''}`, `${coins} coins${silver ? ' and 1 drowned silver' : ''}`], have: Math.min(need, (p.slain[kind] ?? 0) - f(p, 'bountyFrom')), need, coins, silver };
}
/** El orden se guarda en la partida: añadir al final. */
const KINDS: EnemyKind[] = ['minion', 'guard', 'stalker', 'mage', 'archer', 'ringer', 'digger', 'colossus', 'miner', 'drowned', 'snuffer', 'halberdier', 'herald', 'thief'];
export function claimBounty(p: Profile): Bounty | null {
  const b = bounty(p); if (!b || b.have < b.need) return null;
  p.bank += b.coins; p.silver += b.silver; p.flags.bounties = f(p, 'bounties') + 1; delete p.flags.bountyFor; delete p.flags.bountyFrom; bounty(p); return b;
}
export const questDone = (p: Profile, q: Quest) => !!p.flags['q_' + q.id];
/** Entrega lo conseguido y dice qué misiones se acaban de cumplir. */
export function claim(p: Profile) { return QUESTS.filter(q => !questDone(p, q) && q.have(p) >= q.need).map(q => { p.flags['q_' + q.id] = 1; return { q, item: q.give(p) || undefined }; }); }

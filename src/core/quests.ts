import { addRep } from './growth';
import { ENEMIES, baseOf, type EnemyKind, type Tx } from './data';
import { makeItem, type Building, type Item, type Profile } from './profile';
import type { Who } from './story';
import { Rng } from './rng';
import { COURT, DEEP, NEWS, ZONES, GROVE, STONE, type ZoneId, pages } from './run';

export interface Quest { id: string; from: Tx; text: Tx; reward: Tx; have: (p: Profile) => number; need: number; give: (p: Profile) => Item | void;
  /** Adónde lleva la flecha: una zona, una persona de la aldea o una obra. */
  at: { zone: ZoneId } | { who: Who } | { site: Building };
  /** Misión principal: la historia avanza con ella. */
  main?: boolean;
  /** Se enseña solo cuando toca, para no contar de más. */
  when?: (p: Profile) => boolean }
const f = (p: Profile, k: string) => p.flags[k] ?? 0;
export const QUESTS: Quest[] = [
  { id: 'boss', at: { zone: 'crypt' }, main: true, from: ['Valdehondo', 'Valdehondo'], text: ['Derrota al jefe de la Cripta', 'Defeat the Crypt boss'], reward: ['Hablar con todos', 'Talk to everyone'], need: 1, have: p => f(p, 'bossKills'), give: () => {} },
  { id: 'matron', at: { zone: 'forest' }, main: true, when: p => ZONES.forest.open(p), from: ['Ágata', 'Agata'], text: ['Cruza el Bosque y vence a la Madre Zarza', 'Cross the Wood and beat the Bramble Mother'], reward: ['30 monedas y 3 de esencia. Abre las Ruinas', '30 coins and 3 essence. Opens the Ruins'], need: 1, have: p => f(p, 'forestKills'), give: p => { p.bank += 30; p.essence += 3; } },
  { id: 'archivist', at: { zone: 'ruins' }, main: true, when: p => ZONES.ruins.open(p), from: ['Ágata', 'Agata'], text: ['Encuentra la segunda hoja en las Ruinas del Archivo', 'Find the second page in the Archive Ruins'], reward: ['40 monedas y 4 de esencia. Abre el Palacio', '40 coins and 4 essence. Opens the Palace'], need: 1, have: p => f(p, 'ruinKills'), give: p => { p.bank += 40; p.essence += 4; } },
  { id: 'king', at: { zone: 'palace' }, main: true, when: p => ZONES.palace.open(p), from: ['Ágata', 'Agata'], text: ['Derrota al Rey y lee la tercera hoja', 'Defeat the King and read the third page'], reward: ['El final de la historia', 'The end of the story'], need: 1, have: p => f(p, 'kingKills'), give: () => {} },
  { id: 'ferran', at: { zone: 'crypt' }, from: ['Tomo', 'Tomo'], text: ['Encuentra en la cripta a quien tararea', 'Find the one who hums in the crypt'], reward: ['Hablar con Tomo', 'Talk to Tomo'], need: 1, have: p => f(p, 'metFerran'), give: () => {} },
  { id: 'iron', at: { zone: 'crypt' }, from: ['Brasa', 'Brasa'], text: ['Trae hierro a la aldea', 'Bring iron to the village'], reward: ['Un arma épica', 'An epic weapon'], need: 6, have: p => f(p, 'iron'), give: p => { let i: Item; const r = new Rng(p.nextUid * 7 + 1); do i = makeItem(p, r, 0, 2); while (i.rarity > 2 || baseOf(i.base).slot !== 'weapon'); i.need = Math.min(i.need!, p.level); p.bag.push(i); return i; } },
  { id: 'names', at: { zone: 'crypt' }, from: ['Ágata', 'Agata'], text: ['Devuelve nombres perdidos', 'Bring lost names home'], reward: ['25 monedas y 4 de hierro', '25 coins and 4 iron'], need: 2, have: p => p.names.length, give: p => { p.bank += 25; p.iron += 4; } },
  { id: 'iria', at: { zone: 'forest' }, when: p => ZONES.forest.open(p), from: ['Olmo', 'Olmo'], text: ['Busca en el Bosque a la guía que nunca volvió', 'Look in the Wood for the guide who never came back'], reward: ['20 monedas y 4 retales. Podrás levantar la torre', '20 coins and 4 cloth. You can raise the tower'], need: 1, have: p => f(p, 'metIria'), give: p => { p.bank += 20; p.cloth += 4; } },
  { id: 'cuts', at: { zone: 'forest' }, when: p => ZONES.forest.open(p), from: ['Ágata', 'Agata'], text: ['Corta zarzas: su savia cura', 'Cut brambles: their sap heals'], reward: ['Una poción y 6 retales', 'A potion and 6 cloth'], need: 20, have: p => f(p, 'cuts'), give: p => { p.potions = Math.min(4, p.potions + 1); p.cloth += 6; } },
  { id: 'crash', at: { zone: 'forest' }, when: p => ZONES.forest.open(p), from: ['Brasa', 'Brasa'], text: ['Haz que el Ciervo hueco se estrelle contra un tronco', 'Make the Hollow Stag crash into a trunk'], reward: ['8 de hierro', '8 iron'], need: 3, have: p => f(p, 'crash'), give: p => { p.iron += 8; } },
  { id: 'tower', at: { site: 'tower' }, when: p => !!p.flags.metIria, from: ['Iria', 'Iria'], text: ['Reconstruye la torre de vigía', 'Rebuild the watchtower'], reward: ['Atajos y 2 de esencia', 'Shortcuts and 2 essence'], need: 1, have: p => p.build.tower, give: p => { p.essence += 2; } },
  { id: 'lope', when: p => ZONES.mines.open(p), at: { zone: 'mines' }, from: ['Tomo', 'Tomo'], text: ['Busca en las Minas a quien golpea la roca', 'Find the one who knocks on rock in the Mines'], reward: ['20 monedas y 4 de hierro', '20 coins and 4 iron'], need: 1, have: p => f(p, 'metLope'), give: p => { p.bank += 20; p.iron += 4; } },
  { id: 'foreman', when: p => ZONES.mines.open(p), at: { zone: 'mines' }, from: ['Tomo', 'Tomo'], text: ['Derrota al Capataz y apaga su silbato', 'Defeat the Foreman and silence his whistle'], reward: ['3 de plata ahogada', '3 drowned silver'], need: 1, have: p => f(p, 'mineKills'), give: p => { p.silver += 3; } },
  { id: 'teo', at: { zone: 'ruins' }, when: p => ZONES.ruins.open(p), from: ['Brasa', 'Brasa'], text: ['Alguien sigue tallando piedra en las Ruinas. Averigua quién', 'Someone still carves stone in the Ruins. Find out who'], reward: ['30 monedas y 2 de esencia. Podrás levantar la capilla', '30 coins and 2 essence. You can raise the chapel'], need: 1, have: p => f(p, 'metTeo'), give: p => { p.bank += 30; p.essence += 2; } },
  { id: 'chapel', at: { site: 'chapel' }, when: p => !!p.flags.metTeo, from: ['Teo', 'Teo'], text: ['Reconstruye la capilla', 'Rebuild the chapel'], reward: ['Un favor al salir y 40 monedas', 'A favour when you set out, and 40 coins'], need: 1, have: p => p.build.chapel, give: p => { p.bank += 40; } },
  { id: 'guards', at: { zone: 'palace' }, when: p => ZONES.palace.open(p), from: ['Brasa', 'Brasa'], text: ['Vence a cinco Alabarderos: llevan mi acero', 'Beat five Halberdiers: they carry my steel'], reward: ['4 de plata ahogada y 6 de hierro', '4 drowned silver and 6 iron'], need: 5, have: p => p.slain.halberdier ?? 0, give: p => { p.silver += 4; p.iron += 6; } },
  { id: 'clerk', at: { zone: 'palace' }, when: p => ZONES.palace.open(p), from: ['Ágata', 'Agata'], text: ['Averigua quién tiene la luz encendida en el Palacio', 'Find out who keeps a light on in the Palace'], reward: ['30 monedas', '30 coins'], need: 1, have: p => f(p, 'metClerk'), give: p => { p.bank += 30; } },
  { id: 'pages', at: { who: 'debt' }, when: p => !!p.flags.metClerk || pages(p) > 0, from: ['El Cobrador', 'The Collector'], text: ['Páginas arrancadas, tras los muros agrietados: hay una en cada zona', 'Torn pages, behind cracked walls: one in every zone'], reward: ['Otra forma de terminar', 'Another way to end'], need: 3, have: pages, give: () => {} },
];
/** Encargos que se renuevan. Cuentan desde que se aceptan y nunca se acaban. */
export interface Bounty { text: Tx; reward: Tx; have: number; need: number; coins: number; silver: number }
const TOLD = [['minion', 12], ['guard', 5], ['stalker', 6], ['mage', 4]] as const;
export function bounty(p: Profile): Bounty | null {
  if (!p.flags.bossKills) return null;
  const n = f(p, 'bounties'), r = new Rng(n * 131 + 17), all: [EnemyKind, number][] = [...TOLD.map(([k, c]): [EnemyKind, number] => [k, c]), ...NEWS.filter(k => p.slain[k]).map((k): [EnemyKind, number] => [k, 3]), ...(ZONES.mines.open(p) ? DEEP : []).filter(k => p.slain[k]).map((k): [EnemyKind, number] => [k, 4]), ...(ZONES.palace.open(p) ? COURT : []).filter(k => p.slain[k]).map((k): [EnemyKind, number] => [k, 4]), ...[...GROVE, ...STONE].filter(k => p.slain[k]).map((k): [EnemyKind, number] => [k, k === 'sprout' ? 12 : 4])];
  // Se guarda al enemigo elegido: la lista crece y el encargo en marcha no puede cambiar.
  if (p.flags.bountyFor === undefined) { const [kind] = all[r.int(all.length)]; p.flags.bountyFor = KINDS.indexOf(kind); p.flags.bountyFrom = p.slain[kind] ?? 0; }
  const kind = KINDS[p.flags.bountyFor], need = all.find(a => a[0] === kind)?.[1] ?? 4, tier = 1 + +ZONES.mines.open(p) + +ZONES.ruins.open(p) + +ZONES.palace.open(p), coins = 14 + tier * 8, silver = tier > 1 ? 1 : 0;
  return { text: [`Vence a ${need}: ${ENEMIES[kind].name[0]}`, `Beat ${need}: ${ENEMIES[kind].name[1]}`], reward: [`${coins} monedas${silver ? ' y 1 de plata ahogada' : ''}`, `${coins} coins${silver ? ' and 1 drowned silver' : ''}`], have: Math.min(need, (p.slain[kind] ?? 0) - f(p, 'bountyFrom')), need, coins, silver };
}
/** El orden se guarda en la partida: añadir al final. */
const KINDS: EnemyKind[] = ['minion', 'guard', 'stalker', 'mage', 'archer', 'ringer', 'digger', 'colossus', 'miner', 'drowned', 'snuffer', 'halberdier', 'herald', 'thief', 'sprout', 'wolf', 'spitter', 'stag', 'scarab', 'statue', 'discus', 'seer'];
export function claimBounty(p: Profile): Bounty | null {
  const b = bounty(p); if (!b || b.have < b.need) return null;
  p.bank += b.coins; p.silver += b.silver; addRep(p, 'hearth', 4); p.flags.bounties = f(p, 'bounties') + 1; delete p.flags.bountyFor; delete p.flags.bountyFrom; bounty(p); return b;
}
/** Misiones a la vista y sin entregar: primero la principal. */
export const openQuests = (p: Profile) => QUESTS.filter(q => !questDone(p, q) && (!q.when || q.when(p)));
/** La que señala la flecha: la elegida, o la principal en curso. */
export const tracked = (p: Profile) => { const all = openQuests(p), left = all.filter(q => q.have(p) < q.need); return left.find(q => q.id === p.track) ?? left[0] ?? all[0]; };
export const questDone = (p: Profile, q: Quest) => !!p.flags['q_' + q.id];
/** Entrega lo conseguido y dice qué misiones se acaban de cumplir. */
export function claim(p: Profile) { return QUESTS.filter(q => !questDone(p, q) && q.have(p) >= q.need).map(q => { p.flags['q_' + q.id] = 1; return { q, item: q.give(p) || undefined }; }); }

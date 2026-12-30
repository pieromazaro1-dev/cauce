import { LEGENDS, type Tx } from './data';
import type { Profile } from './profile';

/** Aspectos: colores de ropa que se ganan jugando. Solo cambian cómo te ves. Los seis primeros colores son los de siempre. */
export const PLAIN = 6;
export interface Look { color: string; trim: string; name: Tx; how: Tx; need: number; have: (p: Profile) => number }
const f = (k: string) => (p: Profile) => p.flags[k] ?? 0;
export const legendsFound = (p: Profile) => LEGENDS.filter(l => p.found.includes(l.id)).length;
/** El orden se guarda en la partida: añadir al final. */
export const LOOKS: Look[] = [
  { color: '#ece6d6', trim: '#d9a640', name: ['Harina', 'Flour'], how: ['Vence a un jefe de la Cripta', 'Beat a Crypt boss'], need: 1, have: f('bossKills') },
  { color: '#23202f', trim: '#c9d2e6', name: ['Luto', 'Mourning'], how: ['Cae 10 veces y vuelve a levantarte', 'Fall 10 times and get back up'], need: 10, have: p => p.deaths },
  { color: '#e3b22e', trim: '#fff2b0', name: ['Oro fundido', 'Molten gold'], how: ['Trae 150 monedas en una sola expedición', 'Bring home 150 coins in a single run'], need: 150, have: p => p.records.coins ?? 0 },
  { color: '#6fd3e6', trim: '#e8fbff', name: ['Plata ahogada', 'Drowned silver'], how: ['Vence al Capataz 3 veces', 'Beat the Foreman 3 times'], need: 3, have: f('mineKills') },
  { color: '#c2386f', trim: '#7ed06a', name: ['Zarza', 'Bramble'], how: ['Vence a la Madre Zarza 3 veces', 'Beat the Bramble Mother 3 times'], need: 3, have: f('forestKills') },
  { color: '#d6b56a', trim: '#5a4a86', name: ['Arena', 'Sand'], how: ['Vence al Archivista 3 veces', 'Beat the Archivist 3 times'], need: 3, have: f('ruinKills') },
  { color: '#6b1f93', trim: '#ffd34d', name: ['Púrpura', 'Purple'], how: ['Vence al Rey', 'Beat the King'], need: 1, have: f('kingKills') },
  { color: '#35c98a', trim: '#142a2a', name: ['Abismo', 'Abyss'], how: ['Vence el piso 10 de la Pesadilla', 'Beat floor 10 of the Nightmare'], need: 10, have: p => p.records.deep ?? 0 },
  { color: '#ff7a3c', trim: '#3a1410', name: ['Brasa viva', 'Live ember'], how: ['Encuentra 12 legendarias distintas', 'Find 12 different legendaries'], need: 12, have: legendsFound },
  { color: '#9fe3ea', trim: '#ffffff', name: ['Agua clara', 'Clear water'], how: ['Devuelve 500 monedas al pozo', 'Return 500 coins to the well'], need: 500, have: f('returned') },
  { color: '#f6d9a8', trim: '#e0663a', name: ['Farol', 'Lantern'], how: ['Devuelve 2.500 monedas al pozo', 'Return 2,500 coins to the well'], need: 2500, have: f('returned') },
  { color: '#fbf7ff', trim: '#8f7bff', name: ['Nombre propio', 'A name of your own'], how: ['Devuelve 10.000 monedas al pozo', 'Return 10,000 coins to the well'], need: 10000, have: f('returned') },
];
export const lookOpen = (p: Profile, k: number) => k < PLAIN || !!LOOKS[k - PLAIN] && LOOKS[k - PLAIN].have(p) >= LOOKS[k - PLAIN].need;
export const trimOf = (cloth: number) => LOOKS[cloth - PLAIN]?.trim ?? '#d9a640';

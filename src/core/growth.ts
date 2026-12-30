import { BASES, LEGENDS, type AttrId, type EnemyKind, type Tx } from './data';
import type { ClassId } from './hero';
import type { Profile } from './profile';
import type { ZoneId } from './run';

/** Todo lo que crece sin techo. Regla de la casa: nada se detiene en seco y nada se dispara; cada punto de más suma, pero cada vez menos. */

// ---------- Curvas ----------
/** Punto a punto hasta 20; después sigue subiendo siempre, cada vez más despacio. */
export const eff = (n: number, from = 20) => n <= from ? n : from * (n / from) ** 0.7;
/** Se acerca a `cap` sin llegar nunca: sirve para porcentajes que no pueden pasar de un tope. */
export const soft = (n: number, cap: number) => n <= 0 ? 0 : cap * n / (n + cap);
/** Igual que antes hasta `from`; a partir de ahí se acerca a `cap`. */
export const knee = (n: number, from: number, cap: number) => n <= from ? n : from + soft(n - from, cap - from);

/** Atributo que manda en el daño de cada clase, y cuánto da cada punto. */
export const MAIN: Record<ClassId, AttrId> = { warrior: 'str', mage: 'int', hunter: 'agi' };
export const PER_POINT = 0.06;
/** Experiencia para el siguiente nivel. Hasta el 20 es la de siempre; después la cuesta crece poco a poco. */
export const xpNeed = (level: number) => 40 + level * 26 + (level > 20 ? Math.round(20 * (level - 20) + 3 * (level - 20) ** 2) : 0);

// ---------- Maestría: se abre al caer el Rey ----------
export type NodeId = 'edge' | 'temper' | 'ward' | 'knack' | 'fortune';
export const NODES: Record<NodeId, { icon: string; name: Tx; desc: Tx }> = {
  edge: { icon: '⚔️', name: ['Filo', 'Edge'], desc: ['+3 % de daño', '+3% damage'] },
  temper: { icon: '❤️', name: ['Temple', 'Temper'], desc: ['+3 % de vida', '+3% health'] },
  ward: { icon: '🛡️', name: ['Guardia', 'Guard'], desc: ['+3 de defensa', '+3 defence'] },
  knack: { icon: '⏱️', name: ['Oficio', 'Knack'], desc: ['Habilidades y esquiva más rápidas', 'Faster skills and dodge'] },
  fortune: { icon: '🍀', name: ['Fortuna', 'Fortune'], desc: ['+3 % de monedas y mejor botín', '+3% coins and better loot'] },
};
export const masteryOpen = (p: Profile) => !!p.flags.kingKills;
export const masteryNeed = (n: number) => Math.round(900 + n * 130 + 3 * n * n);
/** Lo que vale un nodo con esos puntos: los diez primeros enteros, luego cada vez menos. */
export const node = (p: Profile, k: NodeId) => masteryOpen(p) ? eff(p.mastery[k] ?? 0, 10) : 0;
export const masteryPoints = (p: Profile) => masteryOpen(p) ? p.mlevel + Math.floor(renown(p) / 5) - Object.values(p.mastery).reduce((n, v) => n + v, 0) : 0;
export function master(p: Profile, k: NodeId): boolean { if (masteryPoints(p) <= 0 || !(k in NODES)) return false; p.mastery[k] = (p.mastery[k] ?? 0) + 1; return true; }

// ---------- Renombre: lo que has hecho, no lo que llevas ----------
export type Faction = 'hearth' | 'road' | 'names';
export const FACTIONS: Record<Faction, { icon: string; name: Tx; who: Tx; desc: Tx }> = {
  hearth: { icon: '🔥', name: ['La Fragua', 'The Hearth'], who: ['Brasa y Tomo', 'Brasa and Tomo'], desc: ['Mejorar y comprar equipo cuesta menos', 'Upgrading and buying gear costs less'] },
  road: { icon: '🧭', name: ['Los Caminantes', 'The Wayfarers'], who: ['Iria y Lope', 'Iria and Lope'], desc: ['Más experiencia', 'More experience'] },
  names: { icon: '🕯️', name: ['Los Custodios', 'The Keepers'], who: ['Ágata y Teo', 'Agata and Teo'], desc: ['Mejor botín', 'Better loot'] },
};
/** Rango sin techo: el primero llega pronto y cada uno pide más que el anterior. */
const rank = (pts: number, unit: number) => Math.floor((Math.max(0, pts) / unit) ** (2 / 3) + 1e-9);
/** Puntos que hacen falta para llegar a un rango. */
const reach = (r: number, unit: number) => Math.ceil(unit * r ** 1.5 - 1e-9);
export interface Track { rank: number; have: number; need: number; gain: number }
const track = (have: number, unit: number, gain: (r: number) => number): Track => { const r = rank(have, unit); return { rank: r, have, need: reach(r + 1, unit), gain: gain(r) }; };
const DANGERS: Record<ZoneId, string> = { crypt: 'danger', forest: 'dangerForest', mines: 'dangerMines', ruins: 'dangerRuins', palace: 'dangerPalace' };
/** Cada zona aprende a temerte: más daño allí. */
export const zoneTrack = (p: Profile, z: ZoneId) => { const l = p.zones[z]; return track(l ? l.runs + 3 * l.wins + 3 * (p.flags[DANGERS[z]] ?? 0) : 0, 4, r => soft(2 * r, 30)); };
export const repTrack = (p: Profile, f: Faction) => track(p.rep[f] ?? 0, 10, r => f === 'hearth' ? soft(2 * r, 30) : f === 'road' ? soft(3 * r, 60) : soft(0.6 * r, 10));
/** Bestiario: 10 vencidos, 27, 73, 197… Cada escalón da más daño contra ese enemigo. */
export const beastTier = (n: number) => n < 10 ? 0 : Math.floor(Math.log(n / 10) / Math.log(2.7) + 1e-9) + 1;
export const beastNext = (n: number) => Math.ceil(10 * 2.7 ** beastTier(n) - 1e-9);
export const beastGain = (n: number) => soft(3 * beastTier(n), 30);
const beasts = (p: Profile) => Math.floor(Object.values(p.slain).reduce((n, v) => n + beastTier(v ?? 0), 0) / 3);
/** Colección: piezas distintas que han pasado por tus manos. */
export const PIECES = BASES.length + LEGENDS.length;
export const collection = (p: Profile): Track => { const have = p.found.length, r = Math.floor(have / 8); return { rank: r, have, need: Math.min(PIECES, (r + 1) * 8), gain: r * 2 }; };
export const nightTrack = (p: Profile): Track => { const deep = p.records.deep ?? 0; return { rank: rank(deep, 1), have: deep, need: reach(rank(deep, 1) + 1, 1), gain: soft(2 * rank(deep, 1), 40) }; };
export const beastRank = beasts;
export const renown = (p: Profile) => (Object.keys(DANGERS) as ZoneId[]).reduce((n, z) => n + zoneTrack(p, z).rank, 0) + (Object.keys(FACTIONS) as Faction[]).reduce((n, f) => n + repTrack(p, f).rank, 0) + beasts(p) + collection(p).rank + nightTrack(p).rank;
const TITLES: [number, Tx][] = [[0, ['Sin nombre', 'Nameless']], [5, ['Cara conocida', 'Familiar face']], [12, ['De fiar', 'Trusted']], [22, ['De boca en boca', 'Talked about']], [35, ['Nombre del valle', 'Name of the valley']], [55, ['Memoria viva', 'Living memory']], [80, ['Leyenda', 'Legend']]];
export function title(n: number): { name: Tx; next?: number } { const k = TITLES.filter(t => n >= t[0]).length - 1; if (k < TITLES.length - 1) return { name: TITLES[k][1], next: TITLES[k + 1][0] }; const more = Math.floor((n - 80) / 30); return { name: more ? [`Leyenda ${more + 1}`, `Legend ${more + 1}`] : TITLES[k][1], next: 80 + (more + 1) * 30 }; }
/** Más daño contra lo que ya conoces y donde ya has estado. */
export const lore = (p: Profile, kind: EnemyKind, z: ZoneId) => (1 + beastGain(p.slain[kind] ?? 0) / 100) * (1 + zoneTrack(p, z).gain / 100);
export const addRep = (p: Profile, f: Faction, n: number) => { p.rep[f] = (p.rep[f] ?? 0) + n; };
export const count = (p: Profile, k: string, n = 1) => { p.tally[k] = (p.tally[k] ?? 0) + n; };
export const collect = (p: Profile, base: string) => { if (!p.found.includes(base)) p.found.push(base); };
/** Lo que una partida anterior a la 0.13.0 ya se había ganado. */
export function backfill(p: Profile) {
  const wins = Object.values(p.zones).reduce((n, z) => n + (z?.wins ?? 0), 0); p.rep = { hearth: 4 * (p.flags.bounties ?? 0) + 3 * Object.values(p.build).filter(Boolean).length, road: 3 * wins, names: 4 * p.names.length };
  for (const i of [...Object.values(p.gear), ...p.bag]) collect(p, i.base);
}

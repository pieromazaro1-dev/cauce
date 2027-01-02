import { SLOTS, STATS, baseOf, type BoonId, type Slot, type StatId, type Tx } from './data';
import { canWear, fits, itemStat, needs, value, weaponDamage, type Item, type Profile } from './profile';
import { SHEET, might, sheet, withItem, type SheetId } from './sheet';
/** Lo que la ventana de Equipo enseña: filtros, orden, diferencias y qué se puede vender. La ventana solo lo pinta. */
export type Group = 'all' | 'weapon' | 'armor' | 'other';
export const GROUPS: Record<Group, { name: Tx; slots: readonly Slot[] }> = {
  all: { name: ['Todo', 'All'], slots: SLOTS }, weapon: { name: ['Armas', 'Weapons'], slots: ['weapon'] },
  armor: { name: ['Armadura', 'Armour'], slots: ['helm', 'armor', 'boots'] }, other: { name: ['Otros', 'Others'], slots: ['amulet', 'pack'] },
};
/** Con menos objetos, los filtros sobran. */
export const MANY = 12;
export type Order = 'best' | 'rarity' | 'type' | 'level';
export const ORDERS: Record<Order, Tx> = { best: ['Mejor', 'Best'], rarity: ['Rareza', 'Rarity'], type: ['Tipo', 'Type'], level: ['Nivel', 'Level'] };
/** Copia ordenada: la mochila de verdad no se toca. A igualdad, lo más valioso y luego lo más antiguo. */
export function arrange(p: Profile, list: readonly Item[], by: Order, slots: readonly Slot[] = SLOTS): Item[] {
  const at = (i: Item) => SLOTS.indexOf(baseOf(i.base).slot), gain = new Map(by === 'best' ? list.map(i => [i.uid, canWear(p, i) ? might(withItem(p, i)) / might(p) : 0]) : []);
  const key: Record<Order, (i: Item) => number> = { best: i => gain.get(i.uid)!, rarity: i => i.rarity, type: i => -at(i), level: needs };
  return list.filter(i => slots.includes(baseOf(i.base).slot)).sort((a, b) => key[by](b) - key[by](a) || value(b) - value(a) || a.uid - b.uid);
}
const r1 = (n: number) => Math.round(n * 10) / 10;
/** Un dato. `d`: cuánto cambia al ponérsela; cero, igual. */
export interface Fact { id: string; name: Tx; value: number; unit: string; d: number }
/** Lo que no está entre los seis números del héroe y también cambia. */
const REST: StatId[] = ['dodge', 'skill', 'leech', 'coins'];
/** Cómo queda el héroe con la pieza: solo lo que cambia. Los seis números son los de `sheet`. */
export function gains(p: Profile, i: Item, boons: readonly BoonId[] = []): Fact[] {
  if (!fits(p, i)) return []; const a = sheet(p, boons), b = sheet(withItem(p, i), boons), cur = p.gear[baseOf(i.base).slot];
  return [...(Object.keys(SHEET) as SheetId[]).map(id => ({ id, name: SHEET[id].name, value: b[id], unit: SHEET[id].unit, d: r1(b[id] - a[id]) })), ...REST.map(id => ({ id, name: STATS[id].name, value: itemStat(i, id), unit: STATS[id].unit, d: r1(itemStat(i, id) - itemStat(cur, id)) }))].filter(f => f.d);
}
const blow = (i: Item) => baseOf(i.base).weapon ? r1(weaponDamage(i) * (baseOf(i.base).weapon!.shot?.n ?? 1)) : 0;
/** Lo que da la pieza por sí sola. Con `than`, también la diferencia, con cada dato en la misma fila. */
export function facts(i: Item, than?: Item): (Fact & { was: number })[] {
  const line = (id: string, name: Tx, unit: string, f: (i: Item) => number) => ({ id, name, unit, value: r1(f(i)), was: than ? r1(f(than)) : 0, d: than ? r1(f(i) - f(than)) : 0 });
  return [line('blow', ['Daño por ataque', 'Damage per attack'], '', blow), ...(Object.keys(STATS) as StatId[]).map(s => line(s, STATS[s].name, STATS[s].unit, k => itemStat(k, s)))].filter(f => f.value || f.was);
}
/** Alcance y ritmo de un arma, en palabras. */
export function manner(i: Item): { reach: Tx; pace: Tx } | undefined {
  const w = baseOf(i.base).weapon; if (!w) return;
  return { reach: !w.shot ? ['Cerca', 'Close'] : w.shot.splash ? ['A distancia, explota', 'Ranged, blasts'] : w.shot.pierce ? ['A distancia, atraviesa', 'Ranged, pierces'] : ['A distancia', 'Ranged'], pace: w.dur < 0.5 ? ['Rápido', 'Fast'] : w.dur < 0.7 ? ['Medio', 'Medium'] : ['Lento, aturde', 'Slow, staggers'] };
}
/** Por qué no se puede vender ahora. Vacío: se puede. */
export function unsold(p: Profile, i: Item, home: boolean): Tx | undefined {
  if (Object.values(p.gear).includes(i)) return ['Lo llevas puesto', 'You are wearing it']; if (!home) return ['Vende al volver a la aldea', 'Sell back in the village'];
  return i.lock ? ['Está bloqueado', 'It is locked'] : undefined;
}
/** Lo épico y lo legendario se pregunta antes de venderlo. */
export const precious = (i: Item) => i.rarity >= 2;


import { ATTRS, baseOf, type AttrId, type BoonId, type Tx } from './data';
import { canWear, spend, stats, taken, type Item, type Profile } from './profile';
/** Los seis números del héroe. Las pantallas de Héroe y Equipo leen de aquí, para que siempre digan lo mismo. */
export type SheetId = 'hp' | 'dmg' | 'def' | 'speed' | 'crit' | 'carry';
export type Sheet = Record<SheetId, number>;
export type Draft = Partial<Record<AttrId, number>>;
export const SHEET: Record<SheetId, { name: Tx; unit: string; hint?: (v: number) => Tx }> = {
  hp: { name: ['Vida', 'Health'], unit: '' },
  dmg: { name: ['Daño', 'Damage'], unit: '' },
  def: { name: ['Defensa', 'Defence'], unit: '', hint: v => { const n = Math.round((1 - taken(v)) * 100); return [`evita el ${n} %`, `blocks ${n}%`]; } },
  speed: { name: ['Velocidad', 'Speed'], unit: '%' },
  crit: { name: ['Crítico', 'Critical'], unit: '%' },
  carry: { name: ['Peso máximo', 'Max weight'], unit: '', hint: () => ['monedas', 'coins'] },
};
const BASE_SPEED = 5.3, r1 = (n: number) => Math.round(n * 10) / 10;
/** Daño: un ataque completo, sumando sus proyectiles. Velocidad: 100 es la de un héroe sin mejoras. */
export function sheet(p: Profile, boons: readonly BoonId[] = []): Sheet {
  const s = stats(p, boons);
  return { hp: s.maxHp, dmg: r1(s.dmg * (baseOf(p.gear.weapon.base).weapon?.shot?.n ?? 1)), def: s.armor, speed: Math.round(s.speed / BASE_SPEED * 100), crit: Math.round(s.crit * 100), carry: s.carry };
}
export const drafted = (d: Draft) => Object.values(d).reduce((n, v) => n + v, 0);
/** Cómo quedaría el héroe con esos puntos. No toca la partida. */
export const withPoints = (p: Profile, d: Draft): Profile => ({ ...p, attrs: Object.fromEntries((Object.keys(ATTRS) as AttrId[]).map(a => [a, p.attrs[a] + (d[a] ?? 0)])) as Profile['attrs'] });
/** Cómo quedaría con ese objeto puesto. No toca la partida. */
export const withItem = (p: Profile, i: Item): Profile => canWear(p, i) ? { ...p, gear: { ...p.gear, [baseOf(i.base).slot]: i } } : p;
/** Gasta de verdad los puntos elegidos; nunca más de los que hay. */
export function confirm(p: Profile, d: Draft) { for (const a of Object.keys(ATTRS) as AttrId[]) for (let k = 0; k < (d[a] ?? 0); k++) spend(p, a); }

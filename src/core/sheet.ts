import { ATTRS, baseOf, type AttrId, type BoonId, type Tx } from './data';
import { MAIN } from './growth';
import { canWear, classOf, fits, spend, stats, taken, type Item, type Profile } from './profile';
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
export const withItem = (p: Profile, i: Item): Profile => fits(p, i) ? { ...p, gear: { ...p.gear, [baseOf(i.base).slot]: i } } : p;
/** Gasta de verdad los puntos elegidos; nunca más de los que hay. */
export function confirm(p: Profile, d: Draft) { for (const a of Object.keys(ATTRS) as AttrId[]) for (let k = 0; k < (d[a] ?? 0); k++) spend(p, a); }
/** De dónde sale el daño, con los mismos números que usa el combate: arma + atributo = total, y lo que lo multiplica. */
export function anatomy(p: Profile, boons: readonly BoonId[] = []) {
  const s = stats(p, boons), n = baseOf(p.gear.weapon.base).weapon?.shot?.n ?? 1, { base, bonus, mult } = s.parts, main = MAIN[classOf(p)];
  return { main, points: p.attrs[main], base: r1(base * n), bonus: r1(bonus * n), sum: r1((base + bonus) * n), pct: Math.round((mult - 1) * 100), total: r1(s.dmg * n), critDmg: Math.round(s.critDmg * 100), skill: Math.round((1 - s.skill) * 100), dodge: Math.round((1 - s.dodge) * 100), ult: Math.round((s.ult - 1) * 100), luck: r1(s.luck * 100) };
}
/** Estimación de poder: golpe por segundo, aguante y utilidades. Sirve para señalar, no para decidir por el jugador. */
export function might(p: Profile): number {
  const s = stats(p), w = baseOf(p.gear.weapon.base).weapon!, n = w.shot?.n ?? 1, hits = 1 + (n - 1) * 0.7;
  return s.dmg * hits * (1 + s.crit * (s.critDmg - 1)) / (w.dur + w.cd) * (s.maxHp / taken(s.armor)) ** 0.9 * (s.speed / BASE_SPEED) ** 0.8 * (1 + (1 - s.skill) * 0.5) * (1 + (1 - s.dodge) * 0.4) * (1 + s.carry / 250) * (1 + (s.coins - 1) * 0.15) * (1 + s.leech * 0.05);
}
/** Sería mejor que lo puesto, aunque aún no se tenga nivel. */
export const promising = (p: Profile, i: Item) => fits(p, i) && might(withItem(p, i)) > might(p) * 1.03;
export const better = (p: Profile, i: Item) => canWear(p, i) && might(withItem(p, i)) > might(p) * 1.03;

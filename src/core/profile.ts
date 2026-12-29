import { ATTRS, BASES, LEGENDS, LOST, STATS, TALENTS, baseOf, type AttrId, type BoonId, type Slot, type StatId, type TalentId, type Tx } from './data';
import { Rng } from './rng';
import type { RunState } from './run';

export interface Item { uid: number; base: string; rarity: number; plus: number; affixes: [StatId, number][] }
export type Building = 'forge' | 'tavern' | 'church';
export interface Profile {
  v: 1; level: number; xp: number; points: number; attrs: Record<AttrId, number>; talents: TalentId[];
  gear: Record<Slot, Item>; bag: Item[]; bank: number; iron: number; potions: number; meal: boolean; names: string[];
  build: Record<Building, number>; seen: string[]; flags: Record<string, number>; runs: number; deaths: number; best: number; nextUid: number; run: RunState | null;
}
export const MAX_LEVEL = 20, BAG = 12;
const starter = (uid: number, base: string): Item => ({ uid, base, rarity: 0, plus: 0, affixes: [] });

export function newProfile(): Profile {
  return {
    v: 1, level: 1, xp: 0, points: 0, attrs: { str: 0, end: 0, cun: 0 }, talents: [],
    gear: { weapon: starter(1, 'sword'), armor: starter(2, 'mail'), amulet: starter(3, 'tooth'), pack: starter(4, 'sack') },
    bag: [], bank: 0, iron: 0, potions: 1, meal: false, names: [], build: { forge: 0, tavern: 0, church: 0 }, seen: [], flags: {}, runs: 0, deaths: 0, best: 0, nextUid: 5, run: null,
  };
}
/** Acepta solo partidas con forma válida; ante la duda, empieza de cero sin romperse. */
export function readProfile(raw: string | null): Profile {
  const fresh = newProfile();
  try {
    const p = JSON.parse(raw ?? 'null');
    if (!p || p.v !== 1 || !p.gear || !Object.values(p.gear).every((i: unknown) => baseOf((i as Item)?.base))) return fresh;
    return { ...fresh, ...p, attrs: { ...fresh.attrs, ...p.attrs }, build: { ...fresh.build, ...p.build }, bag: (p.bag ?? []).filter((i: Item) => baseOf(i.base)) };
  } catch { return fresh; }
}

export const xpNeed = (level: number) => 40 + level * 26;
export function gainXp(p: Profile, n: number): number {
  let ups = 0; p.xp += n;
  while (p.level < MAX_LEVEL && p.xp >= xpNeed(p.level)) { p.xp -= xpNeed(p.level); p.level++; p.points++; ups++; }
  if (p.level >= MAX_LEVEL) p.xp = 0;
  return ups;
}
export function spend(p: Profile, a: AttrId) { if (p.points > 0 && a in ATTRS) { p.points--; p.attrs[a]++; } }
/** Un talento por escalón: elegir uno cierra el otro. */
export const talentOpen = (p: Profile, t: TalentId) => p.level >= TALENTS[t].level && !p.talents.some(o => TALENTS[o].level === TALENTS[t].level);

export interface Stats { maxHp: number; dmg: number; crit: number; speed: number; coins: number; leech: number; dodge: number; skill: number; armor: number; carry: number }
export function itemStat(i: Item, s: StatId) {
  const b = baseOf(i.base).stat?.[s] ?? 0;
  return Math.round(b * (b > 0 ? 1 + i.rarity * 0.15 + i.plus * 0.12 : 1)) + i.affixes.filter(a => a[0] === s).reduce((n, a) => n + a[1], 0);
}
export function weaponDamage(i: Item) { return (baseOf(i.base).weapon?.dmg ?? 0) * (1 + i.rarity * 0.12 + i.plus * 0.1); }
export function stats(p: Profile, boons: readonly BoonId[] = []): Stats {
  const sum = (s: StatId) => Object.values(p.gear).reduce((n, i) => n + itemStat(i, s), 0);
  return {
    maxHp: 100 + p.attrs.end * 10 + sum('hp') + (p.meal ? 15 : 0) + (boons.includes('tornbag') ? 5 : 0),
    dmg: weaponDamage(p.gear.weapon) * (1 + p.attrs.str * 0.06 + sum('dmg') / 100),
    crit: Math.min(0.75, (5 + p.attrs.cun * 2 + sum('crit') + (boons.includes('fortune') ? 15 : 0) + (boons.includes('spark') ? 20 : 0)) / 100),
    speed: 5.3 * (1 + sum('speed') / 100), coins: 1 + sum('coins') / 100, leech: sum('leech') + (boons.includes('executioner') ? 5 : 0),
    dodge: 1 - Math.min(50, sum('dodge')) / 100, skill: 1 - Math.min(50, sum('skill')) / 100, armor: sum('armor'),
    carry: 24 + p.attrs.end * 3 + sum('carry') + (boons.includes('tornbag') ? 20 : 0),
  };
}
export const has = (p: Profile, legend: string) => Object.values(p.gear).some(i => i.base === legend);

export function makeItem(p: Profile, rng: Rng, luck: number, minRarity = 0): Item {
  const r = rng.next() - luck, rarity = Math.max(minRarity, r < 0.03 ? 3 : r < 0.16 ? 2 : r < 0.48 ? 1 : 0);
  const pool = rarity === 3 ? LEGENDS : BASES, base = pool[rng.int(pool.length)], ids = (Object.keys(STATS) as StatId[]).filter(s => base.slot === 'weapon' || s !== 'dmg');
  const affixes: [StatId, number][] = [];
  for (let k = 0; k < Math.min(3, rarity); k++) { const s = ids.splice(rng.int(ids.length), 1)[0], [a, b] = STATS[s].roll; affixes.push([s, Math.round(rng.range(a, b))]); }
  return { uid: p.nextUid++, base: base.id, rarity, plus: 0, affixes };
}
export const maxPlus = (p: Profile) => p.build.forge ? 6 : 3;
export const upgradeCost = (i: Item) => ({ coins: 6 + i.plus * 6 + i.rarity * 3, iron: 1 + i.plus });
export function upgrade(p: Profile, i: Item): boolean {
  const c = upgradeCost(i);
  if (i.plus >= maxPlus(p) || p.bank < c.coins || p.iron < c.iron) return false;
  p.bank -= c.coins; p.iron -= c.iron; i.plus++; return true;
}
export const scrapValue = (i: Item) => 1 + i.rarity + i.plus;
export function scrap(p: Profile, uid: number) { const k = p.bag.findIndex(i => i.uid === uid); if (k >= 0) p.iron += scrapValue(p.bag.splice(k, 1)[0]); }
/** En la cripta la mochila es lo encontrado en la expedición; en la aldea, la guardada. */
export function equip(p: Profile, uid: number, bag = p.bag) {
  const k = bag.findIndex(i => i.uid === uid); if (k < 0) return;
  const s = baseOf(bag[k].base).slot; [p.gear[s], bag[k]] = [bag[k], p.gear[s]];
}
/** Si no cabe todo, se funde lo menos valioso, nunca lo mejor. */
export function store(p: Profile, items: Item[]) {
  p.bag.push(...items); const worth = (i: Item) => i.rarity * 3 + i.plus * 2;
  while (p.bag.length > BAG) scrap(p, p.bag.reduce((a, b) => worth(b) < worth(a) ? b : a).uid);
}

export const BUILD: Record<Building, { cost: number; name: Tx; gain: Tx }> = {
  forge: { cost: 40, name: ['la forja', 'the forge'], gain: ['El equipo llega hasta +6', 'Gear can reach +6'] },
  tavern: { cost: 30, name: ['la taberna', 'the tavern'], gain: ['Comida caliente gratis: +15 de vida en cada expedición', 'Free hot meal: +15 health every run'] },
  church: { cost: 35, name: ['la botica', 'the apothecary'], gain: ['Llevas una poción más', 'Carry one more potion'] },
};
export const maxPotions = (p: Profile) => 2 + p.build.church;
export function construct(p: Profile, b: Building): boolean { if (p.build[b] || p.bank < BUILD[b].cost) return false; p.bank -= BUILD[b].cost; p.build[b] = 1; return true; }
export const nextLost = (p: Profile) => LOST.find(l => !p.names.includes(l.id));
export const itemName = (i: Item, l: 0 | 1) => baseOf(i.base).name[l] + (i.plus ? ` +${i.plus}` : '');

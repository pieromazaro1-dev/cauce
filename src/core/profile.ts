import { ATTRS, BASES, LEGENDS, LOST, STATS, baseOf, type AttrId, type BoonId, type Slot, type StatId, type Tx, type EnemyKind } from './data';
import { TALENTS, type TalentId } from './talents';
import { CLASSES, THIRD_SKILL, readHero, type Hero, type SkillId } from './hero';
import { Rng } from './rng';
import type { RunState } from './run';

export interface Item { uid: number; base: string; rarity: number; plus: number; affixes: [StatId, number][];
  /** Bloqueado: nunca se funde, ni a mano ni por falta de sitio. */
  lock?: boolean }
export type Building = 'forge' | 'tavern' | 'church';
export interface Profile {
  v: 1; level: number; xp: number; points: number; attrs: Record<AttrId, number>; talents: TalentId[];
  gear: Record<Slot, Item>; bag: Item[]; bank: number; iron: number;
  /** Plata ahogada: sale de las Minas y sube el equipo por encima de +6. */
  silver: number; potions: number; meal: boolean; names: string[];
  build: Record<Building, number>; seen: string[]; flags: Record<string, number>; runs: number; deaths: number;
  /** Enemigos vencidos, para el bestiario. */
  slain: Partial<Record<EnemyKind, number>>;
  best: number; nextUid: number; run: RunState | null;
  /** Falta hasta que se crea el personaje. */
  hero: Hero | null; skills: SkillId[];
}
export const MAX_LEVEL = 20, BAG = 12;
const starter = (uid: number, base: string): Item => ({ uid, base, rarity: 0, plus: 0, affixes: [] });

export function newProfile(): Profile {
  return {
    v: 1, level: 1, xp: 0, points: 0, attrs: { str: 0, end: 0, agi: 0, cun: 0 }, talents: [],
    gear: { weapon: starter(1, 'sword'), armor: starter(2, 'mail'), amulet: starter(3, 'tooth'), pack: starter(4, 'sack') },
    bag: [], bank: 0, iron: 0, silver: 0, potions: 1, meal: false, names: [], build: { forge: 0, tavern: 0, church: 0 }, seen: [], flags: {}, slain: {}, runs: 0, deaths: 0, best: 0, nextUid: 5, run: null, hero: null, skills: ['spin', 'charge'],
  };
}
/** Dice si una partida guardada se puede abrir con esta versión. */
export function canRead(raw: string | null): boolean {
  try { const p = JSON.parse(raw ?? 'null'); return !!p && p.v === 1 && !!p.gear && Object.values(p.gear).every((i: unknown) => !!baseOf((i as Item)?.base)); } catch { return false; }
}
/** Acepta solo partidas con forma válida; ante la duda, empieza de cero sin romperse. */
export function readProfile(raw: string | null): Profile {
  const fresh = newProfile();
  try {
    if (!canRead(raw)) return fresh;
    const p = JSON.parse(raw!);
    const hero = readHero(p.hero), own = CLASSES[hero?.cls ?? 'warrior'].skills, sk = Array.isArray(p.skills) ? own.filter(s => p.skills.includes(s)) : [];
    const talents = (Array.isArray(p.talents) ? p.talents as TalentId[] : []).filter((t, k, all) => t in TALENTS && TALENTS[t].level <= p.level && all.findIndex(o => TALENTS[o]?.cls === TALENTS[t].cls && TALENTS[o].level === TALENTS[t].level) === k);
    return { ...fresh, ...p, hero, talents, skills: sk.length === 2 ? p.skills : own.slice(0, 2), attrs: { ...fresh.attrs, ...p.attrs }, build: { ...fresh.build, ...p.build }, bag: (p.bag ?? []).filter((i: Item) => baseOf(i.base)) };
  } catch { return fresh; }
}

export const classOf = (p: Profile) => p.hero?.cls ?? 'warrior';
/** Las armas y algunas armaduras son de una clase; el resto sirve a cualquiera. */
export const canWear = (p: Profile, i: Item) => { const c = baseOf(i.base).cls; return !c || c === classOf(p); };
/** Crea o cambia el personaje. Al cambiar de clase, el arma y la armadura propias se guardan y vuelven las mejores de la nueva. */
export function setHero(p: Profile, hero: Hero) {
  const c = CLASSES[hero.cls], changed = !p.hero || p.hero.cls !== hero.cls; p.hero = hero;
  if (changed) p.skills = c.skills.slice(0, 2);
  for (const slot of ['weapon', 'armor'] as const) {
    // La cota de repuesto vale a todos: al volver a una clase no debe tapar la armadura buena que esperaba en la mochila.
    const old = p.gear[slot], spareMail = slot === 'armor' && changed && old.base === 'mail' && !old.rarity && !old.plus && !old.lock;
    if (canWear(p, old) && !(spareMail && p.bag.some(i => baseOf(i.base).cls === classOf(p) && baseOf(i.base).slot === slot))) continue;
    const mine = p.bag.filter(i => baseOf(i.base).slot === slot && canWear(p, i)).sort((a, b) => value(b) - value(a))[0];
    if (mine) p.bag.splice(p.bag.indexOf(mine), 1);
    p.gear[slot] = mine ?? starter(p.nextUid++, slot === 'weapon' ? c.weapon : 'mail');
    if (old.rarity || old.plus || old.lock) store(p, [old]);
  }
}
export const skillOpen = (p: Profile, s: SkillId) => CLASSES[classOf(p)].skills.indexOf(s) < 2 || p.level >= THIRD_SKILL;
/** Pone una habilidad en un botón; si ya estaba en el otro, se intercambian. */
export function setSkill(p: Profile, slot: 0 | 1, s: SkillId) { if (!CLASSES[classOf(p)].skills.includes(s) || !skillOpen(p, s)) return; if (p.skills[1 - slot] === s) p.skills[1 - slot] = p.skills[slot]; p.skills[slot] = s; }

export const xpNeed = (level: number) => 40 + level * 26;
export function gainXp(p: Profile, n: number): number {
  let ups = 0; p.xp += n;
  while (p.level < MAX_LEVEL && p.xp >= xpNeed(p.level)) { p.xp -= xpNeed(p.level); p.level++; p.points++; ups++; }
  if (p.level >= MAX_LEVEL) p.xp = 0;
  return ups;
}
export function spend(p: Profile, a: AttrId) { if (p.points > 0 && a in ATTRS) { p.points--; p.attrs[a]++; } }
/** Solo cuentan los de la clase actual: al cambiar y volver, cada clase conserva los suyos. */
export const hasTalent = (p: Profile, t: TalentId) => TALENTS[t].cls === classOf(p) && p.talents.includes(t);
/** Un talento por escalón: elegir uno cierra el otro. */
export const talentOpen = (p: Profile, t: TalentId) => TALENTS[t].cls === classOf(p) && p.level >= TALENTS[t].level && !p.talents.some(o => TALENTS[o].cls === TALENTS[t].cls && TALENTS[o].level === TALENTS[t].level);
export const learn = (p: Profile, t: TalentId) => { if (talentOpen(p, t)) p.talents.push(t); };
/** Reinicio gratis de talentos de la clase y puntos: probar otra combinación nunca se castiga. */
export function respec(p: Profile) { p.talents = p.talents.filter(t => TALENTS[t].cls !== classOf(p)); for (const a of Object.keys(p.attrs) as AttrId[]) { p.points += p.attrs[a]; p.attrs[a] = 0; } }

export interface Stats { maxHp: number; dmg: number; crit: number; speed: number; coins: number; leech: number; dodge: number; skill: number; armor: number; carry: number }
export function itemStat(i: Item, s: StatId) {
  const b = baseOf(i.base).stat?.[s] ?? 0;
  return Math.round(b * (b > 0 ? 1 + i.rarity * 0.15 + i.plus * 0.12 : 1)) + i.affixes.filter(a => a[0] === s).reduce((n, a) => n + a[1], 0);
}
export function weaponDamage(i: Item) { return (baseOf(i.base).weapon?.dmg ?? 0) * (1 + i.rarity * 0.12 + i.plus * 0.1); }
export function stats(p: Profile, boons: readonly BoonId[] = []): Stats {
  const cls = CLASSES[classOf(p)], sum = (s: StatId) => Object.values(p.gear).reduce((n, i) => n + itemStat(i, s), 0);
  return {
    maxHp: 100 + cls.hp + p.attrs.end * 10 + sum('hp') + (p.meal ? 15 : 0),
    dmg: weaponDamage(p.gear.weapon) * (1 + p.attrs.str * 0.06 + sum('dmg') / 100),
    crit: Math.min(0.75, (5 + p.attrs.cun * 2 + sum('crit') + (boons.includes('fortune') ? 15 : 0) + (boons.includes('spark') ? 20 : 0)) / 100),
    speed: 5.3 * (1 + (sum('speed') + cls.speed + p.attrs.agi + (hasTalent(p, 'fleet') ? 12 : hasTalent(p, 'drift') ? 8 : 0)) / 100), coins: 1 + sum('coins') / 100, leech: sum('leech') + (boons.includes('executioner') ? 5 : 0),
    dodge: 1 - Math.min(50, sum('dodge')) / 100, skill: 1 - Math.min(50, sum('skill')) / 100, armor: sum('armor') + p.attrs.agi * 2,
    carry: 24 + p.attrs.end * 3 + sum('carry') + (boons.includes('tornbag') ? 20 : 0),
  };
}
/** Parte del golpe que llega con esa defensa: 1 es todo. */
export const taken = (armor: number) => 100 / (100 + armor * 2.2);
export const has = (p: Profile, legend: string) => Object.values(p.gear).some(i => i.base === legend);

export function makeItem(p: Profile, rng: Rng, luck: number, minRarity = 0, zone?: 'crypt' | 'mines'): Item {
  const r = rng.next() - luck, rarity = Math.max(minRarity, r < 0.03 ? 3 : r < 0.16 ? 2 : r < 0.48 ? 1 : 0);
  const all = (rarity === 3 ? LEGENDS : BASES).filter(b => (!b.zone || b.zone === zone) && (!b.cls || b.cls === classOf(p))), own = all.filter(b => b.zone), pool = own.length && rng.next() < 0.3 ? own : all, base = pool[rng.int(pool.length)], ids = (Object.keys(STATS) as StatId[]).filter(s => base.slot === 'weapon' || s !== 'dmg');
  const affixes: [StatId, number][] = [];
  for (let k = 0; k < Math.min(3, rarity); k++) { const s = ids.splice(rng.int(ids.length), 1)[0], [a, b] = STATS[s].roll; affixes.push([s, Math.round(rng.range(a, b))]); }
  return { uid: p.nextUid++, base: base.id, rarity, plus: 0, affixes };
}
export const maxPlus = (p: Profile) => p.build.forge ? 8 : 3;
export const upgradeCost = (i: Item) => ({ coins: 6 + i.plus * 6 + i.rarity * 3, iron: 1 + i.plus, silver: Math.max(0, i.plus - 5) });
export function upgrade(p: Profile, i: Item): boolean {
  const c = upgradeCost(i);
  if (i.plus >= maxPlus(p) || p.bank < c.coins || p.iron < c.iron || p.silver < c.silver) return false;
  p.bank -= c.coins; p.silver -= c.silver; p.iron -= c.iron; i.plus++; return true;
}
export const scrapValue = (i: Item) => 1 + i.rarity + i.plus;
/** Orden de valor para la mochila: rareza y luego mejoras. */
export const value = (i: Item) => i.rarity * 3 + i.plus * 2;
export const sortBag = (p: Profile) => { const order = ['weapon', 'armor', 'amulet', 'pack'], at = (i: Item) => order.indexOf(baseOf(i.base).slot); p.bag.sort((a, b) => at(a) - at(b) || value(b) - value(a) || a.uid - b.uid); };
/** Lo que sobra: común o raro, sin mejorar ni bloquear, de tu clase y peor que lo puesto. Lo decide quien llama con `keep`. */
export const spare = (p: Profile, keep: (i: Item) => boolean) => p.bag.filter(i => !i.lock && i.rarity < 2 && !i.plus && canWear(p, i) && !keep(i));
export function scrap(p: Profile, uid: number) { const k = p.bag.findIndex(i => i.uid === uid && !i.lock); if (k >= 0) p.iron += scrapValue(p.bag.splice(k, 1)[0]); }
/** En la cripta la mochila es lo encontrado en la expedición; en la aldea, la guardada. */
export function equip(p: Profile, uid: number, bag = p.bag) {
  const k = bag.findIndex(i => i.uid === uid); if (k < 0 || !canWear(p, bag[k])) return;
  const s = baseOf(bag[k].base).slot; [p.gear[s], bag[k]] = [bag[k], p.gear[s]];
}
/** Si no cabe todo, se funde lo menos valioso, nunca lo mejor. */
export function store(p: Profile, items: Item[]) {
  p.bag.push(...items);
  while (p.bag.length > BAG) { const free = p.bag.filter(i => !i.lock); if (!free.length) break; scrap(p, free.reduce((a, b) => value(b) < value(a) ? b : a).uid); }
}

export const BUILD: Record<Building, { cost: number; name: Tx; gain: Tx }> = {
  forge: { cost: 40, name: ['la forja', 'the forge'], gain: ['El equipo llega hasta +6, y con plata de las Minas hasta +8', 'Gear can reach +6, and +8 with silver from the Mines'] },
  tavern: { cost: 30, name: ['la taberna', 'the tavern'], gain: ['Comida caliente gratis: +15 de vida en cada expedición', 'Free hot meal: +15 health every run'] },
  church: { cost: 35, name: ['la botica', 'the apothecary'], gain: ['Llevas una poción más', 'Carry one more potion'] },
};
export const maxPotions = (p: Profile) => 2 + p.build.church;
export function construct(p: Profile, b: Building): boolean { if (p.build[b] || p.bank < BUILD[b].cost) return false; p.bank -= BUILD[b].cost; p.build[b] = 1; return true; }
export const nextLost = (p: Profile) => LOST.find(l => !p.names.includes(l.id));
export const itemName = (i: Item, l: 0 | 1) => baseOf(i.base).name[l] + (i.plus ? ` +${i.plus}` : '');

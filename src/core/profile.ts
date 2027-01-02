import { ATTRS, BASES, LEGENDS, LOST, SETS, SLOTS, STATS, baseOf, type AttrId, type Base, type BoonId, type SetId, type Slot, type StatId, type Tx, type EnemyKind } from './data';
import { MASTERY, ROUTES, TALENTS, type TalentId } from './talents';
import { CLASSES, THIRD_SKILL, readHero, type Hero, type SkillId } from './hero';
import { isMem, usable } from './memorias';
import { MAIN, PER_POINT, backfill, collect, collection, eff, knee, masteryNeed, masteryOpen, nightTrack, node, repTrack, soft, xpNeed, type Faction, type NodeId } from './growth';
import type { Work } from './contracts';
import type { Bag } from './bags';
import { AD, readAds, type Ads } from './ads';
import { factor, type Last } from './today';
import { Rng } from './rng';
import type { RemedyId, RunState, ZoneId } from './run';

export interface Item { uid: number; base: string; rarity: number; plus: number; affixes: [StatId, number][];
  /** Bloqueado: nunca se funde, ni a mano ni por falta de sitio. */
  lock?: boolean;
  /** Nivel que pide. Falta en los objetos anteriores a la 0.8.0: esos no piden nada. */
  need?: number;
  /** Piso de la Pesadilla del que salió: cuanto más hondo, más fuerte. */
  deep?: number }
export type Building = 'forge' | 'tavern' | 'church' | 'tower' | 'market' | 'chapel';
/** Lo hecho en cada zona: expediciones, sala más lejana, victorias y si su piedra de camino está encendida. */
export interface ZoneLog { runs: number; best: number; wins: number; way?: boolean }
export interface Profile {
  v: 1; level: number; xp: number; points: number; attrs: Record<AttrId, number>; talents: TalentId[];
  gear: Record<Slot, Item>; bag: Item[]; bank: number; iron: number;
  /** Plata ahogada: sale de las Minas y sube el equipo por encima de +6. */
  silver: number;
  /** Retales: salen de los enemigos. Esencia: sale de élites, jefes y de fundir objetos raros o mejores. */
  cloth: number; essence: number;
  /** Lo que vende la tienda hasta la siguiente expedición. */
  shop?: Shop;
  potions: number; meal: boolean; names: string[];
  build: Record<Building, number>; seen: string[]; flags: Record<string, number>; runs: number; deaths: number;
  /** Enemigos vencidos, para el bestiario. */
  slain: Partial<Record<EnemyKind, number>>;
  best: number; nextUid: number; run: RunState | null;
  zones: Partial<Record<ZoneId, ZoneLog>>;
  /** Remedio preparado por Ágata para la próxima expedición, y misión que señala la flecha. */
  remedy?: RemedyId; track?: string;
  /** Maestría: niveles ganados tras la historia, experiencia hacia el siguiente y puntos puestos. */
  mlevel: number; mxp: number; mastery: Partial<Record<NodeId, number>>;
  /** Reputación por facción, piezas distintas encontradas, contadores para contratos y mejores marcas. */
  rep: Partial<Record<Faction, number>>; found: string[]; tally: Record<string, number>; work?: Work;
  records: { deep?: number; coins?: number; kills?: number; time?: Partial<Record<ZoneId, number>> };
  /** Bolsas que esperan abajo, día de mercado y cómo fue la última bajada. */
  bags: Bag[]; day?: number; last?: Last;
  /** Anuncios opcionales. Falta hasta que se ve el primero. */ ads?: Ads;
  /** Falta hasta que se crea el personaje. */
  hero: Hero | null; skills: SkillId[];
}
export const BAG = 18;
const starter = (uid: number, base: string): Item => ({ uid, base, rarity: 0, plus: 0, affixes: [] });

/** Lo que trae puesto quien no ha encontrado nada mejor. */
export const STARTER: Record<Exclude<Slot, 'weapon'>, string> = { helm: 'hood', armor: 'mail', boots: 'wraps', amulet: 'tooth', pack: 'sack' };
/** Añade los huecos que no existían cuando se guardó la partida. */
function fill(gear: Partial<Profile['gear']>, uid: () => number) { for (const s of SLOTS) if (!gear[s]) gear[s] = starter(uid(), s === 'weapon' ? 'sword' : STARTER[s]); return gear as Profile['gear']; }
export function newProfile(): Profile {
  return {
    v: 1, level: 1, xp: 0, points: 0, attrs: { str: 0, int: 0, agi: 0, end: 0, cun: 0 }, talents: [], mlevel: 0, mxp: 0, mastery: {}, rep: {}, found: [], bags: [], tally: {}, records: {},
    gear: { weapon: starter(1, 'sword'), armor: starter(2, 'mail'), amulet: starter(3, 'tooth'), pack: starter(4, 'sack'), helm: starter(5, 'hood'), boots: starter(6, 'wraps') },
    bag: [], bank: 0, iron: 0, silver: 0, cloth: 0, essence: 0, potions: 1, meal: false, names: [], build: { forge: 0, tavern: 0, church: 0, tower: 0, market: 0, chapel: 0 }, zones: {}, seen: [], flags: { world: 1 }, slain: {}, runs: 0, deaths: 0, best: 0, nextUid: 7, run: null, hero: null, skills: ['spin', 'charge', 'ward'],
  };
}
/** Dice si una partida guardada se puede abrir con esta versión. */
export function canRead(raw: string | null): boolean {
  try { const p = JSON.parse(raw ?? 'null'); return !!p && p.v === 1 && !!p.gear && Object.values(p.gear).every((i: unknown) => !!baseOf((i as Item)?.base)); } catch { return false; }
}
/** Abre una partida, o `null` si no se puede. Quien llama decide qué hacer: aquí nunca se cambia por una vacía a escondidas. */
export function openProfile(raw: string | null): Profile | null {
  const fresh = newProfile();
  try {
    if (!canRead(raw)) return null;
    const p = JSON.parse(raw!);
    const hero = readHero(p.hero), own = CLASSES[hero?.cls ?? 'warrior'].skills, sk = [...new Set<SkillId>([...(Array.isArray(p.skills) ? p.skills as SkillId[] : []).filter(s => own.includes(s)), ...own])];
    const talents = (Array.isArray(p.talents) ? p.talents as TalentId[] : []).filter((t, k, all) => t in TALENTS && TALENTS[t].level <= p.level && all.findIndex(o => TALENTS[o]?.cls === TALENTS[t].cls && TALENTS[o].level === TALENTS[t].level) === k);
    let uid = p.nextUid ?? 1000; fill(p.gear, () => uid++); if (p.run?.home) fill(p.run.home, () => uid++);
    // Antes de la 0.9.0 el Palacio se abría desde las Minas: quien ya lo tenía abierto lo conserva.
    const flags = { ...p.flags }; if (!flags.world) { flags.world = 1; if (flags.mineKills || flags.kingKills) flags.palaceKept = 1; }
    // Hasta la 0.12.0 la Fuerza valía para todos: ahora cada clase tiene su atributo y los puntos van con él.
    const attrs = { ...fresh.attrs, ...p.attrs }; if (p.attrs && !('int' in p.attrs)) { const m = MAIN[hero?.cls ?? 'warrior']; if (m !== 'str') { attrs[m] += attrs.str; attrs.str = 0; } }
    const q: Profile = { ...fresh, ...p, flags, zones: { ...p.zones }, nextUid: uid, hero, talents, skills: sk, attrs, mastery: { ...p.mastery }, tally: { ...p.tally }, records: { ...p.records }, found: Array.isArray(p.found) ? p.found : [], bags: Array.isArray(p.bags) ? p.bags : [], build: { ...fresh.build, ...p.build }, bag: (p.bag ?? []).filter((i: Item) => baseOf(i.base)), ads: readAds(p.ads) };
    if (!p.rep) backfill(q); return q;
  } catch { return null; }
}
/** Ante la duda, empieza de cero sin romperse. */
export const readProfile = (raw: string | null): Profile => openProfile(raw) ?? newProfile();
/** Hay algo que perder. */
export const played = (p: Profile) => !!(p.flags.intro || p.runs || p.run || p.level > 1);

export const classOf = (p: Profile) => p.hero?.cls ?? 'warrior';
/** Las armas, algunas armaduras y los conjuntos son de una clase; el resto sirve a cualquiera. */
export const fits = (p: Profile, i: Item) => { const c = baseOf(i.base).cls; return !c || c === classOf(p); };
export const needs = (i: Item) => i.need ?? 1;
/** De su clase y con nivel suficiente. */
export const canWear = (p: Profile, i: Item) => fits(p, i) && needs(i) <= p.level;
/** Crea o cambia el personaje. Al cambiar de clase, el arma y la armadura propias se guardan y vuelven las mejores de la nueva. */
export function setHero(p: Profile, hero: Hero) {
  const c = CLASSES[hero.cls], changed = !p.hero || p.hero.cls !== hero.cls;
  // El atributo que manda cambia con la clase, y los puntos puestos en él la siguen.
  if (changed && p.hero) { const a = MAIN[p.hero.cls], b = MAIN[hero.cls]; [p.attrs[a], p.attrs[b]] = [p.attrs[b], p.attrs[a]]; }
  p.hero = hero;
  if (changed) p.skills = [...c.skills];
  for (const slot of ['weapon', 'helm', 'armor', 'boots', 'amulet'] as const) {
    // La cota de repuesto vale a todos: al volver a una clase no debe tapar la armadura buena que esperaba en la mochila.
    const old = p.gear[slot], spareMail = slot !== 'weapon' && changed && old.base === STARTER[slot] && !old.rarity && !old.plus && !old.lock;
    if (fits(p, old) && !(spareMail && p.bag.some(i => baseOf(i.base).cls === classOf(p) && baseOf(i.base).slot === slot))) continue;
    const mine = p.bag.filter(i => baseOf(i.base).slot === slot && canWear(p, i)).sort((a, b) => value(b) - value(a))[0];
    if (mine) p.bag.splice(p.bag.indexOf(mine), 1);
    p.gear[slot] = mine ?? starter(p.nextUid++, slot === 'weapon' ? c.weapon : STARTER[slot]);
    if (old.rarity || old.plus || old.lock) store(p, [old]);
  }
}
/** Las dos primeras de su clase, siempre; la tercera, con nivel. Una Memoria, si se sabe o se lleva puesto lo que la guarda. Una ajena a la clase, nunca. */
export const skillOpen = (p: Profile, s: SkillId) => { if (isMem(s)) return usable(p, s); const at = CLASSES[classOf(p)].skills.indexOf(s); return at >= 0 && (at < 2 || p.level >= THIRD_SKILL); };
/** Cambia una habilidad de botón; la que estaba allí ocupa su sitio. */
export function setSkill(p: Profile, slot: 0 | 1 | 2, s: SkillId) { const at = p.skills.indexOf(s); if (at < 0 || !skillOpen(p, s) || !skillOpen(p, p.skills[slot])) return; p.skills[at] = p.skills[slot]; p.skills[slot] = s; }

export { xpNeed };
export function gainXp(p: Profile, n: number): number {
  let ups = 0; n = Math.max(0, Math.round(n)); p.xp += n;
  while (p.xp >= xpNeed(p.level)) { p.xp -= xpNeed(p.level); p.level++; p.points++; ups++; }
  if (masteryOpen(p)) { p.mxp += n; while (p.mxp >= masteryNeed(p.mlevel)) { p.mxp -= masteryNeed(p.mlevel); p.mlevel++; } }
  return ups;
}
export function spend(p: Profile, a: AttrId) { if (p.points > 0 && a in ATTRS) { p.points--; p.attrs[a]++; } }
/** Solo cuentan los de la clase actual: al cambiar y volver, cada clase conserva los suyos. */
export const hasTalent = (p: Profile, t: TalentId) => TALENTS[t].cls === classOf(p) && p.talents.includes(t);
/** Un talento por escalón: elegir uno cierra el otro. */
export const talentOpen = (p: Profile, t: TalentId) => TALENTS[t].cls === classOf(p) && p.level >= TALENTS[t].level && !p.talents.some(o => TALENTS[o].cls === TALENTS[t].cls && TALENTS[o].level === TALENTS[t].level);
export const learn = (p: Profile, t: TalentId) => { if (talentOpen(p, t)) p.talents.push(t); };
/** Reinicio gratis de talentos de la clase y puntos: probar otra combinación nunca se castiga. */
export function respec(p: Profile) { p.talents = p.talents.filter(t => TALENTS[t].cls !== classOf(p)); for (const a of Object.keys(p.attrs) as AttrId[]) { p.points += p.attrs[a]; p.attrs[a] = 0; } p.mastery = {}; }

/** Piezas puestas de un conjunto. Las legendarias cuentan como la pieza de la que salen. */
export const setCount = (p: Profile, s: SetId) => SLOTS.filter(k => baseOf(p.gear[k].base).set === s).length;
export const fullSet = (p: Profile, s: SetId) => setCount(p, s) >= 4;
/** Ruta dominada, si hay cuatro talentos suyos. */
export const mastered = (p: Profile) => ROUTES[classOf(p)].find(r => r.talents.filter(t => p.talents.includes(t)).length >= MASTERY);
export interface Stats { maxHp: number; dmg: number; crit: number; speed: number; coins: number; leech: number; dodge: number; skill: number; armor: number; carry: number; /** Por cuánto se multiplica un crítico. */ critDmg: number; luck: number; /** Cuánto antes se carga la definitiva. */ ult: number;
  /** De dónde sale el daño: arma, lo que suma el atributo y lo que multiplica el resto. */ parts: { base: number; bonus: number; mult: number } }
/** Lo que gana un objeto por venir de la Pesadilla. */
export const deepness = (i: Item) => 1 + (i.deep ?? 0) * 0.05;
const GROWS: StatId[] = ['dmg', 'hp', 'armor', 'carry', 'coins'];
export function itemStat(i: Item, s: StatId) {
  const b = baseOf(i.base).stat?.[s] ?? 0;
  const n = Math.round(b * (b > 0 ? 1 + i.rarity * 0.15 + i.plus * 0.12 : 1)) + i.affixes.filter(a => a[0] === s).reduce((n, a) => n + a[1], 0);
  return n > 0 && i.deep && GROWS.includes(s) ? Math.round(n * deepness(i)) : n;
}
export function weaponDamage(i: Item) { return (baseOf(i.base).weapon?.dmg ?? 0) * (1 + i.rarity * 0.12 + i.plus * 0.1) * deepness(i); }
export function stats(p: Profile, boons: readonly BoonId[] = []): Stats {
  const cls = CLASSES[classOf(p)], master = mastered(p)?.stat as Partial<Record<StatId, number>> | undefined, worn = (Object.keys(SETS) as SetId[]).filter(k => setCount(p, k) >= 2), sum = (s: StatId) => SLOTS.reduce((n, k) => n + itemStat(p.gear[k], s), 0) + worn.reduce((n, k) => n + (SETS[k].stat[s] ?? 0), 0) + (master?.[s] ?? 0);
  const a = p.attrs, at = (k: AttrId) => eff(a[k]), knack = soft(node(p, 'knack') * 2, 25), base = weaponDamage(p.gear.weapon), bonus = base * at(MAIN[classOf(p)]) * PER_POINT, mult = 1 + (sum('dmg') + node(p, 'edge') * 3) / 100;
  const crit = 5 + at('cun') * 2 + sum('crit') + (boons.includes('fortune') ? 15 : 0) + (boons.includes('spark') ? 20 : 0);
  return {
    maxHp: Math.round((100 + cls.hp + at('end') * 10 + sum('hp') + (p.meal ? 15 : 0)) * (1 + (node(p, 'temper') * 3 + nightTrack(p).gain) / 100)),
    dmg: (base + bonus) * mult, parts: { base, bonus, mult },
    // Lo que pasa del 75 % no se pierde: hace más fuertes los críticos.
    crit: Math.min(0.75, crit / 100), critDmg: 1.8 + at('cun') * 0.01 + Math.max(0, crit - 75) / 100, ult: 1 + soft(at('int') * 1.5, 40) / 100,
    luck: soft(at('cun') + repTrack(p, 'names').gain + node(p, 'fortune') * 0.5, 30) / 100,
    speed: 5.3 * (1 + (sum('speed') + cls.speed + soft(at('agi') * 1.2, 30) + (hasTalent(p, 'fleet') ? 12 : hasTalent(p, 'drift') ? 8 : 0)) / 100), coins: 1 + (sum('coins') + collection(p).gain + node(p, 'fortune') * 3) / 100, leech: sum('leech') + (boons.includes('executioner') ? 5 : 0),
    dodge: 1 - knee(sum('dodge') + soft(at('agi'), 25) + knack, 40, 65) / 100, skill: 1 - knee(sum('skill') + soft(at('int'), 25) + knack, 40, 65) / 100, armor: Math.round(sum('armor') + at('str') + node(p, 'ward') * 3),
    carry: Math.round(24 + at('end') * 3 + at('str') + sum('carry') + (boons.includes('tornbag') ? 20 : 0)),
  };
}
/** Parte del golpe que llega con esa defensa: 1 es todo. */
export const taken = (armor: number) => 100 / (100 + armor * 2.2);
export const has = (p: Profile, legend: string) => Object.values(p.gear).some(i => i.base === legend);

export function makeItem(p: Profile, rng: Rng, luck: number, minRarity = 0, zone?: ZoneId): Item {
  const r = rng.next() - luck, rarity = Math.max(minRarity, r < 0.03 ? 3 : r < 0.16 ? 2 : r < 0.48 ? 1 : 0);
  const all = (rarity === 3 ? LEGENDS : BASES).filter(b => (!b.zone || b.zone === zone) && (!b.cls || b.cls === classOf(p))), own = all.filter(b => b.zone);
  // Primero el hueco y luego la pieza: que haya más cascos no debe dejar sin armas.
  let pool = all; if (own.length && rng.next() < 0.3) pool = own; else if (rarity < 3) { let n = rng.next(); const slot = SLOTS.find(s => (n -= SHARE[s]) < 0) ?? 'weapon'; pool = all.filter(b => b.slot === slot); }
  return forgeItem(p, rng, pool[rng.int(pool.length)], rarity, 2);
}
/** Con qué frecuencia sale cada hueco. */
const SHARE: Record<Slot, number> = { weapon: 0.24, helm: 0.17, armor: 0.2, boots: 0.17, amulet: 0.14, pack: 0.08 };
/** Nivel que pide cada rareza, y el mínimo de lo que solo sale en una zona. */
export const NEED = { rarity: [1, 3, 6, 9], forest: 4, mines: 7, ruins: 8, palace: 10 };
/** Objeto concreto. `ahead`: cuántos niveles por encima del tuyo puede pedir como mucho. */
export function forgeItem(p: Profile, rng: Rng, base: Base, rarity: number, ahead: number): Item {
  const ids = (Object.keys(STATS) as StatId[]).filter(s => base.slot === 'weapon' || s !== 'dmg');
  const affixes: [StatId, number][] = [];
  for (let k = 0; k < Math.min(3, rarity); k++) { const s = ids.splice(rng.int(ids.length), 1)[0], [a, b] = STATS[s].roll; affixes.push([s, Math.round(rng.range(a, b))]); }
  return { uid: p.nextUid++, base: base.id, rarity, plus: 0, affixes, need: Math.min(p.level + ahead, Math.max(NEED.rarity[rarity], base.zone ? NEED[base.zone] : 1)) };
}
export const maxPlus = (p: Profile) => p.build.forge ? 8 : 3;
/** La Fragua hace precio a quien le trae trabajo. */
const cut = (p: Profile | undefined, n: number) => p ? Math.max(1, Math.round(n * (1 - repTrack(p, 'hearth').gain / 100))) : n;
export const upgradeCost = (i: Item, p?: Profile) => ({ coins: cut(p, Math.round((6 + i.plus * 6 + i.rarity * 3) * (1 + (i.deep ?? 0) * 0.1))), iron: 1 + i.plus, silver: Math.max(0, i.plus - 5) });
export function upgrade(p: Profile, i: Item): boolean {
  const c = upgradeCost(i, p);
  if (i.plus >= maxPlus(p) || p.bank < c.coins || p.iron < c.iron || p.silver < c.silver) return false;
  p.bank -= c.coins; p.silver -= c.silver; p.iron -= c.iron; i.plus++; p.rep.hearth = (p.rep.hearth ?? 0) + 1; return true;
}
export const scrapValue = (i: Item) => 1 + i.rarity + i.plus + Math.floor((i.deep ?? 0) / 4);
export const scrapEssence = (i: Item) => [0, 1, 3, 6][i.rarity];
/** Orden de valor para la mochila: rareza y luego mejoras. */
export const value = (i: Item) => i.rarity * 3 + i.plus * 2 + (i.deep ?? 0) * 0.8;
export const sortBag = (p: Profile) => { const at = (i: Item) => SLOTS.indexOf(baseOf(i.base).slot); p.bag.sort((a, b) => at(a) - at(b) || value(b) - value(a) || a.uid - b.uid); };
/** Lo que sobra: común o raro, sin mejorar ni bloquear, de tu clase y peor que lo puesto. Lo decide quien llama con `keep`. */
export const spare = (p: Profile, keep: (i: Item) => boolean) => p.bag.filter(i => !i.lock && i.rarity < 2 && !i.plus && fits(p, i) && !keep(i));
export function scrap(p: Profile, uid: number) { const k = p.bag.findIndex(i => i.uid === uid && !i.lock); if (k < 0) return; const [i] = p.bag.splice(k, 1); p.iron += scrapValue(i); p.essence += scrapEssence(i); }
/** En la cripta la mochila es lo encontrado en la expedición; en la aldea, la guardada. */
export function equip(p: Profile, uid: number, bag = p.bag) {
  const k = bag.findIndex(i => i.uid === uid); if (k < 0 || !canWear(p, bag[k])) return;
  const s = baseOf(bag[k].base).slot; [p.gear[s], bag[k]] = [bag[k], p.gear[s]];
}
/** Si no cabe todo, se funde lo menos valioso, nunca lo mejor. */
export function store(p: Profile, items: Item[]) {
  for (const i of items) collect(p, i.base);
  p.bag.push(...items);
  while (p.bag.length > BAG) { const free = p.bag.filter(i => !i.lock); if (!free.length) break; scrap(p, free.reduce((a, b) => value(b) < value(a) ? b : a).uid); }
}

// ---------- Tienda y creación ----------
export interface Shop { /** Ya se pidió otra remesa en esta expedición. */ again?: boolean; /** Expedición y clase para las que se surtió. */ at: string; items: Item[]; iron: number; cloth: number }
export const PRICE = { buy: [10, 22, 55, 0], sell: [3, 7, 16, 40], plus: 4, iron: 5, cloth: 4, potion: 12, stock: 5, potions: 4, again: 15 };
export const buyPrice = (i: Item, p?: Profile) => cut(p, Math.round(PRICE.buy[i.rarity] * (p ? factor(p, 'gear') : 1) * (p?.ads?.sale ? 1 - AD.sale : 1)));
export const sellPrice = (i: Item, p?: Profile) => Math.floor((PRICE.sell[i.rarity] + i.plus * PRICE.plus + (i.deep ?? 0) * 2) * (p ? factor(p, 'sell') : 1));
/** Lo que cuesta hoy un material o una poción. */
export const goodPrice = (p: Profile, g: 'potion' | 'iron' | 'cloth') => Math.max(1, Math.round(PRICE[g] * factor(p, g)));
/** El puesto cambia con cada expedición. Nunca vende legendarias: esas se ganan. */
export function stock(p: Profile, again = false): Shop {
  const at = `${p.runs}-${classOf(p)}`; if (p.shop?.at === at && !again) return p.shop;
  const r = new Rng(p.runs * 613 + (again ? 9973 : 0) + CLASSES[classOf(p)].name.m[0].length * 31 + 7), own = BASES.filter(b => !b.zone && (!b.cls || b.cls === classOf(p)) && b.id !== 'hood' && b.id !== 'wraps'), items: Item[] = [];
  const put = (slots: Slot[], rarity: number) => { const all = own.filter(b => slots.includes(b.slot) && !items.some(i => i.base === b.id)); items.push(forgeItem(p, r, all[r.int(all.length)], rarity, 1)); };
  put(['weapon'], 1); put(['helm', 'boots'], r.next() < 0.5 ? 0 : 1); put(['armor', 'amulet', 'pack'], 1); put([...SLOTS], p.level >= 5 ? 2 : 1);
  if (p.build.market) put([...SLOTS], 2);
  return p.shop = { at, items, iron: PRICE.stock, cloth: PRICE.stock, ...(again ? { again } : {}) };
}
/** Con el mercado en pie, Olmo cambia el género una vez por expedición. */
export function restock(p: Profile): boolean { if (!p.build.market || stock(p).again || p.bank < PRICE.again) return false; p.bank -= PRICE.again; stock(p, true); return true; }
export const bagFull = (p: Profile) => p.bag.length >= BAG;
export function buy(p: Profile, uid: number): boolean {
  const s = stock(p), k = s.items.findIndex(i => i.uid === uid); if (k < 0 || bagFull(p) || p.bank < buyPrice(s.items[k], p)) return false;
  const [i] = s.items.splice(k, 1); p.bank -= buyPrice(i, p); if (p.ads?.sale) delete p.ads.sale; p.bag.push(i); collect(p, i.base); return true;
}
export function buyGood(p: Profile, g: 'iron' | 'cloth' | 'potion'): boolean {
  const s = stock(p); if (p.bank < goodPrice(p, g) || (g === 'potion' ? p.potions >= PRICE.potions : !s[g])) return false;
  p.bank -= goodPrice(p, g); if (g === 'potion') p.potions++; else { s[g]--; p[g]++; } return true;
}
/** Cambia una pieza común sin bloquear por otra, común o rara. */
export function swapCommon(p: Profile, uid: number, rng: Rng): Item | undefined {
  const k = p.bag.findIndex(i => i.uid === uid && !i.rarity && !i.lock); if (k < 0) return; const old = p.bag[k], all = BASES.filter(b => !b.zone && b.id !== old.base && b.id !== 'hood' && b.id !== 'wraps' && (!b.cls || b.cls === classOf(p)));
  const i = forgeItem(p, rng, all[rng.int(all.length)], rng.next() < 1 / 3 ? 1 : 0, 1); p.bag[k] = i; collect(p, i.base); return i;
}
/** Vende algo de la mochila. Lo puesto y lo bloqueado no se vende. */
export function sell(p: Profile, uid: number): boolean { const k = p.bag.findIndex(i => i.uid === uid && !i.lock); if (k < 0) return false; p.bank += sellPrice(p.bag.splice(k, 1)[0], p); return true; }

export interface Cost { coins: number; iron: number; cloth: number; essence: number }
const COST: Record<Slot, [number, number, number]> = { weapon: [24, 5, 2], armor: [20, 4, 5], helm: [14, 3, 3], boots: [14, 1, 5], amulet: [16, 2, 1], pack: [12, 0, 6] };
/** Lo que se puede crear: todo lo normal de tu clase. Lo de Minas y Palacio y lo legendario solo se encuentra. */
export const recipes = (p: Profile, slot: Slot) => BASES.filter(b => b.slot === slot && !b.zone && (!b.cls || b.cls === classOf(p)) && b.id !== 'hood' && b.id !== 'wraps');
/** Las piezas de conjunto salen épicas y piden esencia; las demás, raras. */
export const craftCost = (b: Base): Cost => { const [coins, iron, cloth] = COST[b.slot]; return { coins: coins + (b.set ? 16 : 0), iron, cloth, essence: b.set ? 4 : 0 }; };
export const canPay = (p: Profile, c: Cost) => p.bank >= c.coins && p.iron >= c.iron && p.cloth >= c.cloth && p.essence >= c.essence;
export function craft(p: Profile, id: string): Item | null {
  const b = baseOf(id), c = b && craftCost(b); if (!b || !recipes(p, b.slot).includes(b) || !canPay(p, c) || bagFull(p)) return null;
  p.bank -= c.coins; p.iron -= c.iron; p.cloth -= c.cloth; p.essence -= c.essence;
  const i = forgeItem(p, new Rng(p.nextUid * 131 + p.runs), b, b.set ? 2 : 1, 0); p.bag.push(i); collect(p, i.base); return i;
}

/** `mats` son los materiales además de las monedas; `when`, cuándo se puede levantar. */
export const BUILD: Record<Building, { cost: number; name: Tx; gain: Tx; mats?: Partial<Record<'iron' | 'cloth' | 'essence', number>>; when?: (p: Profile) => boolean; wait?: Tx }> = {
  forge: { cost: 40, name: ['la forja', 'the forge'], gain: ['El equipo llega hasta +6, y con plata de las Minas hasta +8', 'Gear can reach +6, and +8 with silver from the Mines'] },
  tavern: { cost: 30, name: ['la taberna', 'the tavern'], gain: ['Comida caliente gratis: +15 de vida. Abre la vitrina de legendarias y la tarjeta de héroe', 'Free hot meal: +15 health. Opens the legendary display and the hero card'] },
  church: { cost: 35, name: ['la botica', 'the apothecary'], gain: ['Llevas una poción más, y Ágata prepara dos remedios nuevos', 'Carry one more potion, and Agata brews two new remedies'] },
  tower: { cost: 60, mats: { iron: 6 }, name: ['la torre de vigía', 'the watchtower'], gain: ['Empieza en la piedra de camino de cada zona y ve directo a una bolsa que dejaste', 'Start at each zone\'s waystone and go straight to a bag you left'], when: p => !!p.flags.metIria, wait: ['Hace falta alguien que conozca los caminos. Quizá en el Bosque.', 'It needs someone who knows the paths. Perhaps in the Wood.'] },
  market: { cost: 50, mats: { cloth: 6 }, name: ['el mercado', 'the market'], gain: ['Olmo trae siempre una pieza épica y puede cambiar el género una vez por expedición. Avisa del precio de mañana', 'Olmo always brings an epic piece and can swap his goods once per run. He tells you tomorrow\'s price'] },
  chapel: { cost: 80, mats: { essence: 4 }, name: ['la capilla', 'the chapel'], gain: ['Eliges un favor antes de cada expedición', 'Choose a favour before every run'], when: p => !!p.flags.metTeo, wait: ['Solo un cantero podría levantarla. Quizá quede alguno en las Ruinas.', 'Only a stonemason could raise it. Perhaps one is left in the Ruins.'] },
};
export const maxPotions = (p: Profile) => 2 + p.build.church;
export const canBuild = (p: Profile, b: Building) => { const q = BUILD[b]; return !p.build[b] && (!q.when || q.when(p)) && p.bank >= q.cost && Object.entries(q.mats ?? {}).every(([k, n]) => p[k as 'iron'] >= n); };
export function construct(p: Profile, b: Building): boolean { if (!canBuild(p, b)) return false; p.bank -= BUILD[b].cost; for (const [k, n] of Object.entries(BUILD[b].mats ?? {})) p[k as 'iron'] -= n; p.build[b] = 1; return true; }

// ---------- Curación ----------
export interface Remedy { name: Tx; text: Tx; icon: string; cost: Partial<Record<'bank' | 'cloth' | 'essence', number>>; /** Pide la botica reconstruida. */ church?: boolean }
/** Uno por expedición. Se prepara con Ágata y se gasta al salir. */
export const REMEDIES: Record<RemedyId, Remedy> = {
  salve: { icon: '🩹', name: ['Vendas de lino', 'Linen bandages'], text: ['Cada sala que limpies te cura un 8 % de vida.', 'Every room you clear heals 8% of your health.'], cost: { bank: 6, cloth: 2 } },
  tonic: { icon: '⚗️', name: ['Tónico fuerte', 'Strong tonic'], text: ['Las pociones curan un 65 % de vida en vez de un 45 %.', 'Potions heal 65% of your health instead of 45%.'], cost: { bank: 10, essence: 1 }, church: true },
  balm: { icon: '🌿', name: ['Bálsamo de corteza', 'Bark balm'], text: ['Zarzas, pinchos y el rayo del obelisco te hieren la mitad.', 'Brambles, spikes and the obelisk ray hurt you half as much.'], cost: { bank: 8, cloth: 3 }, church: true },
};
export const canBrew = (p: Profile, id: RemedyId) => { const r = REMEDIES[id]; return p.remedy !== id && (!r.church || !!p.build.church) && Object.entries(r.cost).every(([k, n]) => p[k as 'bank'] >= n); };
/** Cambiar de remedio devuelve lo que costó el anterior. */
export function brew(p: Profile, id: RemedyId): boolean { if (!canBrew(p, id)) return false; if (p.remedy) for (const [k, n] of Object.entries(REMEDIES[p.remedy].cost)) p[k as 'bank'] += n; for (const [k, n] of Object.entries(REMEDIES[id].cost)) p[k as 'bank'] -= n; p.remedy = id; return true; }
/** Cura gratis: la mochila de pociones llena hasta donde cabe. */
export function refill(p: Profile): number { const n = Math.max(0, maxPotions(p) - p.potions); p.potions += n; return n; }
export const nextLost = (p: Profile) => LOST.find(l => !p.names.includes(l.id));
export const itemName = (i: Item, l: 0 | 1) => baseOf(i.base).name[l] + (i.plus ? ` +${i.plus}` : '');

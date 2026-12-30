import { ENEMIES, type EnemyKind, type Tx } from './data';
import { sub, SEED_MAX } from './dungeon';
import { FACTIONS, addRep, count, type Faction } from './growth';
import { dayOf, nightOpen, weekOf, weekZone } from './night';
import { gainXp, type Profile } from './profile';
import { xpNeed } from './growth';
import { ORDER, ZONES, type RunState, type ZoneId } from './run';

/** Contratos: tres al día y dos a la semana. Se cumplen jugando, no caducan a media expedición y no castigan a quien falta. */
export type Goal = 'kill' | 'win' | 'room' | 'coins' | 'elite' | 'heavy' | 'seed' | 'night';
export interface Contract { goal: Goal; /** Enemigo, zona o tipo de sala. */ of?: string; need: number; from: number; done?: boolean; faction: Faction; coins: number; rep: number; xp: number; essence?: number }
export interface Work { day: number; daily: Contract[]; week: number; weekly: Contract[] }
export const weekSeed = (week: number) => sub(week, 'semana').int(SEED_MAX);
/** Zona de la semilla semanal: la que toque, o la Cripta si aún está cerrada. */
export const seedZone = (p: Profile, week: number): ZoneId => { const z = ORDER[week % ORDER.length]; return ZONES[z].open(p) ? z : 'crypt'; };
const tally = (p: Profile, k: string) => p.tally[k] ?? 0;
const read = (p: Profile, c: Pick<Contract, 'goal' | 'of'>): number => c.goal === 'kill' ? p.slain[c.of as EnemyKind] ?? 0 : c.goal === 'win' ? p.zones[c.of as ZoneId]?.wins ?? 0 : tally(p, c.goal === 'room' ? 'r:' + c.of : c.goal === 'seed' || c.goal === 'night' ? `${c.goal}:${c.of}` : c.goal);
export const progress = (p: Profile, c: Contract) => Math.max(0, Math.min(c.need, read(p, c) - c.from));
const make = (p: Profile, c: Omit<Contract, 'from'>): Contract => ({ ...c, from: read(p, c) });
function daily(p: Profile, day: number): Contract[] {
  const r = sub(day, 'contrato'), open = ORDER.filter(z => ZONES[z].open(p)), known = (Object.keys(p.slain) as EnemyKind[]).filter(k => (p.slain[k] ?? 0) >= 3 && ENEMIES[k].hp < 90 && k !== 'mimic' && k !== 'debt').sort(), tier = open.length, pay = { coins: 14 + tier * 5, rep: 8, xp: Math.round(xpNeed(p.level) * 0.2) };
  const kind = known.length ? known[r.int(known.length)] : 'minion', small = ['minion', 'sprout', 'scarab', 'wolf'].includes(kind), z = open[r.int(open.length)], ev = (['dark', 'flood', 'sleeper', 'hoard', 'elite', 'treasure'] as const)[r.int(6)];
  return [make(p, { goal: 'kill', of: kind, need: small ? 14 : 6, faction: 'hearth', ...pay }), r.next() < 0.5 ? make(p, { goal: 'win', of: z, need: 1, faction: 'road', ...pay }) : make(p, { goal: 'room', of: ev, need: 2, faction: 'road', ...pay }), r.next() < 0.5 ? make(p, { goal: 'coins', need: 40 + tier * 15, faction: 'names', ...pay }) : make(p, { goal: 'heavy', need: 4, faction: 'names', ...pay })];
}
function weekly(p: Profile, week: number): Contract[] {
  const xp = Math.round(xpNeed(p.level) * 0.6), a = make(p, { goal: 'seed', of: String(week), need: 1, faction: 'road', coins: 60, rep: 25, xp, essence: 4 });
  return nightOpen(p) ? [a, make(p, { goal: 'night', of: weekZone(week), need: 1, faction: 'names', coins: 80, rep: 30, xp, essence: 6 })] : [a, make(p, { goal: 'elite', need: 12, faction: 'hearth', coins: 60, rep: 25, xp, essence: 3 })];
}
/** El tablón de hoy. Si el reloj va hacia atrás no se renueva: así no se repite un día. */
export function board(p: Profile, now: number): Work | null {
  if (!p.flags.bossKills) return null; const day = dayOf(now), week = weekOf(day), w = p.work;
  if (!w) return p.work = { day, daily: daily(p, day), week, weekly: weekly(p, week) };
  if (day > w.day) { w.day = day; w.daily = daily(p, day); } if (week > w.week) { w.week = week; w.weekly = weekly(p, week); } return w;
}
export const allWork = (p: Profile): Contract[] => p.work ? [...p.work.daily, ...p.work.weekly] : [];
export const goalText = (c: Contract): Tx => {
  const z = c.of && c.of in ZONES ? ZONES[c.of as ZoneId].name : ['', ''], R: Record<string, Tx> = { dark: ['salas oscuras', 'dark rooms'], flood: ['salas inundadas', 'flooded rooms'], sleeper: ['guaridas con algo dormido', 'lairs with something asleep'], hoard: ['salas de tesoro pesado', 'heavy hoard rooms'], elite: ['salas de élite', 'elite rooms'], treasure: ['salas de tesoro', 'treasure rooms'] };
  switch (c.goal) {
    case 'kill': return [`Vence a ${c.need}: ${ENEMIES[c.of as EnemyKind].name[0]}`, `Beat ${c.need}: ${ENEMIES[c.of as EnemyKind].name[1]}`];
    case 'win': return [`Vence al jefe: ${z[0]}`, `Beat the boss: ${z[1]}`];
    case 'room': return [`Pasa por ${c.need} ${R[c.of!][0]}`, `Go through ${c.need} ${R[c.of!][1]}`];
    case 'coins': return [`Lleva a casa ${c.need} monedas`, `Bring home ${c.need} coins`];
    case 'elite': return [`Vence a ${c.need} élites`, `Beat ${c.need} elites`];
    case 'heavy': return [`Limpia ${c.need} salas con carga media o pesada`, `Clear ${c.need} rooms with a medium or heavy load`];
    case 'seed': return ['Termina la semilla de la semana', 'Finish the seed of the week'];
    default: return [`Pesadilla: vence al jefe de la semana (${z[0]})`, `Nightmare: beat the boss of the week (${z[1]})`];
  }
};
/** Entrega lo cumplido. No hay que ir a buscarlo a ningún sitio. */
export function claimWork(p: Profile): Contract[] {
  return allWork(p).filter(c => !c.done && progress(p, c) >= c.need).map(c => { c.done = true; p.bank += c.coins; p.essence += c.essence ?? 0; addRep(p, c.faction, c.rep); gainXp(p, c.xp); count(p, 'contracts'); return c; });
}
/** Cierra una expedición: récords, reputación y lo que cuentan los contratos. Devuelve los récords batidos. */
export function settleRun(p: Profile, s: RunState, home: boolean, won: boolean): string[] {
  if (s.prologue) return []; const out: string[] = [], rec = p.records, z = s.zone ?? 'crypt', best = (k: 'coins' | 'kills' | 'deep', v: number) => { if (!s.helped && v > (rec[k] ?? 0)) { rec[k] = v; out.push(k); } };
  best('kills', s.kills); if (home) { best('coins', s.coins); count(p, 'coins', s.coins); }
  // El tiempo solo cuenta con la expedición entera: sin atajo y sin venir de otro piso.
  if (won && !s.cut && !s.helped && !s.night && s.time && s.time < (rec.time?.[z] ?? Infinity)) { (rec.time ??= {})[z] = Math.round(s.time * 10) / 10; out.push('time'); }
  return out;
}
/** Al caer un jefe. */
export function bossBeaten(p: Profile, s: RunState): boolean {
  addRep(p, 'road', 3); if (p.work && s.shared && s.seed === weekSeed(p.work.week)) count(p, `seed:${p.work.week}`);
  if (!s.night) return false; count(p, `night:${s.zone}`); if (s.helped || s.night <= (p.records.deep ?? 0)) return false; p.records.deep = s.night; return true;
}
export { FACTIONS };

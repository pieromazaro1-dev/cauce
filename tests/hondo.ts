// Hasta dónde se llega en la Pesadilla según lo crecido que esté el héroe: node hondo.js [clase] [partidas]
import { fresh, playRun } from './bot';
import { gainXp, learn, makeItem, type Profile } from '../src/core/profile';
import { MAIN, NODES, master, masteryPoints, type NodeId } from '../src/core/growth';
import { startNight, weekZone } from '../src/core/night';
import { baseOf, type AttrId } from '../src/core/data';
import { talentsOf } from '../src/core/talents';
import { Rng } from '../src/core/rng';
import type { ClassId } from '../src/core/hero';
declare const process: { argv: string[] };
const [cls = 'warrior', games = '16', floors = '1,3,5,10,20,40'] = process.argv.slice(2);
/** Un héroe de ese nivel, con equipo del piso que le toca y los puntos repartidos entre daño, vida y astucia. */
export function grown(cls: ClassId, level: number, deep: number): Profile {
  const p = fresh(cls); p.flags.kingKills = 1; p.runs = 40; while (p.level < level) gainXp(p, 4000);
  const by: AttrId[] = [MAIN[cls], 'end', MAIN[cls], 'cun', 'end']; for (let k = 0; p.points > 0; k++) { p.points--; p.attrs[by[k % 5]]++; }
  p.records.deep = deep; const ids = Object.keys(NODES) as NodeId[]; for (let k = 0; masteryPoints(p) > 0; k++) master(p, ids[k % 3]);
  for (const t of talentsOf(cls)) learn(p, t); Object.assign(p.build, { forge: 1, tavern: 1, church: 1 }); p.meal = true; p.potions = 3;
  const r = new Rng(level); for (const g of Object.values(p.gear)) { const s = baseOf(g.base).slot; let i; do i = makeItem(p, r, 0.2, 2); while (baseOf(i.base).slot !== s || baseOf(i.base).cls && baseOf(i.base).cls !== cls); i.plus = 6; i.deep = deep || undefined; p.gear[s] = i; } return p;
}
if (process.argv[1]?.includes("hondo")) for (const n of floors.split(',').map(Number)) {
  const level = 20 + n * 2, out: string[] = []; for (const [name, skill] of [['normal', 0.7], ['experto', 0.92]] as const) { let won = 0, t = 0; for (let g = 0; g < +games; g++) { const p = grown(cls as ClassId, level, n - 1), o = playRun(p, g * 97 + 5, skill, undefined, 'crypt', q => startNight(q, g * 97 + 5, 1e9, n, weekZone(g))); won += +o.won; t += o.time; } out.push(`${name} ${Math.round(won / +games * 100)}% ${Math.round(t / +games)}s`); }
  console.log(cls, `piso ${n} nivel ${level}`, out.join(' | '));
}

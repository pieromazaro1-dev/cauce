// Peligro alto con equipo +8: npx vite build --ssr tests/extremo.ts --outDir node_modules/.ext && node node_modules/.ext/extremo.js [clase] [zona] [partidas]
import { fresh, playRun } from './bot';
import { ZONES, type ZoneId } from '../src/core/run';
import { learn } from '../src/core/profile';
import { talentsOf } from '../src/core/talents';
import type { ClassId } from '../src/core/hero';
declare const process: { argv: string[] };
const [cls = 'warrior', only, n = '40'] = process.argv.slice(2);
for (const zone of ['crypt', 'mines', 'palace'] as ZoneId[]) {
  if (only && only !== zone) continue; const out: string[] = [];
  for (const d of [5, 8, 10]) for (const [name, skill] of [['normal', 0.7], ['experto', 0.92]] as const) {
    let won = 0; for (let s = 0; s < +n; s++) { const p = fresh(cls as ClassId); p.level = 20; p.attrs = { str: 9, end: 9, cun: 3, agi: 3 }; p.potions = 3; p.runs = 20; p.build = { forge: 1, tavern: 1, church: 1 }; for (const t of talentsOf(cls as ClassId)) learn(p, t); for (const g of Object.values(p.gear)) { g.plus = 8; g.rarity = 3; } p.flags.news = 9; p.flags[ZONES[zone].flag] = d; won += +playRun(p, s * 41 + 7, skill, undefined, zone).won; }
    out.push(`peligro ${d} ${name} ${Math.round(won / +n * 100)}%`);
  }
  console.log(cls, zone.padEnd(6), out.join(' | '));
}

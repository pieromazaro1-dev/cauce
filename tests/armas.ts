// Equilibrio de armas y favores con el jugador artificial: npm run equilibrio:armas [armas|favores] [clase]
import { playRun, fresh } from './bot';
import { BASES, BOONS, type BoonId } from '../src/core/data';
import type { ClassId } from '../src/core/hero';
import { Room } from '../src/core/room';
declare const process: { argv: string[] };
const [what = 'armas', only] = process.argv.slice(2), N = what === 'favores' ? 200 : 300, pct = (n: number) => Math.round(n / N * 100);
const run = (cls: ClassId, weapon: string, first?: BoonId) => {
  const orig = Room.prototype.offerBoons; let won = 0, time = 0;
  if (first) Room.prototype.offerBoons = function (this: Room) { return this.run!.boons.includes(first) ? orig.call(this) : [first]; };
  for (let s = 0; s < N; s++) { const p = fresh(cls); p.potions = 2; p.level = 5; p.attrs = { str: 2, end: 2, cun: 0 }; p.gear.weapon.base = weapon; const o = playRun(p, s * 37 + 5, 0.7); if (o.won) won++; time += o.time; }
  Room.prototype.offerBoons = orig; return { won: pct(won), time: Math.round(time / N) };
};
for (const cls of ['warrior', 'mage', 'hunter'] as ClassId[]) {
  if (only && only !== cls) continue; const arms = BASES.filter(b => b.cls === cls).map(b => b.id);
  if (what === 'armas') console.log(cls.padEnd(8), arms.map(w => { const r = run(cls, w); return `${w} ${r.won}% ${r.time}s`; }).join(' | '));
  else console.log(cls.padEnd(8), (Object.keys(BOONS) as BoonId[]).map(b => `${b} ${run(cls, arms[0], b).won}%`).join(' | '));
}

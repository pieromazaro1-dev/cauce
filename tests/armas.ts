// Equilibrio de armas y favores con el jugador artificial: npm run equilibrio:armas [armas|favores|talentos] [clase]
import { playRun, fresh } from './bot';
import { BASES, BOONS, type BoonId } from '../src/core/data';
import { TALENTS, talentsOf, type TalentId } from '../src/core/talents';
import { CLASSES, type ClassId } from '../src/core/hero';
import { Room } from '../src/core/room';
declare const process: { argv: string[] };
const [what = 'armas', only] = process.argv.slice(2), N = what === 'favores' ? 200 : what === 'talentos' ? 170 : 300, pct = (n: number) => Math.round(n / N * 100);
const run = (cls: ClassId, weapon: string, first?: BoonId, talent?: TalentId) => {
  const orig = Room.prototype.offerBoons; let won = 0, time = 0, ults = 0;
  if (first) Room.prototype.offerBoons = function (this: Room) { return this.run!.boons.includes(first) ? orig.call(this) : [first]; };
  for (let s = 0; s < N; s++) { const p = fresh(cls); p.potions = 2; p.level = 5; p.attrs = { str: 2, end: 2, cun: 0, agi: 0 }; p.gear.weapon.base = weapon; if (talent) { p.talents = [talent]; if (['bastion', 'twostep', 'nimble'].includes(talent)) p.skills = [CLASSES[cls].skills[0], CLASSES[cls].skills[2]]; } const o = playRun(p, s * 37 + 5, 0.7, r => { if (r.events.some(e => e.t === 'ult')) ults++; }); if (o.won) won++; time += o.time; }
  Room.prototype.offerBoons = orig; return { won: pct(won), time: Math.round(time / N), ults: (ults / N).toFixed(1) };
};
for (const cls of ['warrior', 'mage', 'hunter'] as ClassId[]) {
  if (only && only !== cls) continue; const arms = BASES.filter(b => b.cls === cls && b.slot === 'weapon').map(b => b.id);
  if (what === 'armas') console.log(cls.padEnd(8), arms.map(w => { const r = run(cls, w); return `${w} ${r.won}% ${r.time}s ×${r.ults}`; }).join(' | '));
  else if (what === 'talentos') console.log(cls.padEnd(8), `sin ${run(cls, arms[0]).won}% |`, talentsOf(cls).map(t => `${TALENTS[t].level}:${t} ${run(cls, arms[0], undefined, t).won}%`).join(' | '));
  else console.log(cls.padEnd(8), (Object.keys(BOONS) as BoonId[]).map(b => `${b} ${run(cls, arms[0], b).won}%`).join(' | '));
}

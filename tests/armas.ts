// Equilibrio de armas y favores con el jugador artificial: npm run equilibrio:armas
import { playRun, fresh } from './bot';
import { BOONS, type BoonId } from '../src/core/data';
import { Room } from '../src/core/room';
const N = 200, pct = (n: number) => Math.round(n / N * 100);
const run = (weapon: string, first?: BoonId) => {
  const orig = Room.prototype.offerBoons; let won = 0, time = 0;
  if (first) Room.prototype.offerBoons = function (this: Room) { return this.run!.boons.includes(first) ? orig.call(this) : [first]; };
  for (let s = 0; s < N; s++) { const p = fresh(); p.potions = 2; p.level = 5; p.attrs = { str: 2, end: 2, cun: 0 }; p.gear.weapon.base = weapon; const o = playRun(p, s * 37 + 5, 0.7); if (o.won) won++; time += o.time; }
  Room.prototype.offerBoons = orig; return { won: pct(won), time: Math.round(time / N) };
};
console.log('ARMAS  ', ['sword', 'greatsword', 'axe'].map(w => { const r = run(w); return `${w} ${r.won}% ${r.time}s`; }).join(' | '));
console.log('FAVORES', (Object.keys(BOONS) as BoonId[]).map(b => `${b} ${run('axe', b).won}%`).join(' | '));

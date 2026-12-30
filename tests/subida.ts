// Una partida que sigue tras la historia: cuánto sube con cada expedición. node subida.js [clase] [expediciones] [semilla] [ads: siempre con el tope de experiencia extra]
import { playRun } from './bot';
import { grown } from './hondo';
import { equip, scrap, upgrade } from '../src/core/profile';
import { better } from '../src/core/sheet';
import { NODES, master, masteryPoints, renown, type NodeId } from '../src/core/growth';
import { nightTop, startNight, weekZone } from '../src/core/night';
import { bossBeaten } from '../src/core/contracts';
import { logRun } from '../src/core/run';
import { stats } from '../src/core/profile';
import type { ClassId } from '../src/core/hero';
declare const process: { argv: string[] };
const [cls = 'warrior', runs = '80', seed = '1', ads = ''] = process.argv.slice(2), p = grown(cls as ClassId, 18, 0), ids = Object.keys(NODES) as NodeId[]; for (const g of Object.values(p.gear)) g.plus = 3;
let won = 0, stuck = 0, time = 0, down = 0; const out: string[] = [];
for (let k = 1; k <= +runs; k++) {
  if (ads) p.ads = { next: 0, step: 6, day: 0, pct: 25, left: 900, seen: 0 };
  const n = Math.max(1, nightTop(p) - (down > 1 ? 2 : 0)), o = playRun(p, +seed * 1e4 + k * 97, 0.8, undefined, 'crypt', q => startNight(q, +seed * 1e4 + k * 97, 1e9, n, weekZone(k >> 2))); time += o.time; stuck += +(o.path.at(-1) === 'ATASCO');
  if (o.won) { won++; down = 0; bossBeaten(p, o.run); } else { down++; p.bank += 20; } logRun(p, o.run, o.won); p.potions = 3; p.meal = true;
  for (const i of [...p.bag]) if (better(p, i)) equip(p, i.uid); else scrap(p, i.uid); for (const g of Object.values(p.gear)) while (upgrade(p, g)); for (let m = 0; masteryPoints(p) > 0; m++) master(p, ids[m % 5]);
  if ([5, 10, 20, 40, 80, 160].includes(k)) out.push(`${k} exp: piso ${p.records.deep ?? 0} niv ${p.level} ✦${p.mlevel} ren ${renown(p)} daño ${Math.round(stats(p).dmg)} vida ${stats(p).maxHp} ${Math.round(time / 3600 * 10) / 10}h`);
}
console.log(cls, `gana ${Math.round(won / +runs * 100)}% atasco ${stuck}\n  ` + out.join('\n  '));

import { fresh, playRun, plan } from './bot';
import type { AttrId } from '../src/core/data';
import { construct, equip, learn, upgrade } from '../src/core/profile';
import { better } from '../src/core/sheet';
import { raise } from '../src/core/run';
import { talentsOf } from '../src/core/talents';
declare const process: { argv: string[] };
const med = (a: number[]) => [...a].sort((x, y) => x - y)[a.length >> 1] ?? 0;
const cls = (process.argv[2] ?? 'warrior') as 'warrior' | 'mage' | 'hunter';
// Segundo argumento: atributos en orden, por ejemplo `str,end,agi`.
// Tercero: partidas por perfil; con 40, una casilla baila unos 7 puntos.
const games = +(process.argv[4] ?? 40);
if (process.argv[3]) plan.attrs = process.argv[3].split(',') as AttrId[];
for (const [name, skill] of [['novato', 0.45], ['normal', 0.7], ['experto', 0.92]] as const) {
  const by: { won: boolean; depth: number; time: number; coins: number; level: number }[][] = Array.from({ length: 6 }, () => []);
  for (let g = 0; g < games; g++) { const p = fresh(cls); p.potions = 2; for (let n = 0; n < 6; n++) { p.potions = 2; p.runs++; const o = playRun(p, g * 1000 + n * 17 + 3, skill); by[n].push({ won: o.won, depth: o.run.depth, time: o.time, coins: o.run.coins, level: p.level }); // En el juego cada victoria endurece las siguientes expediciones: aquí también.
    if (o.won) { raise(p, o.run); p.flags.bossKills = (p.flags.bossKills ?? 0) + 1; } else { p.deaths++; p.bank += 15; p.iron += 3; }
    for (const t of talentsOf(cls)) learn(p, t); construct(p, 'tavern'); if (p.build.tavern) p.meal = true; upgrade(p, p.gear.weapon); upgrade(p, p.gear.armor); for (const i of [...p.bag]) { if (better(p, i)) equip(p, i.uid); } } }
  console.log(cls, name.padEnd(8), by.map((r, n) => `#${n + 1} gana ${Math.round(r.filter(x => x.won).length / r.length * 100)}% sala ${med(r.map(x => x.depth))} ${Math.round(med(r.map(x => x.time)))}s niv ${med(r.map(x => x.level))} mon ${med(r.map(x => x.coins))}`).join(' | '));
}

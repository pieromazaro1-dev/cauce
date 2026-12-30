// Cuánto se gana y en qué orden alcanza para reconstruir la aldea. Jugador artificial normal, seis partidas de cada clase por zona. node economia.js [partidas]
import { fresh, playRun } from './bot';
import { better } from '../src/core/sheet';
import { BUILD, construct, equip, learn, upgrade, type Building } from '../src/core/profile';
import { raise, ZONES, type ZoneId } from '../src/core/run';
import { talentsOf } from '../src/core/talents';
declare const process: { argv: string[] };
const games = +(process.argv[2] ?? 60), med = (a: number[]) => [...a].sort((x, y) => x - y)[a.length >> 1] ?? 0, runs = 24, home: number[][] = Array.from({ length: runs }, () => []), saved: number[][] = Array.from({ length: runs }, () => []), built: Record<string, number[]> = {}, WAY: [ZoneId, string][] = [['crypt', 'bossKills'], ['forest', 'forestKills'], ['ruins', 'ruinKills'], ['palace', 'kingKills']];
for (const cls of ['warrior', 'mage', 'hunter'] as const) for (let g = 0; g < games; g++) {
  const p = fresh(cls); for (let k = 0; k < runs; k++) {
    const z = WAY.find(([, f]) => !p.flags[f])?.[0] ?? 'palace', was = p.bank; p.potions = 2; p.runs++; const o = playRun(p, g * 1000 + k * 17 + 3, 0.7, undefined, z);
    if (o.won) { raise(p, o.run); const f = ZONES[z].kills; p.flags[f] = (p.flags[f] ?? 0) + 1; } else p.deaths++;
    home[k].push(p.bank - was); for (const t of talentsOf(cls)) learn(p, t);
    for (const b of Object.keys(BUILD) as Building[]) if (!p.build[b] && construct(p, b)) (built[b] ??= []).push(k + 1);
    for (const i of [...p.bag]) if (better(p, i)) equip(p, i.uid); if (p.build.forge) { upgrade(p, p.gear.weapon); upgrade(p, p.gear.armor); } saved[k].push(p.bank);
  }
}
for (const [a, b] of [[0, 2], [3, 5], [6, 11], [12, 17], [18, 23]]) console.log(`| ${a + 1}–${b + 1} | ${med(home.slice(a, b + 1).flat())} | ${med(saved.slice(a, b + 1).flat())} |`);
for (const [b, a] of Object.entries(built)) console.log(b, BUILD[b as Building].cost, 'expedición', med(a), `${Math.round(a.length / games / 3 * 100)}%`);

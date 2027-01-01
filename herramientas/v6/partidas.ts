// Partida avanzada de la 0.26.0: la juega el jugador artificial con las reglas reales, zona a zona. No escribe valores a mano salvo los encuentros de la historia, que dependen de diálogos.
// Uso: vite build --ssr herramientas/v6/partidas.ts --outDir node_modules/.partidas --logLevel error && node node_modules/.partidas/partidas.js > salida.json
import { fresh, playRun } from '../../tests/bot';
import { construct, equip, learn, scrap, upgrade, type Building } from '../../src/core/profile';
import { better } from '../../src/core/sheet';
import { bossBeaten } from '../../src/core/contracts';
import { ZONES, logRun, type ZoneId } from '../../src/core/run';
import { LOST } from '../../src/core/data';
import { TALENTS, type TalentId } from '../../src/core/talents';
import { leave } from '../../src/core/bags';
import { chapter } from '../../src/core/lore';
const p = fresh('warrior'); p.hero!.name = 'Alba'; Object.assign(p.flags, { intro: 1, learn: 2, metFerran: 1, metIria: 1, metTeo: 1, metLope: 1 }); p.seen.push('tomo1');
let seed = 2600;
for (const z of ['crypt', 'forest', 'mines', 'ruins', 'palace'] as ZoneId[]) for (let won = 0, k = 0; won < 3 && k < 40; k++) {
  if (!ZONES[z].open(p)) break; p.potions = 3; p.meal = !!p.build.tavern; p.runs++; const o = playRun(p, ++seed, 0.9, undefined, z); logRun(p, o.run, o.won);
  if (o.won) { won++; p.flags[ZONES[z].kills] = (p.flags[ZONES[z].kills] ?? 0) + 1; bossBeaten(p, o.run); } else { p.deaths++; leave(p, { zone: z, depth: Math.min(o.run.depth, 4), coins: Math.floor(o.run.coins * 0.6), run: -1, fell: true }); p.bank += 20; }
  for (const b of ['forge', 'tavern', 'church', 'tower', 'market', 'chapel'] as Building[]) construct(p, b);
  for (const i of [...p.bag]) if (better(p, i)) equip(p, i.uid); for (const g of Object.values(p.gear)) upgrade(p, g); while (p.bag.length > 14) scrap(p, p.bag[0].uid);
}
for (const t of Object.keys(TALENTS) as TalentId[]) learn(p, t); p.names.push(...LOST.slice(0, 4).map(l => l.id)); leave(p, { zone: 'forest', depth: 3, coins: 44, run: p.runs }); p.bag[0].lock = true;
p.flags.chapter = chapter(p) + 1; p.run = null; console.log(JSON.stringify(p));

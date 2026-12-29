// Informe de equilibrio con bots. Se lanza con: npm run equilibrio
import { play } from './bot';
const med = (a: number[]) => a.length ? [...a].sort((x, y) => x - y)[a.length >> 1].toFixed(0) : '-';
for (const [name, k] of Object.entries({ prudente: { size: 5, care: 3.5 }, normal: { size: 8, care: 2.5 }, temerario: { size: 12, care: 1 } })) {
  const t0 = Date.now(), r: ReturnType<typeof play>[] = [];
  for (let seed = 1; seed <= 24 && Date.now() - t0 < 14000; seed++) r.push(play(seed, k, 600));
  const f = (key: string) => `${med(r.map(x => x.marks[key]).filter(Boolean))}s(${r.filter(x => x.marks[key]).length})`;
  console.log(name, `n=${r.length}`, `gana=${r.filter(x => x.s.state === 'won').length} pierde=${r.filter(x => x.s.state === 'lost').length}`,
    `dur=${med(r.map(x => x.s.time))}s`, `cierre=${f('close')} nivel=${f('level')} puerta1=${f('gate1')} puerta2=${f('gate2')}`,
    `niveles=${med(r.map(x => x.s.level))} purif=${med(r.map(x => x.s.stats.purified))} mayor=${med(r.map(x => x.s.stats.biggest))}`);
}

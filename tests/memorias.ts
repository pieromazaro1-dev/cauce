// Equilibrio de las Memorias con el jugador artificial: npm run equilibrio:memorias [clase] [partidas] [una|todas] [parte/de]
import { playRun, fresh } from './bot';
import { CLASSES, type ClassId, type MemId } from '../src/core/hero';
import { MEMORIES, MEMS, place } from '../src/core/memorias';
declare const process: { argv: string[] };
const [cls = 'warrior', games = '200', what = 'una', part = '1/1', only = ''] = process.argv.slice(2), N = +games, [at, of] = part.split('/').map(Number), c = cls as ClassId, own = MEMS.filter(m => MEMORIES[m].cls === c);
type Combo = (MemId | undefined)[];
const combos: Combo[] = [[]]; const go = (k: number, now: Combo) => { if (k === 3) { if (now.some(Boolean)) combos.push(now); return; } for (const m of [undefined, ...own]) if (!m || !now.includes(m)) go(k + 1, [...now, m]); }; go(0, []);
// El orden de los botones no cambia nada al jugador artificial: basta con qué se lleva y qué se deja.
const key = (x: Combo) => `${x.filter(Boolean).sort().join('+') || 'normal'}${x.some(Boolean) ? ` (en vez de ${CLASSES[c].skills.filter((_, k) => x[k]).join('+')})` : ''}`, seen = new Set<string>();
const list = combos.filter(x => { const k = key(x), ok = !seen.has(k) && (what === 'todas' || x.filter(Boolean).length < 2); seen.add(k); return ok; }).filter(x => !only || key(x) === 'normal' || only.split(',').includes(key(x).split(' ')[0])).filter((_, k) => k % of === at - 1);
for (const x of list) { let won = 0, time = 0; for (let s = 0; s < N; s++) { const p = fresh(c); p.potions = 2; p.level = 5; p.attrs = { int: 0, str: 2, end: 2, cun: 0, agi: 0 }; x.forEach((m, k) => { if (m) { p.flags['mem_' + m] = 2; place(p, m, k as 0); } }); const o = playRun(p, s * 37 + 5, 0.7); if (o.won) won++; time += o.time; } console.log(`${(won / N * 100).toFixed(1).padStart(5)}% ${Math.round(time / N)}s ${c} ${key(x)}`); }

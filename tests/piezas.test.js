import { readFileSync, readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { HOMES, SPOTS } from '../src/core/village';

it('toda pieza que pide el decorado viene en su paquete', () => {
  const have = new Set(['aldea', 'mazmorra', 'minas', 'armas'].flatMap(k => { const b = readFileSync(`public/modelos/${k}.glb`), j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString()); return j.nodes.map(n => `${k}/${(n.name ?? '').replace('#', '')}`); }));
  const code = readdirSync('src/view').map(f => readFileSync('src/view/' + f, 'utf8')).join('\n'), asked = [...code.matchAll(/(?:add|prop|piece)\('(aldea|mazmorra|minas|armas)', '(\w+)'/g)].map(m => `${m[1]}/${m[2]}`).filter(a => !a.endsWith('_')); expect(asked.length).toBeGreaterThan(40);
  for (const a of [...asked, ...Object.values(SPOTS).filter(s => s.piece).map(s => 'aldea/' + s.piece), ...HOMES.map(h => 'aldea/' + h[2])]) expect(have.has(a), a).toBe(true);
});

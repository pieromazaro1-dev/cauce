import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { BASES, LEGENDS, RARITY } from '../src/core/data';
import { GEAR } from '../src/view/relics';
import { TOOLS } from '../src/view/tools';
import { BOOTS, HELMS } from '../src/view/wear';
it('cada objeto tiene su figura, y la que se ve puesta es propia', () => {
  const b = readFileSync('public/modelos/armas.glb'), have = new Set(JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString()).nodes.map((n: { name?: string }) => (n.name ?? '').replace('#', ''))), dress = readFileSync('src/view/assets.ts', 'utf8'), miss: string[] = [];
  for (const x of [...BASES, ...LEGENDS]) {
    const ok = x.slot === 'helm' ? HELMS[x.id] : x.slot === 'boots' ? BOOTS[x.id] : x.slot === 'weapon' ? [x.weapon!.model, x.weapon!.shield].every(m => !m || TOOLS[m] || have.has(m)) : x.slot === 'armor' ? x.id === 'mail' || dress.includes(`case '${x.id}'`) : GEAR[x.id];
    if (!ok) miss.push(`${x.id} (${x.slot})`);
  }
  expect(miss).toEqual([]); expect(new Set(RARITY.map(r => r.mark)).size).toBe(RARITY.length);
});

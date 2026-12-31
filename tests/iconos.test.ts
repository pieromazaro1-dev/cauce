import { expect, it } from 'vitest'; import { readFileSync, readdirSync } from 'node:fs'; import { join } from 'node:path';
// Marcas tipográficas que toda letra trae: se dejan como están.
const PLAIN = '→▸●○◆◇★☆✦▲▼❚◀▶';
const files = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? files(join(d, f.name)) : /\.(ts|css)$/.test(f.name) ? [join(d, f.name)] : []);
it('ningún emoji del sistema: cada dibujo del juego está en la fuente propia', () => {
  const css = readFileSync('src/ui/ui.css', 'utf8'), own = new Set([.../unicode-range:([^}]+)/.exec(css)![1].matchAll(/U\+([0-9A-F]+)/g)].map(m => parseInt(m[1], 16))), miss = new Set<string>();
  for (const f of files('src')) for (const c of readFileSync(f, 'utf8').match(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF\u2190-\u21FF\u2300-\u23FF\u25A0-\u25FF]/gu) ?? []) if (!PLAIN.includes(c) && !own.has(c.codePointAt(0)!)) miss.add(`${c} ${f}`);
  expect([...miss]).toEqual([]); expect(own.size).toBeGreaterThan(95);
});

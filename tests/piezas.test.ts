import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { RARITY } from '../src/core/data';
/** Sistema visual de la Fase 2: contraste medido sobre el fondo más claro que puede quedar detrás. */
const css = readFileSync('src/ui/ui.css', 'utf8'), v = (n: string) => new RegExp(`--v-${n}:(#[0-9a-f]+)`).exec(css)![1];
const rgb = (h: string) => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16)), lum = (c: number[]) => { const [r, g, b] = c.map(x => (x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a: number[], b: number[]) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); }, over = (h: string, under: number[]) => { const a = h.length > 7 ? parseInt(h.slice(7), 16) / 255 : 1; return rgb(h).map((c, k) => c * a + under[k] * (1 - a)); };
// Detrás, un fotograma blanco entero con su velo: peor no puede ser.
const back = over(v('veil'), [255, 255, 255]), panels = [over(v('panel'), back), over(v('panel-2'), back)];
describe('sistema visual', () => {
  it('todo el texto llega a 4,5 a 1 sobre el panel, y las líneas y rarezas a 3 a 1', () => {
    for (const p of panels) { for (const t of ['title', 'text', 'soft', 'on']) expect(ratio(rgb(v(t)), p), t).toBeGreaterThanOrEqual(4.5); for (const t of ['edge', 'bar', 'xp']) expect(ratio(rgb(v(t)), p), t).toBeGreaterThanOrEqual(3); for (const r of RARITY) expect(ratio(rgb(r.color), p), r.name[0]).toBeGreaterThanOrEqual(3); }
    for (const g of ['gold', 'gold-2', 'shine']) expect(ratio(rgb(v('ink')), rgb(v(g))), g).toBeGreaterThanOrEqual(4.5); for (const b of ['bad', 'bad-2']) expect(ratio(rgb(v('title')), rgb(v(b))), b).toBeGreaterThanOrEqual(4.5);
  });
  it('ninguna ventana lleva un color suelto de texto: salen de las variables', () => { const own = readFileSync('src/ui/piezas.css', 'utf8'); expect(own.match(/[{;]color:#[0-9a-f]+/g)).toBeNull(); expect(own.match(/font-size:\d+px/g)).toEqual(['font-size:32px']); });
  it('los espacios van de 4 en 4', () => { for (let k = 1; k < 7; k++) expect(parseInt(new RegExp(`--v-${k}:(\\d+)px`).exec(css)![1]) % 4).toBe(0); });
  it('la letra pesa menos de 32 KB y su licencia va con el juego', () => { expect(readFileSync('src/ui/fuente/alegreya.woff').length).toBeLessThan(32768); expect(readFileSync('public/LICENCIAS-TERCEROS.txt', 'utf8')).toContain('The Alegreya Project Authors'); });
  it('la página de muestra no entra en lo que se publica', () => { expect(readdirSync('dist').some(f => /pieza/.test(f))).toBe(false); });
});

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CLASSES, SKILLS } from '../src/core/hero'; import { ULTS } from '../src/core/talents'; import { MOVES, SKILL, ULT } from '../src/ui/iconos'; import { KEYS, keyName } from '../src/ui/teclas';
const all = { ...MOVES, ...SKILL, ...ULT }, css = readFileSync('src/ui/mandos.css', 'utf8');
describe('mandos de pelea', () => {
  it('cada habilidad y cada definitiva tiene su icono, y no hay dos iguales', () => { for (const c of Object.values(CLASSES)) for (const s of c.skills) expect(SKILL[s as keyof typeof SKILL], s).toBeTruthy(); expect(Object.keys(SKILL).sort()).toEqual(Object.keys(SKILLS).sort()); for (const u of Object.values(ULTS)) expect(ULT[u.id]).toBeTruthy(); expect(new Set(Object.values(all)).size).toBe(Object.keys(all).length); });
  it('una sola familia: misma caja, sin colores propios ni imágenes, y rellenos', () => { for (const [k, v] of Object.entries(all)) { expect(v, k).toContain('viewBox="0 0 24 24"'); expect(v, k).toContain('fill="currentColor"'); expect(v, k).not.toMatch(/#[0-9a-f]{3,6}|<image|href|url\(/i); } });
  it('la tecla que se enseña es la primera del mapa', () => { expect(['dodge', 'skill', 'skill2', 'skill3', 'ult', 'potion', 'drop'].map(k => keyName(k))).toEqual(['Espacio', 'Q', 'X', 'Z', 'V', 'R', 'F']); expect(new Set(Object.keys(KEYS)).size).toBe(Object.keys(KEYS).length); });
  it('ninguna animación mueve sombras, tamaños ni filtros', () => { for (const m of css.matchAll(/@keyframes \w+\{((?:[^{}]*\{[^}]*\})+)\}/g)) for (const p of m[1].matchAll(/([a-z-]+):/g)) expect(['opacity', 'transform', 'scale', 'translate']).toContain(p[1]); expect(css).not.toMatch(/transition:[^;}]*(box-shadow|filter|width|height)/); });
  it('los mandos no usan filtros y cada uno va en su capa: con ellos un teléfono bajaba de 30 a 20 imágenes por segundo', () => { const rules = css.replace(/\/\*[\s\S]*?\*\//g, ''); expect(rules).not.toMatch(/filter:/); expect(rules.match(/will-change:transform/g)?.length).toBeGreaterThanOrEqual(2); });
});

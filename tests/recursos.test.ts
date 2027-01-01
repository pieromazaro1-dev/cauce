import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GOODS } from '../src/core/goods';
import { PRICE, newProfile, upgradeCost } from '../src/core/profile';

describe('recursos', () => {
  it('cada uno tiene icono, nombre y uso, distintos y en los dos idiomas', () => { const all = Object.values(GOODS); for (const pick of [(g: typeof all[0]) => g.icon, (g: typeof all[0]) => g.name[0], (g: typeof all[0]) => g.name[1], (g: typeof all[0]) => g.use[0], (g: typeof all[0]) => g.use[1]]) { expect(new Set(all.map(pick)).size).toBe(all.length); for (const g of all) expect(pick(g)).toBeTruthy(); } });
  it('los nombres no se escriben en ningún otro sitio de las pantallas', () => { for (const f of ['src/ui/ui.ts', 'src/ui/map.ts', 'src/main.ts']) expect(readFileSync(f, 'utf8'), f).not.toMatch(/L\('([^\w\s']+ |\d+ de )?(Hierro|Retales|Esencia|Plata ahogada|Monedas|Llave)'/iu); });
  it('la plata hace falta justo por encima de +6', () => { const i = { ...newProfile().gear.weapon }; i.plus = 5; expect(upgradeCost(i).silver).toBe(0); i.plus = 6; expect(upgradeCost(i).silver).toBeGreaterThan(0); expect(PRICE.iron).toBeGreaterThan(0); });
});

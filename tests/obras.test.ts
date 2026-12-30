import { describe, expect, it } from 'vitest';
import { LOOKS, PLAIN, lookOpen } from '../src/core/looks';
import { newProfile, readProfile, stats } from '../src/core/profile';
import { renown } from '../src/core/growth';
import { Room } from '../src/core/room';
import { villageRules } from '../src/core/village';
import { GIVE, MOST_LIGHTS, WORKS, buildWork, giveBack, hasWork, riverLights, wellOpen, worksLeft } from '../src/core/works';
const rich = (bank = 1e5) => { const p = newProfile(); Object.assign(p.build, { forge: 1, tavern: 1, church: 1, market: 1 }); p.bank = bank; p.names = ['a']; return p; };
describe('monedas que sobran', () => {
  it('el pozo espera a que la aldea esté en pie', () => { const p = newProfile(); p.bank = 1e5; expect(wellOpen(p)).toBe(false); expect(buildWork(p, 'garden')).toBe(false); expect(giveBack(p, 50)).toBe(false); expect(p.bank).toBe(1e5);
    const uses = (q: typeof p) => { const r = new Room(q, null, 'village'); villageRules(r, q); return r.uses.some(u => u.kind === 'well'); }; expect(uses(p)).toBe(false); expect(uses(rich())).toBe(true); });
  it('cada obra se paga una vez y se conserva al guardar', () => { const p = rich(), all = WORKS.reduce((n, w) => n + w.cost, 0); for (const w of WORKS) { expect(buildWork(p, w.id)).toBe(true); expect(buildWork(p, w.id)).toBe(false); } expect(p.bank).toBe(1e5 - all); expect(worksLeft(readProfile(JSON.stringify(p)))).toEqual([]); });
  it('sin nadie traído a casa no se venden piedras con nombres', () => { const p = rich(); p.names = []; expect(worksLeft(p).some(w => w.id === 'stones')).toBe(false); expect(buildWork(p, 'stones')).toBe(false); expect(p.bank).toBe(1e5); });
  it('sin dinero no hay obra ni deuda', () => { const p = rich(119); expect(buildWork(p, 'garden')).toBe(false); expect(giveBack(p, 500)).toBe(false); expect(giveBack(p, -5)).toBe(false); expect(p.bank).toBe(119); expect(hasWork(p, 'garden')).toBe(false); });
  it('devolver no tiene tope, las luces sí, y abre tres colores', () => { const p = rich(20000), shut = LOOKS.filter((_, k) => !lookOpen(p, k + PLAIN)).length; for (let k = 0; k < 40; k++) expect(giveBack(p, GIVE[1])).toBe(true); expect(p.bank).toBe(0); expect(riverLights(p)).toBe(MOST_LIGHTS); expect(shut - LOOKS.filter((_, k) => !lookOpen(p, k + PLAIN)).length).toBe(3); });
  it('nada de esto hace más fuerte', () => { const p = rich(), was = JSON.stringify([stats(p), renown(p)]); for (const w of WORKS) buildWork(p, w.id); giveBack(p, 20000); expect(JSON.stringify([stats(p), renown(p)])).toBe(was); });
});

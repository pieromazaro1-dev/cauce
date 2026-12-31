import { describe, expect, it, beforeAll, vi } from 'vitest';
import * as T from 'three';
import { BASES, LEGENDS, RARITY } from '../src/core/data';

beforeAll(() => { const x = { createRadialGradient: () => ({ addColorStop() {} }), fillRect() {}, fillStyle: '' }; vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => x }) }); });
const load = async () => ({ ...await import('../src/view/brillo'), ...await import('../src/view/surface'), ...await import('../src/view/capas'), ...await import('../src/view/wear') });

describe('materiales por rareza', () => {
  it('el barniz crece con la rareza: el común queda mate y solo el legendario tiene brillo que se mueve', async () => {
    const { COAT, AURA } = await load(); expect(COAT).toHaveLength(RARITY.length); expect(COAT[0][0]).toBe(0); for (let k = 1; k < 4; k++) expect(COAT[k][0]).toBeGreaterThan(COAT[k - 1][0]);
    expect(COAT.map(c => c[2] > 0)).toEqual([false, false, false, true]); expect(AURA.map(a => a > 0)).toEqual([false, false, true, true]);
  });
  it('cada elemento tiene su color y toda pieza legendaria da luz de un color conocido', async () => {
    const { HUE, RARE, hueOf } = await load(), known = new Set([...Object.values(HUE), ...RARE]); expect(new Set(Object.values(HUE)).size).toBe(6);
    for (const b of [...BASES, ...LEGENDS]) expect(known.has(hueOf({ base: b.id, rarity: 3 })), b.id).toBe(true);
  });
  it('un común nunca toma el color del elemento: la rareza se sigue leyendo', async () => { const { RARE, hueOf } = await load(); expect(hueOf({ base: 'staff', rarity: 0 })).toBe(RARE[0]); expect(hueOf({ base: 'staff', rarity: 1 })).toBe(RARE[1]); });
  it('apagar las capas quita barniz y luz propia sin cambiar de material', async () => {
    const { polish, surface, setLayers } = await load(), m = surface({ body: true }), i = { base: 'staff', rarity: 3 }, u = m.userData as { coat: { value: T.Vector4 }; aura: { value: T.Vector4 } };
    polish(m, i); expect(u.coat.value.x).toBeGreaterThan(0.5); expect(u.aura.value.w).toBeGreaterThan(0);
    setLayers({ pbr: false, glow: false }, false); polish(m, i); expect(u.coat.value.x).toBe(0); expect(u.aura.value.w).toBe(0); setLayers({}, false);
  });
  it('las gemas de los cascos son cristal', async () => { const { helmet, KIND } = await load(), a = helmet('highbrow').getAttribute('life'); let n = 0; for (let i = 0; i < a.count; i++) if (a.getX(i) === KIND.gem) n++; expect(n).toBe(24); });
  it('piel y tela no reciben barniz en el sombreado', async () => { const { surface } = await load(), s = { uniforms: {}, vertexShader: '', fragmentShader: '#include <common>#include <color_fragment>#include <opaque_fragment>' }; (surface().onBeforeCompile as unknown as (s: unknown) => void)(s); expect(s.fragmentShader).toContain('float takes = kind > 2.7 && kind < 3.5 ? 1. : kind > 5.5 && kind < 6.5 ? .45 : 0.'); });
});

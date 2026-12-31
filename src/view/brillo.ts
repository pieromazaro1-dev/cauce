import * as T from 'three';
import { baseOf } from '../core/data';
import type { Item } from '../core/profile';
import { layer } from './capas';
import { surface } from './surface';

/** De qué es la luz de cada cosa. Solo se ve: no cambia el daño ni las resistencias. */
export type Element = 'fire' | 'ice' | 'bolt' | 'venom' | 'holy' | 'dark';
export const HUE: Record<Element, number> = { fire: 0xff6a20, ice: 0x6fd4ff, bolt: 0xa9a0ff, venom: 0x86f04a, holy: 0xffd873, dark: 0xb24cff };
/** Color propio de cada rareza cuando la pieza no tiene elemento. */
export const RARE = [0xd8d2c4, 0x6fb7ff, 0xc98bff, 0xffb52e];
const SETS: Record<string, Element> = { stars: 'bolt', frost: 'ice', dusk: 'dark', hunt: 'venom' };
const OWN: Record<string, Element> = {
  collector: 'fire', comet: 'fire', emberrobe: 'fire', lantern: 'fire', shortfuse: 'fire', undertow: 'ice', lastwinter: 'ice', frostmantle: 'ice', staff: 'bolt', wand: 'bolt', splitbell: 'bolt', kingsbane: 'bolt',
  thornblade: 'venom', rootstaff: 'venom', thornbow: 'venom', briarheart: 'venom', evergreen: 'venom', sundial: 'holy', sundisc: 'holy', chakram: 'holy', oath: 'holy', lastlight: 'holy', verdict: 'holy', highbrow: 'holy', longroad: 'holy',
  tome: 'dark', bonestaff: 'dark', scepter: 'dark', widow: 'dark', nameless: 'dark', moonless: 'dark', shade: 'dark', headsman: 'dark', leadheart: 'dark',
};
export const elementOf = (base: string): Element | undefined => { const b = baseOf(base) as { set?: string } | undefined; return OWN[base] ?? SETS[b?.set ?? '']; };
export const hueOf = (i: { base: string; rarity: number }) => { const e = elementOf(i.base); return e && i.rarity > 1 ? HUE[e] : RARE[i.rarity]; };

/** Barniz por rareza: cuánto, qué tan afilado el brillo, cuánto barre la luz y cuánto se alisa el metal (negativo: más mate). */
export const COAT: [number, number, number, number][] = [[0, 12, 0, -0.16], [0.28, 16, 0, 0.02], [0.75, 70, 0, 0.1], [0.95, 110, 1, 0.13]];
/** Luz propia por rareza: solo épico y legendario. */
export const AURA = [0, 0, 0.8, 1.5];
const C = new T.Color();
/** Da a un material el acabado de una pieza. */
export function polish(m: T.Material, i: { base: string; rarity: number }, light = 1, woven = false) {
  const u = m.userData as { coat?: { value: T.Vector4 }; aura?: { value: T.Vector4 } }; if (!u.coat || !u.aura) return;
  if (layer('pbr') && !woven) u.coat.value.set(...COAT[i.rarity]); else u.coat.value.set(0, 1, 0, 0);
  C.set(hueOf(i)); u.aura.value.set(C.r, C.g, C.b, layer('glow') ? AURA[i.rarity] * light * (woven ? 0.6 : 1) : 0);
}
const kept = new Map<string, T.MeshStandardMaterial>();
/** Mismo aspecto con acabado propio. Se guarda por imagen, objeto y rareza: no crea un material por arma. */
export function finished(o: T.Mesh, i: Item | { base: string; rarity: number }): T.Mesh {
  const was = o.material as T.MeshStandardMaterial, key = [was.map?.uuid, i.base, i.rarity].join(); let m = kept.get(key); if (!m) kept.set(key, m = surface({ map: was.map, body: true })); polish(m, i); o.material = m; return o;
}
const glass = new Map<string, T.MeshStandardMaterial>();
/** Frasco lleno de algo que alumbra. */
export function brimming(o: T.Mesh, hue: number, k = 0.55): T.Mesh { if (!layer('glow')) return o; const was = o.material as T.MeshStandardMaterial, key = [was.map?.uuid, hue].join(); let m = glass.get(key); if (!m) { glass.set(key, m = surface({ map: was.map, body: true })); C.set(hue); (m.userData.aura.value as T.Vector4).set(C.r, C.g, C.b, -k); } o.material = m; return o; }

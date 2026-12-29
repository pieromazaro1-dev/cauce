import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Rng } from '../core/rng';
import type { Room } from '../core/room';
import type { Deck } from '../core/water';
import type { Batch } from './assets';

/** Altura de las tarimas y hasta dónde sube el agua. El suelo queda a 0 y el héroe se hunde un poco al mojarse. */
export const DECK = 0.22, FLOOD = 0.17, SINK = 0.3;
/** Tinte de cada sala de las Minas, sobre las mismas luces que la mazmorra. */
export const MINE = { bg: 0x0a1920, sky: 0x7fb4c4, tint: 0xb8ccd0, floor: 0x9fb0b4 };

/** Tarimas, agua y aviso de la crecida. Devuelve lo que hay que mover en cada fotograma. */
export function flood(room: Room, group: T.Group, b: Batch): (t: number, dt: number) => void {
  const tide = room.tide; if (!tide) return () => {};
  const r = new Rng(room.run!.seed + 5), { hw, hd } = room;
  // Desagües: hacia ese muro arrastra el agua las monedas.
  for (const z of [-hd * 0.55, 0, hd * 0.55]) b.add('mazmorra', 'floor_tile_big_grate', tide.side * (hw - 0.9), z, { s: 0.42, y: 0.04, tint: 0x8fa4ac });
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!; x.fillStyle = '#d8e8ea'; x.fillRect(0, 0, 128, 128);
  for (let k = 0; k < 30; k++) { x.fillStyle = k % 3 ? '#b4d2d6' : '#ffffff'; x.beginPath(); x.roundRect(r.range(0, 108), r.range(0, 124), r.range(10, 30), 2.5, 2); x.fill(); }
  const map = new T.CanvasTexture(c); map.wrapS = map.wrapT = T.RepeatWrapping; map.repeat.set(5, 7); map.colorSpace = T.SRGBColorSpace;
  const calm = new T.Color(0x2a8fa0), danger = new T.Color(0xc2402e), mat = new T.MeshBasicMaterial({ map, color: calm, transparent: true, opacity: 0.8, depthWrite: false }), water = new T.Mesh(new T.PlaneGeometry(hw * 2 + 0.4, hd * 2 + 14), mat);
  water.rotation.x = -Math.PI / 2; water.position.set(0, -0.3, 6.6); water.renderOrder = 1; water.userData.own = true; water.visible = false; group.add(water);
  const wood = new T.MeshLambertMaterial({ vertexColors: true }), decks = new Map<Deck, { g: T.Group; rim: T.MeshBasicMaterial; gone: number }>();
  for (const d of tide.decks) {
    const g = new T.Group(), parts: T.BufferGeometry[] = [], col = new T.Color(), plank = (w: number, h: number, l: number, px: number, py: number, pz: number, hex: number) => { const p = new T.BoxGeometry(w, h, l).translate(px, py, pz), n = p.getAttribute('position').count, a = new Float32Array(n * 3); col.set(hex).multiplyScalar(0.88 + r.next() * 0.24); for (let i = 0; i < n; i++) col.toArray(a, i * 3); p.setAttribute('color', new T.BufferAttribute(a, 3)); parts.push(p); };
    const n = Math.round(d.hd * 2 / 0.5), w = d.hd * 2 / n; for (let k = 0; k < n; k++) plank(d.hw * 2, 0.12, w - 0.05, r.range(-0.05, 0.05), DECK - 0.06, -d.hd + w * (k + 0.5), 0xa87548);
    for (const s of [-1, 1]) { plank(0.16, 0.16, d.hd * 2, s * (d.hw - 0.3), DECK - 0.16, 0, 0x6b4a30); for (const q of [-1, 1]) plank(0.26, 0.5, 0.26, s * d.hw, 0.25, q * d.hd, 0x7d5636); }
    const m = new T.Mesh(mergeGeometries(parts), wood); m.receiveShadow = m.castShadow = true; m.userData.own = true; parts.forEach(p => p.dispose());
    // Un marco de luz señala lo que queda a salvo cuando el agua avisa.
    const s = new T.Shape([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, q]) => new T.Vector2(a * (d.hw + 0.16), q * (d.hd + 0.16)))); s.holes.push(new T.Path([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, q]) => new T.Vector2(a * (d.hw - 0.02), q * (d.hd - 0.02)))));
    const rim = new T.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0, depthWrite: false, fog: false }), edge = new T.Mesh(new T.ShapeGeometry(s).rotateX(-Math.PI / 2), rim); edge.position.y = DECK + 0.02; edge.renderOrder = 2; edge.userData.own = true;
    g.add(m, edge); g.position.set(d.x, 0, d.z); group.add(g); decks.set(d, { g, rim, gone: 0 });
  }
  return (t, dt) => {
    const surge = room.zones.find(z => z.shape === 'flood'), wake = tide.phase !== 'dry' && tide.phase !== 'fall';
    water.visible = tide.level > 0.01 || tide.phase === 'warn'; const seep = tide.phase === 'warn' ? 0.04 + Math.sin(t * 9) * 0.015 : -0.3 + tide.level * (FLOOD + 0.3); water.position.y = Math.max(seep, tide.level > 0 ? -0.3 + tide.level * (FLOOD + 0.3) : seep); mat.opacity = tide.phase === 'warn' ? 0.35 : 0.8;
    map.offset.set(tide.side * -t * 0.12, Math.sin(t * 0.8) * 0.02); mat.color.copy(calm); if (surge) mat.color.lerp(danger, 0.35 + 0.6 * surge.t / surge.dur);
    for (const [d, k] of decks) {
      const alive = tide.decks.includes(d); if (!alive) { k.gone += dt; k.g.position.y = -k.gone * 0.9; k.g.rotation.z = k.gone * 0.25; if (k.gone > 1.2) k.g.visible = false; k.rim.opacity = 0; continue; }
      const shake = d.breaking ? Math.sin(t * 50) * 0.05 : 0; k.g.position.x = d.x + shake; k.rim.color.set(d.breaking ? 0xff4030 : 0xffe08a); k.rim.opacity = d.breaking ? 0.9 : wake ? 0.55 + Math.sin(t * 7) * 0.3 : 0;
    }
  };
}

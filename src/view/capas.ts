import type { Tx } from '../core/data';

/** Las doce capas gráficas. Cada una se enciende y se apaga sola; apagada, el juego se ve como antes de tenerla. */
export type Layer = 'mesh' | 'physics' | 'relief' | 'shadows' | 'fog' | 'pbr' | 'mirror' | 'glow' | 'blur' | 'sparks' | 'bloom' | 'color';
export type Layers = Record<Layer, boolean>;
export const LAYERS: [Layer, Tx, Tx][] = [
  ['mesh', ['Figuras con detalle', 'Detailed figures'], ['Equipo en piezas propias y menos detalle de lejos', 'Gear as separate pieces, simpler from afar']],
  ['physics', ['Física', 'Physics'], ['Telas, caídas y retroceso', 'Cloth, falls and recoil']],
  ['relief', ['Relieve con ruido', 'Noise relief'], ['Colinas, cascadas y manchas que no se repiten', 'Hills, waterfalls and patterns that never repeat']],
  ['shadows', ['Sombras suaves', 'Soft shadows'], ['Del sol, la luna, las antorchas y los hechizos', 'From sun, moon, torches and spells']],
  ['fog', ['Niebla con volumen', 'Volumetric fog'], ['Se espesa junto al suelo y deja ver enemigos y salidas', 'Thicker near the ground; enemies and exits stay clear']],
  ['pbr', ['Materiales y barniz', 'Materials and varnish'], ['Piel, hueso y cristal propios; brillo según la rareza', 'True skin, bone and crystal; shine by rarity']],
  ['mirror', ['Reflejos', 'Reflections'], ['Río, charcos, suelo mojado y armadura pulida', 'River, puddles, wet floors and polished armour']],
  ['glow', ['Luz propia', 'Inner light'], ['Runas, cristales, pociones y botín según su elemento', 'Runes, crystals, potions and loot by element']],
  ['blur', ['Desenfoque de movimiento', 'Motion blur'], ['Solo al esquivar, en golpes pesados y tiros rápidos', 'Only on dodges, heavy blows and fast shots']],
  ['sparks', ['Partículas', 'Particles'], ['Chispas, polvo, estelas y curación', 'Sparks, dust, trails and healing']],
  ['bloom', ['Resplandor', 'Bloom'], ['Solo fuego, magia, críticos y legendarias', 'Only fire, magic, criticals and legendaries']],
  ['color', ['Tono y color', 'Tone and colour'], ['Contraste de cine, ojo que se adapta y color por zona', 'Film contrast, adapting eye and colour by zone']],
];
export const ALL_ON = Object.fromEntries(LAYERS.map(([k]) => [k, true])) as Layers;
/** Lo que el modo rendimiento apaga aunque su interruptor esté encendido. */
const HEAVY = new Set<Layer>(['fog', 'mirror', 'blur']);
const now = { on: { ...ALL_ON }, lite: false };
export const setLayers = (on: Partial<Layers>, lite: boolean) => { now.on = { ...ALL_ON, ...on }; now.lite = lite; };
export const layer = (k: Layer) => now.on[k] && !(now.lite && HEAVY.has(k));
export const lite = () => now.lite;

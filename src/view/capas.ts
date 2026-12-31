import type { Tx } from '../core/data';

/** Las doce capas gráficas. Cada una se enciende y se apaga sola; apagada, el juego se ve como antes de tenerla. */
export type Layer = 'mesh' | 'physics' | 'relief' | 'shadows' | 'fog';
export type Layers = Record<Layer, boolean>;
export const LAYERS: [Layer, Tx, Tx][] = [
  ['mesh', ['Figuras con detalle', 'Detailed figures'], ['Equipo en piezas propias y menos detalle de lejos', 'Gear as separate pieces, simpler from afar']],
  ['physics', ['Física', 'Physics'], ['Telas, caídas y retroceso', 'Cloth, falls and recoil']],
  ['relief', ['Relieve con ruido', 'Noise relief'], ['Colinas, cascadas y manchas que no se repiten', 'Hills, waterfalls and patterns that never repeat']],
  ['shadows', ['Sombras suaves', 'Soft shadows'], ['Del sol, la luna, las antorchas y los hechizos', 'From sun, moon, torches and spells']],
  ['fog', ['Niebla con volumen', 'Volumetric fog'], ['Se espesa junto al suelo y deja ver enemigos y salidas', 'Thicker near the ground; enemies and exits stay clear']],
];
export const ALL_ON = Object.fromEntries(LAYERS.map(([k]) => [k, true])) as Layers;
/** Lo que el modo rendimiento apaga aunque su interruptor esté encendido. */
const HEAVY = new Set<Layer>(['fog']);
const now = { on: { ...ALL_ON }, lite: false };
export const setLayers = (on: Partial<Layers>, lite: boolean) => { now.on = { ...ALL_ON, ...on }; now.lite = lite; };
export const layer = (k: Layer) => now.on[k] && !(now.lite && HEAVY.has(k));
export const lite = () => now.lite;

import type { Tx } from '../core/data';

/** Las doce capas gráficas. Cada una se enciende y se apaga sola; apagada, el juego se ve como antes de tenerla. */
export type Layer = 'mesh' | 'physics';
export type Layers = Record<Layer, boolean>;
export const LAYERS: [Layer, Tx, Tx][] = [
  ['mesh', ['Figuras con detalle', 'Detailed figures'], ['Equipo en piezas propias y menos detalle de lejos', 'Gear as separate pieces, simpler from afar']],
  ['physics', ['Física', 'Physics'], ['Telas, caídas y retroceso', 'Cloth, falls and recoil']],
];
export const ALL_ON = Object.fromEntries(LAYERS.map(([k]) => [k, true])) as Layers;
/** Lo que el modo rendimiento apaga aunque su interruptor esté encendido. */
const HEAVY = new Set<Layer>([]);
const now = { on: { ...ALL_ON }, lite: false };
export const setLayers = (on: Partial<Layers>, lite: boolean) => { now.on = { ...ALL_ON, ...on }; now.lite = lite; };
export const layer = (k: Layer) => now.on[k] && !(now.lite && HEAVY.has(k));
export const lite = () => now.lite;

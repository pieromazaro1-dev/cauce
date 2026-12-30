import { sub } from './dungeon';
import type { Hour } from './today';

/** Tiempo que hace. Solo cambia lo que se ve y se oye: ninguna regla del combate depende de él. */
export type Weather = 'clear' | 'cloudy' | 'rain' | 'mist' | 'gale';
export interface Climate { hour: Hour; weather: Weather }
type Outside = 'village' | 'forest' | 'ruins';
/** De cada cien ratos, cuántos tocan de cada. En las Ruinas no llueve: el viento levanta arena. */
const ODDS: Record<Outside, Record<Weather, number>> = { village: { clear: 48, cloudy: 18, rain: 16, mist: 8, gale: 10 }, forest: { clear: 36, cloudy: 14, rain: 24, mist: 20, gale: 6 }, ruins: { clear: 52, cloudy: 14, rain: 0, mist: 4, gale: 30 } };
/** El mismo rato da el mismo tiempo. En la aldea cambia cada tres horas; en una expedición lo pone su semilla. */
export function weatherOf(place: Outside, seed: number): Weather { let k = sub(seed, 'tiempo:' + place).next() * 100; for (const [w, n] of Object.entries(ODDS[place]) as [Weather, number][]) if ((k -= n) < 0) return w; return 'clear'; }
export const villageSlot = (now: number) => Math.floor(now / 108e5);

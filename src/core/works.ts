import type { Tx } from './data';
import type { Profile } from './profile';

/**
 * En qué gastar monedas cuando la aldea ya está en pie. Todo es adorno: nada de esto da vida, daño ni suerte.
 * Cada obra se guarda en `flags` como `work:<id>`; lo devuelto al río, en `flags.returned`.
 */
export type WorkId = 'garden' | 'lights' | 'cherry' | 'stones' | 'arch';
export const WORKS: { id: WorkId; icon: string; cost: number; name: Tx; text: Tx }[] = [
  { id: 'garden', icon: '🌼', cost: 120, name: ['Jardín del pozo', 'Well garden'], text: ['Flores alrededor del agua', 'Flowers around the water'] },
  { id: 'lights', icon: '🏮', cost: 250, name: ['Farolillos', 'Paper lanterns'], text: ['Luces colgadas sobre la plaza', 'Lights strung over the square'] },
  { id: 'cherry', icon: '🌸', cost: 400, name: ['Cerezos', 'Cherry trees'], text: ['Árboles en flor, y pétalos al viento', 'Trees in bloom, and petals on the wind'] },
  { id: 'stones', icon: '🪨', cost: 650, name: ['Piedras de los nombres', 'Name stones'], text: ['Una por cada persona que has traído a casa', 'One for each person you brought home'] },
  { id: 'arch', icon: '⛩️', cost: 1000, name: ['Arco dorado', 'Golden arch'], text: ['Nadie vuelve a bajar sin que se note', 'Nobody goes down unnoticed again'] },
];
/** Lo que se echa al pozo de una vez. */
export const GIVE = [50, 500] as const;
/** Cada tantas monedas, una luz más en el río, hasta un tope que un móvil dibuja sin esfuerzo. */
export const PER_LIGHT = 100, MOST_LIGHTS = 60;

export const hasWork = (p: Profile, id: WorkId) => !!p.flags['work:' + id];
/** El pozo despierta cuando la aldea ya tiene sus cuatro casas de siempre: antes, cada moneda hace falta. */
export const wellOpen = (p: Profile) => !!(p.build.forge && p.build.tavern && p.build.church && p.build.market);
/** Las piedras llevan nombres: hasta traer a alguien no hay nada que grabar. */
export const worksLeft = (p: Profile) => WORKS.filter(w => !hasWork(p, w.id) && (w.id !== 'stones' || p.names.length > 0));
export function buildWork(p: Profile, id: WorkId): boolean {
  const w = WORKS.find(w => w.id === id); if (!w || !wellOpen(p) || !worksLeft(p).includes(w) || p.bank < w.cost) return false;
  p.bank -= w.cost; p.flags['work:' + id] = 1; return true;
}
export const returned = (p: Profile) => p.flags.returned ?? 0;
export function giveBack(p: Profile, n: number): boolean {
  if (!wellOpen(p) || !Number.isInteger(n) || n <= 0 || p.bank < n) return false; p.bank -= n; p.flags.returned = returned(p) + n; return true;
}
export const riverLights = (p: Profile) => Math.min(MOST_LIGHTS, Math.floor(returned(p) / PER_LIGHT));

/** Qué lugar o vecino de la aldea tiene delante el héroe. Es uno solo: el mismo que se nombra y el que responde al botón. */
import type { Usable } from './room';

/** Hasta dónde se puede usar, y cuánto antes se lee su nombre. Las puertas se cruzan solas al tocarlas: se nombran desde 4,6 unidades de su centro, o no da tiempo a leer. */
export const REACH = 0.35, NAMED = 1.6, DOOR = 3.4;
const early = (u: Usable) => u.auto ? DOOR : NAMED;
/** Cuánto más cerca debe estar otro para quitarle el sitio al de ahora. Sin esto, entre dos vecinos el rótulo parpadea. */
const CLEARLY = 0.5, LINGER = 0.3;
export const within = (u: Usable, x: number, z: number, more = REACH) => !u.used && Math.hypot(u.x - x, u.z - z) < u.r + more;
export function focus(uses: Usable[], x: number, z: number, old: Usable | null): Usable | null {
  const far = (u: Usable) => Math.hypot(u.x - x, u.z - z); let best: Usable | null = null;
  // Lo que ya se puede usar va por delante de lo que solo se ve.
  for (const u of uses) { if (!within(u, x, z, early(u))) continue; const a = within(u, x, z), b = !!best && within(best, x, z); if (!best || a && !b || a === b && far(u) < far(best)) best = u; }
  if (!old || old === best || !uses.includes(old) || !within(old, x, z, early(old) + LINGER)) return best;
  if (!best) return old; if (within(best, x, z) && !within(old, x, z)) return best;
  if (within(old, x, z, REACH + LINGER) && !within(best, x, z)) return old;
  return far(best) < far(old) - CLEARLY ? best : old;
}

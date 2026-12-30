/** Qué hacer cuando hay una partida en el aparato y otra en la cuenta. Sin red ni pantalla: solo la decisión. */
export interface CloudSave { /** Sube uno con cada guardado. */ rev: number; /** Identifica el envío: si se pierde la respuesta, se reconoce el propio. */ id: string; raw: string; level: number }
/** Lo último en que aparato y cuenta estuvieron de acuerdo. */
export interface Base { uid: string; rev: number; sum: string }
export type Plan = 'same' | 'up' | 'down' | 'ask' | 'none';
export const sum = (s: string) => { let h = 2166136261; for (let k = 0; k < s.length; k++) h = Math.imul(h ^ s.charCodeAt(k), 16777619); return (h >>> 0).toString(36); };
/** Solo decide sola cuando no se puede perder nada. Si las dos cambiaron, o no se sabe, se pregunta. */
export function decide(local: string | null, cloud: CloudSave | null, base: Base | null, uid: string, /** Nivel de la del aparato. */ level = Infinity): Plan {
  if (!cloud) return local ? 'up' : 'none';
  if (!local) return 'down';
  if (local === cloud.raw) return 'same';
  if (!base || base.uid !== uid) return 'ask';
  const here = sum(local) !== base.sum, there = cloud.rev !== base.rev;
  // El nivel nunca baja jugando: si aquí es menor, se empezó de cero. Eso no puede pisar la buena sin preguntar.
  return here && (there || level < cloud.level) ? 'ask' : here ? 'up' : there ? 'down' : 'same';
}

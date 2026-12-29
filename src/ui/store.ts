import type { Tx } from '../core/data';
import { canRead, newProfile, readProfile, type Profile } from '../core/profile';
// Nombre propio: la versión nueva usa SHARED y esta muestra no debe escribir ahí.
const KEY = 'valdehondo.v1.partida', SHARED = 'valdehondo.partida', COPY = 'valdehondo.v1.partida.copia', SET = 'valdehondo.ajustes';
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* navegación privada: se juega sin guardar */ } };
export const settings: { lang: 0 | 1; sound: boolean; music: boolean; shake: boolean } = { lang: navigator.language.startsWith('es') ? 0 : 1, sound: true, music: true, shake: true, ...(() => { try { return JSON.parse(read(SET) ?? '{}'); } catch { return {}; } })() };
export const saveSettings = () => write(SET, JSON.stringify(settings));
/** Una partida que no se puede abrir se aparta en una copia: nunca se pisa sin avisar. */
export const lost = { save: false };
export const loadProfile = (): Profile => {
  // La primera vez se copia la partida que esta muestra guardaba con el nombre antiguo, si es suya.
  if (read(KEY) === null) { const old = read(SHARED); if (canRead(old) && !('hero' in JSON.parse(old!))) write(KEY, old!); }
  const raw = read(KEY);
  if (raw && !canRead(raw)) { write(COPY, raw); lost.save = true; }
  return readProfile(raw);
};
export const saveProfile = (p: Profile) => write(KEY, JSON.stringify(p));
export const wipe = () => { const p = newProfile(); saveProfile(p); return p; };
export const tx = (t: Tx) => t[settings.lang];

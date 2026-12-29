import type { Tx } from '../core/data';
import { newProfile, readProfile, type Profile } from '../core/profile';
const KEY = 'valdehondo.partida', SET = 'valdehondo.ajustes';
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* navegación privada: se juega sin guardar */ } };
export const settings: { lang: 0 | 1; sound: boolean; music: boolean; shake: boolean; lefty: boolean; big: boolean; test: boolean } = { lang: navigator.language.startsWith('es') ? 0 : 1, sound: true, music: true, shake: true, lefty: false, big: false, test: false, ...(() => { try { return JSON.parse(read(SET) ?? '{}'); } catch { return {}; } })() };
/** Abrir el juego con ?prueba activa la encuesta corta de las sesiones de prueba. */
if (new URLSearchParams(location.search).has('prueba')) settings.test = true;
/** Botones a la izquierda o más grandes: cada mano es distinta. */
export const applyControls = () => { document.body.classList.toggle('lefty', settings.lefty); document.body.classList.toggle('big', settings.big); };
export const saveSettings = () => write(SET, JSON.stringify(settings));
export const loadProfile = (): Profile => readProfile(read(KEY));
export const saveProfile = (p: Profile) => write(KEY, JSON.stringify(p));
export const wipe = () => { const p = newProfile(); saveProfile(p); return p; };
/** Los textos con {él|ella} se ajustan al personaje. */
export const voice = { f: false };
export const tx = (t: Tx) => t[settings.lang].replace(/\{([^|{}]*)\|([^|{}]*)\}/g, (_, m, f) => voice.f ? f : m);

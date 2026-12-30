import type { Tx } from '../core/data';
import { canRead, newProfile, readProfile, type Profile } from '../core/profile';
/** La versión de prueba se juega en su propia carpeta con una copia: la partida de siempre no se toca. */
const trial = /\/(rpg\d)\//.exec(location.pathname)?.[1];
export const TRIAL = !!trial;
const MAIN = 'valdehondo.partida', KEY = trial ? `valdehondo.${trial}.partida` : MAIN, COPY = KEY + '.copia', SET = 'valdehondo.ajustes';
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* navegación privada: se juega sin guardar */ } };
export const settings: { lang: 0 | 1; /** De 0 a 10. */ vol: { music: number; fx: number; amb: number }; mute: boolean; /** Ofrecer anuncios opcionales. */ ads: boolean; shake: boolean; lefty: boolean; big: boolean; test: boolean } = { lang: navigator.language.startsWith('es') ? 0 : 1, vol: { music: 7, fx: 8, amb: 7 }, mute: false, ads: true, shake: true, lefty: false, big: false, test: false, ...(() => { try { const s = JSON.parse(read(SET) ?? '{}'); /* Antes solo había sí o no para sonido y música. */ if (!s.vol) s.vol = { music: s.music === false ? 0 : 7, fx: s.sound === false ? 0 : 8, amb: s.sound === false ? 0 : 7 }; delete s.sound; delete s.music; return s; } catch { return {}; } })() };
/** Abrir el juego con ?prueba activa la encuesta corta de las sesiones de prueba. */
if (new URLSearchParams(location.search).has('prueba')) settings.test = true;
/** Botones a la izquierda o más grandes: cada mano es distinta. */
export const applyControls = () => { document.body.classList.toggle('lefty', settings.lefty); document.body.classList.toggle('big', settings.big); };
export const saveSettings = () => write(SET, JSON.stringify(settings));
/** Una partida que no se puede abrir se aparta en una copia: nunca se pisa sin avisar. */
export const lost = { save: false };
export const loadProfile = (): Profile => {
  if (TRIAL && read(KEY) === null) { const from = read(MAIN); if (from) write(KEY, from); }
  const raw = read(KEY);
  if (raw && !canRead(raw)) { write(COPY, raw); lost.save = true; }
  return readProfile(raw);
};
export const saveProfile = (p: Profile) => write(KEY, JSON.stringify(p));
export const wipe = () => { const p = newProfile(); saveProfile(p); return p; };
/** Los textos con {él|ella} y {yo} se ajustan al personaje. */
export const voice = { f: false, name: '' };
export const tx = (t: Tx) => t[settings.lang].replace(/\{([^|{}]*)\|([^|{}]*)\}/g, (_, m, f) => voice.f ? f : m).replace(/\{yo\}/g, voice.name || 'Val');

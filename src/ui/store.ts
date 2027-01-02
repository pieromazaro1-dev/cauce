import type { Tx } from '../core/data';
import { setLayers, type Layers } from '../view/capas';
import { newProfile, openProfile, played, type Profile } from '../core/profile';
/** La versión de prueba se juega en su propia carpeta con una copia: la partida de siempre no se toca. */
const trial = /\/(rpg\d)\//.exec(location.pathname)?.[1];
export const TRIAL = !!trial;
const MAIN = 'valdehondo.partida', KEY = trial ? `valdehondo.${trial}.partida` : MAIN, COPY = KEY + '.copia', PREV = KEY + '.previa', GONE = KEY + '.borrada', SET = 'valdehondo.ajustes';
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); return true; } catch { return false; /* sin sitio o sin permiso: se juega y se avisa */ } };
export const settings: { lang: 0 | 1; /** De 0 a 10. */ vol: { music: number; fx: number; amb: number }; mute: boolean; /** Ofrecer anuncios opcionales. */ ads: boolean; shake: boolean; /** Vibración del móvil. */ buzz: boolean; /** Mandos de pelea a media luz. */ soft: boolean; lefty: boolean; big: boolean; /** Letra más grande. */ text: boolean; /** Avisos de ataque con rayas: se distinguen sin depender del color. */ marks: boolean; test: boolean; /** Capas gráficas apagadas o encendidas a mano. */ layers: Partial<Layers>; /** Modo rendimiento. */ lite: boolean } = { lang: navigator.language.startsWith('es') ? 0 : 1, vol: { music: 7, fx: 8, amb: 7 }, mute: false, ads: true, shake: true, buzz: true, soft: false, lefty: false, big: false, text: false, marks: false, test: false, layers: {}, lite: false, ...(() => { try { const s = JSON.parse(read(SET) ?? '{}'); /* Antes solo había sí o no para sonido y música. */ if (!s.vol) s.vol = { music: s.music === false ? 0 : 7, fx: s.sound === false ? 0 : 8, amb: s.sound === false ? 0 : 7 }; delete s.sound; delete s.music; return s; } catch { return {}; } })() };
/** Abrir el juego con ?prueba activa la encuesta corta de las sesiones de prueba. */
/** Abierto ahora mismo con ?prueba: solo entonces se ven las herramientas internas. */
export const testing = new URLSearchParams(location.search).has('prueba');
if (testing) settings.test = true;
/** Botones a la izquierda o más grandes: cada mano es distinta. */
export const applyControls = () => { setLayers(settings.layers, settings.lite); document.body.classList.toggle('lefty', settings.lefty); document.body.classList.toggle('big', settings.big); document.body.classList.toggle('soft', settings.soft); document.body.classList.toggle('text', settings.text); };
/** Vibra, si el aparato puede y quien juega quiere. */
export const buzz = (ms: number) => { if (settings.buzz) navigator.vibrate?.(ms); };
export const saveSettings = () => write(SET, JSON.stringify(settings));
/** Una partida que no se puede abrir se aparta en una copia: nunca se pisa sin avisar. `full`: el navegador no deja guardar. `other`: otra pestaña siguió la partida. */
export const lost = { save: false, full: false, other: false };
/** Lo último que esta pestaña leyó o escribió. */
let mine: string | null = null;
export const loadProfile = (): Profile => {
  if (TRIAL && read(KEY) === null) { const from = read(MAIN); if (from) write(KEY, from); }
  const raw = mine = read(KEY), p = openProfile(raw);
  if (raw && !p) { write(COPY, raw); lost.save = true; }
  // Copia de la última que se abrió bien, por si la principal falla o desaparece.
  if (raw && p && played(p)) write(PREV, raw);
  return p ?? newProfile();
};
/** Lo último que se quiso guardar, y si se pudo. */
let tried: string | null = null, kept = true;
/** ¿Está a salvo lo último? `full`: no se pudo escribir. `other`: otra pestaña guardó después. */
export const state = (): 'ok' | 'full' | 'other' => { const now = read(KEY); if (lost.other || now !== null && mine !== null && now !== mine) { lost.other = true; return 'other'; } return kept && now === mine ? 'ok' : 'full'; };
/** Vuelve a lo último guardado. Si no se pudo escribir, a lo que se intentó guardar: sigue en memoria hasta cerrar el juego. */
export const reopen = (): Profile => (state() === 'full' && tried !== null ? openProfile(tried) : null) ?? loadProfile();
export const saveProfile = (p: Profile) => {
  if (lost.other) return; const now = read(KEY);
  // Si otra pestaña guardó después, esta es la vieja: no puede pisarla.
  if (now !== null && mine !== null && now !== mine) { lost.other = true; return; }
  const raw = tried = JSON.stringify(p); if (kept = write(KEY, raw)) { mine = raw; saved?.(); } else lost.full = true;
};
/** Guarda solo el nombre. En plena sala no se puede guardar lo demás: recargar repetiría la sala con lo ya ganado. */
export const saveName = (name: string) => { let q: Profile | null = null; try { q = JSON.parse(mine ?? 'null'); } catch { /* sin partida guardada */ } if (q?.hero && q.hero.name !== name) { q.hero.name = name; saveProfile(q); } };
/** Lo aprendido se guarda en el acto, sin guardar la sala a medias. */
export const saveFlags = (now: Record<string, number>, drop: (k: string) => boolean) => { let q: Profile | null = null; try { q = JSON.parse(mine ?? 'null'); } catch { /* sin partida guardada */ } if (!q?.flags) return; for (const k of Object.keys(q.flags)) if (drop(k)) delete q.flags[k]; Object.assign(q.flags, now); saveProfile(q); };
/** Quien quiera saber que se ha guardado: la copia en la cuenta. */
let saved: (() => void) | null = null; export const onsave = (f: () => void) => { saved = f; };
const setAside = () => { const raw = read(KEY), p = openProfile(raw); if (raw && p && played(p)) write(GONE, raw); };
export const wipe = () => { setAside(); const p = newProfile(); saveProfile(p); return p; };

/** Otra partida guardada en este mismo navegador. */
export interface Found { raw: string; p: Profile; from: Tx }
export function findSaves(): Found[] {
  const spots: [string, Tx][] = [[KEY, ['Partida actual', 'Current save']], [PREV, ['Última que se abrió bien', 'Last one that opened well']], [GONE, ['La que se borró o cambió', 'The one erased or replaced']], [COPY, ['Copia apartada', 'Copy set aside']], [MAIN, ['Juego principal', 'Main game']]];
  for (let k = 9; k; k--) spots.push([`valdehondo.rpg${k}.partida`, [`Enlace de prueba ${k}`, `Test link ${k}`]]); spots.push(['valdehondo.v1.partida', ['Primera muestra', 'First sample']]);
  const seen = new Set<string>([read(KEY) ?? '']), out: Found[] = [];
  for (const [k, from] of spots) { const raw = read(k); if (!raw || seen.has(raw)) continue; seen.add(raw); const p = openProfile(raw); if (p && p.hero && played(p)) out.push({ raw, p, from }); }
  return out.sort((a, b) => b.p.level - a.p.level || b.p.runs - a.p.runs);
}
/** Pone esta partida como la actual. La que había queda aparte, así que se puede volver atrás. */
export const adopt = (raw: string) => { if (!openProfile(raw)) return false; setAside(); if (!write(KEY, raw)) return false; mine = raw; return true; };
export const current = () => read(KEY) ?? '';
/** Pide al navegador que no borre la partida por falta de sitio. Firefox preguntaría en pantalla: ahí no se pide. */
export const keepSafe = () => { if (!/Firefox/.test(navigator.userAgent)) void navigator.storage?.persist?.().catch(() => false); };
/** Los textos con {él|ella} y {yo} se ajustan al personaje. */
export const voice = { f: false, name: '' };
export const tx = (t: Tx) => t[settings.lang].replace(/\{([^|{}]*)\|([^|{}]*)\}/g, (_, m, f) => voice.f ? f : m).replace(/\{yo\}/g, voice.name || 'Val');

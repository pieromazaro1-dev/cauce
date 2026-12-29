import type { Lang } from './i18n';
interface Save { lang: Lang; sound: boolean; best: number }
const KEY = 'cauce.v1';
const fallback: Save = { lang: navigator.language.startsWith('es') ? 'es' : 'en', sound: true, best: 0 };
/** Los portales pueden bloquear el almacenamiento: sin él, el juego sigue funcionando. */
function read(): Save {
  try { return { ...fallback, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return { ...fallback }; }
}
export const save = read();
if (save.lang !== 'es' && save.lang !== 'en') save.lang = fallback.lang;
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* sin almacenamiento */ } }

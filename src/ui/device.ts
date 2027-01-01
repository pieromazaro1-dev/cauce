/** Lo que cambia entre la web y la app de Android. La web nunca descarga `native.ts`. */
const w = window as { Capacitor?: { isNativePlatform?: () => boolean } };
export const isApp = !!w.Capacitor?.isNativePlatform?.();
export const WEB = 'https://pieromazaro1-dev.github.io/valdehondo/';
/** Dirección pública de la página: la de la app no sirve fuera del teléfono. */
export const home = () => isApp ? WEB : `${location.origin}${location.pathname}`;
/** Enlace a un documento: en la app se abre en el navegador, para no perder el juego. */
export const paper = (f: string) => isApp ? WEB + f : `./${f}`;
export interface Shared { title?: string; text?: string; url?: string; file?: File }
export const canShare = (file?: File) => isApp || (file ? !!navigator.canShare?.({ files: [file] }) : typeof navigator.share === 'function');
/** Lanza un error si la persona cancela, igual que `navigator.share`. */
export async function share(s: Shared): Promise<void> {
  if (isApp) return (await import('./native')).share(s);
  const { file, ...rest } = s; await navigator.share(file ? { ...rest, files: [file] } : rest);
}
/** Botón Atrás: cierra el menú o lo que esté abierto, pausa la partida o, en la portada, deja la app en segundo plano. */
export function goBack(playing: () => boolean, pause: () => void, leave: () => void) {
  const list = document.querySelector<HTMLElement>('.menu[aria-expanded=true]'); if (list) return list.click();
  const m = document.querySelector('#modal')!; if (!m.children.length) return playing() ? pause() : undefined;
  if (m.querySelector('[data-e=play]')) return leave();
  for (const s of ['[data-back]', '[data-cancel]', '[data-x]', '.x', '[data-k="-1"]', '[data-e=""]', '[data-no]', '[data-skip]', '[data-k=""]']) { const b = m.querySelector<HTMLElement>(s); if (b) return b.click(); }
}

import { App } from '@capacitor/app';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import type { Shared } from './device';

const cancelled = (e: unknown) => { throw /cancel/i.test((e as Error).message) ? new DOMException('', 'AbortError') : e; };
/** Las imágenes pasan por la carpeta temporal de la app: no piden permiso ni quedan en la galería. */
export async function share({ file, title, text, url }: Shared): Promise<void> {
  let files: string[] | undefined;
  if (file) { const data = await new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(file); }); files = [(await Filesystem.writeFile({ path: file.name, data, directory: Directory.Cache })).uri]; }
  await Share.share({ title, text, url, files }).catch(cancelled);
}
/**
 * Con el teléfono muy cargado, Android toma un toque breve por una pulsación larga y no hace clic: el botón parece roto.
 * Aquí una pulsación larga no sirve para otra cosa, así que también pulsa el botón al levantar el dedo.
 */
function longPress() {
  let down = false, held: HTMLElement | null = null; const release = () => { const b = held; held = null; if (b?.isConnected) b.click(); };
  addEventListener('pointerdown', () => { down = true; held = null; }, true); addEventListener('pointercancel', () => { down = false; held = null; }, true); addEventListener('click', e => { if (e.isTrusted) held = null; }, true);
  addEventListener('pointerup', e => { down = false; if (held && !held.contains(e.target as Node)) held = null; release(); }, true);
  addEventListener('contextmenu', e => { const b = (e.target as HTMLElement).closest<HTMLElement>('button'); if (!b || b.matches('.act *, .act')) return; e.preventDefault(); held = b; if (!down) release(); }, true);
}
export function start(back: (leave: () => void) => void, away: (off: boolean) => void) {
  longPress();
  void App.addListener('backButton', () => back(() => void App.minimizeApp()));
  // La página no siempre se entera de que la app pasó a segundo plano; Android sí.
  void App.addListener('appStateChange', s => away(!s.isActive));
}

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
export function start(back: (leave: () => void) => void, away: (off: boolean) => void) {
  void App.addListener('backButton', () => back(() => void App.minimizeApp()));
  // La página no siempre se entera de que la app pasó a segundo plano; Android sí.
  void App.addListener('appStateChange', s => away(!s.isActive));
}

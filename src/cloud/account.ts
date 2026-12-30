/** Une la partida del aparato con la de la cuenta. Sin cuenta, no hace nada ni descarga nada. */
import { openProfile, played } from '../core/profile';
import { decide, sum, type Base, type CloudSave } from '../core/sync';
import { adopt, current, onsave, TRIAL } from '../ui/store';
import { CloudError, type Cloud, type User } from './cloud';
import { CLOUD } from './config';

const KEY = 'valdehondo.cuenta', WAIT = 60_000;
/** Las pruebas ponen aquí una nube de mentira. */
const fake = (window as { __nube?: Cloud }).__nube; if (fake) Object.assign(window, { __CloudError: CloudError });
export const accounts = !TRIAL && !!(CLOUD || fake);
export const state: { user: User | null; /** Última vez que quedó igual en los dos sitios. */ at: number; /** Las dos partidas cambiaron: hay que elegir. */ clash: CloudSave | null; error: string } = { user: null, at: 0, clash: null, error: '' };
let cloud: Promise<Cloud> | null = null, timer = 0, busy: Promise<unknown> = Promise.resolve();
export const nube = () => cloud ??= fake ? Promise.resolve(fake) : import('./firebase').then(m => m.connect(CLOUD!)).catch(e => { cloud = null; throw new CloudError('net', String(e)); });

const getBase = (): Base | null => { try { return JSON.parse(localStorage.getItem(KEY) ?? 'null'); } catch { return null; } };
const setBase = (b: Base | null) => { try { if (b) localStorage.setItem(KEY, JSON.stringify(b)); else localStorage.removeItem(KEY); } catch { /* sin sitio: la próxima vez se pregunta */ } };
const local = () => { const raw = current(), p = openProfile(raw); return p?.hero && played(p) ? raw : null; };
const agree = (rev: number, raw: string) => { setBase({ uid: state.user!.uid, rev, sum: sum(raw) }); state.at = Date.now(); state.clash = null; state.error = ''; };
/** Una cosa detrás de otra: dos envíos a la vez se estorbarían. */
const queue = <T>(f: () => Promise<T>): Promise<T> => { const p = busy.then(f, f); busy = p.catch(() => {}); return p; };

async function push(raw: string, expect: number) {
  const c = await nube(), id = crypto.randomUUID(), level = openProfile(raw)?.level ?? 1, send = () => c.write(expect, id, raw, level);
  // Si se pierde la respuesta, se repite el mismo envío: la nube reconoce su número y no lo cuenta dos veces.
  agree(await send().catch(e => { if (e instanceof CloudError && e.why === 'net') return send(); throw e; }), raw);
}
/** Con la partida en marcha no se cambia por debajo: se pregunta. */
let playing = false;
/** Compara y actúa. Devuelve `true` si se ha puesto otra partida y hay que volver a abrir el juego; eso solo pasa si `may`. */
export const sync = (may = !playing) => queue(async (): Promise<boolean> => {
  if (!state.user) return false; const uid = state.user.uid;
  try {
    const there = await (await nube()).read(), here = local(), plan = decide(here, there, getBase(), uid, here ? openProfile(here)!.level : 0);
    if (plan === 'up') await push(here!, there?.rev ?? 0); else if (plan === 'same') agree(there!.rev, here!); else if (plan === 'ask') state.clash = there;
    else if (plan === 'down' && !may) state.clash = there; else if (plan === 'down' && adopt(there!.raw)) { agree(there!.rev, there!.raw); return true; }
  } catch (e) { const why = e instanceof CloudError ? e.why : 'other'; state.error = why; if (why === 'taken') state.clash = await (await nube()).read().catch(() => null); }
  return false;
});
/** El jugador ha elegido entre las dos. La descartada del aparato queda aparte en «Mis partidas». */
export const settle = (keep: 'here' | 'there') => queue(async () => {
  const c = state.clash!; if (keep === 'there') { if (!adopt(c.raw)) throw new CloudError('other'); agree(c.rev, c.raw); return true; }
  await push(local()!, c.rev); return false;
});
const later = () => { playing = true; if (!state.user || state.clash || timer) return; timer = window.setTimeout(() => { timer = 0; void sync(); }, WAIT); };
const now = () => { if (timer) { clearTimeout(timer); timer = 0; void sync(); } };
let wired = false;
const wire = () => { if (wired) return; wired = true; onsave(later); document.addEventListener('visibilitychange', () => { if (document.hidden) now(); }); addEventListener('online', () => void sync()); };

export async function signed(user: User, may = !playing) { state.user = user; wire(); return sync(may); }
/** Al abrir: solo si aquí ya se usó una cuenta. Espera poco, para no retrasar a quien no tiene red. */
export async function resume(): Promise<boolean> {
  if (!accounts || !getBase()) { playing = true; return false; }
  const go = (async () => { const u = await (await nube()).ready(); return u ? signed(u) : false; })().catch(() => false);
  return Promise.race([go, new Promise<boolean>(r => setTimeout(() => { playing = true; r(false); }, 5000))]).finally(() => { playing = true; });
}
export async function signOutHere() { now(); await busy; await (await nube()).leave(); state.user = null; state.at = 0; state.clash = null; setBase(null); }
export async function eraseAccount(pass: string) { await (await nube()).erase(pass); state.user = null; state.at = 0; state.clash = null; setBase(null); }

import { dayOf } from './night';

/** Anuncios opcionales: qué da cada uno y cuándo vuelve. Reglas puras, sin pantalla ni proveedor. */
export const AD = {
  /** Milisegundos entre un anuncio y el siguiente. */ every: 10 * 60e3,
  /** Experiencia: primera vez, lo que suma cada una y tope, en %. */ first: 10, more: 5, top: 25,
  /** Segundos: primera vez, lo que suma cada una y tope. */ time: 5 * 60, extra: 2 * 60, longest: 15 * 60,
  /** Al levantarse: vida y parte de las monedas que se conserva. */ life: 0.4, keep: 0.5,
  /** Descuento en la próxima pieza de Olmo y pociones que se pueden llevar con la extra. */ sale: 0.1, potions: 4,
};
export type Perk = 'xp' | 'potion' | 'reroll' | 'sale' | 'revive';
export interface Ads {
  /** Cuándo se puede volver a ver uno, en milisegundos. */ next: number;
  /** Veces que se ha elegido experiencia hoy, y qué día es hoy. */ step: number; day: number;
  /** Lo que está activo: tanto por ciento y segundos que quedan. */ pct: number; left: number;
  /** Descuento sin gastar y anuncios vistos en total. */ sale?: boolean; seen: number;
}
type Holder = { ads?: Ads };
const none = (): Ads => ({ next: 0, step: 0, day: 0, pct: 0, left: 0, seen: 0 }), num = (v: unknown, max: number) => typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(max, v)) : 0;
/** Lee lo guardado sin fiarse: nada puede pasar del tope. */
export function readAds(a: unknown): Ads | undefined { if (!a || typeof a !== 'object') return; const o = a as Ads; return { next: num(o.next, 1e15), step: Math.round(num(o.step, 1e6)), day: num(o.day, 1e6), pct: num(o.pct, AD.top), left: num(o.left, AD.longest), seen: Math.round(num(o.seen, 1e9)), ...(o.sale === true ? { sale: true } : {}) }; }
/** Lo que da la vez número `n`: 1 → +10 % y 5 min; 2 → +15 % y 7; … hasta +25 % y 15 min. */
export const boostAt = (n: number) => ({ pct: Math.min(AD.top, AD.first + AD.more * (n - 1)), secs: Math.min(AD.longest, AD.time + AD.extra * (n - 1)) });
/** Lo que falta para el siguiente, en milisegundos. Si se atrasa el reloj del aparato, nunca más de diez minutos. */
export const waitFor = (p: Holder, now: number) => Math.max(0, Math.min(AD.every, (p.ads?.next ?? 0) - now));
/** La cuenta sigue mientras sea el mismo día o quede algo activo. */
const stepNow = (a: Ads | undefined, now: number) => a && (a.day === dayOf(now) || a.left > 0) ? a.step : 0;
/** Lo que se tendría al elegir experiencia ahora. Nunca quita tiempo ya ganado. */
export function nextBoost(p: Holder, now: number) { const b = boostAt(stepNow(p.ads, now) + 1); return { pct: b.pct, secs: Math.max(b.secs, p.ads?.left ?? 0) }; }
export const activeBoost = (p: Holder) => p.ads && p.ads.left > 0 ? p.ads.pct : 0;
/** Multiplica la experiencia de enemigos y salas. Jefes y contratos no pasan por aquí. */
export const boosted = (p: Holder) => 1 + activeBoost(p) / 100;
/** El tiempo solo corre jugando en una sala donde sirve. */
export function spendBoost(p: Holder, dt: number) { const a = p.ads; if (a && a.left > 0) { a.left = Math.max(0, a.left - dt); if (!a.left) a.pct = 0; } }
/** Se llama solo cuando el anuncio se ha visto entero: pone la espera. */
export function watched(p: Holder, now: number) { const a = p.ads ??= none(); a.next = now + AD.every; a.seen++; return a; }
export function giveBoost(p: Holder, now: number) { const a = p.ads ??= none(), b = nextBoost(p, now); a.step = stepNow(a, now) + 1; a.day = dayOf(now); a.pct = b.pct; a.left = b.secs; }
/** Minutos y segundos, para leer. */
export const clock = (secs: number) => { const s = Math.ceil(secs); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

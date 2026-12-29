/** Diario de prueba: se queda en el dispositivo y el jugador decide si lo comparte. */
interface Entry { t: number; k: string; d?: Record<string, string | number> }
const KEY = 'valdehondo.diario', MAX = 400;
let list: Entry[] = (() => { try { const l = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(l) ? l : []; } catch { return []; } })();
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* sin espacio: no es esencial */ } };
export function note(k: string, d?: Entry['d']) { list.push({ t: Math.round(Date.now() / 1000), k, d }); if (list.length > MAX) list = list.slice(-MAX); keep(); }
export const wipeDiary = () => { list = []; keep(); };
const top = (k: string, f: string) => { const c = new Map<string, number>(); for (const e of list) if (e.k === k && e.d?.[f] !== undefined) for (const v of String(e.d[f]).split(',')) if (v) c.set(v, (c.get(v) ?? 0) + 1); return [...c].sort((a, b) => b[1] - a[1]).map(([v, n]) => `${v} ${n}`).join(', ') || '-'; };
const count = (k: string) => list.filter(e => e.k === k).length;
const mid = (k: string, f: string) => { const v = list.filter(e => e.k === k).map(e => Number(e.d?.[f])).filter(Number.isFinite).sort((a, b) => a - b); return v.length ? v[v.length >> 1] : '-'; };
export const summary = () => [`Valdehondo · ${navigator.userAgent.match(/Android [\d.]+|iPhone OS [\d_]+|Windows NT [\d.]+|Mac OS X [\d_.]+/)?.[0] ?? '?'} · ${innerWidth}x${innerHeight}`, `Sesiones ${count('inicio')} · carga ${mid('inicio', 's')} s · fps ${mid('fps', 'n')}`, `Personajes: ${top('heroe', 'clase')}`, `Expediciones ${count('bajar')} · vueltas ${count('casa')} · caídas ${count('muerte')} · jefe ${count('jefe')}`, `Caen por: ${top('muerte', 'por')}`, `Caen en sala: ${top('muerte', 'sala')}`, `Arma al caer: ${top('muerte', 'arma')}`, `Favores elegidos: ${top('favor', 'si')}`, `Favores rechazados: ${top('favor', 'no')}`, `Salas elegidas: ${top('sala', 'tipo')}`, `Abandonos en sala: ${top('salir', 'sala')}`].join('\n');

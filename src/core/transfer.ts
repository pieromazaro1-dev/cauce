/** Código para llevar una partida a otro navegador o teléfono. Es texto: no pasa por ningún servidor. */
import { openProfile } from './profile';
const LONG = 300_000, BIG = 2_000_000;
const sum = (s: string) => { let h = 2166136261; for (let k = 0; k < s.length; k++) h = Math.imul(h ^ s.charCodeAt(k), 16777619); return (h >>> 0).toString(36); };
const to64 = (b: Uint8Array) => { let s = ''; for (const c of b) s += String.fromCharCode(c); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const from64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function pipe(b: Uint8Array, by: CompressionStream | DecompressionStream) {
  const r = new Blob([b as BlobPart]).stream().pipeThrough(by as unknown as ReadableWritablePair<Uint8Array, Uint8Array>).getReader(), parts: Uint8Array[] = []; let n = 0;
  for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > BIG) { void r.cancel(); throw new Error('grande'); } parts.push(value); }
  const out = new Uint8Array(n); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out;
}
export async function pack(raw: string) { const b = new TextEncoder().encode(raw), z = typeof CompressionStream === 'function'; return `VH1${z ? 'z' : 'p'}.${sum(raw)}.${to64(z ? await pipe(b, new CompressionStream('deflate')) : b)}`; }
/** Un código ajeno no puede traer etiquetas: algunos de estos textos acaban en pantalla. */
const clean = (v: unknown): boolean => typeof v === 'string' ? !/[<>&"`]/.test(v) : Array.isArray(v) ? v.every(clean) : v && typeof v === 'object' ? Object.entries(v).every(([k, x]) => clean(k) && clean(x)) : true;
/** La partida que hay en el código, o `null` si está cortado, cambiado o no se puede abrir. */
export async function unpack(code: string): Promise<string | null> {
  try {
    const m = /VH1([zp])\.([0-9a-z]+)\.([\w-]+)/.exec(code.replace(/\s+/g, '')); if (!m || code.length > LONG) return null;
    const b = from64(m[3]), raw = new TextDecoder().decode(m[1] === 'z' ? await pipe(b, new DecompressionStream('deflate')) : b); if (sum(raw) !== m[2] || !clean(JSON.parse(raw))) return null;
    const p = openProfile(raw); return p && p.hero && Number.isInteger(p.level) && p.level > 0 && Number.isFinite(p.bank) ? raw : null;
  } catch { return null; }
}

/**
 * Único punto por el que pasa un anuncio. Para usar un proveedor real se escribe un objeto con esta forma
 * y se llama a `useProvider()` al arrancar: el resto del juego no cambia. Ver docs/ANUNCIOS.md.
 */
export type Outcome = /** Visto entero: hay premio. */ 'done' | /** Cerrado antes: sin premio y sin espera. */ 'closed' | /** No cargó: sin premio y sin espera. */ 'failed';
export interface AdProvider { /** Los de prueba se avisan en pantalla. */ test: boolean; /** `false` si ahora no hay ninguno que enseñar. */ ready(): Promise<boolean>; show(): Promise<Outcome> }
let provider: AdProvider | undefined;
export const useProvider = (p: AdProvider) => { provider = p; };
/** Sin proveedor no se ofrece ningún anuncio, ni sale su opción en Pausa. */
export const hasAds = () => !!provider;
export const isTest = () => provider?.test ?? true;
/** Nunca lanza: un fallo del proveedor no puede romper la partida. */
export async function showAd(): Promise<Outcome> { try { return provider && await provider.ready() ? await provider.show() : 'failed'; } catch { return 'failed'; } }

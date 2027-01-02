import type { SkillId } from '../core/hero'; import type { UltId } from '../core/talents';
/** Iconos de los mandos, dibujados para Valdehondo. Una familia: 24 × 24, rellenos, trazo grueso redondeado y un segundo tono a media luz. Se reconocen a 48 px y en gris. */
const ic = (d: string) => `<svg viewBox="0 0 24 24" class="ico" fill="currentColor" aria-hidden="true">${d}</svg>`, dim = (d: string) => `<g opacity=".55">${d}</g>`, line = (d: string, w = 2.4) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const turn = (d: string, ...a: number[]) => a.map(a => `<g transform="rotate(${a} 12 12)">${d}</g>`).join('');
const DART = '<path d="M12 1.500 15.400 7.500H13.200V17l2 2.200V22L12 19.600 8.800 22v-2.800l2-2.200V7.500H8.600z"/>';
export const MOVES = {
  /** Una bota con viento detrás. */
  dodge: ic(`<path d="M9.500 2.500h7l-.6 8.200 5 3c1.300.8 1.900 1.900 1.900 3.300v.9H8.200z"/><path d="M8 19.500h14.800v1.300c0 .7-.5 1.200-1.200 1.200H9.200c-.7 0-1.200-.5-1.200-1.200z"/>${dim(line('M2 6h4.500M1.500 11h4.700M3 16h2.500', 2.2))}`),
  potion: ic(`<path d="M8.800 1.500h6.400c.6 0 1 .4 1 1v1.200c0 .6-.4 1-1 1H8.800c-.6 0-1-.4-1-1V2.500c0-.6.4-1 1-1z"/>${dim('<path d="M9.600 5.700h4.800v3.100a7.400 7.400 0 1 1-4.800 0z"/>')}<path d="M5.100 14.300c2.300-1.400 4.300.9 6.900.1 2.600-.8 4.500-1.400 6.900-.1a7 7 0 1 1-13.800 0z"/>`),
  drop: ic(`<path fill-rule="evenodd" d="M12 1.500a5.700 5.700 0 1 1 0 11.400 5.700 5.700 0 0 1 0-11.400zm0 2.900L9.400 7.200 12 10l2.600-2.800z"/><path d="M10.400 14.600h3.200v3.200h3L12 23l-4.600-5.200h3z"/>`),
} as const;
export const SKILL: Record<SkillId, string> = {
  /** El tajo redondo y la hoja que lo da. */
  spin: ic(`<path d="M12 1.200A10.800 10.800 0 0 1 22.800 12h-3.600A7.200 7.200 0 0 0 12 4.800z"/><path d="M12 22.800A10.800 10.800 0 0 1 1.200 12h3.600a7.200 7.200 0 0 0 7.200 7.200z"/><path d="M17.800 11.800h6.200L21 16.600zM6.200 12.200H0L3 7.400z"/>${dim('<path d="M17.300 5.200l1.500 1.500-7 8.400-2.900-2.900zM7.600 12l4.400 4.400-1.300 1.300-4.400-4.400zM7.400 15l1.600 1.600-2.400 2.400L5 17.400z"/>')}`),
  /** La punta que arrolla, con su estela. */
  charge: ic(`<path d="M23.500 12C19.500 6.800 15.500 4.300 9.500 3l4.300 9-4.300 9c6-1.300 10-3.800 14-9z"/>${dim('<path d="M4.800 4.600c1.700.3 3 .7 3.400.9l3 6.500-3 6.500c-.4.2-1.700.6-3.400.9L8.200 12zM.5 6.600c1.300.2 2 .4 2.400.6L5.100 12l-2.200 4.800c-.4.2-1.100.4-2.400.6L2.900 12z"/>')}`),
  ward: ic(`<path d="M12 1.200c2.900 2 5.900 2.900 9.200 3v7c0 5.400-3.600 9.300-9.200 11.600z"/>${dim('<path d="M12 1.200C9.100 3.200 6.100 4.100 2.800 4.200v7c0 5.400 3.600 9.300 9.200 11.600z"/>')}`),
  meteor: ic(`<circle cx="8.300" cy="15.700" r="6.600"/>${dim('<path d="M8.300 7.300 15.500 1l-1 4.600L22.800 1l-5.300 8 5.500-1-7.600 7.800A7.800 7.800 0 0 0 8.300 7.300z"/>')}`),
  nova: ic(`${turn(line('M12 12V2M9 3.600 12 6.600 15 3.600', 2.3), 0, 60, 120, 180, 240, 300)}<circle cx="12" cy="12" r="2.600"/>`),
  /** Desaparece de un sitio y brilla en otro. */
  blink: ic(`<path d="M15.300 1.200c.9 4.500 2.500 6.300 7.200 7.300-4.700 1-6.300 2.800-7.200 7.300-.9-4.500-2.500-6.300-7.200-7.300 4.700-1 6.300-2.800 7.200-7.300z"/>${dim('<path d="M5.800 13.200c.5 2.700 1.500 3.800 4.300 4.400-2.800.6-3.800 1.700-4.300 4.400-.5-2.700-1.500-3.800-4.300-4.400 2.800-.6 3.800-1.700 4.300-4.400z"/>')}<circle cx="12.600" cy="19.800" r="1.400"/><circle cx="16.800" cy="19.200" r="1.100"/>`),
  /** Tres saetas en abanico. */
  volley: ic(`<g transform="rotate(-32 12 24)">${dim(DART)}</g><g transform="rotate(32 12 24)">${dim(DART)}</g>${DART}`),
  /** Cepo abierto. */
  trap: ic(`<path d="M1.500 16.500C1.500 9 6 4.300 12 4.300S22.500 9 22.500 16.500h-3.200l-1.700-4-1.700 3.700-2-5L12 15.500l-1.900-4.300-2 5-1.700-3.700-1.700 4z"/><path d="M1.500 18h21v2.600c0 .6-.4 1-1 1h-19c-.6 0-1-.4-1-1z"/>`),
  /** Hacia atrás de un salto, disparando. */
  leap: ic(`<path d="M8.800 1.600v4.200C16.500 6 21.500 10.400 22 18.500h-4.300c-.5-5.300-3.600-8-8.900-8.200v4.300L1.300 8.100z"/>${dim('<path d="M2 18.600h10.500V16l5 4-5 3.800v-2.700H2z"/>')}`),
};
export const ULT: Record<UltId, string> = {
  /** El mazo contra el suelo, que se abre. */
  quake: ic(`<path d="M5.500 6.200h13c.6 0 1 .4 1 1v5.600c0 .6-.4 1-1 1h-13c-.6 0-1-.4-1-1V7.200c0-.6.4-1 1-1z"/><path d="M10.400 1h3.200v4.200h-3.200z"/>${dim('<path d="M12 15.200l1.600 2.800 3.900-1.500-1.200 3.200 6.200 2.800H1.500l6.200-2.800-1.200-3.200 3.900 1.500z"/>')}`),
  stars: ic(`<path d="M15 6.500l2.300 4.900 5.400.7-4 3.700 1 5.400-4.700-2.600-4.800 2.600 1-5.400-3.900-3.700 5.300-.7z"/>${dim(line('M9.500 8.500 3.500 2.500M15 4 12.500 1.500M6.500 13.500 1.800 8.800', 2.4))}`),
  storm: ic(`<circle cx="12" cy="12" r="3.400"/>${turn('<path d="M12 .8l2.900 4.400h-1.700v2.600h-2.400V5.200H9.100z"/>', 0, 90, 180, 270)}${dim(turn('<path d="M12 .8l2.900 4.400h-1.700v2.600h-2.400V5.200H9.100z"/>', 45, 135, 225, 315))}`),
};

/** Señales de las puertas. Un solo dibujo para el relieve del arco y para Ayuda. Dibujos propios. */
import type { Tx } from './data';
import type { Usable } from './room';
import type { RoomType } from './run';

export type Sign = 'combat' | 'elite' | 'treasure' | 'shrine' | 'merchant' | 'story' | 'dark' | 'flood' | 'sleeper' | 'hoard' | 'boss' | 'deep' | 'home';
type P = [number, number];
/** Una pieza: contorno sin agujeros, de -1 a 1 con la altura hacia arriba. `dark` va encima y hace de hueco. */
export interface Piece { at: P[]; dark?: boolean }
const poly = (...at: P[]): Piece => ({ at }), ink = (q: Piece): Piece => ({ ...q, dark: true });
const box = (x: number, y: number, w: number, h: number) => poly([x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]);
const disc = (x: number, y: number, rx: number, ry = rx, n = 18) => poly(...Array.from({ length: n }, (_, k): P => [x + Math.cos(k / n * 6.2832) * rx, y + Math.sin(k / n * 6.2832) * ry]));
const turn = (q: Piece, a: number): Piece => ({ ...q, at: q.at.map(([x, y]): P => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]) });
const flip = (q: Piece): Piece => ({ ...q, at: q.at.map(([x, y]): P => [-x, y]).reverse() });
const move = (q: Piece, x: number, y: number, s = 1): Piece => ({ ...q, at: q.at.map(([a, b]): P => [a * s + x, b * s + y]) });
const wave = (y: number): Piece => { const top: P[] = [], low: P[] = []; for (let k = 0; k <= 20; k++) { const x = -0.82 + k * 0.082, h = Math.sin(k / 20 * 12.566) * 0.13; top.push([x, y + h + 0.1]); low.push([x, y + h - 0.1]); } return poly(...low, ...top.reverse()); };
const sword = [poly([-0.1, -0.35], [0.1, -0.35], [0.1, 0.72], [0, 0.95], [-0.1, 0.72]), box(0, -0.4, 0.52, 0.14), box(0, -0.66, 0.14, 0.42)].map(q => turn(q, 0.72));
const zed = poly([-0.5, 0.5], [-0.5, 0.26], [0.1, 0.26], [-0.5, -0.3], [-0.5, -0.5], [0.5, -0.5], [0.5, -0.26], [-0.08, -0.26], [0.5, 0.3], [0.5, 0.5]);
/** Una llama de peligro: se cuentan, no dependen del color. */
export const FLAME = poly([-0.24, -0.5], [0.24, -0.5], [0.4, -0.18], [0.34, 0.12], [0.2, 0.3], [0.14, 0.08], [0.02, 0.62], [-0.16, 0.26], [-0.34, 0.06], [-0.4, -0.2]);

export const EMBLEMS: Record<Sign, { name: Tx; art: Piece[] }> = {
  combat: { name: ['Combate', 'Combat'], art: [...sword, ...sword.map(flip)] },
  elite: { name: ['Élite', 'Elite'], art: [disc(0, 0.18, 0.68, 0.62), box(0, -0.52, 0.66, 0.5), ink(disc(-0.28, 0.1, 0.19, 0.21, 12)), ink(disc(0.28, 0.1, 0.19, 0.21, 12)), ink(poly([-0.09, -0.28], [0.09, -0.28], [0, -0.08])), ink(box(-0.13, -0.62, 0.07, 0.3)), ink(box(0.13, -0.62, 0.07, 0.3))] },
  treasure: { name: ['Tesoro', 'Treasure'], art: [poly([-0.8, 0.1], [0.8, 0.1], [0.74, 0.46], [0.5, 0.66], [-0.5, 0.66], [-0.74, 0.46]), box(0, -0.34, 1.6, 0.68), ink(box(0, 0.05, 1.6, 0.09)), ink(box(0, -0.06, 0.36, 0.38)), box(0, -0.06, 0.16, 0.2)] },
  shrine: { name: ['Altar', 'Shrine'], art: [box(0, -0.16, 1.3, 0.18), box(0, -0.44, 0.62, 0.42), box(0, -0.74, 1.06, 0.2), poly([0, 0.02], [0.13, 0.33], [0.44, 0.46], [0.13, 0.59], [0, 0.9], [-0.13, 0.59], [-0.44, 0.46], [-0.13, 0.33])] },
  merchant: { name: ['Mercader', 'Merchant'], art: [box(0, 0, 0.13, 1.5), box(0, 0.6, 1.5, 0.13), box(0, -0.76, 0.76, 0.16), ...[-0.62, 0.62].flatMap(x => [poly([x - 0.3, -0.06], [x, 0.56], [x + 0.3, -0.06]), ink(poly([x - 0.17, -0.02], [x, 0.34], [x + 0.17, -0.02])), poly([x - 0.34, -0.04], [x - 0.2, -0.28], [x + 0.2, -0.28], [x + 0.34, -0.04])])] },
  story: { name: ['Encuentro', 'Meeting'], art: [poly([-0.62, -0.3], [-0.5, -0.82], [-0.06, -0.36]), poly([-0.64, -0.38], [0.64, -0.38], [0.84, -0.18], [0.84, 0.5], [0.64, 0.7], [-0.64, 0.7], [-0.84, 0.5], [-0.84, -0.18]), ...[-0.42, 0, 0.42].map(x => ink(disc(x, 0.16, 0.13, 0.13, 10)))] },
  dark: { name: ['Sala oscura', 'Dark room'], art: [poly([-0.1, -0.95], [0.1, -0.95], [0.16, -0.3], [-0.16, -0.3]), poly([-0.42, -0.08], [-0.26, -0.36], [0.26, -0.36], [0.42, -0.08]), move(FLAME, 0, 0.42, 0.86), turn(ink(box(0, 0, 0.44, 2.4)), -0.82), turn(box(0, 0, 0.17, 2.3), -0.82)] },
  flood: { name: ['Sala inundada', 'Flooded room'], art: [wave(0.48), wave(0), wave(-0.48)] },
  sleeper: { name: ['Élite dormido', 'Sleeping elite'], art: [move(zed, -0.22, -0.2, 1.1), move(zed, 0.58, 0.58, 0.58)] },
  hoard: { name: ['Tesoro pesado', 'Heavy hoard'], art: [[-0.56, 2], [0.56, 3], [0, 5]].flatMap(([x, n]) => Array.from({ length: n }, (_, k) => [ink(disc(x, -0.6 + k * 0.28, 0.4, 0.2, 16)), disc(x, -0.55 + k * 0.28, 0.35, 0.14, 16)]).flat()) },
  boss: { name: ['Jefe', 'Boss'], art: [poly([-0.74, -0.34], [0.74, -0.34], [0.86, 0.5], [0.4, 0.1], [0, 0.78], [-0.4, 0.1], [-0.86, 0.5]), box(0, -0.58, 1.48, 0.24), ink(poly([0, -0.2], [0.14, 0], [0, 0.2], [-0.14, 0]))] },
  deep: { name: ['Más hondo', 'Deeper'], art: [poly([-0.86, 0.46], [-0.86, -0.8], [0.86, -0.8], [0.86, -0.5], [0.42, -0.5], [0.42, -0.18], [0, -0.18], [0, 0.14], [-0.42, 0.14], [-0.42, 0.46]), box(0.44, 0.58, 0.18, 0.52), poly([0.12, 0.4], [0.44, 0.06], [0.76, 0.4])] },
  home: { name: ['A casa', 'Home'], art: [poly([-0.92, 0.06], [0.92, 0.06], [0, 0.88]), box(0, -0.38, 1.24, 0.9), ink(box(0, -0.5, 0.34, 0.66))] },
};
export const SIGNS = Object.keys(EMBLEMS) as Sign[];
/** Qué señal lleva cada salida. Lo que no es una salida no lleva ninguna. */
export const signOf = (u: Pick<Usable, 'kind' | 'ref' | 'to'>): Sign | undefined => u.kind === 'exit' ? 'home' : u.kind !== 'door' ? undefined : u.ref === 'deep' ? 'deep' : (u.to as Exclude<RoomType, 'village' | 'secret'>) in EMBLEMS ? u.to as Sign : undefined;
/** El mismo dibujo, para las ventanas. */
export const emblemSvg = (s: Sign, flames = 0) => `<svg class="emb" preserveAspectRatio="xMinYMid" viewBox="-1.25 -1.25 ${flames ? 2.5 + flames * 0.9 : 2.5} 2.5" aria-hidden="true"><circle r="1.2" fill="#1b1526" stroke="#ffc94d" stroke-width=".1"/>${EMBLEMS[s].art.map(q => `<path d="M${q.at.map(([x, y]) => `${+(x * 0.82).toFixed(3)} ${+(-y * 0.82).toFixed(3)}`).join('L')}Z" fill="${q.dark ? '#1b1526' : '#fff1c9'}"/>`).join('')}${Array.from({ length: flames }, (_, k) => `<path d="M${FLAME.at.map(([x, y]) => `${+(x + 1.75 + k * 0.9).toFixed(3)} ${+(-y).toFixed(3)}`).join('L')}Z" fill="#ff8a3c"/>`).join('')}</svg>`;

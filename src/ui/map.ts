import { ENEMIES, type EnemyKind } from '../core/data';
import type { Profile } from '../core/profile';
import { COURT, PAGES, DEEP, NEWS, ZONES, danger, type ZoneId } from '../core/run';
import { tx } from './store';
import { L, dialog, el, on } from './ui';

/** Mapa por anillos: la aldea en el centro, una zona por anillo, barreras naturales y una puerta por zona. Los textos van aparte del dibujo. */
type Spot = ZoneId;
const FOES: Record<ZoneId, EnemyKind[]> = { crypt: ['minion', 'guard', 'stalker', 'mage', ...NEWS, 'mimic', 'boss', 'bell'], mines: [...DEEP, 'foreman'], palace: [...COURT, 'king'] };
const peak = (x: number, y: number, s: number, c = '#7d7594') => `<path d="M${x - s} ${y + s * 0.8}L${x} ${y - s}L${x + s} ${y + s * 0.8}Z" fill="${c}"/><path d="M${x - s * 0.36} ${y - s * 0.35}L${x} ${y - s}L${x + s * 0.36} ${y - s * 0.35}L${x + s * 0.1} ${y - s * 0.15}L${x - s * 0.12} ${y - s * 0.4}Z" fill="#f2f4fb"/>`;
const tree = (x: number, y: number) => `<path d="M${x - 6} ${y + 6}L${x} ${y - 9}L${x + 6} ${y + 6}Z" fill="#3f7a45"/><path d="M${x - 1} ${y + 6}h2v4h-2z" fill="#6b4326"/>`;
const gate = (x: number, y: number, open: boolean) => `<path d="M${x - 9} ${y + 8}v-12a9 9 0 0 1 18 0v12z" fill="#d8ccb8"/><path d="M${x - 5.5} ${y + 8}v-11a5.5 5.5 0 0 1 11 0v11z" fill="${open ? '#2a1f3c' : '#7a4a3a'}"/>${open ? '' : `<path d="M${x - 5} ${y}h10M${x - 5} ${y + 4}h10" stroke="#2a1f3c" stroke-width="1.5"/>`}`;
const castle = (x: number, y: number) => `<g fill="#d9cdea"><path d="M${x - 20} ${y + 16}v-22h8v6h5v-14h14v14h5v-6h8v22z"/><path d="M${x - 9} ${y - 14}l9-13 9 13z" fill="#7a4fb0"/><path d="M${x - 22} ${y - 6}l6-9 6 9zM${x + 10} ${y - 6}l6-9 6 9z" fill="#7a4fb0"/></g>`;
const fog = (x: number, y: number, r: number) => `<g filter="url(#mist)" opacity=".94"><circle cx="${x}" cy="${y}" r="${r}" fill="#3a3352"/><circle cx="${x - r * 0.7}" cy="${y + r * 0.3}" r="${r * 0.6}" fill="#3a3352"/><circle cx="${x + r * 0.7}" cy="${y - r * 0.2}" r="${r * 0.6}" fill="#3a3352"/></g>`;
function draw(p: Profile) {
  const mines = ZONES.mines.open(p), palace = ZONES.palace.open(p);
  return `<svg viewBox="0 0 360 340" aria-hidden="true"><defs><filter id="mist"><feGaussianBlur stdDeviation="7"/></filter><clipPath id="land"><path d="M0 0H360V288C330 276 306 300 268 292S206 276 168 290 96 300 62 286 22 292 0 284Z"/></clipPath></defs>
  <rect width="360" height="340" fill="#2f7fa8"/><path d="M20 306h34M92 320h40M200 312h30M286 322h44M150 334h26" stroke="#7cc4de" stroke-width="2.5" stroke-linecap="round"/><g clip-path="url(#land)"><rect width="360" height="300" fill="#4a4468"/>
  <circle cx="180" cy="200" r="172" fill="#5d5a72"/><circle cx="180" cy="200" r="122" fill="#5f8a6a"/><circle cx="180" cy="200" r="66" fill="#86b862"/>
  <g fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.5" stroke-dasharray="4 6"><circle cx="180" cy="200" r="66"/><circle cx="180" cy="200" r="122"/><circle cx="180" cy="200" r="172"/></g></g>
  <path d="M262 36C250 74 268 92 252 122S232 164 246 196 236 250 250 306" fill="none" stroke="#e2cd94" stroke-width="15"/><path d="M262 36C250 74 268 92 252 122S232 164 246 196 236 250 250 306" fill="none" stroke="#46a8d2" stroke-width="10"/>
  <path d="M180 200L180 128M180 200L244 184L292 176M180 200L122 150L92 96" fill="none" stroke="#d9b681" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 8"/><path d="M232 184l26-4v9l-26 4z" fill="#8a5a34"/>
  ${[[116, 92, 17], [140, 108, 15], [214, 104, 15], [150, 66, 18], [206, 62, 19], [244, 34, 22], [280, 38, 20], [28, 120, 20], [40, 160, 18], [60, 42, 20], [24, 62, 18], [330, 90, 19], [300, 74, 17]].map(([x, y, s]) => peak(x, y, s)).join('')}
  ${[[60, 206], [76, 226], [58, 240], [92, 246], [40, 224], [110, 262], [300, 236], [318, 252], [286, 258], [334, 226], [136, 246], [214, 252]].map(([x, y]) => tree(x, y)).join('')}
  <g fill="#e8d2ac"><path d="M166 200h12v10h-12zM184 206h13v10h-13z"/></g><path d="M164 200l8-9 8 9zM182 206l8.5-9 8.5 9z" fill="#c0503c"/><circle cx="180" cy="220" r="3.5" fill="#8fd8ff"/>
  ${gate(180, 118, true)}${gate(300, 170, mines)}${gate(90, 88, palace)}${mines ? '' : fog(312, 158, 34)}${palace ? castle(74, 58) : fog(78, 66, 40)}</svg>`;
}
const AT: Record<Spot | 'home', [number, number]> = { home: [130, 238], crypt: [184, 152], mines: [284, 214], palace: [82, 92] };

export const mapPanel = (p: Profile): Promise<ZoneId | ''> => dialog<ZoneId | ''>('', done => {
  let sel: Spot = ZONES.palace.open(p) && p.flags.court === undefined ? 'palace' : ZONES.mines.open(p) && p.flags.deep === undefined ? 'mines' : 'crypt'; const box = el('<div class="card map"></div>');
  const name = (z: Spot) => tx(ZONES[z].name), open = (z: Spot) => ZONES[z].open(p);
  const info = (z: Spot) => {
    if (z === 'palace' && !open(z)) return `<p>${L('Tercer anillo. Las montañas lo cierran. Su puerta se abre al vencer al Capataz.', 'Third ring. Mountains wall it in. Its gate opens once you beat the Foreman.')}</p>`;
    if (!open(z)) return `<p>${L('Segundo anillo, al otro lado del río. La verja se abre al vencer a un jefe de la Cripta.', 'Second ring, across the river. The gate opens once you beat a Crypt boss.')}</p>`;
    const seen = FOES[z].filter(k => p.slain[k] || p.flags['met-' + k]), boss = FOES[z].filter(k => ['boss', 'bell', 'foreman', 'king'].includes(k)), beat = boss.filter(k => p.slain[k] || k === 'boss' && p.flags.bossKills && !p.slain.bell);
    return `<p>${z === 'crypt' ? L('Primer anillo, al norte, bajo las montañas.', 'First ring, to the north, under the mountains.') : z === 'palace' ? L('Tercer anillo, en las montañas. Sal de las losas que brillan.', 'Third ring, in the mountains. Step off the glowing slabs.') : L('Segundo anillo, tras el puente. El agua sube: busca las tarimas.', 'Second ring, past the bridge. The water rises: look for the decks.')}</p>
      <div class="st"><span>${L('Peligro más alto', 'Highest danger')}</span><b>${danger(p, z)}</b></div><div class="st"><span>${L('Enemigos vistos', 'Enemies seen')}</span><b>${seen.length}/${FOES[z].length}</b></div><div class="st"><span>${L('Jefes vencidos', 'Bosses beaten')}</span><b>${beat.map(k => tx(ENEMIES[k].name)).join(', ') || L('ninguno', 'none')}</b></div>${z !== 'crypt' ? `<div class="st"><span>${L('Aquí se encuentra', 'Found here')}</span><b>${L('Plata ahogada', 'Drowned silver')}</b></div>` : ''}${p.flags[PAGES[z]] || p.flags.metClerk ? `<div class="st"><span>${L('Página arrancada', 'Torn page')}</span><b>${p.flags[PAGES[z]] ? '✔' : L('tras un muro agrietado', 'behind a cracked wall')}</b></div>` : ''}`;
  };
  const paint = () => {
    const tag = (z: Spot) => `<button class="spot ${sel === z ? 'on' : ''}" data-z="${z}" aria-pressed="${sel === z}" style="left:${AT[z][0] / 3.6}%;top:${AT[z][1] / 3.4}%">${open(z) ? '' : '🔒 '}${name(z)}</button>`;
    box.innerHTML = `<div class="row"><h2>${L('Mapa', 'Map')}</h2><button class="x" data-x aria-label="${L('Cerrar', 'Close')}">✕</button></div><div class="two"><div class="land">${draw(p)}<span class="spot home" style="left:${AT.home[0] / 3.6}%;top:${AT.home[1] / 3.4}%">Valdehondo</span>${(['crypt', 'mines', 'palace'] as const).map(tag).join('')}</div><div><div class="det"><h3>${name(sel)}</h3>${info(sel)}</div><button class="go" data-go ${open(sel) ? '' : 'disabled'}>${open(sel) ? L('Ir allí', 'Go there') : L('Cerrado', 'Closed')}</button></div></div>`;
    on(box, '[data-x]', () => done('')); on(box, '[data-z]', b => { sel = b.dataset.z as Spot; paint(); }); on(box, '[data-go]', () => done(sel as ZoneId));
  };
  paint(); return box;
});

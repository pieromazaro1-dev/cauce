import { ENEMIES, type EnemyKind } from '../core/data';
import type { Profile } from '../core/profile';
import { COURT, DEEP, FOUND, GROVE, LAST, NEWS, ORDER, PAGES, STONE, ZONES, danger, wayOpen, type ZoneId } from '../core/run';
import { nightOpen, nightTop, weekZone } from '../core/night';
import { seedZone } from '../core/contracts';
import { tracked } from '../core/quests';
import { tx } from './store';
import { L, dialog, el, on } from './ui';

/** Mapa por anillos: la aldea en el centro, una zona por anillo, barreras naturales y una puerta por zona. Los textos van aparte del dibujo. */
type Spot = ZoneId;
const FOES: Record<ZoneId, EnemyKind[]> = { crypt: ['minion', 'guard', 'stalker', 'mage', ...NEWS, 'mimic', 'boss', 'bell'], forest: [...GROVE, 'matron'], mines: [...DEEP, 'foreman'], ruins: [...STONE, 'archivist'], palace: [...COURT, 'king'] };
const peak = (x: number, y: number, s: number, c = '#7d7594') => `<path d="M${x - s} ${y + s * 0.8}L${x} ${y - s}L${x + s} ${y + s * 0.8}Z" fill="${c}"/><path d="M${x - s * 0.36} ${y - s * 0.35}L${x} ${y - s}L${x + s * 0.36} ${y - s * 0.35}L${x + s * 0.1} ${y - s * 0.15}L${x - s * 0.12} ${y - s * 0.4}Z" fill="#f2f4fb"/>`;
const tree = (x: number, y: number) => `<path d="M${x - 6} ${y + 6}L${x} ${y - 9}L${x + 6} ${y + 6}Z" fill="#3f7a45"/><path d="M${x - 1} ${y + 6}h2v4h-2z" fill="#6b4326"/>`;
const gate = (x: number, y: number, open: boolean) => `<path d="M${x - 9} ${y + 8}v-12a9 9 0 0 1 18 0v12z" fill="#d8ccb8"/><path d="M${x - 5.5} ${y + 8}v-11a5.5 5.5 0 0 1 11 0v11z" fill="${open ? '#2a1f3c' : '#7a4a3a'}"/>${open ? '' : `<path d="M${x - 5} ${y}h10M${x - 5} ${y + 4}h10" stroke="#2a1f3c" stroke-width="1.5"/>`}`;
const castle = (x: number, y: number) => `<g fill="#d9cdea"><path d="M${x - 20} ${y + 16}v-22h8v6h5v-14h14v14h5v-6h8v22z"/><path d="M${x - 9} ${y - 14}l9-13 9 13z" fill="#7a4fb0"/><path d="M${x - 22} ${y - 6}l6-9 6 9zM${x + 10} ${y - 6}l6-9 6 9z" fill="#7a4fb0"/></g>`;
const column = (x: number, y: number, h: number) => `<path d="M${x - 4} ${y}v${-h}h8v${h}z" fill="#ead9ac"/><path d="M${x - 6} ${y - h}h12v-4h-12zM${x - 6} ${y}h12v3h-12z" fill="#cdb67e"/>`;
const fog = (x: number, y: number, r: number) => `<g filter="url(#mist)" opacity=".94"><circle cx="${x}" cy="${y}" r="${r}" fill="#3a3352"/><circle cx="${x - r * 0.7}" cy="${y + r * 0.3}" r="${r * 0.6}" fill="#3a3352"/><circle cx="${x + r * 0.7}" cy="${y - r * 0.2}" r="${r * 0.6}" fill="#3a3352"/></g>`;
function draw(p: Profile) {
  const mines = ZONES.mines.open(p), palace = ZONES.palace.open(p), forest = ZONES.forest.open(p), ruins = ZONES.ruins.open(p);
  return `<svg viewBox="0 0 360 340" aria-hidden="true"><defs><filter id="mist"><feGaussianBlur stdDeviation="7"/></filter><clipPath id="land"><path d="M0 0H360V288C330 276 306 300 268 292S206 276 168 290 96 300 62 286 22 292 0 284Z"/></clipPath></defs>
  <rect width="360" height="340" fill="#2f7fa8"/><path d="M20 306h34M92 320h40M200 312h30M286 322h44M150 334h26" stroke="#7cc4de" stroke-width="2.5" stroke-linecap="round"/><g clip-path="url(#land)"><rect width="360" height="300" fill="#4a4468"/>
  <circle cx="180" cy="200" r="172" fill="#5d5a72"/><circle cx="180" cy="200" r="122" fill="#5f8a6a"/><circle cx="180" cy="200" r="66" fill="#86b862"/>
  <g fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.5" stroke-dasharray="4 6"><circle cx="180" cy="200" r="66"/><circle cx="180" cy="200" r="122"/><circle cx="180" cy="200" r="172"/></g></g>
  <path d="M262 36C250 74 268 92 252 122S232 164 246 196 236 250 250 306" fill="none" stroke="#e2cd94" stroke-width="15"/><path d="M262 36C250 74 268 92 252 122S232 164 246 196 236 250 250 306" fill="none" stroke="#46a8d2" stroke-width="10"/>
  <path d="M180 200L180 128M180 200L244 184L292 176M180 200L122 150L92 96M180 200L120 212L74 214M244 184L276 130L288 92" fill="none" stroke="#d9b681" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 8"/><path d="M232 184l26-4v9l-26 4z" fill="#8a5a34"/>
  ${[[116, 92, 17], [140, 108, 15], [214, 104, 15], [150, 66, 18], [206, 62, 19], [244, 34, 22], [280, 38, 20], [28, 120, 20], [40, 160, 18], [60, 42, 20], [24, 62, 18], [330, 90, 19], [336, 60, 15]].map(([x, y, s]) => peak(x, y, s)).join('')}
  ${[[36, 196], [50, 186], [92, 196], [24, 214], [100, 228], [60, 206], [76, 226], [58, 240], [92, 246], [40, 224], [110, 262], [300, 236], [318, 252], [286, 258], [334, 226], [136, 246], [214, 252]].map(([x, y]) => tree(x, y)).join('')}
  <g fill="#e8d2ac"><path d="M166 200h12v10h-12zM184 206h13v10h-13z"/></g><path d="M164 200l8-9 8 9zM182 206l8.5-9 8.5 9z" fill="#c0503c"/><circle cx="180" cy="220" r="3.5" fill="#8fd8ff"/>
  <path d="M250 104q36-16 78 2v-40q-40-16-78-2z" fill="#d8bf86"/>${[[262, 92, 16], [276, 76, 24], [312, 78, 26], [322, 96, 12]].map(([x, y, h]) => column(x, y, h)).join('')}<path d="M294 74l3-30 3 30z" fill="#ffe9a8"/>${gate(180, 118, true)}${gate(74, 214, forest)}${gate(292, 96, ruins)}${gate(300, 170, mines)}${gate(90, 88, palace)}${mines ? '' : fog(312, 164, 28)}${forest ? '' : fog(62, 212, 36)}${ruins ? '' : fog(290, 78, 34)}${palace ? castle(74, 58) : fog(78, 66, 40)}</svg>`;
}
/** En el dibujo caben nombres cortos; el completo sale en la ficha. */
const SHORT: Record<Spot, [string, string]> = { crypt: ['Cripta', 'Crypt'], forest: ['Bosque', 'Wood'], mines: ['Minas', 'Mines'], ruins: ['Ruinas', 'Ruins'], palace: ['Palacio', 'Palace'] };
const AT: Record<Spot | 'home', [number, number]> = { home: [190, 240], crypt: [180, 138], forest: [72, 230], mines: [290, 186], ruins: [294, 104], palace: [76, 92] };

export const mapPanel = (p: Profile): Promise<string> => dialog<string>('', done => {
  const goal = tracked(p)?.at, aim = goal && 'zone' in goal ? goal.zone : undefined; let sel: Spot = aim ?? 'crypt', code = ''; const box = el('<div class="card map"></div>');
  const name = (z: Spot) => tx(ZONES[z].name), open = (z: Spot) => ZONES[z].open(p);
  const PLACE: Record<Spot, [string, string]> = {
    crypt: [L('Primer anillo, al norte, bajo las montañas.', 'First ring, to the north, under the mountains.'), ''],
    forest: [L('Segundo anillo, al oeste. Las zarzas brotan a tus pies: córtalas.', 'Second ring, to the west. Brambles sprout at your feet: cut them.'), L('Segundo anillo, al oeste. Las zarzas lo cierran. Se abre al vencer a un jefe de la Cripta.', 'Second ring, to the west, sealed by brambles. It opens once you beat a Crypt boss.')],
    mines: [L('Segundo anillo, tras el puente. Zona opcional. El agua sube: busca las tarimas.', 'Second ring, past the bridge. Optional zone. The water rises: look for the decks.'), L('Segundo anillo, al otro lado del río. La verja se abre al vencer a un jefe de la Cripta.', 'Second ring, across the river. The gate opens once you beat a Crypt boss.')],
    ruins: [L('Tercer anillo, al noreste. El obelisco quema: usa las columnas.', 'Third ring, to the north-east. The obelisk burns: use the columns.'), L('Tercer anillo, al noreste. El Bosque tapa el camino. Se abre al vencer a la Madre Zarza.', 'Third ring, to the north-east. The Wood hides the road. It opens once you beat the Bramble Mother.')],
    palace: [L('Tercer anillo, en las montañas. Sal de las losas que brillan.', 'Third ring, in the mountains. Step off the glowing slabs.'), L('Tercer anillo. Las montañas lo cierran. Su puerta se abre al vencer al Archivista.', 'Third ring. Mountains wall it in. Its gate opens once you beat the Archivist.')],
  };
  const info = (z: Spot) => {
    if (!open(z)) return `<p>${PLACE[z][1]}</p>`; const log = p.zones[z], find = ZONES[z].find, st = (a: string, b: string) => `<div class="st"><span>${a}</span><b>${b}</b></div>`;
    const seen = FOES[z].filter(k => p.slain[k] || p.flags['met-' + k]), boss = FOES[z].filter(k => ['boss', 'bell', 'foreman', 'king', 'matron', 'archivist'].includes(k)), beat = boss.filter(k => p.slain[k] || k === 'boss' && p.flags.bossKills && !p.slain.bell);
    return `<p>${PLACE[z][0]}</p>${st(L('Peligro más alto', 'Highest danger'), String(danger(p, z)))}${log?.runs ? st(L('Mejor sala · victorias', 'Best room · wins'), `${log.best}/${LAST + 1} · ${log.wins}/${log.runs}`) : ''}${st(L('Jefes vencidos', 'Bosses beaten'), beat.map(k => tx(ENEMIES[k].name)).join(', ') || L('ninguno', 'none'))}${st(L('Enemigos vistos', 'Enemies seen'), `${seen.length}/${FOES[z].length}`)}${st(L('Aquí se encuentra', 'Found here'), find === 'cloth' ? L('🧵 Retales', '🧵 Cloth') : find === 'essence' ? L('🔮 Esencia', '🔮 Essence') : find === 'silver' ? L('💠 Plata ahogada', '💠 Drowned silver') : L('⛏ Hierro', '⛏ Iron'))}${st(L('🗿 Piedra de camino', '🗿 Waystone'), wayOpen(p, z) ? p.build.tower ? L('atajo abierto', 'shortcut open') : L('encendida; falta la torre', 'lit; needs the tower') : L('en la sala 4', 'in room 4'))}${p.flags[FOUND[z]] ? '' : st(L('Alguien por encontrar', 'Someone to find'), '❔')}${p.flags[PAGES[z]] || p.flags.metClerk ? st(L('Página arrancada', 'Torn page'), p.flags[PAGES[z]] ? '✔' : L('tras un muro agrietado', 'behind a cracked wall')) : ''}`;
  };
  const paint = () => {
    const tag = (z: Spot) => `<button class="spot ${sel === z ? 'on' : ''}" data-z="${z}" aria-pressed="${sel === z}" aria-label="${name(z)}" style="left:${AT[z][0] / 3.6}%;top:${AT[z][1] / 3.4}%">${open(z) ? '' : '🔒 '}${z === aim ? '❗ ' : ''}${tx(SHORT[z])}${p.flags[ZONES[z].kills] ? ' ✔' : ''}</button>`;
    box.innerHTML = `<div class="row"><h2>${L('Mapa', 'Map')}</h2><button class="x" data-x aria-label="${L('Cerrar', 'Close')}">✕</button></div><div class="two"><div class="land">${draw(p)}<span class="spot home" style="left:${AT.home[0] / 3.6}%;top:${AT.home[1] / 3.4}%">Valdehondo</span>${ORDER.map(tag).join('')}</div><div><div class="det"><h3>${name(sel)}</h3>${info(sel)}</div><button class="go" data-go ${open(sel) ? '' : 'disabled'}>${open(sel) ? L('Ir allí', 'Go there') : L('Cerrado', 'Closed')}</button><form class="row seed"><input data-code maxlength="14" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${L('🌱 Semilla', '🌱 Seed')} XXX-XXX-XXX" aria-label="${L('Código de semilla', 'Seed code')}" value="${code}"><button>${L('Usar', 'Use')}</button></form>${p.work ? `<button class="alt" data-week>📅 ${L('Semilla de la semana', 'Seed of the week')} · ${name(seedZone(p, p.work.week))}</button>` : ''}${nightOpen(p) ? `<button class="alt night" data-night>🌙 ${L('Pesadilla', 'Nightmare')} · ${L('piso', 'floor')} ${nightTop(p)}${p.work ? ` · ${tx(SHORT[weekZone(p.work.week)])}` : ''}</button>` : ''}</div></div>`; on(box, '[data-week]', () => done('📅')); on(box, '[data-night]', () => done('🌙')); const f = box.querySelector('form')!; f.addEventListener('submit', e => { e.preventDefault(); if (code.trim()) done('🌱' + code); }); f.querySelector('input')!.addEventListener('input', e => { code = (e.target as HTMLInputElement).value.replace(/[^0-9a-zA-Z -]/g, ''); });
    on(box, '[data-x]', () => done('')); on(box, '[data-z]', b => { sel = b.dataset.z as Spot; paint(); }); on(box, '[data-go]', () => done(sel as ZoneId));
  };
  paint(); return box;
});

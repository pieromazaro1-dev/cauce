import { ENEMIES, type EnemyKind } from '../core/data';
import type { Profile } from '../core/profile';
import { COURT, DEEP, FOUND, GROVE, LAST, NEWS, ORDER, PAGES, STONE, ZONES, danger, wayOpen, type ZoneId } from '../core/run';
import { nightOpen, nightTop, weekZone } from '../core/night';
import { seedZone } from '../core/contracts';
import { tracked } from '../core/quests';
import { REGIONS, WAYS, cutOpen, edge, known, type Pt } from '../core/region';
import { learning } from '../core/tutor';
import { BRIDGE, GATES, HOMES, SPOTS, river } from '../core/village';
import { tx } from './store';
import { L, dialog, el, on } from './ui';

/** Mapa del valle: la aldea en el centro y, hacia cada mazmorra, su región con los caminos tal como se andan. Los textos van aparte del dibujo. */
type Spot = ZoneId;
const FOES: Record<ZoneId, EnemyKind[]> = { crypt: ['minion', 'guard', 'stalker', 'mage', ...NEWS, 'mimic', 'boss', 'bell'], forest: [...GROVE, 'matron'], mines: [...DEEP, 'foreman'], ruins: [...STONE, 'archivist'], palace: [...COURT, 'king'] };
const peak = (x: number, y: number, s: number, c = '#7d7594') => `<path d="M${x - s} ${y + s * 0.8}L${x} ${y - s}L${x + s} ${y + s * 0.8}Z" fill="${c}"/><path d="M${x - s * 0.36} ${y - s * 0.35}L${x} ${y - s}L${x + s * 0.36} ${y - s * 0.35}L${x + s * 0.1} ${y - s * 0.15}L${x - s * 0.12} ${y - s * 0.4}Z" fill="#f2f4fb"/>`;
const tree = (x: number, y: number) => `<path d="M${x - 6} ${y + 6}L${x} ${y - 9}L${x + 6} ${y + 6}Z" fill="#3f7a45"/><path d="M${x - 1} ${y + 6}h2v4h-2z" fill="#6b4326"/>`;
const gate = (x: number, y: number, open: boolean) => `<path d="M${x - 9} ${y + 8}v-12a9 9 0 0 1 18 0v12z" fill="#d8ccb8"/><path d="M${x - 5.5} ${y + 8}v-11a5.5 5.5 0 0 1 11 0v11z" fill="${open ? '#2a1f3c' : '#7a4a3a'}"/>${open ? '' : `<path d="M${x - 5} ${y}h10M${x - 5} ${y + 4}h10" stroke="#2a1f3c" stroke-width="1.5"/>`}`;
const castle = (x: number, y: number) => `<g fill="#d9cdea"><path d="M${x - 20} ${y + 16}v-22h8v6h5v-14h14v14h5v-6h8v22z"/><path d="M${x - 9} ${y - 14}l9-13 9 13z" fill="#7a4fb0"/><path d="M${x - 22} ${y - 6}l6-9 6 9zM${x + 10} ${y - 6}l6-9 6 9z" fill="#7a4fb0"/></g>`;
const column = (x: number, y: number, h: number) => `<path d="M${x - 4} ${y}v${-h}h8v${h}z" fill="#ead9ac"/><path d="M${x - 6} ${y - h}h12v-4h-12zM${x - 6} ${y}h12v3h-12z" fill="#cdb67e"/>`;
const fog = (x: number, y: number, r: number) => `<g filter="url(#mist)" opacity=".94"><circle cx="${x}" cy="${y}" r="${r}" fill="#3a3352"/><circle cx="${x - r * 0.7}" cy="${y + r * 0.3}" r="${r * 0.6}" fill="#3a3352"/><circle cx="${x + r * 0.7}" cy="${y - r * 0.2}" r="${r * 0.6}" fill="#3a3352"/></g>`;
/** De metros del mundo a puntos del dibujo. Todo sale de los trazados por los que se anda: si cambia un camino, cambia el mapa. */
const K = 2.2, W = 360, H = 244, px = (x: number) => W / 2 + x * K, py = (z: number) => 170 + z * K, n1 = (v: number) => v.toFixed(1);
const road = (pts: Pt[], at: Pt = [0, 0]) => 'M' + pts.map(([x, z]) => `${n1(px(x + at[0]))} ${n1(py(z + at[1]))}`).join('L');
const INK: Record<ZoneId, { land: string; path: string; bit: (x: number, y: number, k: number) => string }> = {
  crypt: { land: '#6f6a8c', path: '#cfc4dc', bit: (x, y, k) => k % 3 ? peak(x, y, 6.5, '#8f88ac') : `<path d="M${x - 2.5} ${y + 4}v-5a2.5 2.5 0 0 1 5 0v5z" fill="#c9c2dc"/>` },
  forest: { land: '#4c8244', path: '#d8bd8a', bit: (x, y) => tree(x, y) },
  mines: { land: '#6d9a72', path: '#d8c89a', bit: (x, y, k) => k % 3 ? peak(x, y, 6, '#87a09c').replace(/<path[^>]*fill="#f2f4fb"\/>/, '') : tree(x, y) },
  ruins: { land: '#d3b573', path: '#f4e6bc', bit: (x, y, k) => k % 2 ? column(x, y + 3, 8 + k % 3 * 3) : `<path d="M${x - 6} ${y + 4}h12v-5h-5v-3h-7z" fill="#e6d2a0"/>` },
  palace: { land: '#b9c8de', path: '#8f88a4', bit: (x, y, k) => k % 3 ? peak(x, y, 8, '#8c98b8') : `<path d="M${x - 5} ${y + 5}L${x} ${y - 7}L${x + 5} ${y + 5}Z" fill="#3f6f78"/><path d="M${x - 2.4} ${y - 1.2}L${x} ${y - 7}L${x + 2.4} ${y - 1.2}Z" fill="#fff"/>` },
};
/** Monte de cada región: se siembra donde no se puede andar, según el propio trazado. */
const WOODS = Object.fromEntries(ORDER.map(z => { const g = REGIONS[z], out: [number, number, number][] = []; let k = 0; for (let b = -g.hd; b <= g.hd; b += 5.4) for (let a = -g.hw + (k % 2) * 2.5; a <= g.hw; a += 6) { const x = a + Math.sin(k * 7.3) * 1.6, y = b + Math.cos(k * 4.1) * 1.3; k++; if (edge(g, x, y) > 1.6) out.push([+n1(px(x + g.at[0])), +n1(py(y + g.at[1])), k]); } return [z, out]; })) as Record<ZoneId, [number, number, number][]>;
function region(p: Profile, z: ZoneId) {
  const g = REGIONS[z], ink = INK[z], open = ZONES[z].open(p), cut = cutOpen(p, z), all = WAYS.map(w => road(g.ways[w].pts, g.at)).join('');
  const dot = (s: Pt, c: string) => `<circle cx="${n1(px(s[0] + g.at[0]))}" cy="${n1(py(s[1] + g.at[1]))}" r="3" fill="${c}" stroke="#2a1f3c" stroke-width="1"/>`, [gx, gz] = [px(g.gate[0] + g.at[0]), py(g.gate[1] + g.at[1])];
  return `<path d="${all}" fill="none" stroke="${ink.land}" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>${WOODS[z].map(([x, y, k]) => ink.bit(x, y, k)).join('')}<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${road([GATES[z], [g.start[0] + g.at[0], g.start[1] + g.at[1]]])}" stroke="#d9b681" stroke-width="4"/><path d="${road(g.ways.safe.pts, g.at)}${road(g.ways.risk.pts, g.at)}" stroke="${ink.path}" stroke-width="4"/><path d="${road(g.ways.cut.pts, g.at)}" stroke="${ink.path}" stroke-width="${cut ? 3.5 : 2}" ${cut ? '' : 'stroke-dasharray="1 5"'}/></g>${dot(g.spots.rest.at, '#8fe8ff')}${dot(g.spots.tale.at, '#f4f0e6')}${dot(g.spots.cache.at, '#ffc94d')}${z === 'palace' ? castle(gx + 2, gz - 8) : gate(gx, gz, open)}${open ? '' : fog(px(g.at[0]), py(g.at[1]), z === 'crypt' ? 34 : 42)}`;
}
function draw(p: Profile) {
  const wave = (y: number) => `M0 ${y}Q45 ${y - 8} 90 ${y}T180 ${y}T270 ${y}T360 ${y}`, stream = Array.from({ length: 22 }, (_, k): Pt => [river(-17 + k * 1.6), -17 + k * 1.6]);
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><filter id="mist"><feGaussianBlur stdDeviation="7"/></filter></defs><rect width="${W}" height="${H}" fill="#4a5a62"/><path d="${wave(214)}V${H}H0Z" fill="#e2cd94"/><path d="${wave(219)}V${H}H0Z" fill="#2f7fa8"/><path d="M20 232h34M104 238h30M212 230h30M292 237h40" stroke="#7cc4de" stroke-width="2.5" stroke-linecap="round"/>
  ${ORDER.map(z => region(p, z)).join('')}
  <rect x="${n1(px(-19))}" y="${n1(py(-14))}" width="${n1(38 * K)}" height="${n1(30 * K)}" rx="16" fill="#86b862"/><path d="${road(stream)}" fill="none" stroke="#46a8d2" stroke-width="7" stroke-linecap="round"/>
  <g fill="none" stroke="#d9b681" stroke-width="3.5" stroke-linecap="round">${ORDER.map(z => `<path d="${road([[0, 0], GATES[z]])}"/>`).join('')}</g><path d="M${n1(px(river(BRIDGE)) - 6)} ${n1(py(BRIDGE) - 3)}h12v6h-12z" fill="#8a5a34"/>
  ${[...Object.values(SPOTS).filter(s => s.piece).map((s): Pt => [s.x, s.z]), ...HOMES.slice(0, p.names.length).map(([x, z]): Pt => [x, z])].map(([x, z]) => `<path d="M${n1(px(x) - 4)} ${n1(py(z) + 3)}v-5h8v5z" fill="#e8d2ac"/><path d="M${n1(px(x) - 5)} ${n1(py(z) - 2)}l5-4.5 5 4.5z" fill="#c0503c"/>`).join('')}<circle cx="${px(0)}" cy="${py(0)}" r="3" fill="#8fd8ff" stroke="#fff" stroke-width="1"/></svg>`;
}
/** En el dibujo caben nombres cortos; el completo sale en la ficha. */
const SHORT: Record<Spot, [string, string]> = { crypt: ['Cripta', 'Crypt'], forest: ['Bosque', 'Wood'], mines: ['Minas', 'Mines'], ruins: ['Ruinas', 'Ruins'], palace: ['Palacio', 'Palace'] };
/** Cada rótulo, sobre el centro de su región. */
const AT = { home: [px(0), py(11)], ...Object.fromEntries(ORDER.map(z => [z, [px(REGIONS[z].at[0]), py(REGIONS[z].at[1]) - (REGIONS[z].at[1] > -20 ? 27 : 8)]])) } as Record<Spot | 'home', [number, number]>;

export const mapPanel = (p: Profile): Promise<string> => dialog<string>('', done => {
  const goal = tracked(p)?.at, aim = goal && 'zone' in goal ? goal.zone : undefined; let sel: Spot = aim ?? 'crypt', code = ''; const box = el('<div class="card map"></div>');
  const name = (z: Spot) => tx(ZONES[z].name), open = (z: Spot) => ZONES[z].open(p);
  const PLACE: Record<Spot, [string, string]> = {
    crypt: [L('Al norte, bajo las montañas.', 'To the north, under the mountains.'), ''],
    forest: [L('Al oeste de la aldea. Las zarzas brotan a tus pies: córtalas.', 'West of the village. Brambles sprout at your feet: cut them.'), L('Al oeste. Las zarzas lo cierran. Se abre al vencer a un jefe de la Cripta.', 'To the west, sealed by brambles. It opens once you beat a Crypt boss.')],
    mines: [L('Al este, tras el puente. Zona opcional. El agua sube: busca las tarimas.', 'To the east, past the bridge. Optional zone. The water rises: look for the decks.'), L('Al este, al otro lado del río. La verja se abre al vencer a un jefe de la Cripta.', 'To the east, across the river. The gate opens once you beat a Crypt boss.')],
    ruins: [L('Al noreste, entre arenas. El obelisco quema: usa las columnas.', 'To the north-east, among the sands. The obelisk burns: use the columns.'), L('Al noreste. El Bosque tapa el camino. Se abre al vencer a la Madre Zarza.', 'To the north-east. The Wood hides the road. It opens once you beat the Bramble Mother.')],
    palace: [L('Al noroeste, en las montañas. Sal de las losas que brillan.', 'To the north-west, in the mountains. Step off the glowing slabs.'), L('Al noroeste. Las montañas lo cierran. Su puerta se abre al vencer al Archivista.', 'To the north-west. Mountains wall it in. Its gate opens once you beat the Archivist.')],
  };
  const info = (z: Spot) => {
    if (!open(z)) return `<p>${PLACE[z][1]}</p>`; const log = p.zones[z], find = ZONES[z].find, st = (a: string, b: string) => `<div class="st"><span>${a}</span><b>${b}</b></div>`;
    const seen = FOES[z].filter(k => p.slain[k] || p.flags['met-' + k]), boss = FOES[z].filter(k => ['boss', 'bell', 'foreman', 'king', 'matron', 'archivist'].includes(k)), beat = boss.filter(k => p.slain[k] || k === 'boss' && p.flags.bossKills && !p.slain.bell);
    return `<p>${PLACE[z][0]}${known(p, z) ? '' : ` <b>${L('Aún no conoces el camino: la primera vez se va andando.', 'You do not know the road yet: the first time, you walk.')}</b>`}</p>${st(L('🔓 Atajo del camino', '🔓 Road shortcut'), cutOpen(p, z) ? L('abierto', 'open') : L('cortado', 'blocked'))}${st(L('Peligro más alto', 'Highest danger'), String(danger(p, z)))}${log?.runs ? st(L('Mejor sala · victorias', 'Best room · wins'), `${log.best}/${LAST + 1} · ${log.wins}/${log.runs}`) : ''}${p.bags.filter(b => b.zone === z).map(b => st(L('👝 Tu bolsa', '👝 Your bag'), `🪙 ${b.coins} · ${L('sala', 'room')} ${b.depth + 1}`)).join('')}${st(L('Jefes vencidos', 'Bosses beaten'), beat.map(k => tx(ENEMIES[k].name)).join(', ') || L('ninguno', 'none'))}${st(L('Enemigos vistos', 'Enemies seen'), `${seen.length}/${FOES[z].length}`)}${st(L('Aquí se encuentra', 'Found here'), find === 'cloth' ? L('🧵 Retales', '🧵 Cloth') : find === 'essence' ? L('🔮 Esencia', '🔮 Essence') : find === 'silver' ? L('💠 Plata ahogada', '💠 Drowned silver') : L('⛏ Hierro', '⛏ Iron'))}${st(L('🗿 Piedra de camino', '🗿 Waystone'), wayOpen(p, z) ? p.build.tower ? L('atajo abierto', 'shortcut open') : L('encendida; falta la torre', 'lit; needs the tower') : L('en la sala 4', 'in room 4'))}${p.flags[FOUND[z]] ? '' : st(L('Alguien por encontrar', 'Someone to find'), '❔')}${p.flags[PAGES[z]] || p.flags.metClerk ? st(L('Página arrancada', 'Torn page'), p.flags[PAGES[z]] ? '✔' : L('tras un muro agrietado', 'behind a cracked wall')) : ''}`;
  };
  const paint = () => {
    const tag = (z: Spot) => `<button class="spot ${sel === z ? 'on' : ''}" data-z="${z}" aria-pressed="${sel === z}" aria-label="${name(z)}" style="left:${AT[z][0] / 3.6}%;top:${AT[z][1] / H * 100}%">${open(z) ? '' : '🔒 '}${z === aim ? '❗ ' : ''}${p.bags.some(b => b.zone === z) ? '👝 ' : ''}${tx(SHORT[z])}${p.flags[ZONES[z].kills] ? ' ✔' : ''}</button>`;
    box.innerHTML = `<div class="row"><h2>${L('Mapa', 'Map')}</h2><button class="x" data-x aria-label="${L('Cerrar', 'Close')}">✕</button></div><div class="two"><div class="land">${draw(p)}<span class="spot home" style="left:${AT.home[0] / 3.6}%;top:${AT.home[1] / H * 100}%">Valdehondo</span>${ORDER.map(tag).join('')}</div><div><div class="det"><h3>${name(sel)}</h3>${info(sel)}</div><button class="go" data-go ${open(sel) ? '' : 'disabled'}>${open(sel) ? known(p, sel) ? L('Ir allí', 'Go there') : L('Ir andando', 'Walk there') : L('Cerrado', 'Closed')}</button>${open(sel) && known(p, sel) && !learning(p) ? `<button class="alt" data-walk>👣 ${L('Ir andando: dos caminos', 'Walk: two roads')}</button>` : ''}<form class="row seed"><input data-code maxlength="14" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${L('🌱 Semilla', '🌱 Seed')} XXX-XXX-XXX" aria-label="${L('Código de semilla', 'Seed code')}" value="${code}"><button>${L('Usar', 'Use')}</button></form>${p.build.tower ? p.bags.map((b, k) => b.zone === sel ? `<button class="alt" data-bag="${k}">👝 ${L(`Directo a la bolsa: sala ${b.depth + 1} y a casa`, `Straight to the bag: room ${b.depth + 1}, then home`)}</button>` : '').join('') : ''}${p.work ? `<button class="alt" data-week>📅 ${L('Semilla de la semana', 'Seed of the week')} · ${name(seedZone(p, p.work.week))}</button>` : ''}${nightOpen(p) ? `<button class="alt night" data-night>🌙 ${L('Pesadilla', 'Nightmare')} · ${L('piso', 'floor')} ${nightTop(p)}${p.work ? ` · ${tx(SHORT[weekZone(p.work.week)])}` : ''}</button>` : ''}</div></div>`; on(box, '[data-walk]', () => done('👣' + sel)); on(box, '[data-bag]', b => done('👝' + b.dataset.bag)); on(box, '[data-week]', () => done('📅')); on(box, '[data-night]', () => done('🌙')); const f = box.querySelector('form')!; f.addEventListener('submit', e => { e.preventDefault(); if (code.trim()) done('🌱' + code); }); f.querySelector('input')!.addEventListener('input', e => { code = (e.target as HTMLInputElement).value.replace(/[^0-9a-zA-Z -]/g, ''); });
    on(box, '[data-x]', () => done('')); on(box, '[data-z]', b => { sel = b.dataset.z as Spot; paint(); }); on(box, '[data-go]', () => done(sel as ZoneId));
  };
  paint(); return box;
});

import './ui.css';
import { ATTRS, BOONS, RARITY, STATS, TALENTS, baseOf, type AttrId, type BoonId, type StatId, type TalentId, type Tx } from '../core/data';
import { BAG, equip, itemName, itemStat, maxPlus, scrap, scrapValue, spend, stats, talentOpen, upgrade, upgradeCost, weaponDamage, xpNeed, type Item, type Profile } from '../core/profile';
import { QUESTS, questDone } from '../core/quests';
import type { Room } from '../core/room';
import { WHO, type Line } from '../core/story';
import { play } from './audio';
import { releaseInput } from './input';
import { saveSettings, settings, tx } from './store';

export const $ = <E extends HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as E;
const el = (html: string) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild as HTMLElement; };
const modal = $('#modal'), hud = $('#hud'), nums = $('#nums'), toasts = $('#toasts');
export let faces: Record<string, string> = {}; export const setFaces = (f: Record<string, string>) => { faces = f; };
const L = (es: string, en: string) => settings.lang ? en : es;
const svg = (d: string) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const IC = { dodge: svg('<path d="M3 8h9M2 12h7M3 16h9M14 5l7 7-7 7"/>'), skill: svg('<path d="M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5M17 3l4 .5-.5 4"/>'), pot: svg('<path d="M10 3h4M11 3v5l-5 8a3.5 3.5 0 0 0 3 5h6a3.5 3.5 0 0 0 3-5l-5-8V3M8 15h8"/>'), drop: svg('<circle cx="12" cy="7" r="4"/><path d="M12 14v7M8.500 17.500 12 21l3.500-3.500"/>') };

// ---------- Ventanas ----------
let keyboard = false; addEventListener('keydown', () => { keyboard = true; }, true); addEventListener('pointerdown', () => { keyboard = false; }, true);
let open = 0; export const paused = () => open > 0;
/** Muestra una ventana y espera su respuesta; el juego se detiene mientras tanto. */
export function dialog<R>(cls: string, make: (done: (r: R) => void) => HTMLElement): Promise<R> {
  return new Promise(res => { open++; releaseInput(); modal.className = 'on ' + cls; const box = make(r => { box.remove(); open--; if (!modal.children.length) modal.className = ''; res(r); }); modal.replaceChildren(box); if (keyboard) (box.querySelector('.go, button') as HTMLElement | null)?.focus({ preventScroll: true }); });
}
const on = (root: HTMLElement, s: string, fn: (b: HTMLElement) => void) => root.querySelectorAll<HTMLElement>(s).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); play('ui'); fn(b); }));

export async function converse(lines: Line[], fx: (id: string) => void) {
  const queue = [...lines];
  while (queue.length) {
    const l = queue.shift()!; if (l.fx) fx(l.fx);
    const r = await dialog<number>('talk', done => {
      const w = WHO[l.who], full = tx(l.t), voice = l.who === 'voice', b = el(`<div class="say ${voice ? 'voice' : ''}"><div class="hd">${voice ? '' : `<img alt="" src="${faces[l.who] ?? ''}" style="border-color:${w.color}">`}<div style="flex:1">${voice ? '' : `<h3 style="color:${w.color}">${tx(w.name)}</h3>`}<p></p></div></div><div class="opts"></div><div class="ft"><button data-skip>${L('Saltar', 'Skip')}</button><span></span></div></div>`), p = $('p', b), opts = $('.opts', b);
      let n = 0, born = performance.now(); p.textContent = ''; const finish = () => { clearInterval(tm); p.textContent = full; if (l.opts) { if (!opts.children.length) { l.opts.forEach((o, k) => opts.append(el(`<button data-o="${k}">${tx(o.t)}</button>`))); on(b, '[data-o]', x => done(+x.dataset.o!)); } } else $('.ft span', b).textContent = L('Toca para seguir ▸', 'Tap to continue ▸'); };
      const tm = setInterval(() => { n += 2; p.textContent = full.slice(0, n); if (n % 6 === 0) play('talk'); if (n >= full.length) finish(); }, 24);
      const go = () => { if (performance.now() - born < 120) return; if (p.textContent !== full) { finish(); born = performance.now(); } else if (!l.opts) { clearInterval(tm); done(-1); } }; b.addEventListener('click', go);
      const key = (e: KeyboardEvent) => { if (!b.isConnected) return removeEventListener('keydown', key); if (['Enter', 'Space', 'KeyE'].includes(e.code) && !(e.target as HTMLElement).dataset?.o) { e.preventDefault(); go(); } }; addEventListener('keydown', key);
      on(b, '[data-skip]', () => { clearInterval(tm); done(-2); }); return b;
    });
    // Saltar nunca hace perder recompensas ni avances de la historia.
    if (r === -2) { const apply = (ls: Line[]) => ls.forEach(q => { if (q.fx) fx(q.fx); const o = q.opts?.find(o => o.fx || o.then?.some(t => t.fx)) ?? q.opts?.[0]; if (o) { if (o.fx) fx(o.fx); if (o.then) apply(o.then); } }); apply([{ ...l, fx: undefined }, ...queue]); return; }
    if (r >= 0) { const o = l.opts![r]; if (o.fx) fx(o.fx); if (o.then) queue.unshift(...o.then); }
  }
}
export interface Choice { icon: string; title: string; text: string; color?: string; off?: boolean }
export function choose(title: string, sub: string, list: Choice[], leave?: string): Promise<number> {
  return dialog('', done => { const b = el(`<div class="card"><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}${list.map((c, k) => `<button class="pick" data-k="${k}" ${c.off ? 'disabled' : ''} style="--c:${c.color ?? '#5d4d7c'}"><span class="ic">${c.icon}</span><span><b>${c.title}</b>${c.text}</span></button>`).join('')}${leave ? `<button data-k="-1">${leave}</button>` : ''}</div>`); on(b, '[data-k]', x => done(+x.dataset.k!)); return b; });
}
export const pickBoon = (ids: BoonId[]) => choose(L('Un nombre te ayuda', 'A name lends its aid'), L('Elige un favor. Dura hasta volver a la aldea.', 'Choose a favour. It lasts until you go home.'), ids.map(b => ({ icon: BOONS[b].icon, title: tx(BOONS[b].name), text: tx(BOONS[b].desc), color: '#ffc94d' })));

// ---------- Equipo y héroe ----------
const chip = (i: Item, sel: boolean) => { const r = RARITY[i.rarity]; return `<button class="it ${sel ? 'on' : ''}" data-i="${i.uid}" style="--c:${r.color}" aria-label="${itemName(i, settings.lang)}"><i>${r.mark}</i>${baseOf(i.base).icon}${i.plus ? `<small>+${i.plus}</small>` : ''}</button>`; };
export const itemIcon = (i: Item) => `<span style="color:${RARITY[i.rarity].color}">${RARITY[i.rarity].mark} ${itemName(i, settings.lang)}</span>`;
function detail(p: Profile, i: Item, worn: boolean, forge: boolean) {
  const b = baseOf(i.base), cur = p.gear[b.slot], row = (name: string, v: number, o: number, u = '') => { const d = Math.round(v - o); return v || o ? `<div class="st"><span>${name}</span><span>${Math.round(v)}${u}${worn || !d ? '' : ` <b class="${d > 0 ? 'up">▲' : 'dn">▼'}${Math.abs(d)}</b>`}</span></div>` : ''; };
  const c = upgradeCost(i), top = i.plus >= maxPlus(p);
  return `<h3 style="color:${RARITY[i.rarity].color}">${itemName(i, settings.lang)} <small>${tx(RARITY[i.rarity].name)}</small></h3>${b.weapon ? row(L('Daño por golpe', 'Damage per hit'), weaponDamage(i), weaponDamage(cur)) + `<div class="st"><span>${L('Ritmo', 'Pace')}</span><span>${b.weapon.dur < 0.5 ? L('Rápido', 'Fast') : b.weapon.dur < 0.7 ? L('Medio', 'Medium') : L('Lento, aturde', 'Slow, staggers')}</span></div>` : ''}${(Object.keys(STATS) as StatId[]).map(s => row(tx(STATS[s].name), itemStat(i, s), itemStat(cur, s), STATS[s].unit)).join('')}${b.legend ? `<p class="leg">✦ ${tx(b.legend)}</p>` : ''}<div class="row">${worn ? '' : `<button data-a="equip" class="go">${L('Equipar', 'Equip')}</button>`}${forge ? `<button data-a="up" ${worn ? 'class="go"' : ''} ${top || p.bank < c.coins || p.iron < c.iron ? 'disabled' : ''}>${top ? L('Al máximo', 'Maxed') : `${L('Mejorar', 'Upgrade')}<br><small>🪙${c.coins} · ⛏${c.iron}</small>`}</button>${worn ? '' : `<button data-a="scrap">${L('Fundir', 'Melt')}<br><small>+${scrapValue(i)} ⛏</small></button>`}` : ''}</div>`;
}
export function gearPanel(p: Profile, forge: boolean, changed: () => void, found?: Item[]) {
  const bag = found ?? p.bag;
  return dialog<void>('', done => {
    const box = el('<div class="card"></div>'); let sel = bag.at(-1)?.uid ?? p.gear.weapon.uid;
    const draw = () => {
      const worn = Object.values(p.gear), it = [...worn, ...bag].find(i => i.uid === sel) ?? worn[0]; sel = it.uid;
      box.innerHTML = `<div class="row"><h2>${forge ? L('Forja de Brasa', 'Brasa\'s forge') : L('Equipo', 'Gear')}</h2><button class="x" data-x aria-label="${L('Cerrar', 'Close')}">✕</button></div><div class="res"><span>🪙 ${p.bank}</span><span>⛏ ${p.iron}</span></div><p>${L('Puesto', 'Worn')}</p><div class="slots">${worn.map(i => chip(i, i === it)).join('')}</div><p>${found ? L('Encontrado en esta expedición', 'Found on this run') : `${L('Mochila', 'Bag')} ${bag.length}/${BAG}`}</p><div class="slots">${bag.map(i => chip(i, i === it)).join('')}${bag.length ? '' : `<div class="it void"></div>`}</div><div class="det">${detail(p, it, worn.includes(it), forge)}</div>${found ? `<p>${L('Si caes, vuelves con el equipo que traías de casa.', 'If you fall, you return with the gear you left home with.')}</p>` : forge ? '' : `<p>${L('Mejora y funde en la forja, con Brasa.', 'Upgrade and melt at the forge, with Brasa.')}</p>`}`;
      on(box, '[data-x]', () => done()); on(box, '[data-i]', b => { sel = +b.dataset.i!; draw(); });
      on(box, '[data-a]', b => { if (b.dataset.a === 'equip') equip(p, sel, bag); else if (b.dataset.a === 'up') { if (upgrade(p, it)) play('forge'); } else scrap(p, sel); changed(); draw(); });
    }; draw(); return box;
  });
}
export function heroPanel(p: Profile, changed: () => void) {
  return dialog<void>('', done => {
    const box = el('<div class="card"></div>');
    const draw = () => {
      const s = stats(p), st = (n: string, v: string) => `<div class="st"><span>${n}</span><b>${v}</b></div>`;
      box.innerHTML = `<div class="row"><h2>${L('Sin nombre', 'Nameless')} · ${L('nivel', 'level')} ${p.level}</h2><button class="x" data-x aria-label="${L('Cerrar', 'Close')}">✕</button></div><div class="meter"><i style="background:var(--blue);transform:scaleX(${p.xp / xpNeed(p.level)})"></i><span>${p.xp} / ${xpNeed(p.level)}</span></div><p>${p.points ? `<b class="leg">${L('Puntos por repartir', 'Points to spend')}: ${p.points}</b>` : L('Sube de nivel para repartir puntos.', 'Level up to earn points.')}</p>
      ${(Object.keys(ATTRS) as AttrId[]).map(a => `<button class="pick" data-t="${a}" ${p.points ? '' : 'disabled'}><span class="ic">${p.attrs[a]}</span><span><b>${tx(ATTRS[a].name)}</b>${tx(ATTRS[a].desc)}</span></button>`).join('')}
      <h3>${L('Talentos', 'Talents')}</h3>${(Object.keys(TALENTS) as TalentId[]).map(t => { const T = TALENTS[t], own = p.talents.includes(t); return `<button class="pick" data-l="${t}" ${talentOpen(p, t) ? '' : 'disabled'} style="--c:${own ? '#ffc94d' : '#5d4d7c'}${own ? ';opacity:1' : ''}"><span class="ic">${own ? '★' : T.level}</span><span><b>${tx(T.name)}${own ? '' : ` · ${L('nivel', 'level')} ${T.level}`}</b>${tx(T.desc)}</span></button>`; }).join('')}
      <div class="det" style="min-height:0">${st(L('Vida', 'Health'), `${s.maxHp}`)}${st(L('Daño', 'Damage'), `${Math.round(s.dmg)}`)}${st(L('Crítico', 'Critical'), `${Math.round(s.crit * 100)}%`)}${st(L('Armadura', 'Armour'), `${s.armor}`)}${st(L('Carga máxima cómoda', 'Comfortable load'), `${s.carry}`)}</div>`;
      on(box, '[data-x]', () => done()); on(box, '[data-t]', b => { spend(p, b.dataset.t as AttrId); changed(); draw(); }); on(box, '[data-l]', b => { p.talents.push(b.dataset.l as TalentId); play('level'); changed(); draw(); });
    }; draw(); return box;
  });
}
export const questPanel = (p: Profile) => dialog<void>('', done => { const b = el(`<div class="card"><div class="row"><h2>${L('Encargos', 'Quests')}</h2><button class="x" data-x aria-label="${L('Cerrar', 'Close')}">✕</button></div>${QUESTS.map(q => { const ok = questDone(p, q); return `<div class="det" style="min-height:0"><div class="st"><b>${ok ? '✔ ' : ''}${tx(q.text)}</b><b class="leg">${Math.min(q.need, q.have(p))}/${q.need}</b></div><p>${tx(q.from)} · ${tx(q.reward)}</p></div>`; }).join('')}<p>${L('Expediciones', 'Runs')}: ${p.runs} · ${L('Nombres devueltos', 'Names returned')}: ${p.names.length}/5</p></div>`); on(b, '[data-x]', () => done()); return b; });
export function settingsPanel(extra: { label: string; id: string }[], changed: () => void): Promise<string> {
  return dialog('', done => {
    const box = el('<div class="card"></div>'); const draw = () => {
      const t = (k: 'sound' | 'music' | 'shake', n: string) => `<button data-s="${k}" aria-pressed="${settings[k]}">${n}: ${settings[k] ? L('sí', 'on') : 'no'}</button>`;
      box.innerHTML = `<h2>${L('Pausa', 'Paused')}</h2><button class="go" data-e="">${L('Seguir jugando', 'Resume')}</button>${extra.map(e => `<button data-e="${e.id}">${e.label}</button>`).join('')}<div class="row">${t('sound', L('Sonido', 'Sound'))}${t('music', L('Música', 'Music'))}</div><div class="row">${t('shake', L('Temblor', 'Shake'))}<button data-g>Español / English</button></div>`;
      on(box, '[data-e]', b => done(b.dataset.e!)); on(box, '[data-s]', b => { const k = b.dataset.s as 'sound'; settings[k] = !settings[k]; saveSettings(); changed(); draw(); }); on(box, '[data-g]', () => { settings.lang = settings.lang ? 0 : 1; document.documentElement.lang = settings.lang ? 'en' : 'es'; saveSettings(); changed(); draw(); });
    }; draw(); return box;
  });
}
export function title(p: Profile): Promise<string> {
  return dialog('title', done => { const b = el(`<div class="title-in"><h1>Valdehondo</h1><p>${L('Cada moneda fue una persona.', 'Every coin was once a person.')}</p>${p.flags.intro || p.runs || p.run ? `<button class="go" data-e="play">${p.run ? L('Continuar la expedición', 'Continue the run') : L('Continuar', 'Continue')}</button><button data-e="new">${L('Empezar de nuevo', 'Start over')}</button>` : `<button class="go" data-e="play">${L('Jugar', 'Play')}</button>`}<button data-e="lang">${L('English', 'Español')}</button></div>`); on(b, '[data-e]', x => done(x.dataset.e!)); return b; });
}
/** Lo registrado en este dispositivo: nada se envía. */
export const diary = (text: string, wipe: () => void) => dialog<void>('', done => { const b = el(`<div class="card"><h2>${L('Datos de prueba', 'Test data')}</h2><p>${L('Se guardan solo en este dispositivo. Cópialos y envíalos tú si quieres.', 'Kept only on this device. Copy and send them yourself if you like.')}</p><pre class="det"></pre><button class="go" data-c>${L('Copiar', 'Copy')}</button><div class="row"><button data-w>${L('Borrar', 'Erase')}</button><button data-x>${L('Cerrar', 'Close')}</button></div></div>`); $('pre', b).textContent = text; on(b, '[data-c]', x => { navigator.clipboard?.writeText(text).then(() => { x.textContent = L('Copiado', 'Copied'); }, () => { x.textContent = L('Mantén pulsado el texto para copiar', 'Long-press the text to copy'); }); }); on(b, '[data-w]', () => { wipe(); done(); }); on(b, '[data-x]', () => done()); return b; });
export const report = (head: string, text: string, rows: string[], btn: string) => dialog<void>('', done => { const b = el(`<div class="card"><h2>${head}</h2><p>${text}</p><div class="det big" style="min-height:0">${rows.map(r => `<div>${r}</div>`).join('')}</div><button class="go" data-x>${btn}</button></div>`); on(b, '[data-x]', () => done()); return b; });

// ---------- Avisos ----------
export function toast(html: string) { while (toasts.children.length > 2) toasts.firstChild!.remove(); const t = el(`<div class="toast">${html}</div>`); toasts.append(t); setTimeout(() => t.remove(), 2900); }
export function banner(a: string, b = '') { $('#banner').replaceChildren(el(`<div><h2>${a}</h2><p>${b}</p></div>`)); }
const pool = Array.from({ length: 18 }, () => nums.appendChild(el('<div class="num"><i></i></div>'))); let ni = 0;
export function number(x: number, y: number, text: string, cls = '') { const n = pool[ni = (ni + 1) % pool.length], i = el(`<i>${text}</i>`); n.className = 'num ' + cls; n.style.opacity = '1'; n.style.transform = `translate(${x - 12 + Math.random() * 16}px,${y}px)`; n.replaceChildren(i); }

// ---------- Marcador ----------
export type Press = 'dodge' | 'skill' | 'drop' | 'use' | 'potion' | 'pause' | 'gear' | 'hero' | 'quests';
export class Hud {
  private last: Record<string, string> = {}; private village = false;
  constructor(readonly press: (p: Press) => void) {}
  build(village: boolean) {
    this.village = village; this.last = {}; hud.hidden = false;
    hud.innerHTML = `<div class="top"><button class="who" data-p="hero" style="background-image:url(${faces.hero})" aria-label="${L('Héroe', 'Hero')}"><span data-v="lvl"></span><em hidden data-v="pts">!</em></button><div class="bars">${village ? `<div class="res"><span>🪙 <b data-v="bank"></b></span><span>⛏ <b data-v="iron"></b></span></div>` : `<div class="meter"><i data-w="hp"></i><span data-v="hp"></span></div><div class="meter load" data-c="load"><i data-w="load"></i><span data-v="load"></span></div>`}<div class="meter xp"><i data-w="xp"></i></div>${village ? '' : `<div class="res"><span data-v="bits"></span></div>`}</div><button class="sq" data-p="pause" aria-label="${L('Pausa', 'Pause')}">❚❚</button></div>${village ? '' : `<div class="low" hidden data-h="low"></div><button class="sq bag" data-p="gear" aria-label="${L('Equipo', 'Gear')}" hidden data-h="bag">🎒<small data-v="bag"></small></button>`}
    ${village ? `<div class="goal" data-v="goal"></div><div class="vil"><button data-p="gear">${L('Equipo', 'Gear')}</button><button data-p="hero">${L('Héroe', 'Hero')} <span class="dot" data-v="dot"></span></button><button data-p="quests">${L('Encargos', 'Quests')}</button></div>` : `<div class="boss" hidden data-h="boss"><h3 data-v="bname"></h3><div class="meter"><i data-w="boss"></i></div></div><div class="act"><button class="b-dodge" data-p="dodge" aria-label="${L('Esquivar', 'Dodge')}"><div class="cd" data-w="dodge"></div>${IC.dodge}</button><button class="b-skill" data-p="skill" aria-label="${L('Giro', 'Spin')}"><div class="cd" data-w="skill"></div>${IC.skill}</button><button class="b-pot" data-p="potion" aria-label="${L('Poción', 'Potion')}">${IC.pot}<small data-v="pot"></small></button><button class="b-drop" data-p="drop" aria-label="${L('Soltar monedas', 'Drop coins')}">${IC.drop}</button></div>`}<button class="use go" hidden data-p="use" data-h="use" data-v="use"></button>`;
    hud.querySelectorAll<HTMLElement>('[data-p]').forEach(b => { const k = b.dataset.p as Press, fast = ['dodge', 'skill', 'drop', 'potion', 'use'].includes(k); b.addEventListener(fast ? 'pointerdown' : 'click', e => { e.preventDefault(); this.press(k); }); });
  }
  hide() { hud.hidden = true; }
  private set(k: string, v: string, fn: (e: HTMLElement, v: string) => void, attr = 'v') { const id = attr + k; if (this.last[id] === v) return; this.last[id] = v; hud.querySelectorAll<HTMLElement>(`[data-${attr}="${k}"]`).forEach(e => fn(e, v)); }
  private text(k: string, v: string) { this.set(k, v, (e, x) => { e.innerHTML = x; }); }
  private fill(k: string, v: number, axis = 'X') { this.set(k, Math.max(0, Math.min(1, v)).toFixed(3), (e, x) => { e.style.transform = `scale${axis}(${x})`; }, 'w'); }
  private show(k: string, v: boolean) { this.set(k, String(v), e => { e.hidden = !v; }, 'h'); }
  update(p: Profile, r: Room, use: string) {
    const free = p.points > 0 || (Object.keys(TALENTS) as TalentId[]).some(t => talentOpen(p, t));
    this.text('lvl', String(p.level)); this.set('pts', String(free), e => { e.hidden = !free; }); this.fill('xp', p.xp / xpNeed(p.level)); this.show('use', !!use); if (use) this.text('use', use);
    if (this.village) { this.text('bank', String(p.bank)); this.text('iron', String(p.iron)); this.text('dot', free ? '●' : ''); const q = QUESTS.find(q => !questDone(p, q)); this.text('goal', q ? `<b>${tx(q.from)}</b><br>${tx(q.text)} ${Math.min(q.need, q.have(p))}/${q.need}` : L('Zona 1 completada', 'Zone 1 complete')); return; }
    const h = r.hero, run = r.run!; this.fill('hp', h.hp / r.st.maxHp); this.text('hp', `${Math.ceil(h.hp)} / ${r.st.maxHp}`); this.fill('load', r.load); this.text('load', `🪙 ${run.coins} / ${r.st.carry}${r.burden ? ' · ' + (r.burden === 2 ? L('PESADA', 'HEAVY') : L('media', 'medium')) : ''}`); this.set('load', `t${r.burden}`, (e, v) => { e.className = 'meter load ' + v; }, 'c');
    this.text('bits', `⛏ ${run.iron}  🗝 ${run.keys}${run.names.length ? `  ✨ ${run.names.length}` : ''}`); this.text('pot', String(p.potions)); this.fill('dodge', h.dodgeCd / 0.95, 'Y'); this.fill('skill', h.skillCd / 6, 'Y');
    this.show('bag', run.items.length > 0); this.text('bag', String(run.items.length)); this.show('low', h.hp > 0 && h.hp < r.st.maxHp * 0.3);
    const b = r.boss; this.show('boss', !!b); if (b) { this.text('bname', L('El Tesorero', 'The Treasurer') + (b.gold > 0 ? L(' · armadura de monedas', ' · coin armour') : '')); this.fill('boss', b.hp / b.max); }
  }
}
export const say = (t: Tx) => tx(t); export { L };

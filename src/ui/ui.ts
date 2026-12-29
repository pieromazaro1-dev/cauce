import './ui.css';
import { ATTRS, BOONS, ENEMIES, RARITY, STATS, TIPS, baseOf, type AttrId, type BoonId, type EnemyKind, type StatId, type Tx } from '../core/data';
import { TALENTS, TIERS, ULTS, talentsOf, type TalentId, type UltId } from '../core/talents';
import { CLASSES, CLOTHS, HAIRS, SKILLS, SKINS, STYLES, THIRD_SKILL, cleanName, defaultHero, type ClassId, type Hero, type Sex, type SkillId } from '../core/hero';
import { BAG, canWear, equip, itemName, itemStat, learn, maxPlus, respec, classOf, MAX_LEVEL, scrap, scrapValue, setSkill, skillOpen, sortBag, spare, talentOpen, upgrade, upgradeCost, weaponDamage, xpNeed, type Item, type Profile } from '../core/profile';
import { SHEET, better, confirm, drafted, sheet, withItem, withPoints, type Draft, type Sheet, type SheetId } from '../core/sheet';
import { COURT, DEEP, NEWS } from '../core/run';
import { QUESTS, bounty, questDone } from '../core/quests';
import type { Room } from '../core/room';
import { WHO, type Line } from '../core/story';
import { play } from './audio';
import { releaseInput } from './input';
import { TRIAL, applyControls, saveSettings, settings, tx } from './store';

export const $ = <E extends HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as E;
export const el = (html: string) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild as HTMLElement; };
const modal = $('#modal'), hud = $('#hud'), nums = $('#nums'), toasts = $('#toasts');
export let faces: Record<string, string> = {}; export const setFaces = (f: Record<string, string>) => { faces = f; };
const L = (es: string, en: string) => settings.lang ? en : es;
const svg = (d: string) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const IC = { dodge: svg('<path d="M3 8h9M2 12h7M3 16h9M14 5l7 7-7 7"/>'), pot: svg('<path d="M10 3h4M11 3v5l-5 8a3.5 3.5 0 0 0 3 5h6a3.5 3.5 0 0 0 3-5l-5-8V3M8 15h8"/>'), drop: svg('<circle cx="12" cy="7" r="4"/><path d="M12 14v7M8.500 17.500 12 21l3.500-3.500"/>') };

const SK: Record<SkillId, string> = { spin: svg('<path d="M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5M17 3l4 .5-.5 4"/>'), charge: svg('<path d="M3 12h13M11 6l7 6-7 6M3 7h4M3 17h4"/>'), ward: svg('<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM12 8v7M9 11h6"/>'), meteor: svg('<circle cx="9" cy="15" r="5"/><path d="M13 10l7-7M9 7l4-4M17 15l4-4"/>'), nova: svg('<path d="M12 2v20M3.5 7l17 10M20.500 7l-17 10M9 4l3 3 3-3M9 20l3-3 3 3"/>'), blink: svg('<path d="M4 20l6-6M14 10l6-6M15 4h5v5M4 12v.01M8 8v.01M12 20v.01M16 16v.01"/>'), volley: svg('<path d="M12 21V5M8 8l4-4 4 4M5 20L4 9M2 12l2-3 3 2M19 20l1-11M17 11l3-2 2 3"/>'), trap: svg('<path d="M3 17h18M5 17l2-6 2.500 6 2.500-6 2.500 6 2.500-6 2 6M4 21h16"/>'), leap: svg('<path d="M20 18c0-9-8-12-14-7M10 6l-5 5 6 3M4 20h9"/>') };
const UL: Record<UltId, string> = { quake: svg('<path d="M12 3v8M8 7l4 4 4-4M2 15h5l2-3 3 7 3-7 2 3h5M5 20h14"/>'), stars: svg('<path d="M14 3l1.800 4.200L20 9l-4.200 1.800L14 15l-1.800-4.200L8 9l4.200-1.800zM6 14l-4 4M10 17l-4 4M18 16l-4 4"/>'), storm: svg('<path d="M12 2v7M12 15v7M2 12h7M15 12h7M5 5l4.500 4.500M14.500 14.500 19 19M19 5l-4.500 4.500M9.500 14.500 5 19"/>') };
export const heroName = (p: Profile) => p.hero?.name || L('Sin nombre', 'Nameless');
const className = (h: Hero) => tx(CLASSES[h.cls].name[h.sex]);

// ---------- Ventanas ----------
let keyboard = false; addEventListener('keydown', () => { keyboard = true; }, true); addEventListener('pointerdown', () => { keyboard = false; }, true);
let open = 0; export const paused = () => open > 0;
/** Muestra una ventana y espera su respuesta; el juego se detiene mientras tanto. Si ya hay otra, espera su turno: pisarla dejaba el juego bloqueado. */
const turns: (() => void)[] = [];
export function dialog<R>(cls: string, make: (done: (r: R) => void) => HTMLElement): Promise<R> {
  return new Promise(res => { const show = () => { open++; releaseInput(); modal.className = 'on ' + cls; const box = make(r => { box.remove(); open--; if (!modal.children.length) modal.className = ''; res(r); turns.shift()?.(); }); modal.replaceChildren(box); if (keyboard) (box.querySelector('.go, button') as HTMLElement | null)?.focus({ preventScroll: true }); }; if (modal.children.length) turns.push(show); else show(); });
}
export const on = (root: HTMLElement, s: string, fn: (b: HTMLElement) => void) => root.querySelectorAll<HTMLElement>(s).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); play('ui'); fn(b); }));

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
let icon: (base: string, p: Profile, paint: boolean) => string = () => ''; export const setIcons = (f: typeof icon) => { icon = f; };
/** Pinta los iconos que falten, uno por fotograma: abrir la ventana no debe dar un tirón. */
function fillIcons(box: HTMLElement, p: Profile) { const [img] = box.querySelectorAll<HTMLImageElement>('img[data-b]:not([src])'); if (img) requestAnimationFrame(() => { if (!img.isConnected) return; img.src = icon(img.dataset.b!, p, true); fillIcons(box, p); }); }
const chip = (p: Profile, i: Item, sel: boolean, up = false) => { const r = RARITY[i.rarity], ready = icon(i.base, p, false); return `<button class="it ${sel ? 'on' : ''}" data-i="${i.uid}" style="--c:${r.color}" aria-label="${itemName(i, settings.lang)}${up ? L(', mejor que lo puesto', ', better than worn') : ''}${i.lock ? L(', bloqueado', ', locked') : ''}">${baseOf(i.base).icon}<img alt="" data-b="${i.base}" ${ready ? `src="${ready}"` : ''}><i>${r.mark}</i>${up ? '<em>▲</em>' : ''}${i.lock ? '<u>🔒</u>' : ''}${i.plus ? `<small>+${i.plus}</small>` : ''}</button>`; };
export const itemIcon = (i: Item) => `<span style="color:${RARITY[i.rarity].color}">${RARITY[i.rarity].mark} ${itemName(i, settings.lang)}</span>`;
function detail(p: Profile, i: Item, worn: boolean, forge: boolean) {
  const b = baseOf(i.base), cur = p.gear[b.slot], row = (name: string, v: number, o: number, u = '') => { const d = Math.round(v - o); return v || o ? `<div class="st"><span>${name}</span><span>${Math.round(v)}${u}${worn || !d ? '' : ` <b class="${d > 0 ? 'up">▲' : 'dn">▼'}${Math.abs(d)}</b>`}</span></div>` : ''; };
  const c = upgradeCost(i), top = i.plus >= maxPlus(p);
  return `<h3 style="color:${RARITY[i.rarity].color}">${itemName(i, settings.lang)} <small>${tx(RARITY[i.rarity].name)}</small></h3>${b.weapon ? row(L('Daño por golpe', 'Damage per hit'), weaponDamage(i), weaponDamage(cur), (b.weapon.shot?.n ?? 1) > 1 ? ` ×${b.weapon.shot!.n}` : '') + `<div class="st"><span>${L('Alcance', 'Reach')}</span><span>${b.weapon.shot ? L('A distancia', 'Ranged') + (b.weapon.shot.splash ? L(', explota', ', blasts') : b.weapon.shot.pierce ? L(', atraviesa', ', pierces') : '') : L('Cerca', 'Close')}</span></div>` + `<div class="st"><span>${L('Ritmo', 'Pace')}</span><span>${b.weapon.dur < 0.5 ? L('Rápido', 'Fast') : b.weapon.dur < 0.7 ? L('Medio', 'Medium') : L('Lento, aturde', 'Slow, staggers')}</span></div>` : ''}${(Object.keys(STATS) as StatId[]).map(s => row(tx(STATS[s].name), itemStat(i, s), itemStat(cur, s), STATS[s].unit)).join('')}${b.legend ? `<p class="leg">✦ ${tx(b.legend)}</p>` : ''}<div class="row">${worn ? '' : canWear(p, i) ? `<button data-a="equip" class="go">${L('Equipar', 'Equip')}</button>` : `<button disabled>${L('Solo', 'Only')} ${tx(CLASSES[b.cls!].name[p.hero?.sex ?? 'm'])}</button>`}${forge ? `<button data-a="up" ${worn ? 'class="go"' : ''} ${top || p.bank < c.coins || p.iron < c.iron || p.silver < c.silver ? 'disabled' : ''}>${top ? L('Al máximo', 'Maxed') : `${L('Mejorar', 'Upgrade')}<br><small>🪙${c.coins} · ⛏${c.iron}${c.silver ? ` · 💠${c.silver}` : ''}</small>`}</button>${worn ? '' : `<button data-a="scrap" ${i.lock ? 'disabled' : ''}>${L('Fundir', 'Melt')}<br><small>+${scrapValue(i)} ⛏</small></button>`}` : ''}<button data-a="lock" aria-pressed="${!!i.lock}">${i.lock ? L('🔒 Bloqueado', '🔒 Locked') : L('🔓 Bloquear', '🔓 Lock')}</button></div>`;
}
const same = (n: number) => settings.lang ? String(n) : String(n).replace('.', ',');
/** Los seis números; si algo cambia se ve «antes → después». */
const sheetView = (a: Sheet, b: Sheet, small = false) => `<div class="sheet${small ? ' small' : ''}">${(Object.keys(SHEET) as SheetId[]).map(k => { const d = SHEET[k], up = b[k] - a[k], hint = d.hint && !small ? tx(d.hint(b[k])) : ''; return `<div data-stat="${k}"><span>${tx(d.name)}</span><b>${up ? `<s>${same(a[k])}</s> <em class="${up > 0 ? 'up' : 'dn'}">${same(b[k])}${d.unit} ${up > 0 ? '▲' : '▼'}</em>` : same(a[k]) + d.unit}</b>${hint ? `<small>${hint}</small>` : ''}</div>`; }).join('')}</div>`;
let portrait: (p: Profile) => string = () => ''; export const setPortrait = (f: typeof portrait) => { portrait = f; };
const figure = (p: Profile) => `<img class="fig" alt="${L('Tu personaje', 'Your character')}" src="${portrait(p)}">`;
type Tab = 'stats' | 'skills' | 'talents';
export function heroPanel(p: Profile, changed: () => void, canEdit: boolean, picked: (t: string) => void, boons: readonly BoonId[] = []) {
  return dialog<string>('', done => {
    const box = el('<div class="card hero"></div>'); let slot: 0 | 1 = 0, sure = false, tab: Tab = 'stats', draft: Draft = {};
    const draw = (keep = true) => {
      const h = p.hero ?? defaultHero(), top = keep ? box.scrollTop : 0, used = drafted(draft), left = p.points - used, now = sheet(p, boons), next = sheet(withPoints(p, draft), boons), max = p.level >= MAX_LEVEL, freeTalent = talentsOf(h.cls).some(t => talentOpen(p, t));
      const tabs = ([['stats', L('Stats', 'Stats'), p.points > 0], ['skills', L('Habilidades', 'Skills'), false], ['talents', L('Talentos', 'Talents'), freeTalent]] as [Tab, string, boolean][]).map(([id, name, dot]) => `<button class="tab ${tab === id ? 'on' : ''}" role="tab" aria-selected="${tab === id}" data-tab="${id}">${name}${dot ? ' <i class="dot">●</i>' : ''}</button>`).join('');
      const reset = canEdit ? `<button data-r ${talentsOf(h.cls).some(t => p.talents.includes(t)) || Object.values(p.attrs).some(Boolean) ? '' : 'disabled'}>${sure ? L('¿Seguro? Toca otra vez', 'Sure? Tap again') : L('Reiniciar talentos y puntos (gratis)', 'Reset talents and points (free)')}</button>` : `<p>${L('En la aldea puedes reiniciarlos gratis.', 'You can reset them for free in the village.')}</p>`;
      const body = tab === 'stats' ? `<p class="pts">${left ? `<b class="leg">${L('Puntos por repartir', 'Points to spend')}: ${left}</b>` : used ? L('Revisa el cambio y confirma.', 'Check the change and confirm.') : max ? L('Nivel máximo.', 'Max level.') : L('Cada nivel da 1 punto.', 'Each level gives 1 point.')}</p>
        ${(Object.keys(ATTRS) as AttrId[]).map(a => { const n = draft[a] ?? 0, name = tx(ATTRS[a].name); return `<div class="attr"><span><b>${name}</b>${tx(ATTRS[a].desc)}</span>${p.points ? `<button data-m="${a}" aria-label="${L('Quitar', 'Remove')} ${name}" ${n ? '' : 'disabled'}>−</button>` : ''}<strong class="${n ? 'up' : ''}">${p.attrs[a] + n}</strong>${p.points ? `<button data-t="${a}" aria-label="${L('Añadir', 'Add')} ${name}" ${left ? '' : 'disabled'}>+</button>` : ''}</div>`; }).join('')}
        ${p.points ? `<div class="foot"><button class="go" data-ok ${used ? '' : 'disabled'}>${used ? L(`Confirmar ${used} ${used > 1 ? 'puntos' : 'punto'}`, `Confirm ${used} ${used > 1 ? 'points' : 'point'}`) : L('Toca + para comparar', 'Tap + to compare')}</button></div>` : ''}${reset}${canEdit ? `<button data-edit>${L('Cambiar personaje', 'Change character')}</button>` : ''}`
      : tab === 'skills' ? `<p>${L('Llevas dos. Toca la que quieras poner en el botón marcado.', 'You carry two. Tap the one you want on the marked button.')}</p><div class="row">${([0, 1] as const).map(k => `<button class="slot ${slot === k ? 'on' : ''}" data-k="${k}" aria-pressed="${slot === k}">${SK[p.skills[k]]}<span>${L('Botón', 'Button')} ${k + 1}</span></button>`).join('')}</div>${CLASSES[h.cls].skills.map(k => { const own = p.skills.includes(k), ok = skillOpen(p, k); return `<button class="pick" data-sk="${k}" ${ok ? '' : 'disabled'} style="--c:${own ? '#ffc94d' : '#5d4d7c'}"><span class="ic">${SK[k]}</span><span><b>${tx(SKILLS[k].name)} · ${SKILLS[k].cd} s${ok ? '' : ` · ${L('nivel', 'level')} ${THIRD_SKILL}`}</b>${tx(SKILLS[k].desc)}</span></button>`; }).join('')}
        <div class="pick ult"><span class="ic">${UL[ULTS[h.cls].id]}</span><span><b>${L('Definitiva', 'Ultimate')}: ${tx(ULTS[h.cls].name)}</b>${tx(ULTS[h.cls].desc)} ${L('Se carga peleando.', 'Charges as you fight.')}</span></div>`
      : `<p>${L('Uno por escalón. ★ va bien para empezar.', 'One per step. ★ is a good first pick.')}</p>${TIERS.map(lv => { const two = talentsOf(h.cls).filter(t => TALENTS[t].level === lv), any = two.some(t => p.talents.includes(t)); return `<div class="tier${p.level < lv ? ' shut' : any ? '' : ' free'}"><span class="lv">${lv}</span>${two.map((t, k) => { const own = p.talents.includes(t); return `<button data-l="${t}" class="${own ? 'on' : any ? 'off' : ''}" ${talentOpen(p, t) ? '' : 'disabled'} aria-pressed="${own}"><b>${k || any ? '' : '★ '}${tx(TALENTS[t].name)}</b>${tx(TALENTS[t].desc)}</button>`; }).join('')}</div>`; }).join('')}${reset}`;
      const inner = $('.main', box)?.scrollTop ?? 0; box.innerHTML = `<div class="side"><div class="id">${figure(p)}<div><h2>${heroName(p)}</h2><p class="sub">${className(h)}</p><p class="lvl">${L('Nivel', 'Level')} <b>${p.level}</b> / ${MAX_LEVEL}</p><div class="meter"><i style="background:var(--blue);transform:scaleX(${max ? 1 : p.xp / xpNeed(p.level)})"></i><span>${max ? L('Máximo', 'Max') : `${p.xp} / ${xpNeed(p.level)} XP`}</span></div></div><button class="x" data-x aria-label="${L('Cerrar', 'Close')}">✕</button></div><div class="row tabs" role="tablist">${tabs}</div>${tab === 'stats' ? sheetView(now, next) : ''}</div><div class="main">${body}</div>`; box.scrollTop = top; $('.main', box).scrollTop = keep ? inner : 0;
      on(box, '[data-x]', () => done('')); on(box, '[data-tab]', b => { tab = b.dataset.tab as Tab; sure = false; draw(false); }); on(box, '[data-edit]', () => done('edit')); on(box, '[data-k]', b => { slot = +b.dataset.k! as 0 | 1; draw(); }); on(box, '[data-sk]', b => { setSkill(p, slot, b.dataset.sk as SkillId); changed(); draw(); });
      on(box, '[data-t]', b => { const a = b.dataset.t as AttrId; draft[a] = (draft[a] ?? 0) + 1; draw(); }); on(box, '[data-m]', b => { const a = b.dataset.m as AttrId; draft[a] = Math.max(0, (draft[a] ?? 0) - 1); draw(); }); on(box, '[data-ok]', () => { confirm(p, draft); draft = {}; play('level'); changed(); draw(); });
      on(box, '[data-l]', b => { learn(p, b.dataset.l as TalentId); picked(b.dataset.l!); play('level'); changed(); draw(); }); on(box, '[data-r]', () => { if (sure) { respec(p); draft = {}; changed(); } sure = !sure; draw(); });
    }; draw(); return box;
  });
}
export function gearPanel(p: Profile, forge: boolean, changed: () => void, found?: Item[], boons: readonly BoonId[] = []) {
  const bag = found ?? p.bag;
  return dialog<void>('', done => {
    const box = el('<div class="card"></div>'); let sel = bag.at(-1)?.uid ?? p.gear.weapon.uid, sure = false;
    const draw = () => {
      const worn = Object.values(p.gear), it = [...worn, ...bag].find(i => i.uid === sel) ?? worn[0]; sel = it.uid; const junk = forge ? spare(p, i => better(p, i)) : [];
      box.innerHTML = `<div class="row"><h2>${forge ? L('Forja de Brasa', 'Brasa\'s forge') : L('Equipo', 'Gear')}</h2><button class="x" data-x aria-label="${L('Cerrar', 'Close')}">✕</button></div><div class="res"><span>🪙 ${p.bank}</span><span>⛏ ${p.iron}</span>${p.silver ? `<span>💠 ${p.silver}</span>` : ''}</div><div class="id">${figure(worn.includes(it) ? p : withItem(p, it))}${sheetView(sheet(p, boons), sheet(worn.includes(it) ? p : withItem(p, it), boons), true)}</div><p>${L('Puesto', 'Worn')}</p><div class="slots">${worn.map(i => chip(p, i, i === it)).join('')}</div><p>${found ? L('Encontrado en esta expedición', 'Found on this run') : `${L('Mochila', 'Bag')} ${bag.length}/${BAG}`}</p><div class="slots">${bag.map(i => chip(p, i, i === it, better(p, i))).join('')}${bag.length ? '' : `<div class="it void"></div>`}</div>${found || bag.length < 2 ? '' : `<div class="row"><button data-sort>${L('Ordenar', 'Sort')}</button>${forge ? `<button data-junk ${junk.length ? '' : 'disabled'}>${junk.length ? sure ? L(`¿Fundir ${junk.length}? Toca otra vez`, `Melt ${junk.length}? Tap again`) : `${L('Fundir lo que sobra', 'Melt spares')} (${junk.length})<br><small>+${junk.reduce((n, i) => n + scrapValue(i), 0)} ⛏</small>` : L('Nada que sobre', 'No spares')}</button>` : ''}</div>`}<div class="det">${detail(p, it, worn.includes(it), forge)}</div>${found ? `<p>${L('Si caes, vuelves con el equipo que traías de casa.', 'If you fall, you return with the gear you left home with.')}</p>` : forge ? '' : `<p>${L('Mejora y funde en la forja, con Brasa.', 'Upgrade and melt at the forge, with Brasa.')}</p>`}`;
      requestAnimationFrame(() => fillIcons(box, p)); on(box, '[data-x]', () => done()); on(box, '[data-i]', b => { sel = +b.dataset.i!; sure = false; draw(); }); on(box, '[data-sort]', () => { sortBag(p); changed(); draw(); }); on(box, '[data-junk]', () => { if (sure) { for (const i of junk) scrap(p, i.uid); play('forge'); changed(); } sure = !sure; draw(); });
      on(box, '[data-a]', b => { sure = false; if (b.dataset.a === 'lock') it.lock = !it.lock || undefined; else if (b.dataset.a === 'equip') equip(p, sel, bag); else if (b.dataset.a === 'up') { if (upgrade(p, it)) play('forge'); } else scrap(p, sel); changed(); draw(); });
    }; draw(); return box;
  });
}
/** Creación de personaje. `show` pinta cada cambio en el escaparate 3D. */
export function createPanel(start: Hero | null, show: (h: Hero) => void, turn: (a: number) => void): Promise<Hero | null> {
  return dialog('make', done => {
    let h: Hero = { ...(start ?? defaultHero()) }; const box = el('<div class="make-in"><div class="spin"></div><div class="card"></div></div>'), card = $('.card', box);
    let drag = -1, x0 = 0; const area = $('.spin', box); area.addEventListener('pointerdown', e => { drag = e.pointerId; x0 = e.clientX; area.setPointerCapture(drag); }); area.addEventListener('pointermove', e => { if (e.pointerId === drag) { turn((e.clientX - x0) * 0.012); x0 = e.clientX; } }); area.addEventListener('pointerup', () => { drag = -1; });
    const dots = (k: 'skin' | 'hair' | 'cloth', name: string, list: string[]) => `<div class="opt" role="group" aria-label="${name}"><span>${name}</span><div>${list.map((c, i) => `<button class="dotc ${h[k] === i ? 'on' : ''}" data-c="${k}" data-n="${i}" style="--d:${c}" aria-label="${name} ${i + 1}" aria-pressed="${h[k] === i}"></button>`).join('')}</div></div>`;
    const pick = (on: boolean, data: string, text: string) => `<button class="tab ${on ? 'on' : ''}" ${data} aria-pressed="${on}">${text}</button>`;
    const draw = () => {
      const top = card.scrollTop, c = CLASSES[h.cls]; card.innerHTML = `<h2>${start ? L('Cambiar personaje', 'Change character') : L('Crea tu personaje', 'Create your character')}</h2><div class="row">${(Object.keys(CLASSES) as ClassId[]).map(k => pick(h.cls === k, `data-cls="${k}"`, tx(CLASSES[k].name[h.sex]))).join('')}</div><p>${tx(c.desc)}</p><div class="skl">${c.skills.map(s => `<span>${SK[s]}${tx(SKILLS[s].name)}</span>`).join('')}</div>
      <div class="row">${pick(h.sex === 'm', 'data-sex="m"', L('Masculino', 'Male'))}${pick(h.sex === 'f', 'data-sex="f"', L('Femenino', 'Female'))}</div><div class="row">${STYLES[h.sex].map((s, i) => pick(h.style === i, `data-style="${i}"`, tx(s))).join('')}${pick(h.hat, 'data-hat', { warrior: L('Yelmo', 'Helm'), mage: L('Sombrero', 'Hat'), hunter: L('Gorro', 'Cap') }[h.cls])}</div>
      ${dots('skin', L('Piel', 'Skin'), SKINS)}${dots('hair', L('Pelo', 'Hair'), HAIRS)}${dots('cloth', L('Ropa', 'Clothes'), CLOTHS)}<label class="opt"><span>${L('Apodo', 'Nickname')}</span><input maxlength="14" autocomplete="off" spellcheck="false" enterkeyhint="done" placeholder="${L('Opcional', 'Optional')}"></label><div class="row foot">${start ? `<button data-back>${L('Volver', 'Back')}</button>` : `<button data-rnd>🎲 ${L('Al azar', 'Random')}</button>`}<button class="go" data-ok>${start ? L('Guardar', 'Save') : L('Empezar', 'Begin')}</button></div>`;
      const inp = $<HTMLInputElement>('input', card); inp.value = h.name; inp.addEventListener('input', () => { h.name = cleanName(inp.value); if (inp.value !== h.name) inp.value = h.name; }); inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') inp.blur(); }); card.scrollTop = top;
      const set = (o: Partial<Hero>) => { h = { ...h, ...o }; show(h); draw(); };
      on(card, '[data-cls]', b => { const cls = b.dataset.cls as ClassId; set({ cls, cloth: h.cloth === defaultHero(h.cls).cloth ? defaultHero(cls).cloth : h.cloth }); }); on(card, '[data-sex]', b => set({ sex: b.dataset.sex as Sex, style: 0 })); on(card, '[data-style]', b => set({ style: +b.dataset.style! })); on(card, '[data-hat]', () => set({ hat: !h.hat }));
      on(card, '[data-c]', b => set({ [b.dataset.c!]: +b.dataset.n! })); on(card, '[data-back]', () => done(null)); on(card, '[data-ok]', () => done({ ...h, name: h.name.trim() }));
      on(card, '[data-rnd]', () => { const r = (n: number) => Math.floor(Math.random() * n); set({ cls: (['warrior', 'mage', 'hunter'] as const)[r(3)], sex: r(2) ? 'f' : 'm', style: r(2), skin: r(SKINS.length), hair: r(HAIRS.length), cloth: r(CLOTHS.length), hat: r(3) === 0 }); });
    }; show(h); draw(); return box;
  });
}
const BEASTS: EnemyKind[] = ['minion', 'guard', 'stalker', 'mage', ...NEWS, 'mimic', 'boss', 'bell', ...DEEP, 'foreman', ...COURT, 'king'];
const seenFoe = (p: Profile, k: EnemyKind) => !!p.slain[k] || !!p.flags['met-' + k];
/** Encargos y bestiario comparten ventana: los dos cuentan lo que falta por ver. */
export const questPanel = (p: Profile, mug: (k: EnemyKind) => string, tab: 'q' | 'b' = 'q') => dialog<void>('', done => {
  const b = el('<div class="card"></div>'), draw = () => {
    const quests = () => { const b = bounty(p); return (b ? `<div class="det" style="min-height:0"><div class="st"><b>↻ ${tx(b.text)}</b><b class="leg">${b.have}/${b.need}</b></div><p>${L('Tablón de Tomo', 'Tomo\'s board')} · ${tx(b.reward)}</p></div>` : '') + QUESTS.filter(q => !q.when || q.when(p)).map(q => { const ok = questDone(p, q); return `<div class="det" style="min-height:0"><div class="st"><b>${ok ? '✔ ' : ''}${tx(q.text)}</b><b class="leg">${Math.min(q.need, q.have(p))}/${q.need}</b></div><p>${tx(q.from)} · ${tx(q.reward)}</p></div>`; }).join('') + `<p>${L('Expediciones', 'Runs')}: ${p.runs} · ${L('Nombres devueltos', 'Names returned')}: ${p.names.length}/5</p>`; };
    const beasts = () => `<p>${L('Descubiertos', 'Discovered')}: ${BEASTS.filter(k => seenFoe(p, k)).length}/${BEASTS.length}</p>` + BEASTS.map(k => seenFoe(p, k) ? `<div class="det beast"><img alt="" src="${mug(k)}"><div><div class="st"><b>${tx(ENEMIES[k].name)}</b><b class="leg">${p.slain[k] ? `× ${p.slain[k]}` : L('visto', 'seen')}</b></div><p>${tx(TIPS[k]!)}</p></div></div>` : `<div class="det beast off"><i>?</i><div><b>${L('Sin descubrir', 'Undiscovered')}</b></div></div>`).join('');
    b.innerHTML = `<div class="row"><h2>${tab === 'q' ? L('Encargos', 'Quests') : L('Bestiario', 'Bestiary')}</h2><button class="x" data-x aria-label="${L('Cerrar', 'Close')}">✕</button></div><div class="row tabs"><button class="tab ${tab === 'q' ? 'on' : ''}" data-t="q">${L('Encargos', 'Quests')}</button><button class="tab ${tab === 'b' ? 'on' : ''}" data-t="b">${L('Bestiario', 'Bestiary')}</button></div>${tab === 'q' ? quests() : beasts()}`;
    on(b, '[data-x]', () => done()); on(b, '[data-t]', x => { tab = x.dataset.t as 'q' | 'b'; draw(); });
  }; draw(); return b;
});
export function settingsPanel(extra: () => { label: string; id: string }[], changed: () => void): Promise<string> {
  return dialog('', done => {
    const box = el('<div class="card"></div>'); const draw = () => {
      const t = (k: 'sound' | 'music' | 'shake' | 'lefty' | 'big', n: string) => `<button data-s="${k}" aria-pressed="${settings[k]}">${n}: ${settings[k] ? L('sí', 'on') : 'no'}</button>`;
      box.innerHTML = `<h2>${L('Pausa', 'Paused')}</h2><button class="go" data-e="">${L('Seguir jugando', 'Resume')}</button>${extra().map(e => `<button data-e="${e.id}">${e.label}</button>`).join('')}<div class="row">${t('sound', L('Sonido', 'Sound'))}${t('music', L('Música', 'Music'))}</div><div class="row">${t('shake', L('Temblor', 'Shake'))}<button data-g>Español / English</button></div><div class="row">${t('lefty', L('Zurdo', 'Left-handed'))}${t('big', L('Botones grandes', 'Big buttons'))}</div><a class="lic" href="./LICENCIAS-TERCEROS.txt" target="_blank" rel="noopener">${L('Licencias', 'Licences')}</a>`;
      on(box, '[data-e]', b => done(b.dataset.e!)); on(box, '[data-s]', b => { const k = b.dataset.s as 'sound'; settings[k] = !settings[k]; applyControls(); saveSettings(); changed(); draw(); }); on(box, '[data-g]', () => { settings.lang = settings.lang ? 0 : 1; document.documentElement.lang = settings.lang ? 'en' : 'es'; saveSettings(); changed(); draw(); });
    }; draw(); return box;
  });
}
export function title(p: Profile): Promise<string> {
  return dialog('title', done => { const b = el(`<div class="title-in"><h1>Valdehondo</h1><p>${L('Cada moneda fue una persona.', 'Every coin was once a person.')}</p>${TRIAL ? `<small class="trial">${L('Versión de prueba. Usa una copia de tu partida; la original no cambia.', 'Test version. It uses a copy of your save; the original is untouched.')}</small>` : ''}${p.flags.intro || p.runs || p.run ? `<button class="go" data-e="play">${p.run ? L('Continuar la expedición', 'Continue the run') : L('Continuar', 'Continue')}</button><button data-e="new">${L('Empezar de nuevo', 'Start over')}</button>` : `<button class="go" data-e="play">${L('Jugar', 'Play')}</button>`}<button data-e="lang">${L('English', 'Español')}</button></div>`); on(b, '[data-e]', x => done(x.dataset.e!)); return b; });
}
/** Lo registrado en este dispositivo: nada se envía. */
export const diary = (text: string, wipe: () => void) => dialog<void>('', done => { const b = el(`<div class="card"><h2>${L('Datos de prueba', 'Test data')}</h2><p>${L('Se guardan solo en este dispositivo. Cópialos y envíalos tú si quieres.', 'Kept only on this device. Copy and send them yourself if you like.')}</p><pre class="det"></pre><button class="go" data-c>${L('Copiar', 'Copy')}</button><div class="row"><button data-w>${L('Borrar', 'Erase')}</button><button data-x>${L('Cerrar', 'Close')}</button></div></div>`); $('pre', b).textContent = text; if (typeof navigator.share === 'function') { const s = el(`<button>${L('Compartir…', 'Share…')}</button>`); s.addEventListener('click', () => { navigator.share({ text }).catch(() => {}); }); $('[data-c]', b).after(s); } on(b, '[data-c]', x => { navigator.clipboard?.writeText(text).then(() => { x.textContent = L('Copiado', 'Copied'); }, () => { x.textContent = L('Mantén pulsado el texto para copiar', 'Long-press the text to copy'); }); }); on(b, '[data-w]', () => { wipe(); done(); }); on(b, '[data-x]', () => done()); return b; });
/** Encuesta de las sesiones de prueba: cinco toques y una frase opcional. Nada se envía solo. */
export function survey(): Promise<Record<string, string | number> | null> {
  const Q: [string, Tx, Tx[]][] = [['diversion', ['¿Te divirtió?', 'Was it fun?'], [1, 2, 3, 4, 5].map(n => [`${n}`, `${n}`] as const)], ['claridad', ['¿Sabías qué hacer?', 'Did you know what to do?'], [1, 2, 3, 4, 5].map(n => [`${n}`, `${n}`] as const)], ['comodidad', ['¿Los botones son cómodos?', 'Are the buttons comfortable?'], [1, 2, 3, 4, 5].map(n => [`${n}`, `${n}`] as const)], ['volveria', ['¿Jugarías mañana?', 'Would you play tomorrow?'], [['No', 'No'], ['Quizá', 'Maybe'], ['Sí', 'Yes']]]];
  return dialog('', done => {
    const a: Record<string, string | number> = {}, box = el(`<div class="card"><h2>${L('Tu opinión', 'Your opinion')}</h2><p>${L('1 es poco, 5 es mucho. Se queda en este dispositivo.', '1 is low, 5 is high. It stays on this device.')}</p>${Q.map(([k, q, o]) => `<div><b>${tx(q)}</b><div class="row rate">${o.map((x, n) => `<button class="tab" data-q="${k}" data-n="${n + 1}" aria-pressed="false">${tx(x)}</button>`).join('')}</div></div>`).join('')}<label class="opt long"><span>${L('¿Qué te confundió?', 'What confused you?')}</span><input maxlength="160" autocomplete="off"></label><div class="row"><button data-x>${L('Ahora no', 'Not now')}</button><button class="go" data-ok disabled>${L('Guardar', 'Save')}</button></div></div>`);
    on(box, '[data-q]', b => { a[b.dataset.q!] = +b.dataset.n!; box.querySelectorAll<HTMLElement>(`[data-q="${b.dataset.q}"]`).forEach(o => { o.classList.toggle('on', o === b); o.setAttribute('aria-pressed', String(o === b)); }); $<HTMLButtonElement>('[data-ok]', box).disabled = Object.keys(a).length < Q.length; });
    on(box, '[data-x]', () => done(null)); on(box, '[data-ok]', () => done({ ...a, confuso: $<HTMLInputElement>('input', box).value.replace(/[<>&]/g, '').trim() })); return box;
  });
}
export const report = (head: string, text: string, rows: string[], btn: string) => dialog<void>('', done => { const b = el(`<div class="card"><h2>${head}</h2><p>${text}</p><div class="det big" style="min-height:0">${rows.map(r => `<div>${r}</div>`).join('')}</div><button class="go" data-x>${btn}</button></div>`); on(b, '[data-x]', () => done()); return b; });

// ---------- Avisos ----------
export function toast(html: string) { while (toasts.children.length > 2) toasts.firstChild!.remove(); const t = el(`<div class="toast">${html}</div>`); toasts.append(t); setTimeout(() => t.remove(), 2900); }
export function banner(a: string, b = '') { $('#banner').replaceChildren(el(`<div><h2>${a}</h2><p>${b}</p></div>`)); }
const pool = Array.from({ length: 18 }, () => nums.appendChild(el('<div class="num"><i></i></div>'))); let ni = 0;
export function number(x: number, y: number, text: string, cls = '') { const n = pool[ni = (ni + 1) % pool.length], i = el(`<i>${text}</i>`); n.className = 'num ' + cls; n.style.opacity = '1'; n.style.transform = `translate(${x - 12 + Math.random() * 16}px,${y}px)`; n.replaceChildren(i); }

// ---------- Marcador ----------
export type Press = 'dodge' | 'skill' | 'skill2' | 'ult' | 'drop' | 'use' | 'potion' | 'pause' | 'gear' | 'hero' | 'quests' | 'map';
export class Hud {
  private last: Record<string, string> = {}; private village = false;
  constructor(readonly press: (p: Press) => void) {}
  build(village: boolean, p: Profile) {
    this.village = village; this.last = {}; hud.hidden = false;
    hud.innerHTML = `<div class="top"><button class="who" data-p="hero" style="background-image:url(${faces.hero})" aria-label="${L('Héroe', 'Hero')}"><span data-v="lvl"></span><em hidden data-v="pts">!</em></button><div class="bars">${village ? `<div class="res"><span>🪙 <b data-v="bank"></b></span><span>⛏ <b data-v="iron"></b></span><span data-v="silver"></span></div>` : `<div class="meter"><i data-w="hp"></i><span data-v="hp"></span></div><div class="meter load" data-c="load"><i data-w="load"></i><span data-v="load"></span></div>`}<div class="meter xp"><i data-w="xp"></i></div>${village ? '' : `<div class="res"><span data-v="bits"></span></div>`}</div><button class="sq" data-p="pause" aria-label="${L('Pausa', 'Pause')}">❚❚</button></div>${village ? '' : `<div class="low" hidden data-h="low"></div><button class="sq bag" data-p="gear" aria-label="${L('Equipo', 'Gear')}" hidden data-h="bag">🎒<small data-v="bag"></small></button>`}
    ${village ? `<div class="goal" data-v="goal"></div><div class="vil"><button data-p="gear">${L('Equipo', 'Gear')}</button><button data-p="hero">${L('Héroe', 'Hero')} <span class="dot" data-v="dot"></span></button><button data-p="quests">${L('Encargos', 'Quests')}</button><button data-p="map">${L('Mapa', 'Map')}</button></div>` : `<div class="boss" hidden data-h="boss"><h3 data-v="bname"></h3><div class="meter"><i data-w="boss"></i><u style="left:33.3%"></u><u style="left:66.6%"></u></div></div><div class="act"><button class="b-dodge" data-p="dodge" aria-label="${L('Esquivar', 'Dodge')}"><div class="cd" data-w="dodge"></div>${IC.dodge}</button>${p.skills.map((s, k) => `<button class="b-skill${k ? '2' : ''}" data-p="skill${k ? '2' : ''}" aria-label="${tx(SKILLS[s].name)}"><div class="cd" data-w="skill${k}"></div>${SK[s]}</button>`).join('')}<button class="b-ult" data-c="ult" data-p="ult" aria-label="${L('Definitiva', 'Ultimate')}: ${tx(ULTS[classOf(p)].name)}"><div class="cd" data-w="ult"></div>${UL[ULTS[classOf(p)].id]}</button><button class="b-pot" data-p="potion" aria-label="${L('Poción', 'Potion')}">${IC.pot}<small data-v="pot"></small></button><button class="b-drop" data-p="drop" aria-label="${L('Soltar monedas', 'Drop coins')}">${IC.drop}</button></div>`}<button class="use go" hidden data-p="use" data-h="use" data-v="use"></button>`;
    hud.querySelectorAll<HTMLElement>('[data-p]').forEach(b => { const k = b.dataset.p as Press, fast = ['dodge', 'skill', 'skill2', 'ult', 'drop', 'potion', 'use'].includes(k); b.addEventListener(fast ? 'pointerdown' : 'click', e => { e.preventDefault(); this.press(k); }); });
  }
  hide() { hud.hidden = true; }
  private set(k: string, v: string, fn: (e: HTMLElement, v: string) => void, attr = 'v') { const id = attr + k; if (this.last[id] === v) return; this.last[id] = v; hud.querySelectorAll<HTMLElement>(`[data-${attr}="${k}"]`).forEach(e => fn(e, v)); }
  private text(k: string, v: string) { this.set(k, v, (e, x) => { e.innerHTML = x; }); }
  private fill(k: string, v: number, axis = 'X') { this.set(k, Math.max(0, Math.min(1, v)).toFixed(3), (e, x) => { e.style.transform = `scale${axis}(${x})`; }, 'w'); }
  private show(k: string, v: boolean) { this.set(k, String(v), e => { e.hidden = !v; }, 'h'); }
  update(p: Profile, r: Room, use: string) {
    const free = p.points > 0 || talentsOf(classOf(p)).some(t => talentOpen(p, t));
    this.text('lvl', String(p.level)); this.set('pts', String(free), e => { e.hidden = !free; }); this.fill('xp', p.xp / xpNeed(p.level)); this.show('use', !!use); if (use) this.text('use', use);
    if (this.village) { this.text('bank', String(p.bank)); this.text('iron', String(p.iron)); this.text('silver', p.silver ? `💠 <b>${p.silver}</b>` : ''); this.text('dot', free ? '●' : ''); const q = QUESTS.find(q => !questDone(p, q) && (!q.when || q.when(p))), b = q ? null : bounty(p); this.text('goal', q ? `<b>${tx(q.from)}</b><br>${tx(q.text)} ${Math.min(q.need, q.have(p))}/${q.need}` : b ? `<b>${L('Tablón de Tomo', 'Tomo\'s board')}</b><br>${tx(b.text)} ${b.have}/${b.need}` : L('Todo al día. El Palacio espera.', 'All caught up. The Palace awaits.')); return; }
    const h = r.hero, run = r.run!; this.fill('hp', h.hp / r.st.maxHp); this.text('hp', `${Math.ceil(h.hp)} / ${r.st.maxHp}`); this.fill('load', r.load); this.text('load', `🪙 ${run.coins} / ${r.st.carry}${r.burden ? ' · ' + (r.burden === 2 ? L('PESADA', 'HEAVY') : L('media', 'medium')) : ''}`); this.set('load', `t${r.burden}`, (e, v) => { e.className = 'meter load ' + v; }, 'c');
    this.text('bits', `⛏ ${run.iron}  ${run.silver ? `💠 ${run.silver}  ` : ''}🗝 ${run.keys}${run.names.length ? `  ✨ ${run.names.length}` : ''}`); this.text('pot', String(p.potions)); this.fill('dodge', h.dodgeCd / 0.95, 'Y'); for (const k of [0, 1]) this.fill(`skill${k}`, h.skillCd[k] / SKILLS[p.skills[k]].cd, 'Y');
    this.fill('ult', 1 - h.ult / 100, 'Y'); this.set('ult', h.ulting > 0 ? 'run' : h.ult >= 100 ? 'full' : '', (e, v) => { e.className = 'b-ult ' + v; }, 'c'); this.show('bag', run.items.length > 0); this.text('bag', String(run.items.length)); this.show('low', h.hp > 0 && h.hp < r.st.maxHp * 0.3);
    const b = r.boss; this.show('boss', !!b); if (b) { this.text('bname', tx(ENEMIES[b.kind].name) + (b.gold > 0 ? L(' · armadura de monedas', ' · coin armour') : '')); this.fill('boss', b.hp / b.max); }
  }
}
export const say = (t: Tx) => tx(t); export { L };

import { $, L, className, dialog, el, figure, fillIcons, itemIcon, model, on, pic, purse, sad, same, setInfo, toast } from './ui';
import { ICON, key, panel } from './piezas';
import { play } from './audio';
import { settings, tx } from './store';
import { RARITY, SLOTS, SLOT_NAME, baseOf, type BoonId, type Slot } from '../core/data';
import { wanted } from '../core/goal';
import { loreOf } from '../core/lore';
import { GROUPS, MANY, ORDERS, arrange, facts, gains, manner, precious, unsold, type Group, type Order } from '../core/pack';
import { teaches } from '../core/memorias';
import { SKILLS } from '../core/hero';
import { SKILL as SK } from './iconos';
import { BAG, canWear, equip, itemName, needs, sell, sellPrice, stats, type Item, type Profile } from '../core/profile';
import { better, withItem } from '../core/sheet';
import './equipo.css';
export interface Where { /** Lo encontrado en esta expedición, si se está en una. */ found?: Item[]; boons?: readonly BoonId[]; /** Monedas que se llevan encima. */ coins?: number; /** En la aldea se puede vender. */ home: boolean; /** Lo que tenga un número mayor es nuevo desde la última vez. */ since: number }
/** Se recuerda mientras el juego está abierto. */
let by: Order = 'best';
const mark = (i: Item) => `<b class="e-r">${RARITY[i.rarity].mark}</b>`, plus = (i: Item) => i.plus ? `<small>+${i.plus}</small>` : '';
/** Flecha, signo y color: se entiende también en gris. */
const change = (d: number, unit = '') => d ? `<em class="${d > 0 ? 'up' : 'dn'}">${d > 0 ? '▲ +' : '▼ −'}${same(Math.abs(d))}${unit}</em>` : '';
export function bagPanel(p: Profile, at: Where, changed: () => void): Promise<void> {
  const bag = at.found ?? p.bag, boons = at.boons ?? []; let live: ReturnType<NonNullable<typeof model>> | undefined, keys: ((e: KeyboardEvent) => void) | undefined;
  return dialog<void>('vh', shut => {
    const done = () => { live?.stop(); if (keys) removeEventListener('keydown', keys, true); shut(); };
    let sel = bag.at(-1)?.uid ?? p.gear.weapon.uid, group: Group = 'all', only: Slot | undefined, versus = false, asking = false, hold = 0;
    const b = el(panel({
      title: L('Equipo', 'Gear'), close: L('Cerrar', 'Close'), soft: true, cls: 'equipo',
      body: `<div class="e-top"></div><div class="e-doll"><div class="e-hero">${figure(p)}<canvas aria-hidden="true"></canvas><span class="e-try">${L('Así te queda', 'How it looks')}</span></div><div class="e-slots"></div><p class="e-lvl">${L('Nivel', 'Level')} <b>${p.level}</b> · ${p.hero ? className(p.hero) : ''}</p></div><div class="e-tools"></div><div class="e-list"></div><div class="e-ficha" role="region" aria-live="polite" aria-label="${L('Objeto elegido', 'Selected item')}"></div>`,
      foot: key('E', L('Equipar', 'Equip')) + key('C', L('Comparar', 'Compare')) + key('V', L('Vender', 'Sell')) + key('Esc', L('Cerrar', 'Close')),
    }));
    const all = () => [...SLOTS.map(s => p.gear[s]).filter(Boolean), ...bag], it = () => all().find(i => i.uid === sel) ?? p.gear.weapon, worn = (i: Item) => Object.values(p.gear).includes(i);
    const shown = () => arrange(p, bag, by, only ? [only] : GROUPS[group].slots);
    const cell = (i: Item, best?: number) => { const up = !worn(i) && better(p, i), fresh = !worn(i) && i.uid > at.since; return `<button class="e-it r${i.rarity} ${i.uid === sel ? 'on' : ''} ${i.uid === best && i.uid !== sel ? 'pulse' : ''}" data-i="${i.uid}" style="--c:${RARITY[i.rarity].color}" ${i.uid === sel ? 'aria-current="true"' : ''} aria-label="${itemName(i, settings.lang)}, ${tx(RARITY[i.rarity].name)}${worn(i) ? L(', puesto', ', worn') : ''}${up ? L(', mejor que lo puesto', ', better than worn') : ''}${fresh ? L(', nuevo', ', new') : ''}${i.lock ? L(', bloqueado', ', locked') : ''}">${pic(p, i.base)}${mark(i)}${plus(i)}${up ? '<em>▲</em>' : ''}${i.lock ? `<u>${ICON.lock}</u>` : ''}${worn(i) ? '<u>✔</u>' : ''}${fresh ? '<i class="e-new"></i>' : ''}</button>`; };
    /** Puesta solo para mirar. Lo que aún no puede llevar no se prueba. */
    const trying = () => worn(it()) || !canWear(p, it()) ? p : withItem(p, it());
    const top = () => {
      const most = stats(p, boons).carry, has = at.coins ?? 0; $('.e-top', b).innerHTML = `${purse(p)}<div class="e-load" role="meter" aria-label="${L('Peso', 'Weight')}" aria-valuemin="0" aria-valuemax="${most}" aria-valuenow="${has}"><span>${L('Peso', 'Weight')}</span><b>${at.found ? `${has} / ${most}` : `<span class="e-long">${L(`hasta ${most} monedas`, `up to ${most} coins`)}</span><span class="e-short">${L('máx.', 'max')} ${most}</span>`}</b><i style="--at:${Math.min(1, has / most)}"></i></div>`;
    };
    const doll = () => {
      $('.e-slots', b).innerHTML = SLOTS.map(s => { const i = p.gear[s], name = tx(SLOT_NAME[s]); return `<button class="e-slot ${i ? `r${i.rarity}` : 'none'} ${only === s ? 'pick-on' : ''} ${i?.uid === sel ? 'on' : ''}" data-slot="${s}" aria-pressed="${only === s}" ${i ? `style="--c:${RARITY[i.rarity].color}"` : ''} aria-label="${name}: ${i ? `${itemName(i, settings.lang)}, ${tx(RARITY[i.rarity].name)}` : L('vacío', 'empty')}"><span class="e-pic">${i ? pic(p, i.base) + mark(i) + plus(i) : ICON.bag}</span><span class="e-n">${name}</span></button>`; }).join('');
      on(b, '[data-slot]', x => { const s = x.dataset.slot as Slot; only = only === s ? undefined : s; sel = p.gear[s]?.uid ?? sel; versus = asking = false; draw(`[data-slot="${s}"]`); });
      const look = trying(); $('.e-hero', b).classList.toggle('trying', look !== p); live?.wear(look); if (look !== p && model && !settings.lite) return; /* Con el héroe en 3D no hace falta otro retrato. */ const f = $<HTMLImageElement>('.fig', b), t = document.createElement('template'); t.innerHTML = figure(look); f.src = (t.content.firstChild as HTMLImageElement).src;
    };
    const tools = () => {
      const many = bag.length >= MANY; $('.e-tools', b).innerHTML = `<p class="e-count">${at.found ? L('Encontrado', 'Found') : L('Mochila', 'Bag')} <b>${bag.length}${at.found ? '' : ` / ${BAG}`}</b></p>${only ? `<button class="e-only" data-all>${tx(SLOT_NAME[only])}${ICON.close}</button>` : many ? `<div class="v-tabs" role="tablist">${(Object.keys(GROUPS) as Group[]).map(g => `<button role="tab" data-group="${g}" aria-selected="${g === group}">${tx(GROUPS[g].name)}</button>`).join('')}</div>` : ''}${bag.length > 1 ? `<button class="e-sort" data-sort aria-label="${L('Orden', 'Order')}: ${tx(ORDERS[by])}">${ICON.tune}<span>${tx(ORDERS[by])}</span></button>` : ''}`;
      on(b, '[data-all]', () => { only = undefined; draw('[data-slot]'); }); on(b, '[data-group]', x => { group = x.dataset.group as Group; versus = asking = false; $('.e-list', b).scrollTop = 0; draw(`[data-group="${group}"]`); });
      on(b, '[data-sort]', () => { const o = Object.keys(ORDERS) as Order[]; by = o[(o.indexOf(by) + 1) % o.length]; $('.e-list', b).scrollTop = 0; draw('[data-sort]'); });
    };
    const list = () => {
      const box = $('.e-list', b), i = it(), keep = box.scrollTop; box.classList.toggle('versus', versus);
      if (versus) {
        const cur = p.gear[baseOf(i.base).slot], m = manner(i), w = manner(cur), side = (k: Item, n: string) => `<th scope="col" style="--c:${RARITY[k.rarity].color}"><span class="e-pic r${k.rarity}">${pic(p, k.base)}${mark(k)}</span>${itemName(k, settings.lang)}<small>${n}</small></th>`, line = (n: string, x: string, y: string) => `<tr><th scope="row">${n}</th><td>${x}</td><td>${y}</td></tr>`, num = (v: number, u: string) => v ? same(v) + u : '—';
        const rule = (k: Item) => tx(baseOf(k.base).legend ?? ['—', '—']);
        box.innerHTML = `<table class="e-versus"><thead><tr><td></td>${side(cur, L('Puesto', 'Worn'))}${side(i, L('Elegido', 'Selected'))}</tr></thead><tbody>${facts(i, cur).map(f => line(tx(f.name), num(f.was, f.unit), `${num(f.value, f.unit)} ${change(f.d, f.unit)}`)).join('')}${m && w ? line(L('Alcance', 'Reach'), tx(w.reach), tx(m.reach)) + line(L('Ritmo', 'Pace'), tx(w.pace), tx(m.pace)) : ''}${line(L('Rareza', 'Rarity'), tx(RARITY[cur.rarity].name), tx(RARITY[i.rarity].name))}${line(L('Pide nivel', 'Needs level'), String(needs(cur)), String(needs(i)))}${baseOf(i.base).legend || baseOf(cur.base).legend ? line(L('Regla', 'Rule'), rule(cur), rule(i)) : ''}</tbody></table>`; box.scrollTop = 0; return;
      }
      const best = at.found ? undefined : wanted(p)?.uid, l = shown(), here = only && p.gear[only] ? [p.gear[only]] : [];
      box.innerHTML = [...here, ...l].length ? `<div class="e-grid">${[...here, ...l].map(k => cell(k, best)).join('')}</div>` : ''; if (!l.length) box.insertAdjacentHTML('beforeend', `<div class="v-empty">${ICON.bag}<p>${bag.length ? L('Nada de este tipo en la mochila.', 'Nothing of this kind in your bag.') : at.found ? L('Aún no has encontrado nada. Lo que salga en esta expedición aparecerá aquí.', 'Nothing found yet. What you get on this run will show up here.') : L('Aún no llevas nada. El botín de la Cripta aparecerá aquí.', 'You carry nothing yet. Loot from the Crypt will show up here.')}</p></div>`);
      if (bag.length) box.insertAdjacentHTML('beforeend', `<p class="e-tip">${at.found ? L('Si caes, vuelves con el equipo que traías de casa.', 'If you fall, you return with the gear you left home with.') : L('Brasa mejora, funde y crea. Olmo compra y vende.', 'Brasa upgrades, melts and crafts. Olmo buys and sells.')}</p>`);
      box.scrollTop = keep; box.querySelectorAll<HTMLElement>('[data-i]').forEach(x => x.addEventListener('click', e => { const uid = +x.dataset.i!, twice = e.detail > 1 && (e as PointerEvent).pointerType === 'mouse' && sel === uid; if (twice) act('equip'); else pickOne(uid); }));
    };
    const ficha = () => {
      const i = it(), base = baseOf(i.base), on_ = worn(i), can = canWear(p, i), no = unsold(p, i, at.home), box = $('.e-ficha', b), mem = teaches(p, base), best = at.found ? undefined : wanted(p)?.uid; box.style.setProperty('--c', RARITY[i.rarity].color);
      const g = on_ || !can && !gains(p, i, boons).length ? facts(i).map(f => `<span data-stat="${f.id}">${tx(f.name)} <b>${same(f.value)}${f.unit}</b></span>`) : gains(p, i, boons).map(f => `<span data-stat="${f.id}">${tx(f.name)} <b>${same(f.value)}${f.unit}</b> ${change(f.d, f.unit)}</span>`);
      const why = [on_ || can ? '' : sad(p, i), no && !on_ ? tx(no) : ''].filter(Boolean).join(' · ');
      box.innerHTML = `<div class="e-head"><span class="e-pic r${i.rarity}">${pic(p, i.base)}${mark(i)}${plus(i)}</span><div><h3>${itemName(i, settings.lang)}</h3><p class="e-kind">${RARITY[i.rarity].mark} ${tx(RARITY[i.rarity].name)}${i.deep ? ` · 🌙 ${i.deep}` : ''} <span class="e-s">· ${tx(SLOT_NAME[base.slot])}</span> · <span class="${needs(i) > p.level ? 'dn' : ''}">${L('Nivel', 'Level')} ${needs(i)}</span></p></div><button class="e-lock" data-a="lock" aria-pressed="${!!i.lock}" aria-label="${i.lock ? L('Desbloquear', 'Unlock') : L('Bloquear', 'Lock')}">${ICON.lock}</button></div>
        <div class="e-more">${mem ? `<p class="e-mem">${mem.id ? SK[mem.id] : '<i>✦</i>'}<b>${tx(mem.text)}</b></p>` : ''}<p class="e-facts">${g.join('') || `<span>${L('Sin cambios en tus números', 'No change to your numbers')}</span>`}</p>${mem?.id ? `<p>${tx(SKILLS[mem.id].desc)}</p>` : ''}${base.legend ? `<p class="leg">✦ ${tx(base.legend)}</p>` : ''}${setInfo(p, base)}${loreOf(base.id) ? `<p class="lore">${tx(loreOf(base.id)!)}</p>` : ''}</div>
        ${asking ? `<p class="e-why ask">${L(`¿Vender ${itemName(i, 0)} por ${sellPrice(i, p)} monedas?`, `Sell ${itemName(i, 1)} for ${sellPrice(i, p)} coins?`)}</p><div class="e-acts"><button class="v-second" data-cancel>${L('Me la quedo', 'Keep it')}</button><button class="v-danger" data-a="sold">${L('Vender', 'Sell')}</button></div>`
        : `${why ? `<p class="e-why">${why}</p>` : ''}<div class="e-acts">${on_ ? `<button class="v-second" aria-disabled="true">✔ ${L('Puesto', 'Worn')}</button>${base.slot === 'helm' && base.id !== 'hood' ? `<button class="v-second" data-a="hide" aria-pressed="${!p.flags.hideHelm}">${p.flags.hideHelm ? L('Enseñar casco', 'Show helmet') : L('Ocultar casco', 'Hide helmet')}</button>` : ''}` : `<button class="v-main go ${i.uid === best ? 'pulse' : ''}" data-a="equip" ${can ? '' : 'aria-disabled="true"'}>${L('Equipar', 'Equip')}</button><button class="v-second ${versus ? 'on' : ''}" ${versus ? 'data-cancel' : 'data-a="versus"'}>${versus ? L('Volver', 'Back') : L('Comparar', 'Compare')}</button><button class="v-danger" data-a="sell" ${no ? 'aria-disabled="true"' : ''}>${L('Vender', 'Sell')}<small>🪙 ${sellPrice(i, p)}</small></button>`}</div>`}`;
      on(box, '[data-a]', x => act(x.dataset.a!, x)); on(box, '[data-cancel]', () => { const q = asking; versus = asking = false; hold = 0; draw(q ? '[data-a=sell]' : '[data-a=versus]'); });
    };
    /** Repinta todo menos el lienzo del héroe, y deja el foco donde estaba. */
    const draw = (focus = '') => { b.classList.toggle('vs', versus); top(); doll(); tools(); list(); ficha(); requestAnimationFrame(() => fillIcons(b, p)); const f = focus && $(focus, b); if (f) f.focus({ preventScroll: true }); };
    /** A la vista: al abrir, la pieza sugerida; después, la elegida. */
    const see = (first = '.e-it.on') => requestAnimationFrame(() => ($(first, b) ?? $('.e-it.on', b))?.scrollIntoView({ block: 'nearest' }));
    const pickOne = (uid: number) => { sel = uid; hold = 0; asking = versus = false; draw(`[data-i="${uid}"]`); see(); };
    /** Tras equipar o vender, un toque que llega pegado al anterior no cuenta: caería en la pieza siguiente. */
    const act = (a: string, x?: HTMLElement) => {
      const now = performance.now(), i = it(); if (x?.getAttribute('aria-disabled') === 'true' || now < hold) return;
      if (a === 'versus') { versus = true; return draw('.e-ficha [data-cancel]'); }
      if (a === 'hide') p.flags.hideHelm = p.flags.hideHelm ? 0 : 1; else if (a === 'lock') i.lock = !i.lock || undefined;
      else if (a === 'equip') { if (worn(i) || !canWear(p, i)) return; equip(p, sel, bag); versus = false; hold = now + 400; }
      else if (a === 'sell' || a === 'sold') {
        if (unsold(p, i, at.home)) return; if (a === 'sell' && precious(i)) { asking = true; versus = false; hold = now + 400; return draw('.e-ficha [data-cancel]'); }
        const l = shown(), k = l.indexOf(i), price = sellPrice(i, p); asking = versus = false; hold = now + 400; if (!sell(p, i.uid)) return draw(); play('coin'); toast(`${L('Vendido', 'Sold')}: ${itemIcon(i)} · +🪙 ${price}`); sel = (l[k + 1] ?? l[k - 1] ?? bag.at(-1) ?? p.gear.weapon).uid;
      }
      changed(); draw(a === 'lock' || a === 'hide' ? `[data-a=${a}]` : `[data-i="${sel}"]`); see();
    };
    keys = e => { if (e.ctrlKey || e.altKey || e.metaKey || e.repeat || !b.isConnected) return; const a = ({ KeyE: 'equip', KeyC: 'versus', KeyV: 'sell' } as Record<string, string>)[e.code]; if (!a) return; e.preventDefault(); e.stopPropagation(); if (a === 'versus' && versus) return $('.e-ficha [data-cancel]', b).click(); const x = $(`.e-ficha [data-a=${a}]`, b); if (x) act(a, x); };
    addEventListener('keydown', keys, true); on(b, '[data-x]', done);
    // El héroe de verdad, girando con el dedo. En modo rendimiento se queda el retrato quieto.
    const c = $<HTMLCanvasElement>('canvas', b); if (model && !settings.lite) { let id = -1, x0 = 0; c.addEventListener('pointerdown', e => { id = e.pointerId; x0 = e.clientX; c.setPointerCapture(id); }); c.addEventListener('pointermove', e => { if (e.pointerId === id) { live?.turn((e.clientX - x0) * 0.012); x0 = e.clientX; } }); for (const n of ['pointerup', 'pointercancel'] as const) c.addEventListener(n, () => { id = -1; }); setTimeout(() => { if (b.isConnected && !b.closest('.adios')) live = model!(c, trying(), matchMedia('(prefers-reduced-motion:reduce)').matches); }, 260); } else c.remove();
    draw(); see('.e-it.pulse'); return b;
  });
}

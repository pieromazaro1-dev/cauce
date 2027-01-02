import { $, L, dialog, el, fillIcons, on, pic, same } from './ui';
import { bar, key, panel } from './piezas';
import { SKILL as SK } from './iconos';
import { tx } from './store';
import { SKILLS, THIRD_SKILL, type MemId } from '../core/hero';
import { barred, holder, kit, known, needsOf, place, recalled, slotOf, slotOpen, strays, theItem, uncover, usable } from '../core/memorias';
import { stats, type Profile } from '../core/profile';
import './codice.css';
/** El Códice de Memorias: solo lo descubierto. De lo escondido no hay hueco ni cifra, apenas una frase. */
type Slot = 0 | 1 | 2;
const wait = (p: Profile, id: MemId) => `${L('espera', 'wait')} ${same(Math.round(SKILLS[id].cd * stats(p).skill * 10) / 10)} s`;
const state = (p: Profile, id: MemId) => known(p, id) === 'learned' ? ['own', L('Aprendida', 'Learned')] : usable(p, id) ? ['lent', L('Prestada', 'Borrowed')] : ['off', L('Sin su objeto', 'Item not worn')];
/** Los tres botones, con lo que llevan ahora. `at`: el elegido. */
const buttons = (p: Profile, at?: number) => `<div class="c-slots">${kit(p).map((s, k) => { const ok = slotOpen(p, k); return `<button class="c-slot ${at === k ? 'on' : ''}" data-slot="${k}" ${at === undefined ? '' : `aria-pressed="${at === k}"`} ${ok ? '' : 'aria-disabled="true"'}><span class="c-ic">${SK[s]}</span><span><small>${L('Botón', 'Button')} ${k + 1}</small>${ok ? tx(SKILLS[s].name) : L(`Nivel ${THIRD_SKILL}`, `Level ${THIRD_SKILL}`)}</span></button>`; }).join('')}</div>`;
const card = (p: Profile, id: MemId, slot: Slot) => {
  const [cls, name] = state(p, id), at = slotOf(p, id), why = barred(p, id), base = holder(id);
  return `<article class="c-mem ${cls}"><div class="c-top"><span class="c-ic">${SK[id]}</span><div><h3>${tx(SKILLS[id].name)}</h3><p class="c-st"><b>${cls === 'own' ? '✔ ' : ''}${name}</b> · ${wait(p, id)}</p></div></div><p>${tx(SKILLS[id].desc)}</p>
    ${cls === 'own' ? '' : `<p class="c-from"><span class="e-pic">${pic(p, base.id)}</span>${L(`La guarda ${tx(theItem(id))}. Cumple las tres para quedártela:`, `Held by ${tx(theItem(id))}. Complete all three to keep it:`)}</p>${needsOf(p, id).map(n => bar({ text: `${n.done ? '✔ ' : ''}${tx(n.name)}`, value: n.have, max: n.of })).join('')}`}
    <button class="v-second" data-mem="${id}" ${why ? 'aria-disabled="true"' : ''}><span>${why ? tx(why) : at === slot ? L(`Quitar del botón ${slot + 1}`, `Take off button ${slot + 1}`) : L(`Poner en el botón ${slot + 1}`, `Put on button ${slot + 1}`)}</span></button></article>`;
};
export const codexPanel = (p: Profile, changed: () => void) => dialog<void>('vh', done => {
  let slot: Slot = 0;
  const b = el(panel({ title: L('Códice de Memorias', 'Codex of Memories'), close: L('Cerrar', 'Close'), soft: true, cls: 'codice', body: '', foot: key('Esc', L('Cerrar', 'Close')) })), box = $('.v-body', b);
  const draw = (focus = '') => {
    const all = recalled(p), keep = $('.c-list', box)?.scrollTop ?? 0, far = box.scrollTop;
    box.innerHTML = `<div class="c-side">${buttons(p, slot)}<p class="c-how">${L('Elige un botón y después una memoria.', 'Pick a button, then a memory.')}</p></div><div class="c-list">${all.map(id => card(p, id, slot)).join('')}${strays(p) ? `<p class="c-more">${L('Aún hay cosas que no recuerdas.', 'There are still things you cannot remember.')}</p>` : ''}</div>`;
    box.scrollTop = far; $('.c-list', box).scrollTop = keep; requestAnimationFrame(() => fillIcons(b, p));
    on(box, '[data-slot]', x => { const k = +x.dataset.slot! as Slot; if (slotOpen(p, k)) { slot = k; draw(`[data-slot="${k}"]`); } });
    on(box, '[data-mem]', x => { const id = x.dataset.mem as MemId; if (slotOf(p, id) === slot) uncover(p, slot); else if (!place(p, id, slot)) return; changed(); draw(`[data-mem="${id}"]`); });
    if (focus) $(focus, box)?.focus({ preventScroll: true });
  }; draw(); on(b, '[data-x]', () => done()); return b;
});
/** Recién recordada: en qué botón va. Devuelve −1 si se deja para luego. */
export const recallPanel = (p: Profile, id: MemId) => dialog<number>('vh', done => {
  const b = el(panel({
    title: `${L('Recuerdas', 'You remember')}: ${tx(SKILLS[id].name)}`, cls: 'codice nueva',
    body: `<div class="c-top"><span class="c-ic big">${SK[id]}</span><div><p>${tx(SKILLS[id].desc)}</p><p class="c-st">${known(p, id) === 'learned' ? '' : L(`Solo mientras lleves ${tx(theItem(id))}, hasta que la aprendas.`, `Only while you wear ${tx(theItem(id))}, until you learn it.`)}</p></div></div><p class="c-how">${L('¿En qué botón la quieres? Sustituye a la que hay.', 'Which button should it go on? It replaces what is there.')}</p>${buttons(p)}<button class="v-second" data-later>${L('Ahora no: queda en el Códice', 'Not now: it stays in the Codex')}</button>`,
  }));
  on(b, '[data-slot]', x => { const k = +x.dataset.slot!; if (slotOpen(p, k)) done(k); }); on(b, '[data-later]', () => done(-1)); return b;
});

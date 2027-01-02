// En este orden: lo nuevo manda sobre lo de siempre.
import './ui.css';
import './piezas.css';
/** Piezas del sistema visual. Devuelven HTML con los textos ya traducidos; su aspecto y sus estados están en piezas.css. */
const svg = (d: string, c = '') => `<svg viewBox="0 0 24 24" class="${c}" aria-hidden="true">${d}</svg>`;
/** Iconos de línea, todos con el mismo trazo. */
export const ICON = {
  close: svg('<path d="M6 6l12 12M18 6 6 18"/>'), next: svg('<path d="M9 5l7 7-7 7"/>'), play: svg('<path d="M8 5l11 7-11 7z"/>'), book: svg('<path d="M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14"/>'), screen: svg('<path d="M3 5h18v12H3zM9 21h6M12 17v4"/>'),
  sound: svg('<path d="M4 9h4l5-5v16l-5-5H4zM16.500 8.500a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/>'), mute: svg('<path d="M4 9h4l5-5v16l-5-5H4zM17 9l5 6M22 9l-5 6"/>'), music: svg('<path d="M9 18V5l11-2v13"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="16" r="2.500"/>'), fx: svg('<path d="M3 10v4M7.500 7v10M12 3v18M16.500 7v10M21 10v4"/>'), air: svg('<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/>'),
  edit: svg('<path d="M4 20l1-5L16 4l4 4L9 19zM13.500 6.500l4 4"/>'), tune: svg('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>'), skip: svg('<path d="M5 5l8 7-8 7zM18 5v14"/>'), disk: svg('<path d="M4 4h13l3 3v13H4zM8 4v5h7V4M8 20v-7h8v7"/>'), leaf: svg('<path d="M12 21v-9M12 12c0-5 3-8 9-8 0 6-3 9-9 9M12 15c0-4-3-6-8-6 0 5 3 7 8 7"/>'), redo: svg('<path d="M19 8a8 8 0 1 0 1 6M20 4v5h-5"/>'), star: svg('<path d="M12 4l2.500 5.200 5.500.800-4 4 1 5.500-5-2.700-5 2.700 1-5.500-4-4 5.500-.800z"/>'),
  exit: svg('<path d="M14 4H5v16h9M10 12h11M17 8l4 4-4 4"/>'), bin: svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'), lock: svg('<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>'), info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.500v.01"/>'), bag: svg('<path d="M5 9h14l-1 11H6zM9 9V7a3 3 0 0 1 6 0v2"/>'),
};
export type Icon = keyof typeof ICON;
const corner = (c: string) => `<svg viewBox="0 0 44 44" class="v-orn ${c}" aria-hidden="true"><path d="M1 44V12L12 1h32M6 30V15l9-9h15M6 15c6 0 9-3 9-9M11 22c0-7 4-11 11-11"/><path d="M11 8l3 3-3 3-3-3z" class="f"/></svg>`;
/** Línea con rombo bajo los títulos y entre bloques. */
export const rule = '<div class="v-rule" aria-hidden="true"><i></i></div>';
export interface Panel { title: string; close?: string; body: string; foot?: string; cls?: string; /** Tocar fuera la cierra. Nunca en confirmaciones. */ soft?: boolean }
export const panel = (o: Panel) => `<section class="card win ${o.cls ?? ''}" role="${o.close ? 'dialog' : 'alertdialog'}" aria-modal="true" aria-label="${o.title}" tabindex="-1" ${o.soft ? 'data-soft' : ''}>${corner('a')}${corner('b')}${corner('c')}${corner('d')}<header><h2>${o.title}</h2>${o.close ? `<button class="v-x" data-x aria-label="${o.close}">${ICON.close}</button>` : ''}</header>${rule}<div class="v-body">${o.body}</div>${o.foot ? `<footer>${o.foot}</footer>` : ''}</section>`;
interface Act { text: string; icon?: Icon; /** Marcas `data-*` tal cual. */ mark?: string; /** Apagado, y por qué: se lee siempre. */ why?: string; /** Segunda línea: qué pasa al pulsarlo. */ note?: string; on?: boolean }
const act = (cls: string, tail = '') => (o: Act) => `<button class="${cls} ${o.on ? 'on' : ''}" ${o.mark ?? ''} ${o.why ? 'aria-disabled="true"' : ''} ${o.on ? 'aria-current="true"' : ''}>${o.icon ? ICON[o.icon] : ''}<span>${o.text}${o.why || o.note ? `<small>${o.why ?? o.note}</small>` : ''}</span>${tail}</button>`;
/** El botón dorado: uno por pantalla. */
export const main = act('v-main go');
export const row = act('v-line', ICON.next), second = act('v-second'), danger = act('v-danger');
/** Se guarda de 0 a 10 y se lee de 0 a 100. */
export const percent = (v: number, max = 10) => Math.round(v / max * 100);
export const slide = (o: { text: string; icon: Icon; mark: string; value: number; max?: number; /** En una sola línea. */ fine?: boolean }) => `<label class="v-slide ${o.fine ? 'fine' : ''}">${ICON[o.icon]}<span>${o.text}</span><b>${percent(o.value, o.max)}</b><input type="range" min="0" max="${o.max ?? 10}" step="1" value="${o.value}" ${o.mark} style="--at:${o.value / (o.max ?? 10)}"></label>`;
export const toggle = (o: { text: string; icon?: Icon; mark: string; on: boolean; say: string }) => `<button class="v-switch" role="switch" aria-checked="${o.on}" ${o.mark}>${o.icon ? ICON[o.icon] : ''}<span>${o.text}</span><em>${o.say}</em><i></i></button>`;
export const tabs = (list: { text: string; mark: string; on?: boolean }[]) => `<div class="v-tabs" role="tablist">${list.map(t => `<button role="tab" aria-selected="${!!t.on}" ${t.mark}>${t.text}</button>`).join('')}</div>`;
export const slot = (o: { pic?: string; name: string; mark?: string; /** Color y símbolo de rareza. */ color?: string; sign?: string; on?: boolean }) => `<button class="v-slot ${o.pic ? '' : 'none'} ${o.on ? 'on' : ''}" ${o.mark ?? ''} aria-label="${o.name}" ${o.on ? 'aria-current="true"' : ''} ${o.color ? `style="--c:${o.color}"` : ''}>${o.pic ?? ''}${o.sign ? `<b>${o.sign}</b>` : ''}</button>`;
export const sheet = (o: { pic: string; name: string; kind: string; color: string; lines: string; acts: string }) => `<div class="v-sheet" style="--c:${o.color}"><div class="v-slot" aria-hidden="true">${o.pic}</div><div><h3>${o.name}</h3><small>${o.kind}</small><p>${o.lines}</p></div><div class="v-acts">${o.acts}</div></div>`;
export const bar = (o: { text: string; value: number; max: number; kind?: 'xp' }) => `<div class="v-bar ${o.kind ?? ''}" role="meter" aria-label="${o.text}" aria-valuenow="${o.value}" aria-valuemin="0" aria-valuemax="${o.max}"><span>${o.text}</span><b>${o.value} / ${o.max}</b><i style="--at:${Math.min(1, o.value / o.max)}"></i></div>`;
export const pill = (o: { icon: string; value: string; name: string }) => `<span class="v-pill" title="${o.name}"><i>${o.icon}</i><b>${o.value}</b><small>${o.name}</small></span>`;
export const notice = (text: string, kind: '' | 'good' | 'bad' = '') => `<p class="v-note ${kind}" role="status">${ICON.info}<span>${text}</span></p>`;
/** Ayuda de tecla: solo se ve jugando con teclado. */
export const key = (k: string, text: string) => `<span class="v-key"><kbd>${k}</kbd>${text}</span>`;
export const empty = (icon: Icon, text: string, more = '') => `<div class="v-empty">${ICON[icon]}<p>${text}</p>${more ? `<small>${more}</small>` : ''}</div>`;

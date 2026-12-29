import { TEXTS } from './i18n';
import { persist, save } from './store';
import type { UpgradeId } from '../core/upgrades';
import type { Sim } from '../core/sim';

const $ = <E extends HTMLElement>(id: string) => document.getElementById(id) as E;
const panel = $('panel'), hint = $('hint'), drops = $('drops'), goalText = $('goal-text'), pauseBtn = $<HTMLButtonElement>('pause');
const bar = document.querySelector<HTMLElement>('#bar i')!;
const ICON: Record<UpgradeId, string> = { current: '≋', reservoir: '◍', shield: '◯', overflow: '✿', mist: '☁', thunder: 'ϟ', roots: 'ψ', drop: '♥' };
export const t = () => TEXTS[save.lang];

export function el(tag: string, text = '', cls = '') { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; }
function button(text: string, cls: string, fn: () => void) { const b = el('button', text, cls) as HTMLButtonElement; b.type = 'button'; b.onclick = fn; return b; }
function open(...nodes: HTMLElement[]) { panel.replaceChildren(...nodes); panel.hidden = false; }
export function close() { panel.hidden = true; panel.replaceChildren(); }
export const isOpen = () => !panel.hidden;

export function applyLang() {
  document.documentElement.lang = save.lang;
  pauseBtn.setAttribute('aria-label', t().pauseBtn);
}
let last = '';
export function hud(s: Sim) {
  const gate = s.world.gates.find(g => !g.open), p = gate ? s.world.gateProgress(gate) : 0;
  const key = `${save.lang}${s.lives}${s.activeRing}${Math.round(p * 100)}`;
  if (key === last) return;
  last = key;
  drops.replaceChildren(...[0, 1, 2].map(k => el('i', '', k < s.lives ? '' : 'off')));
  drops.setAttribute('aria-label', `${t().lives}: ${s.lives}`);
  goalText.textContent = gate ? `${gate.ring === 1 ? t().goal1 : t().goal2} · ${Math.floor(p * 100)} %` : t().goal3;
  bar.parentElement!.style.visibility = gate ? 'visible' : 'hidden';
  bar.style.transform = `scaleX(${p})`;
}
export function setHint(text: string) { if (hint.textContent !== text) hint.textContent = text; }

export function showChoices(ids: UpgradeId[], pick: (id: UpgradeId) => void) {
  const box = el('div', '', 'cards');
  // Breve espera: quien venía arrastrando el dedo no elige sin querer.
  const ready = performance.now() + 350;
  for (const id of ids) {
    const [name, desc] = t().up[id], b = button('', 'card', () => { if (performance.now() > ready) { close(); pick(id); } });
    const ico = el('span', ICON[id], 'ico'); ico.setAttribute('aria-hidden', 'true');
    b.append(ico, el('b', name), el('small', desc));
    box.append(b);
  }
  open(el('h1', t().choose), box);
}
export function chooseByKey(n: number) { panel.querySelectorAll<HTMLButtonElement>('.card')[n]?.click(); }

export function showPause(resume: () => void, restart: () => void) {
  const again = () => showPause(resume, restart);
  open(el('h1', t().paused), button(t().resume, 'main', resume),
    button(save.sound ? t().soundOn : t().soundOff, 'quiet', () => { save.sound = !save.sound; persist(); again(); }),
    button(t().language, 'quiet', () => { save.lang = save.lang === 'es' ? 'en' : 'es'; persist(); applyLang(); again(); }),
    button(t().restart, 'quiet', restart));
}
export function showEnd(s: Sim, restart: () => void) {
  save.best = Math.max(save.best, s.stats.biggest); persist();
  const dl = el('dl'), m = Math.floor(s.time / 60), sec = String(Math.floor(s.time % 60)).padStart(2, '0');
  for (const [k, v] of [[t().time, `${m}:${sec}`], [t().closes, s.stats.closes], [t().biggest, s.stats.biggest], [t().purified, s.stats.purified], [t().best, save.best]])
    dl.append(el('dt', String(k)), el('dd', String(v)));
  open(el('h1', s.state === 'won' ? t().won : t().lost), dl, button(t().again, 'main', restart));
}

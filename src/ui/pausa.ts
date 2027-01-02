import { $, L, className, dialog, el, figure, heroName, nameField, nameForm, on } from './ui';
import { ICON, bar, danger, key, main, panel, row, second, slide, tabs, toggle, type Icon } from './piezas';
import { volumes } from './sonido';
import { applyControls, saveName, saveSettings, settings, voice } from './store';
import { paper } from './device';
import { hasAds } from '../ads/provider';
import { xpNeed } from '../core/growth';
import type { Profile } from '../core/profile';
import './pausa.css';
/** Lo que cambia según dónde se abre. */
export interface Here { /** Qué pasa al salir, en una línea. */ quit: string; /** El tutorial sigue en marcha: se puede saltar. */ learning: boolean }
/** Menú de Pausa. Devuelve adónde ir: vacío es seguir jugando. `from`: de dónde se vuelve, para dejar ahí el foco. */
export const pausePanel = (p: Profile, here: Here, changed: () => void, from = '') => dialog<string>('vh', done => {
  const first = (id: string) => from === id ? 'data-first' : '', go = (id: string, icon: Icon, text: string, note?: string) => row({ text, icon, note, mark: `data-e="${id}" ${first(id)}` });
  const vol = (k: 'music' | 'fx', icon: Icon, text: string) => slide({ text, icon, fine: true, mark: `data-vol="${k}"`, value: settings.vol[k] });
  const b = el(panel({
    title: L('Pausa', 'Paused'), close: L('Seguir jugando', 'Resume'), soft: true, cls: 'pausa',
    body: `<div class="p-id"><span class="p-pic">${figure(p)}</span><div class="p-name"></div><p class="p-sub">${L('Nivel', 'Level')} <b>${p.level}</b> · ${p.hero ? className(p.hero) : ''}</p>${bar({ text: 'XP', value: p.xp, max: xpNeed(p.level), kind: 'xp' })}<p class="p-coins">🪙 <b>${Math.round(p.bank).toLocaleString(L('es', 'en'))}</b> ${L('monedas', 'coins')}</p></div>
      <div class="p-list">${main({ text: L('Seguir jugando', 'Resume'), icon: 'play', mark: `data-e="" ${first('')}` })}${go('diary', 'book', L('Diario', 'Journal'))}${go('gfx', 'screen', L('Gráficos', 'Graphics')).replace('data-e="gfx"', 'data-e="gfx" data-gfx')}${go('sound', 'sound', L('Sonido', 'Sound'))}${go('options', 'tune', L('Ajustes', 'Settings'))}${here.learning ? go('know', 'skip', L('Ya sé jugar', 'Skip tutorial')) : ''}</div>
      <div class="p-out">${go('quit', 'exit', L('Salir al título', 'Quit to title'), here.quit)}</div>
      <div class="p-vol">${vol('music', 'music', L('Música', 'Music'))}${vol('fx', 'fx', L('Efectos', 'Effects'))}<button class="v-mute" role="switch" data-mute aria-label="${L('Silenciar todo', 'Mute everything')}">${ICON.sound}${ICON.mute}</button></div>`,
    foot: key('Esc', L('Continuar', 'Resume')),
  }));
  const spot = $('.p-name', b), still = (back = false) => {
    spot.innerHTML = `<h3 class="${heroName(p).length > 10 ? 'long' : ''}">${heroName(p)}</h3><button data-name aria-label="${L('Cambiar nombre', 'Change name')}">${ICON.edit}</button>`;
    on(spot, '[data-name]', edit); if (back) $('[data-name]', spot).focus({ preventScroll: true });
  }, edit = () => {
    b.classList.add('naming-on'); spot.innerHTML = nameForm();
    nameField($('.naming', spot), p.hero?.name ?? '', name => { b.classList.remove('naming-on'); if (name !== null && p.hero) { p.hero.name = voice.name = name; changed(); saveName(name); } still(true); }); $<HTMLInputElement>('input', spot).select();
  }; still();
  volumes(b, changed); on(b, '[data-e]', x => done(x.dataset.e!)); on(b, '[data-x]', () => done('')); return b;
});

export type Section = 'hands' | 'eyes' | 'lang' | 'game' | 'help';
export interface Extra { /** Código de la semilla de esta expedición. */ seed?: string; inRun: boolean; learning: boolean; prologue: boolean; /** ¿Hay un anuncio opcional que ofrecer? Se pregunta cada vez: el interruptor está al lado. */ ad: () => boolean; /** Abierto con `?prueba`. */ testing: boolean }
/** Ajustes. Devuelve la ventana que hay que abrir, o vacío para volver a Pausa. */
export const optionsPanel = (x: Extra, changed: () => void, at: { tab: Section; from?: string }) => dialog<string>('vh', done => {
  const flip = (k: 'shake' | 'buzz' | 'soft' | 'lefty' | 'big' | 'text' | 'marks' | 'ads', text: string) => toggle({ text, mark: `data-s="${k}"`, on: settings[k], say: settings[k] ? L('sí', 'on') : 'no' });
  const go = (id: string, icon: Icon, text: string, o: { note?: string; why?: string } = {}) => row({ text, icon, ...o, mark: `data-e="${id}" ${at.from === id ? 'data-first' : ''}` });
  const NAMES: [Section, string][] = [['hands', L('Controles', 'Controls')], ['eyes', L('Accesibilidad', 'Accessibility')], ['lang', L('Idioma', 'Language')], ['game', L('Partida', 'Game')], ['help', L('Ayuda', 'Help')]];
  const inside = (): string => ({
    hands: () => flip('shake', L('Temblor de pantalla', 'Screen shake')) + ('vibrate' in navigator ? flip('buzz', L('Vibración', 'Vibration')) : '') + flip('lefty', L('Zurdo', 'Left-handed')) + flip('big', L('Botones grandes', 'Big buttons')) + flip('soft', L('Botones tenues', 'Faint buttons')),
    eyes: () => flip('text', L('Texto grande', 'Large text')) + flip('marks', L('Avisos con rayas', 'Striped warnings')),
    lang: () => (['Español', 'English'] as const).map((text, k) => row({ text, mark: `data-g="${k}"`, on: settings.lang === k })).join(''),
    game: () => go('saves', 'disk', L('Mis partidas', 'My saves'), x.inRun ? { why: L('Solo en la aldea o en los caminos', 'Only in the village or on the roads') } : {}) + (x.seed ? go('seed', 'leaf', L('Compartir semilla', 'Share seed'), { note: x.seed }) : '') + (x.ad() ? go('ads', 'play', L('Anuncio opcional', 'Optional ad')) : '') + (hasAds() ? flip('ads', L('Ofrecer anuncios opcionales', 'Offer optional ads')) : ''),
    help: () => go('signs', 'info', L('Señales de las puertas', 'Door signs')) + (x.learning || x.prologue ? '' : go('again', 'redo', L('Repetir el tutorial', 'Repeat the tutorial'))) + go('rate', 'star', L('Dar mi opinión', 'Give my opinion')) + `<a class="v-line lic" href="${paper('LICENCIAS-TERCEROS.txt')}" target="_blank" rel="noopener">${ICON.book}<span>${L('Licencias', 'Licences')}</span></a>` + (x.testing ? go('data', 'screen', L('Datos de prueba', 'Test data')) : ''),
  } satisfies Record<Section, () => string>)[at.tab]();
  let w!: HTMLElement; const draw = (focus = '') => {
    const now = el(panel({ title: L('Ajustes', 'Settings'), close: L('Volver', 'Back'), soft: true, cls: 'ajustes', body: tabs(NAMES.map(([id, text]) => ({ text, mark: `data-tab="${id}"`, on: id === at.tab }))) + `<div class="a-list" role="tabpanel">${inside()}</div>`, foot: key('Esc', L('Volver', 'Back')) }));
    if (w) { w.setAttribute('aria-label', now.getAttribute('aria-label')!); w.replaceChildren(...now.childNodes); } else w = now;
    on(w, '[data-x]', () => done('')); on(w, '[data-tab]', t => { at.tab = t.dataset.tab as Section; at.from = undefined; draw(`[data-tab="${at.tab}"]`); });
    on(w, '[data-s]', t => { const k = t.dataset.s as 'shake'; settings[k] = !settings[k]; applyControls(); saveSettings(); changed(); draw(`[data-s="${k}"]`); });
    on(w, '[data-g]', t => { settings.lang = +t.dataset.g! as 0 | 1; document.documentElement.lang = settings.lang ? 'en' : 'es'; saveSettings(); changed(); draw(`[data-g="${settings.lang}"]`); });
    on(w, '[data-e]', t => { if (t.getAttribute('aria-disabled') !== 'true') done(t.dataset.e!); }); if (focus) $(focus, w).focus({ preventScroll: true });
  }; draw(); return w;
});

/** Pregunta antes de hacer algo. El foco cae en quedarse; tocar fuera no responde por nadie. */
export const sure = (title: string, text: string, yes: string, no: string) => dialog<boolean>('vh', done => {
  const b = el(panel({ title, cls: 'duda', body: `<p>${text}</p>`, foot: second({ text: no, mark: 'data-k="-1" data-first' }) + danger({ text: yes, icon: 'exit', mark: 'data-k="0"' }) }));
  on(b, '[data-k]', x => done(x.dataset.k === '0')); return b;
});

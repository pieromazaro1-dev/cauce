import { mix, play, soften } from './audio';
import { key, panel, slide, toggle } from './piezas';
import { saveSettings, settings } from './store';
import { $, dialog, el } from './ui';
const L = (es: string, en: string) => settings.lang ? en : es;
/** Ventana Sonido, la primera del sistema visual. Cada cambio se oye al momento. */
export const soundPanel = (changed: () => void) => dialog<void>('vh', done => {
  const say = () => settings.mute ? L('sí', 'on') : 'no', vol = (k: 'music' | 'fx' | 'amb', icon: 'music' | 'fx' | 'air', text: string) => slide({ text, icon, mark: `data-vol="${k}"`, value: settings.vol[k] });
  const b = el(panel({ title: L('Sonido', 'Sound'), close: L('Cerrar', 'Close'), soft: true, cls: 'two', body: vol('music', 'music', L('Música', 'Music')) + vol('fx', 'fx', L('Efectos', 'Effects')) + vol('amb', 'air', L('Ambiente', 'Ambience')) + toggle({ text: L('Silenciar todo', 'Mute everything'), icon: 'mute', mark: 'data-mute', on: settings.mute, say: say() }), foot: key('Esc', L('Volver', 'Back')) }));
  const hush = () => { b.classList.toggle('v-hush', settings.mute); const m = $('[data-mute]', b); m.setAttribute('aria-checked', String(settings.mute)); $('em', m).textContent = say(); }; hush();
  // Al mover la música se oye a su volumen real; al rato vuelve a quedar por debajo.
  let t = 0; const real = () => { soften(false); clearTimeout(t); t = window.setTimeout(() => { if (b.isConnected && !b.closest('.adios')) soften(true); }, 1800); };
  b.querySelectorAll<HTMLInputElement>('[data-vol]').forEach(i => { i.addEventListener('input', () => { const k = i.dataset.vol as 'fx'; settings.vol[k] = +i.value; i.style.setProperty('--at', String(+i.value / 10)); $('b', i.parentElement!).textContent = i.value; saveSettings(); mix(); if (i.dataset.vol === 'music') real(); if (k === 'fx') play('coin'); }); });
  $('[data-mute]', b).addEventListener('click', () => { settings.mute = !settings.mute; saveSettings(); hush(); changed(); play('ui'); });
  $('[data-x]', b).addEventListener('click', () => done()); return b;
});

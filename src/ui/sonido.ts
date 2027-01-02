import { mix, play, soften } from './audio';
import { key, panel, percent, slide, toggle } from './piezas';
import { saveSettings, settings } from './store';
import { $, dialog, el, on } from './ui';
const L = (es: string, en: string) => settings.lang ? en : es;
/** Da vida a los deslizadores de volumen y al silencio de una ventana: la misma cuenta en Pausa y en Sonido. */
export function volumes(b: HTMLElement, changed: () => void) {
  const m = $('[data-mute]', b), hush = () => { b.classList.toggle('v-hush', settings.mute); m.setAttribute('aria-checked', String(settings.mute)); const say = m.querySelector('em'); if (say) say.textContent = settings.mute ? L('sí', 'on') : 'no'; }; hush();
  // Al mover la música se oye a su volumen real; al rato vuelve a quedar por debajo.
  let t = 0; const real = () => { soften(false); clearTimeout(t); t = window.setTimeout(() => { if (b.isConnected && !b.closest('.adios')) soften(true); }, 1800); };
  // Mover un volumen es querer oírlo: quita el silencio.
  b.querySelectorAll<HTMLInputElement>('[data-vol]').forEach(i => { i.addEventListener('input', () => { const k = i.dataset.vol as 'fx'; settings.vol[k] = +i.value; i.style.setProperty('--at', String(+i.value / 10)); $('b', i.parentElement!).textContent = String(percent(+i.value)); const was = settings.mute; settings.mute = false; saveSettings(); if (was) { hush(); changed(); } mix(); if (i.dataset.vol === 'music') real(); if (k === 'fx') play('coin'); }); });
  on(m.parentElement!, '[data-mute]', () => { settings.mute = !settings.mute; saveSettings(); hush(); changed(); play('ui'); });
}
/** Ventana Sonido, la primera del sistema visual. Cada cambio se oye al momento. */
export const soundPanel = (changed: () => void) => dialog<void>('vh', done => {
  const say = () => settings.mute ? L('sí', 'on') : 'no', vol = (k: 'music' | 'fx' | 'amb', icon: 'music' | 'fx' | 'air', text: string) => slide({ text, icon, mark: `data-vol="${k}"`, value: settings.vol[k] });
  const b = el(panel({ title: L('Sonido', 'Sound'), close: L('Cerrar', 'Close'), soft: true, cls: 'two', body: vol('music', 'music', L('Música', 'Music')) + vol('fx', 'fx', L('Efectos', 'Effects')) + vol('amb', 'air', L('Ambiente', 'Ambience')) + toggle({ text: L('Silenciar todo', 'Mute everything'), icon: 'mute', mark: 'data-mute', on: settings.mute, say: say() }), foot: key('Esc', L('Volver', 'Back')) }));
  volumes(b, changed);
  $('[data-x]', b).addEventListener('click', () => done()); return b;
});

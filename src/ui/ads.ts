import type { AdProvider } from '../ads/provider';
import { hasAds, isTest } from '../ads/provider';
import { AD, activeBoost, boostAt, clock, nextBoost, waitFor, type Perk } from '../core/ads';
import { bagFull, type Profile } from '../core/profile';
import { settings } from './store';
import { L, dialog, el, on } from './ui';

/** Segundos del anuncio simulado. */
export const FAKE = 5;
/** Anuncio de mentira: ocupa el sitio de uno real, no pide nada a internet y se puede cerrar cuando se quiera. */
export const simulated: AdProvider = {
  test: true, ready: async () => !new URLSearchParams(location.search).has('sinanuncio'),
  show: () => dialog('', done => {
    const b = el(`<div class="card adplay"><small>${L('ANUNCIO DE PRUEBA', 'TEST AD')}</small><h2>${L('Aquí iría un anuncio', 'An ad would go here')}</h2><p>${L('Simulado: no carga nada de internet ni recoge datos.', 'Simulated: it loads nothing from the internet and collects no data.')}</p><b class="cnt" aria-live="polite">${FAKE}</b><button class="go" data-ok disabled>${L('Recoger', 'Collect')}</button><button data-no>${L('Cerrar sin recompensa', 'Close without reward')}</button></div>`), t0 = performance.now(), ok = b.querySelector('[data-ok]') as HTMLButtonElement;
    const tm = setInterval(() => { const left = Math.ceil(FAKE - (performance.now() - t0) / 1000); b.querySelector('.cnt')!.textContent = left > 0 ? String(left) : '✔'; if (left <= 0) { ok.disabled = false; clearInterval(tm); } }, 200);
    on(b, '[data-ok]', () => done('done')); on(b, '[data-no]', () => { clearInterval(tm); done('closed'); }); return b;
  }),
};
const mins = (s: number) => (s % 60 ? clock(s) : s / 60) + ' min', tag = () => isTest() ? L(' (de prueba)', ' (test)') : '';
/** Por qué no se puede elegir algo ahora, o vacío si se puede. */
export const blocked = (p: Profile, k: Perk): string => k === 'potion' && p.potions >= AD.potions ? L(`Ya llevas ${AD.potions}, el máximo.`, `You already carry ${AD.potions}, the most allowed.`) : k === 'reroll' && !p.bag.some(i => !i.rarity && !i.lock) ? L('No tienes piezas comunes sin bloquear en la mochila.', 'You have no unlocked common pieces in your bag.') : k === 'sale' && p.ads?.sale ? L('Ya tienes uno sin gastar.', 'You already have an unused one.') : k === 'sale' && bagFull(p) ? L('Tienes la mochila llena.', 'Your bag is full.') : '';
/** Se elige primero qué se quiere; solo después sale el anuncio. */
export function adPanel(p: Profile, village: boolean): Promise<Perk | ''> {
  return dialog('', done => {
    const box = el('<div class="card ads"></div>'); let was = '';
    const draw = () => {
      const now = Date.now(), wait = waitFor(p, now) / 1000, b = nextBoost(p, now), have = activeBoost(p), row = (k: Perk, ic: string, t: string, d: string) => { const no = blocked(p, k); return `<button class="pick" data-k="${k}" ${wait || no ? 'disabled' : ''} style="--c:#5d4d7c"><span class="ic">${ic}</span><span><b>${t}</b>${no || d}</span></button>`; };
      const html = `<h2>${L('Ver un anuncio', 'Watch an ad')}${tag()}</h2><p>${L('Es opcional: nada del juego lo necesita. Uno cada 10 minutos, y das tú el paso.', 'Optional: nothing in the game needs it. One every 10 minutes, and only if you ask.')}</p>
      <p class="now">${wait ? `⏳ ${L('Vuelve en', 'Back in')} <b>${clock(wait)}</b>` : `✔ ${L('Disponible ahora', 'Available now')}`}${have ? `<br>📈 ${L('Activo', 'Active')}: <b>+${have} %</b> · ${L('quedan', '')} <b>${clock(p.ads!.left)}</b>${L('', ' left')}` : ''}${p.ads?.sale ? `<br>🛒 ${L('Descuento de Olmo sin gastar', 'Unused discount at Olmo\'s')}` : ''}</p>
      ${row('xp', '📈', L(`+${b.pct} % de experiencia · ${mins(b.secs)}`, `+${b.pct}% experience · ${mins(b.secs)}`), L('De enemigos y salas. No cuenta en jefes ni contratos. El tiempo solo corre dentro de las salas donde sirve.', 'From enemies and rooms, not bosses or contracts. Time only runs inside rooms where it counts.'))}
      ${row('potion', '🧪', L('1 poción extra', '1 extra potion'), L(`Llevas ${p.potions}.`, `You carry ${p.potions}.`))}
      ${village ? row('reroll', '🎲', L('Cambiar una pieza común', 'Swap a common piece'), L('Eliges cuál. Sale otra, común o rara: 2 de cada 3 veces, común.', 'You choose which. You get another, common or rare: common 2 times in 3.')) + row('sale', '🛒', L('10 % menos en la próxima pieza de Olmo', '10% off your next piece at Olmo\'s'), L('No caduca.', 'It does not expire.')) : ''}
      <details><summary>${L('Cómo sube la experiencia', 'How the experience boost grows')}</summary><table><tr><th>${L('Vez de hoy', 'Time today')}</th>${[1, 2, 3, 4, 5, 6].map(n => `<td>${n}${n === 6 ? '+' : ''}</td>`).join('')}</tr><tr><th>${L('Extra', 'Bonus')}</th>${[1, 2, 3, 4, 5, 6].map(n => `<td>${boostAt(n).pct} %</td>`).join('')}</tr><tr><th>${L('Minutos', 'Minutes')}</th>${[1, 2, 3, 4, 5, 6].map(n => `<td>${boostAt(n).secs / 60}</td>`).join('')}</tr></table></details>
      <button data-k="">${L('Volver', 'Back')}</button>`;
      if (html === was) return; const opened = box.querySelector('details')?.open, at = box.scrollTop, focus = (document.activeElement as HTMLElement | null)?.dataset?.k; was = html; box.innerHTML = html; box.querySelector('details')!.open = !!opened; box.scrollTop = at; on(box, '[data-k]', x => { clearInterval(tm); done(x.dataset.k as Perk); }); if (focus !== undefined) (box.querySelector(`[data-k="${focus}"]`) as HTMLElement | null)?.focus({ preventScroll: true });
    }, tm = setInterval(() => { if (box.isConnected) draw(); }, 500); draw(); return box;
  });
}
/** Al caer: las dos salidas pesan lo mismo y no hay cuenta atrás. */
export const reviveOffer = (coins: number) => dialog<boolean>('', done => { const keep = Math.floor(coins * AD.keep), b = el(`<div class="card"><h2>${L('Te fallan las piernas', 'Your legs give way')}</h2><p>${L(`Puedes levantarte viendo un anuncio${tag()}, una vez por expedición.`, `You can get up by watching an ad${tag()}, once per run.`)}</p><p>${L(`Vuelves con el ${AD.life * 100} % de la vida y 🪙 ${keep} de ${coins}. Esta expedición ya no contará para récords.`, `You return with ${AD.life * 100}% health and 🪙 ${keep} of ${coins}. This run will no longer count for records.`)}</p><p>${L('Tómate tu tiempo: el juego espera.', 'Take your time: the game is waiting.')}</p><div class="row even"><button data-r="0">${L('Aceptar la caída', 'Accept the fall')}</button><button data-r="1">${L('Ver y levantarme', 'Watch and get up')}</button></div></div>`); on(b, '[data-r]', x => done(x.dataset.r === '1')); return b; });
export const offered = () => hasAds() && settings.ads;

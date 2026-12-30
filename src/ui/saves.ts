/** Copiar, pasar y recuperar partidas. Todo ocurre en este navegador. */
import { canShare, isApp, share } from './device';
import { CLASSES } from '../core/hero';
import { openProfile, played, type Profile } from '../core/profile';
import { pack, unpack } from '../core/transfer';
import { $, choose, dialog, el, L, on, toast } from './ui';
import { accountPanel } from './account';
import { accounts, state } from '../cloud/account';
import { adopt, current, findSaves, tx } from './store';

const who = (p: Profile) => `${p.hero!.name || 'Val'} · ${L('nivel', 'level')} ${p.level}`;
const about = (p: Profile) => `${tx(CLASSES[p.hero!.cls].name[p.hero!.sex])} · 🪙 ${Math.round(p.bank)} · ${p.runs} ${L('expediciones', 'runs')}`;
const restart = () => location.reload();

/** Pone otra partida. Si hay una en marcha, pregunta antes; la de ahora queda aparte. */
async function swap(raw: string) {
  const now = openProfile(current()), p = openProfile(raw)!;
  if (now?.hero && played(now) && await choose(L('¿Cambiar de partida?', 'Switch saves?'), `${L('Ahora', 'Now')}: ${who(now)}<br>${L('Pasarás a', 'You will switch to')}: <b>${who(p)}</b><br>${L('La de ahora se guarda aparte y puedes volver a ella.', 'The current one is set aside and you can come back to it.')}`, [{ icon: '↺', title: L('Cambiar', 'Switch'), text: '' }], L('Volver', 'Back')) !== 0) return;
  if (adopt(raw)) restart(); else toast(L('No se pudo guardar en este navegador.', 'Could not save in this browser.'));
}
/** Al abrir sin partida, si hay otra en este navegador, se ofrece sola. */
export async function offerFound() {
  const list = findSaves(); if (!list.length) return;
  const k = await choose(L('Encontramos una partida', 'We found a save'), L('Está en este navegador, guardada en otro sitio del juego.', 'It is in this browser, kept in another part of the game.'), list.slice(0, 4).map(f => ({ icon: '👤', title: who(f.p), text: `${about(f.p)} · ${tx(f.from)}` })), L('Ahora no', 'Not now')); if (k >= 0) await swap(list[k].raw);
}
export async function savesPanel() {
  const raw = current(), p = openProfile(raw), has = !!p?.hero && played(p), found = findSaves();
  const cloud = accounts ? [{ icon: '☁️', title: L('Cuenta', 'Account'), text: state.user ? `${state.user.email.replace(/[<>&]/g, '')} · ${state.clash || state.error ? L('necesita atención', 'needs attention') : L('guardada en la nube', 'saved to the cloud')}` : L('Tu partida en cualquier teléfono, aunque se borre este navegador', 'Your save on any phone, even if this browser is wiped') }] : [];
  const got = await choose(L('Mis partidas', 'My saves'), L('Tu partida vive solo en este navegador. Guarda su código fuera del juego por si cambias de teléfono o se borran los datos.', 'Your save lives only in this browser. Keep its code somewhere else in case you change phones or the data is erased.'), [...cloud, { icon: '📤', title: L('Guardar o pasar esta partida', 'Back up or move this save'), text: has ? who(p) : L('Todavía no hay partida', 'No save yet'), off: !has }, { icon: '📥', title: L('Usar un código', 'Use a code'), text: L('Trae una partida de otro teléfono o navegador', 'Bring a save from another phone or browser') }, ...found.slice(0, 5).map(f => ({ icon: '👤', title: who(f.p), text: `${about(f.p)} · ${tx(f.from)}` }))], L('Cerrar', 'Close')), pick = got - cloud.length;
  if (got === 0 && accounts) return accountPanel(); if (got < 0) return;
  if (pick === 0) return give(raw, p!); if (pick === 1) return take(); return swap(found[pick - 2].raw);
}
async function give(raw: string, p: Profile) {
  const code = await pack(raw);
  return dialog<void>('', done => {
    const can = canShare(), b = el(`<div class="card"><h2>${L('Código de tu partida', 'Your save code')}</h2><p><b>${who(p)}</b><br>${L('Cópialo entero y guárdalo en tus notas o en un correo. Quien lo tenga puede abrir una copia de tu partida.', 'Copy all of it and keep it in your notes or an email. Whoever has it can open a copy of your save.')}</p><input type="text" class="vault" readonly aria-label="${L('Código', 'Code')}"><button class="go" data-c>${L('Copiar código', 'Copy code')}</button>${can ? `<button data-s>${L('Compartir…', 'Share…')}</button>` : ''}${isApp ? '' : `<button data-f>${L('Guardar en un archivo', 'Save to a file')}</button>`}<button data-x>${L('Cerrar', 'Close')}</button></div>`), i = $('.vault', b) as HTMLInputElement; i.value = code;
    on(b, '[data-c]', x => { const ok = () => { x.textContent = L('Copiado', 'Copied'); }, hand = () => { i.focus(); i.select(); x.textContent = L('Mantén pulsado el código para copiar', 'Long-press the code to copy'); }; if (navigator.clipboard) navigator.clipboard.writeText(code).then(ok, hand); else hand(); });
    on(b, '[data-s]', () => { share({ text: code }).catch(() => {}); });
    on(b, '[data-f]', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([code], { type: 'text/plain' })); a.download = `valdehondo-${L('nivel', 'level')}-${p.level}.txt`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); });
    on(b, '[data-x]', () => done()); return b;
  });
}
async function take() {
  const raw = await dialog<string | null>('', done => {
    const b = el(`<div class="card"><h2>${L('Usar un código', 'Use a code')}</h2><p>${L('Pega aquí el código completo. Empieza por VH1.', 'Paste the whole code here. It starts with VH1.')}</p><input type="text" class="vault" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${L('Código', 'Code')}"><p class="bad" role="alert"></p><button class="go" data-ok>${L('Abrir', 'Open')}</button><label class="file">${L('Elegir archivo', 'Choose file')}<input type="file" accept=".txt,text/plain"></label><button data-x>${L('Volver', 'Back')}</button></div>`), i = $('.vault', b) as HTMLInputElement, file = $('[type=file]', b) as HTMLInputElement;
    const go = async (code: string) => { const r = await unpack(code); if (r) done(r); else $('.bad', b).textContent = L('Ese código no sirve: puede estar cortado. Cópialo entero.', 'That code does not work: it may be cut short. Copy all of it.'); };
    on(b, '[data-ok]', () => void go(i.value)); file.addEventListener('change', () => { void file.files?.[0]?.text().then(go); }); on(b, '[data-x]', () => done(null)); return b;
  }); if (raw) await swap(raw);
}

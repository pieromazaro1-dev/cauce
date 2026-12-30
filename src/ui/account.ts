/** Pantallas de la cuenta. Jugar sin cuenta siempre es posible. */
import { isApp, paper } from './device';
import { nube, eraseAccount, settle, signed, signOutHere, state, sync } from '../cloud/account';
import { CloudError, type Trouble, type User } from '../cloud/cloud';
import { openProfile, type Profile } from '../core/profile';
import { $, choose, dialog, el, L, on, toast } from './ui';
import { current } from './store';

const safe = (s: string) => s.replace(/[<>&"]/g, '');
/** Google no deja entrar desde el navegador que llevan dentro otras aplicaciones. */
const inside = /FBAN|FBAV|Instagram|WhatsApp|Line\/|TikTok|musical_ly|; wv\)/i.test(navigator.userAgent);
const SAY: Record<Trouble, () => string> = {
  cancel: () => '', net: () => L('Sin conexión. Tu partida sigue guardada aquí.', 'No connection. Your save is still kept here.'), bad: () => L('Correo o contraseña incorrectos.', 'Wrong email or password.'),
  used: () => L('Ese correo ya tiene cuenta. Prueba «Entrar».', 'That email already has an account. Try “Sign in”.'), weak: () => L('Contraseña demasiado fácil: usa 8 caracteres o más.', 'Password too easy: use 8 characters or more.'), many: () => L('Demasiados intentos. Prueba en unos minutos.', 'Too many attempts. Try again in a few minutes.'),
  popup: () => L('El navegador no abrió la ventana. Permite ventanas emergentes o usa tu correo.', 'The browser did not open the window. Allow pop-ups or use your email.'), taken: () => L('Otro aparato guardó antes. Elige qué partida sigue.', 'Another device saved first. Choose which save to keep.'), other: () => L('Algo falló. Tu partida sigue guardada aquí.', 'Something went wrong. Your save is still kept here.'),
};
const why = (e: unknown) => SAY[e instanceof CloudError ? e.why : 'other']();
const line = (p: Profile) => `${safe(p.hero?.name || 'Val')} · ${L('nivel', 'level')} ${p.level} · 🪙 ${Math.round(p.bank)} · ${p.runs} ${L('expediciones', 'runs')}`;

/** Las dos partidas cambiaron: decide la persona, nunca el juego. */
export async function askClash() {
  if (!state.clash) return; const here = openProfile(current()), there = openProfile(state.clash.raw)!; if (!here) return;
  const k = await choose(L('¿Con cuál sigues?', 'Which one do you keep?'), L('La partida de este aparato y la de tu cuenta son distintas.', 'The save on this device and the one in your account are different.'), [{ icon: '📱', title: L('La de este aparato', 'The one on this device'), text: line(here) }, { icon: '☁️', title: L('La de tu cuenta', 'The one in your account'), text: line(there) }], L('Decidir luego', 'Decide later')); if (k < 0) return;
  const lose = k ? here : there; if (lose.level > (k ? there : here).level && await choose(L('¿Seguro?', 'Are you sure?'), `${L('Dejas la que tiene más nivel', 'You are leaving the higher-level one')}: <b>${line(lose)}</b>`, [{ icon: '✔', title: L('Sí, seguir', 'Yes, go on'), text: '' }], L('Volver', 'Back')) !== 0) return askClash();
  try { if (await settle(k ? 'there' : 'here')) { location.reload(); return new Promise<void>(() => {}); } toast(L('☁️ Guardada en tu cuenta.', '☁️ Saved to your account.')); } catch (e) { toast(why(e) || SAY.other()); }
}
const enter = async (u: User) => { if (await signed(u, true)) { location.reload(); return new Promise<void>(() => {}); } if (state.clash) return askClash(); toast(state.error ? SAY[state.error as Trouble]() : L('☁️ Partida guardada en tu cuenta.', '☁️ Save stored in your account.')); };

export async function accountPanel(): Promise<void> {
  // Se carga antes de enseñar los botones: en Safari la ventana de Google solo se abre en el mismo toque.
  let c: Awaited<ReturnType<typeof nube>>; try { c = await nube(); if (!state.user) { const u = await c.ready(); if (u) return enter(u); } } catch (e) { toast(why(e)); return; }
  if (state.user) return mine();
  const user = await dialog<User | null>('', done => {
    const b = el(`<div class="card"><h2>${L('Tu cuenta', 'Your account')}</h2><p>${L('Guarda tu partida en la nube y síguela en otro teléfono. No hace falta para jugar.', 'Keep your save in the cloud and continue on another phone. You do not need it to play.')}</p>${inside || isApp ? `<p>${isApp ? L('En la app se entra con correo y contraseña. La cuenta es la misma que en la web.', 'In the app you sign in with email and password. It is the same account as on the web.') : L('Para entrar con Google, abre el juego en Safari o Chrome.', 'To sign in with Google, open the game in Safari or Chrome.')}</p>` : `<button class="go" data-g>${L('Continuar con Google', 'Continue with Google')}</button>`}<form><input class="vault" type="email" name="email" autocomplete="username" placeholder="${L('Correo', 'Email')}" aria-label="${L('Correo', 'Email')}" required><input class="vault" type="password" name="pass" autocomplete="current-password" placeholder="${L('Contraseña, 8 o más', 'Password, 8 or more')}" aria-label="${L('Contraseña', 'Password')}" required></form><p class="bad" role="alert"></p><p class="good" role="status"></p><div class="row"><button data-in>${L('Entrar', 'Sign in')}</button><button data-new>${L('Crear cuenta', 'Create account')}</button></div><button data-f>${L('Olvidé mi contraseña', 'I forgot my password')}</button><a class="lic" href="${paper('privacidad.html')}" target="_blank" rel="noopener">${L('Privacidad y borrar cuenta', 'Privacy and account deletion')}</a><button data-x>${L('Volver', 'Back')}</button></div>`);
    const bad = $('.bad', b), good = $('.good', b), mail = $('[name=email]', b) as HTMLInputElement, pass = $('[name=pass]', b) as HTMLInputElement; let wait = false;
    const go = async (f: () => Promise<User | void>, said = '') => { if (wait) return; wait = true; bad.textContent = ''; good.textContent = L('Un momento…', 'One moment…'); try { const u = await f(); good.textContent = said; if (u) done(u); } catch (e) { good.textContent = ''; bad.textContent = why(e); } wait = false; };
    const full = () => { const ok = /^\S+@\S+\.\S+$/.test(mail.value.trim()) && pass.value.length > 0; if (!ok) bad.textContent = L('Escribe tu correo y tu contraseña.', 'Type your email and password.'); return ok; };
    on(b, '[data-g]', () => void go(() => c.google())); on(b, '[data-in]', () => { if (full()) void go(() => c.enter(mail.value.trim(), pass.value)); });
    on(b, '[data-new]', () => { if (!full()) return; if (pass.value.length < 8) { bad.textContent = SAY.weak(); return; } void go(() => c.join(mail.value.trim(), pass.value)); });
    on(b, '[data-f]', () => { if (!/^\S+@\S+\.\S+$/.test(mail.value.trim())) { bad.textContent = L('Escribe arriba tu correo.', 'Type your email above.'); return; } void go(() => c.forgot(mail.value.trim()), L('Si ese correo tiene cuenta, te llegará un mensaje. Mira también en no deseados.', 'If that email has an account, a message is on its way. Check spam too.')); });
    $('form', b).addEventListener('submit', e => { e.preventDefault(); ($('[data-in]', b) as HTMLElement).click(); }); on(b, '[data-x]', () => done(null)); return b;
  }); if (user) await enter(user);
}
async function mine(): Promise<void> {
  const u = state.user!, ago = state.at ? Math.round((Date.now() - state.at) / 60000) : -1, when = state.clash ? L('⚠ Hay dos partidas distintas', '⚠ There are two different saves') : state.error ? `⚠ ${SAY[state.error as Trouble]()}` : ago < 0 ? L('Todavía sin guardar', 'Not saved yet') : ago < 1 ? L('✔ Guardada ahora mismo', '✔ Saved just now') : L(`✔ Guardada hace ${ago} min`, `✔ Saved ${ago} min ago`);
  const list = [{ icon: '☁️', title: state.clash ? L('Elegir partida', 'Choose save') : L('Guardar ahora', 'Save now'), text: when }, ...(u.verified ? [] : [{ icon: '✉️', title: L('Confirmar mi correo', 'Confirm my email'), text: L('Sirve para recuperar la contraseña', 'Needed to recover your password') }]), { icon: '🚪', title: L('Cerrar sesión', 'Sign out'), text: L('La partida se queda también en este aparato', 'The save also stays on this device') }, { icon: '🗑', title: L('Borrar cuenta', 'Delete account'), text: L('Borra tu correo y la partida de la nube', 'Deletes your email and cloud save') }];
  let k = await choose(L('Tu cuenta', 'Your account'), safe(u.email), list, L('Cerrar', 'Close')); if (k > 0 && u.verified) k++;
  if (k === 0) { if (state.clash) return askClash(); if (await sync(true)) { location.reload(); return new Promise<void>(() => {}); } if (state.clash) return askClash(); toast(state.error ? SAY[state.error as Trouble]() : L('☁️ Guardada en tu cuenta.', '☁️ Saved to your account.')); }
  if (k === 1) { try { await (await nube()).verify(); toast(L('Te enviamos un mensaje. Mira también en no deseados.', 'We sent you a message. Check spam too.')); } catch (e) { toast(why(e)); } }
  if (k === 2) { try { await signOutHere(); toast(L('Sesión cerrada.', 'Signed out.')); } catch (e) { toast(why(e)); } }
  if (k === 3) await erase(u);
}
const erase = (u: User) => dialog<void>('', done => {
  const b = el(`<div class="card"><h2>${L('Borrar cuenta', 'Delete account')}</h2><p>${L('Se borran para siempre tu correo y la partida de la nube. La de este aparato se queda.', 'Your email and cloud save are deleted for good. The one on this device stays.')}</p>${u.google ? '' : `<input class="vault" type="password" autocomplete="current-password" aria-label="${L('Contraseña', 'Password')}" placeholder="${L('Tu contraseña', 'Your password')}">`}<p class="bad" role="alert"></p><button data-d>${L('Borrar para siempre', 'Delete for good')}</button><button class="go" data-x>${L('Volver', 'Back')}</button></div>`);
  on(b, '[data-d]', async () => { try { await eraseAccount((b.querySelector('.vault') as HTMLInputElement | null)?.value ?? ''); done(); toast(L('Cuenta borrada.', 'Account deleted.')); } catch (e) { $('.bad', b).textContent = why(e); } }); on(b, '[data-x]', () => done()); return b;
});

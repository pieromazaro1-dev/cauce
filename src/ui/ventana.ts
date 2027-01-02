/** Lo común a todas las ventanas del sistema nuevo: fondo quieto, despedida y foco. */
const modal = document.querySelector<HTMLElement>('#modal')!, still = matchMedia('(prefers-reduced-motion:reduce)');
/** Ventanas del sistema abiertas ahora: 0 o 1. */
let up = 0, back: HTMLElement | null = null;

// ---------- Fondo ----------
const view = document.createElement('canvas'), spare = document.createElement('canvas'); view.id = 'fondo'; modal.before(view);
/** `want`: falta la foto. `done`: ya está, y el 3D puede descansar hasta que se cierre. `shots` cuenta los desenfoques, para las pruebas. */
export const backdrop = { want: false, done: false, shots: 0 };
/** Foto del juego recién pintado, encogida y desenfocada una sola vez. Con `plain` (modo rendimiento) se queda el último fotograma bajo un velo oscuro. */
export function shoot(src: HTMLCanvasElement, plain: boolean) {
  backdrop.want = false; backdrop.done = true; view.classList.toggle('on', !plain); if (plain) return;
  const k = 320 / Math.max(src.width, src.height), w = Math.max(1, Math.round(src.width * k)), h = Math.max(1, Math.round(src.height * k)); let a = view, b = spare; for (const c of [a, b]) { c.width = w; c.height = h; }
  a.getContext('2d')!.drawImage(src, 0, 0, w, h);
  // Cada pasada mezcla cuatro copias corridas en diagonal. Son cuatro, un número par, para acabar en el lienzo que se ve.
  for (const r of [0.5, 1, 1.5, 2]) { const x = b.getContext('2d')!; [[-r, -r], [r, -r], [-r, r], [r, r]].forEach(([dx, dy], n) => { x.globalAlpha = 1 / (n + 1); x.drawImage(a, 0, 0, w, h, dx - r, dy - r, w + r * 2, h + r * 2); }); x.globalAlpha = 1; [a, b] = [b, a]; }
  backdrop.shots++;
}
addEventListener('resize', () => { if (up) { backdrop.want = true; backdrop.done = false; } });

// ---------- Abrir y cerrar ----------
/** Recuerda de dónde venía el foco, solo si se estaba usando el teclado, y pide la foto. */
export function enter() { const a = document.activeElement as HTMLElement | null; back = a && a !== document.body && a.matches(':focus-visible') && !modal.contains(a) ? a : null; up++; backdrop.want = true; backdrop.done = false; }
/** La ventana ya no manda: se despide en una capa aparte que no recibe toques. */
export function leave(box: HTMLElement, cls: string) {
  up--; if (!up) { backdrop.want = backdrop.done = false; view.classList.remove('on'); }
  if (still.matches) box.remove(); else { const g = document.createElement('div'); g.className = `adios on ${cls}`; g.inert = true; g.append(box); modal.after(g); setTimeout(() => g.remove(), 140); }
  const b = back; back = null; if (b) (b.isConnected ? b : b.dataset.p ? document.querySelector<HTMLElement>(`#hud [data-p="${b.dataset.p}"]`) : null)?.focus({ preventScroll: true });
}

// ---------- Teclado ----------
const reach = (box: HTMLElement) => [...box.querySelectorAll<HTMLElement>('button, input, a[href], summary')].filter(e => e.getClientRects().length && !(e as HTMLButtonElement).disabled && e.tabIndex >= 0);
/** Tab da la vuelta sin salir de la ventana, y las flechas van a lo que haya más cerca en esa dirección. En un deslizador, izquierda y derecha cambian el valor. */
export function roam(box: HTMLElement, keys: boolean) {
  const key = (e: KeyboardEvent) => {
    if (!modal.contains(box)) return removeEventListener('keydown', key, true); if (e.ctrlKey || e.altKey || e.metaKey) return;
    const all = reach(box), at = document.activeElement as HTMLElement, i = all.indexOf(at), go = (b?: HTMLElement) => { e.preventDefault(); b?.focus(); b?.scrollIntoView({ block: 'nearest' }); };
    if (e.key === 'Tab') return go(all[(i + (e.shiftKey ? i < 0 ? 0 : -1 : 1) + all.length) % all.length]);
    const d = ({ ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] } as Record<string, [number, number]>)[e.key]; if (!d) return;
    if (at instanceof HTMLInputElement && (at.type !== 'range' || d[0])) return; if (i < 0) return go(first(box));
    const A = at.getBoundingClientRect(); let best: HTMLElement | undefined, low = Infinity;
    for (const b of all) { if (b === at) continue; const B = b.getBoundingClientRect(), x = B.x + B.width / 2 - A.x - A.width / 2, y = B.y + B.height / 2 - A.y - A.height / 2, along = x * d[0] + y * d[1], gap = d[0] ? Math.max(0, B.top - A.bottom, A.top - B.bottom) : Math.max(0, B.left - A.right, A.left - B.right), off = Math.abs(d[0] ? y : x); if (along < 4 || d[0] && gap > 0) continue; const s = along + gap * 3 + off * 0.1; if (s < low) { low = s; best = b; } }
    go(best);
  };
  addEventListener('keydown', key, true); if (keys || box.querySelector('[data-first]')) first(box)?.focus({ preventScroll: true }); else box.focus({ preventScroll: true });
}
const first = (box: HTMLElement) => box.querySelector<HTMLElement>('[data-first]') ?? reach(box).find(e => !e.matches('[data-x]')) ?? reach(box)[0];
/** Tocar fuera cierra, solo en las ventanas que lo permiten. */
modal.addEventListener('click', e => { if (e.target === modal) modal.querySelector<HTMLElement>('[data-soft] [data-x]')?.click(); });
// La letra de los títulos llega después del arranque: no pesa en la primera carga ni salta al abrir la primera ventana.
setTimeout(() => void document.fonts.load('600 36px Alegreya', 'Añ'), 3000);

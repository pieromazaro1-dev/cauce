/** Joystick flotante: aparece donde se apoya el dedo, sirve para zurdos y diestros. */
const R = 46;
const stick = document.getElementById('stick')!, knob = stick.firstElementChild as HTMLElement;
const keys = new Set<string>();
let id = -1, ox = 0, oy = 0, vx = 0, vy = 0;
const KEYS: Record<string, [number, number]> = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };

/** Con qué se juega ahora: lo último que se usó, no el tamaño de la pantalla. */
let typing = false;
export const byKeys = () => typing;
/** Cambia al instante entre la barra con teclas y los botones para el dedo. */
function device(keys: boolean) { if (keys === typing) return; typing = keys; document.documentElement.classList.toggle('pc', keys); }
device(matchMedia('(hover: hover) and (pointer: fine)').matches);
const byMouse = (e: PointerEvent) => e.pointerType === 'mouse' && matchMedia('(any-pointer: fine)').matches;
window.addEventListener('pointerdown', e => device(byMouse(e)), true);
window.addEventListener('keydown', e => { if (/^(Key|Arrow|Digit|Space|Enter|Tab|Escape)/.test(e.code)) device(true); }, true);

export function releaseInput() { id = -1; vx = vy = 0; keys.clear(); stick.hidden = true; }
export function bindInput(area: HTMLElement, onFirst: () => void) {
  area.addEventListener('pointerdown', e => {
    if (id !== -1) return;
    // El ratón solo usa menús: con él no sale la palanca.
    onFirst(); if (byMouse(e)) return;
    id = e.pointerId; ox = e.clientX; oy = e.clientY; vx = vy = 0;
    area.setPointerCapture(id); stick.hidden = false; draw();
  });
  area.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    let dx = e.clientX - ox, dy = e.clientY - oy; const d = Math.hypot(dx, dy);
    // Si el dedo se aleja, la base lo sigue: girar siempre cuesta poco recorrido.
    if (d > R) { ox += dx * (1 - R / d); oy += dy * (1 - R / d); dx = e.clientX - ox; dy = e.clientY - oy; }
    vx = dx / R; vy = dy / R;
    const m = Math.hypot(vx, vy); if (m > 0.25) { const k = Math.min(1, m * 1.5) / m; vx *= k; vy *= k; } else vx = vy = 0;
    draw(dx, dy);
  });
  const up = (e: PointerEvent) => { if (e.pointerId === id) { id = -1; vx = vy = 0; stick.hidden = true; } };
  area.addEventListener('pointerup', up); area.addEventListener('pointercancel', up);
  window.addEventListener('keydown', e => { if (KEYS[e.code] && !(e.target instanceof HTMLInputElement)) { onFirst(); keys.add(e.code); e.preventDefault(); } });
  window.addEventListener('keyup', e => keys.delete(e.code));
  window.addEventListener('blur', releaseInput);
}
function draw(dx = 0, dy = 0) { stick.style.transform = `translate(${ox}px,${oy}px)`; knob.style.transform = `translate(${dx}px,${dy}px)`; }
export function readInput(): [number, number] {
  let x = vx, y = vy;
  for (const k of keys) { x += KEYS[k][0]; y += KEYS[k][1]; }
  return [x, y];
}

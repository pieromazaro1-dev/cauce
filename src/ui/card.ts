import { CLASSES } from '../core/hero';
import { renown, title } from '../core/growth';
import { LEGENDS } from '../core/data';
import { legendsFound, trimOf } from '../core/looks';
import type { Profile } from '../core/profile';
import { settings, tx } from './store';
import { L, dialog, el, heroName, on, toast } from './ui';

/** Tarjeta de héroe: se dibuja en el móvil con la figura del juego. Los textos se escriben al momento, en el idioma puesto. */
export async function drawCard(p: Profile, body: string): Promise<HTMLCanvasElement> {
  const W = 1080, H = 1350, c = document.createElement('canvas'), x = c.getContext('2d')!, trim = trimOf(p.hero!.cloth), img = new Image(); c.width = W; c.height = H; img.src = body; await img.decode();
  const sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#3b2f66'); sky.addColorStop(0.55, '#241d38'); sky.addColorStop(1, '#15111f'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
  // Montañas y río del valle, detrás de la figura.
  const hill = (y: number, color: string, k: number) => { x.fillStyle = color; x.beginPath(); x.moveTo(0, H); for (let n = 0; n <= 12; n++) x.lineTo(n * 90, y - Math.abs(Math.sin(n * k)) * 170); x.lineTo(W, H); x.fill(); }; hill(700, '#4a3f78', 1.7); hill(800, '#33294f', 2.3);
  const box = (a: number, b: number, w: number, h: number, r: number, fill: string, line?: string) => { x.beginPath(); x.roundRect(a, b, w, h, r); x.fillStyle = fill; x.fill(); if (line) { x.strokeStyle = line; x.lineWidth = 6; x.stroke(); } };
  x.strokeStyle = trim; x.lineWidth = 12; x.beginPath(); x.roundRect(26, 26, W - 52, H - 52, 44); x.stroke();
  x.save(); x.beginPath(); x.roundRect(90, 170, 440, 560, 34); x.clip(); x.drawImage(img, 90, 170, 440, 560); x.restore(); x.strokeStyle = trim; x.lineWidth = 8; x.beginPath(); x.roundRect(90, 170, 440, 560, 34); x.stroke();
  const serif = 'Iconos, Georgia, serif', sans = 'Iconos, system-ui, "Segoe UI", sans-serif', say = (t: string, a: number, b: number, size: number, color: string, font = sans, most = W - a - 80, bold = '700') => { x.fillStyle = color; for (let s = size; s > 18; s -= 2) { x.font = `${bold} ${s}px ${font}`; if (x.measureText(t).width <= most) break; } x.fillText(t, a, b); };
  say('VALDEHONDO', 90, 125, 54, trim, serif); const n = renown(p), h = p.hero!;
  say(heroName(p), 575, 235, 74, '#ffffff', serif); say(tx(CLASSES[h.cls].name[h.sex]), 575, 290, 38, '#cbbfe6'); say(tx(title(n).name), 575, 375, 42, '#ffc94d', serif);
  const fact = (k: number, a: string, b: string) => { const y = 430 + k * 102; box(575, y, 415, 86, 20, 'rgba(12,9,20,.62)'); say(a, 600, y + 55, 28, '#cbbfe6', sans, 235, '500'); x.textAlign = 'right'; say(b, 965, y + 57, 38, '#ffffff', sans, 140); x.textAlign = 'left'; };
  fact(0, L('Nivel', 'Level'), String(p.level)); fact(1, L('Renombre', 'Renown'), String(n)); fact(2, L('Nombres', 'Names'), `${p.names.length}/5`);
  const kills = Object.values(p.slain).reduce((s, v) => s + (v ?? 0), 0), rows: [string, string][] = [[L('Legendarias', 'Legendaries'), `${legendsFound(p)}/${LEGENDS.length}`], [L('Enemigos vencidos', 'Enemies beaten'), kills.toLocaleString(settings.lang ? 'en' : 'es')], [L('Monedas de una vez', 'Coins in one run'), String(p.records.coins ?? 0)], [L('Expediciones', 'Runs'), String(p.runs)], [L('Pesadilla', 'Nightmare'), p.records.deep ? `${L('piso', 'floor')} ${p.records.deep}` : '—'], [L('Caídas', 'Falls'), String(p.deaths)]];
  rows.forEach(([a, b], k) => { const X = 90 + (k % 2) * 460, Y = 790 + Math.floor(k / 2) * 138; box(X, Y, 440, 118, 24, 'rgba(12,9,20,.72)'); say(b, X + 28, Y + 58, 46, '#ffffff', sans, 390); say(a, X + 28, Y + 96, 28, '#cbbfe6', sans, 390, '500'); });
  say(L('Lo que bajes a buscar, pesa.', 'Whatever you go down for has weight.'), 90, 1270, 34, '#cbbfe6', serif, 900, '400'); return c;
}
export async function cardPanel(p: Profile, body: string) {
  const c = await drawCard(p, body), blob = await new Promise<Blob>(ok => c.toBlob(b => ok(b!), 'image/png')), url = URL.createObjectURL(blob), file = new File([blob], 'valdehondo.png', { type: 'image/png' }), can = matchMedia('(pointer:coarse)').matches && !!navigator.canShare?.({ files: [file] });
  await dialog<void>('', done => {
    const b = el(`<div class="card hcard"><div class="row"><h2>${L('Tu tarjeta', 'Your card')}</h2><button class="x" data-x aria-label="${L('Cerrar', 'Close')}">✕</button></div><img alt="${L('Tarjeta de tu héroe', 'Your hero card')}" src="${url}"><p>${L('Lleva tu apodo y tus marcas. Solo sale de aquí si la compartes tú.', 'It shows your nickname and records. It only leaves here if you share it.')}</p><button class="go" data-s>${can ? L('Compartir', 'Share') : L('Guardar imagen', 'Save image')}</button></div>`);
    on(b, '[data-x]', () => done()); on(b, '[data-s]', async () => { if (can) { try { await navigator.share({ files: [file], title: 'Valdehondo' }); } catch (e) { if ((e as Error).name !== 'AbortError') toast(L('No se pudo compartir.', 'Could not share.')); } return; } const a = document.createElement('a'); a.href = url; a.download = file.name; a.click(); toast(L('Imagen guardada.', 'Image saved.')); }); return b;
  }); URL.revokeObjectURL(url);
}

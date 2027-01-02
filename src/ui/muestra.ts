import { RARITY } from '../core/data';
import { goBack } from './device';
import { $, dialog, el } from './ui';
import { bar, danger, empty, key, main, notice, panel, pill, row, second, sheet, slide, slot, tabs, toggle } from './piezas';
/** Página interna: todas las piezas con todos sus estados. No entra en la versión pública. */
const STATES = ['normal', 'encima', 'foco', 'pulsado', 'activo', 'apagado'] as const;
const all = (name: string, make: (o: { text: string; icon: 'play'; on?: boolean; why?: string }) => string) => `<section data-pieza="${name}"><h3>${name}</h3><div class="seis">${STATES.map(s => `<div data-estado="${s}">${make({ text: 'Seguir jugando', icon: 'play', on: s === 'activo', why: s === 'apagado' ? 'Te faltan 20 monedas' : undefined })}<small>${s}</small></div>`).join('')}</div></section>`;
const box = (name: string, html: string) => `<section data-pieza="${name}"><h3>${name}</h3>${html}</section>`, r = (k: number) => ({ color: RARITY[k].color, sign: RARITY[k].mark });
const body = all('Botón principal', main) + all('Fila de menú', row) + all('Botón secundario', second) + all('Botón de peligro', danger)
  + box('Deslizador', slide({ text: 'Música', icon: 'music', mark: '', value: 7 }) + slide({ text: 'Ambiente', icon: 'air', mark: '', value: 0 }))
  + box('Interruptor', toggle({ text: 'Silenciar todo', icon: 'mute', mark: '', on: false, say: 'no' }) + toggle({ text: 'Silenciar todo', icon: 'mute', mark: '', on: true, say: 'sí' }))
  + box('Pestañas', tabs([{ text: 'Diario', mark: '', on: true }, { text: 'Misiones', mark: '' }, { text: 'Colección', mark: '' }]))
  + box('Hueco de objeto', `<div class="v-slots">${slot({ name: 'Vacío' })}${[0, 1, 2, 3].map(k => slot({ pic: '⚔', name: RARITY[k].name[0], ...r(k) })).join('')}${slot({ pic: '⚔', name: 'Elegido', ...r(1), on: true })}</div>`)
  + box('Ficha', sheet({ pic: '⚔', name: 'Hacha de ejemplo', kind: `${RARITY[2].mark} ${RARITY[2].name[0]}`, color: RARITY[2].color, lines: 'Daño 12 → 15', acts: main({ text: 'Equipar' }) + second({ text: 'Bloquear', icon: 'lock' }) + danger({ text: 'Fundir', icon: 'bin' }) }))
  + box('Barra', bar({ text: 'Peso', value: 18, max: 40 }) + bar({ text: 'Experiencia', value: 62, max: 100, kind: 'xp' }))
  + box('Cápsula de recurso', pill({ icon: '🪙', value: '1.248', name: 'Monedas' }) + ' ' + pill({ icon: '⛏', value: '36', name: 'Hierro' }))
  + box('Aviso breve', notice('Partida guardada', 'good') + notice('No queda espacio para guardar', 'bad') + notice('Está todo en silencio'))
  + box('Ayuda de tecla', key('Esc', 'Volver')) + box('Estado vacío', empty('bag', 'Aún no llevas nada', 'Los cofres y las élites sueltan objetos.'))
  + box('Confirmación', second({ text: 'Abrir confirmación', mark: 'data-ask' })) + box('Letra', '<p>Año, pingüino, ¿qué?, ¡ya! «Cita» 0123456789 · 24 %</p><h2>Señales ÁÉÍÓÚÜÑ 0123</h2>');
document.documentElement.classList.add('pc'); document.head.append(el('<style>html,body{height:auto;overflow:auto;touch-action:auto}#muestra{display:grid;place-items:center;padding:24px}#muestra .win{max-width:1100px}#muestra .v-body{overflow:visible}#muestra section section{display:grid;gap:8px;margin-bottom:16px}.seis{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:12px}.seis small{color:var(--v-soft)}</style>'));
$('#muestra').append(el(panel({ title: 'Piezas', close: 'Cerrar', body })));
// «Encima», «foco» y «pulsado» los pone el navegador: la prueba los fuerza de verdad al hacer las fotos.
$('[data-ask]').addEventListener('click', () => void dialog<boolean>('vh', done => { const b = el(panel({ title: '¿Fundir el hacha?', body: '<p>Te da 12 de hierro. No se puede deshacer.</p>', foot: second({ text: 'Volver', mark: 'data-no data-first' }) + danger({ text: 'Fundir', icon: 'bin', mark: 'data-yes' }) })); $('[data-no]', b).addEventListener('click', () => done(false)); $('[data-yes]', b).addEventListener('click', () => done(true)); return b; }));
addEventListener('keydown', e => { if (e.key === 'Escape') goBack(() => false, () => {}, () => {}); });

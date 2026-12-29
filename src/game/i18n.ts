import type { UpgradeId } from '../core/upgrades';

const es = {
  hintMove: 'Arrastra el dedo para moverte', hintMoveKeys: 'Muévete con WASD o las flechas',
  hintLoop: 'Rodea tierra seca y vuelve al agua', hintEnemy: '¡Bien! Rodea ahora a una criatura seca', hintCut: '¡Te cortaron el río! Vuelve antes al agua',
  goal1: 'Riega la pradera', goal2: 'Riega el bosque', goal3: 'Lleva el río al mar', gate: '¡Puerta abierta! Sigue la flecha',
  choose: 'Elige una mejora', paused: 'Pausa', resume: 'Seguir', restart: 'Empezar de nuevo', again: 'Otra vez',
  won: '¡El río llegó al mar!', lost: 'El río se secó', time: 'Tiempo', biggest: 'Mayor zona florecida', purified: 'Criaturas purificadas', closes: 'Zonas cerradas', best: 'Mejor zona hasta hoy',
  soundOn: 'Sonido: sí', soundOff: 'Sonido: no', language: 'English', lives: 'Gotas de vida', pauseBtn: 'Pausar',
  up: {
    current: ['Corriente', 'Te mueves un 10 % más rápido'], reservoir: ['Embalse', 'Trazos más largos antes de cansarte'],
    shield: ['Burbuja', 'Aguanta un golpe; vuelve si pierdes una gota'], overflow: ['Desborde', 'Lo que cierras florece un poco más allá'],
    mist: ['Niebla', 'Frena a quien se acerca a tu trazo'], thunder: ['Trueno', 'Purificar aturde a las demás criaturas'],
    roots: ['Raíces', 'Tu agua tarda más en secarse'], drop: ['Gota', 'Recuperas una gota de vida'],
  } as Record<UpgradeId, [string, string]>,
};
const en: typeof es = {
  hintMove: 'Drag your finger to move', hintMoveKeys: 'Move with WASD or the arrow keys',
  hintLoop: 'Circle dry land and return to the water', hintEnemy: 'Nice! Now circle a dry creature', hintCut: 'Your river was cut! Return to water sooner',
  goal1: 'Water the meadow', goal2: 'Water the forest', goal3: 'Bring the river to the sea', gate: 'Gate open! Follow the arrow',
  choose: 'Choose an upgrade', paused: 'Paused', resume: 'Resume', restart: 'Start over', again: 'Play again',
  won: 'The river reached the sea!', lost: 'The river ran dry', time: 'Time', biggest: 'Largest area bloomed', purified: 'Creatures purified', closes: 'Areas closed', best: 'Best area so far',
  soundOn: 'Sound: on', soundOff: 'Sound: off', language: 'Español', lives: 'Life drops', pauseBtn: 'Pause',
  up: {
    current: ['Current', 'Move 10% faster'], reservoir: ['Reservoir', 'Longer trails before you tire'],
    shield: ['Bubble', 'Absorbs one hit; returns if you lose a drop'], overflow: ['Overflow', 'Closed areas bloom a little further'],
    mist: ['Mist', 'Slows creatures near your trail'], thunder: ['Thunder', 'Purifying stuns the other creatures'],
    roots: ['Roots', 'Your water takes longer to dry'], drop: ['Drop', 'Recover one life drop'],
  },
};
export const TEXTS = { es, en };
export type Lang = keyof typeof TEXTS;

import type { Tx } from './data';
/** Quién juega: clase, sexo y aspecto. Las figuras se montan con esto en `view/assets.ts`. */
export type ClassId = 'warrior' | 'mage' | 'hunter';
export type Sex = 'm' | 'f';
export interface Hero { cls: ClassId; sex: Sex; name: string; style: number; skin: number; hair: number; cloth: number; hat: boolean }
export const SKINS = ['#ffd9bd', '#f3bd96', '#d99a6c', '#b06f45', '#84502f', '#5a3522'];
export const HAIRS = ['#2b2320', '#6b3f26', '#a8552c', '#e0b064', '#c9c4bd', '#8c2f39', '#4d6fa8'];
export const CLOTHS = ['#b4303c', '#3f66b0', '#2f8f5b', '#7a4fb0', '#d08a2c', '#4a4d5c', /* Los que se ganan: ver looks.ts */ '#ece6d6', '#23202f', '#e3b22e', '#6fd3e6', '#c2386f', '#d6b56a', '#6b1f93', '#35c98a', '#ff7a3c', '#9fe3ea', '#f6d9a8', '#fbf7ff'];
export const STYLES: Record<Sex, Tx[]> = { m: [['Pelo corto', 'Short hair'], ['Barba', 'Beard']], f: [['Melena', 'Long hair'], ['Moño', 'Bun']] };

/** Habilidades que viven en un objeto y se aprenden: ver `memorias.ts`. */
export type MemId = 'rift' | 'hook' | 'howl' | 'chime' | 'wisp' | 'roots' | 'embers' | 'stillhour' | 'tether' | 'disc' | 'fade' | 'flock';
export type SkillId = 'spin' | 'charge' | 'ward' | 'meteor' | 'nova' | 'blink' | 'volley' | 'trap' | 'leap' | MemId;
export const SKILLS: Record<SkillId, { name: Tx; desc: Tx; cd: number }> = {
  spin: { cd: 7, name: ['Giro', 'Spin'], desc: ['Golpea y aturde a todo lo que te rodea.', 'Hits and staggers everything around you.'] },
  charge: { cd: 9, name: ['Embestida', 'Charge'], desc: ['Cruzas la sala arrollando enemigos, sin recibir daño.', 'Rush across the room through enemies, taking no damage.'] },
  ward: { cd: 12, name: ['Muro', 'Bulwark'], desc: ['3 segundos con un 70 % menos de daño, que devuelves.', '3 seconds of 70% less damage, and you strike back.'] },
  meteor: { cd: 7, name: ['Meteoro', 'Meteor'], desc: ['Cae sobre el enemigo cercano y revienta a su alrededor.', 'Crashes on a nearby enemy and blasts around it.'] },
  nova: { cd: 10, name: ['Escarcha', 'Frost'], desc: ['Congela a los enemigos cercanos casi 2 segundos.', 'Freezes nearby enemies for almost 2 seconds.'] },
  blink: { cd: 7, name: ['Paso arcano', 'Arcane step'], desc: ['Apareces más lejos y donde estabas hay una explosión.', 'Reappear further away and leave an explosion behind.'] },
  volley: { cd: 8, name: ['Andanada', 'Volley'], desc: ['Siete saetas en abanico.', 'Seven bolts in a fan.'] },
  trap: { cd: 10, name: ['Trampa', 'Trap'], desc: ['El primero que la pisa la hace estallar y todos quedan aturdidos.', 'The first to step on it sets it off and staggers everyone near.'] },
  leap: { cd: 6, name: ['Salto atrás', 'Leap back'], desc: ['Te alejas de un salto disparando tres saetas.', 'Leap away while firing three bolts.'] },
  rift: { cd: 9, name: ['Quiebratierra', 'Earthbreaker'], desc: ['Una grieta recta rompe escudos y levanta a quien la pisa.', 'A straight rift breaks shields and throws up whoever stands on it.'] },
  hook: { cd: 10, name: ['Gancho', 'Grapple'], desc: ['Arrastras hasta ti a tres enemigos y reciben más daño un momento.', 'Drag three enemies to you; they take more damage for a moment.'] },
  howl: { cd: 14, name: ['Aullido', 'Howl'], desc: ['Los cercanos huyen 2 segundos y tú corres más.', 'Nearby enemies flee for 2 seconds and you run faster.'] },
  chime: { cd: 16, name: ['Campanada', 'Toll'], desc: ['Un tañido detiene a toda la sala 1,5 segundos y corta sus golpes.', 'One toll stops the whole room for 1.5 seconds and cuts their blows short.'] },
  wisp: { cd: 12, name: ['Farol errante', 'Wandering light'], desc: ['Una luz te sigue 6 segundos: quema a quien se acerca y prende antorchas.', 'A light follows you for 6 seconds: it burns whoever comes close and lights torches.'] },
  roots: { cd: 10, name: ['Raíces', 'Roots'], desc: ['Clava al suelo 2,5 segundos a los enemigos de una zona.', 'Pins the enemies in an area to the ground for 2.5 seconds.'] },
  embers: { cd: 11, name: ['Rastro de brasas', 'Ember trail'], desc: ['Durante 3 segundos dejas fuego por donde pasas.', 'For 3 seconds you leave fire wherever you walk.'] },
  stillhour: { cd: 18, name: ['Hora quieta', 'Still hour'], desc: ['Enemigos y golpes se quedan congelados 1,5 segundos. Tú no.', 'Enemies and their blows freeze for 1.5 seconds. You do not.'] },
  tether: { cd: 8, name: ['Cabo tenso', 'Taut line'], desc: ['Te lanza hasta el enemigo o el muro al que apuntas; tu siguiente golpe pega más.', 'Hurls you to the enemy or wall you aim at; your next hits land harder.'] },
  disc: { cd: 9, name: ['Disco de ida y vuelta', 'Returning disc'], desc: ['Golpea al ir y al volver. Si lo recoges, recarga antes.', 'Hits going out and coming back. Catch it to recharge sooner.'] },
  fade: { cd: 13, name: ['Desvanecerse', 'Fade'], desc: ['2,5 segundos sin que te persigan, y más rápido. Muévete para no atacar: el golpe que lo termina es crítico.', '2.5 seconds unseen and faster. Keep moving to hold your fire: the hit that ends it is critical.'] },
  flock: { cd: 15, name: ['Bandada', 'Flock'], desc: ['Unos cuervos distraen a los enemigos y los picotean 3 segundos.', 'Ravens distract enemies and peck at them for 3 seconds.'] },
};
/** La tercera habilidad se aprende a este nivel. Desde entonces se llevan las tres. */
export const THIRD_SKILL = 4;
export const CLASSES: Record<ClassId, { name: Record<Sex, Tx>; desc: Tx; weapon: string; gift: string; hp: number; speed: number; skills: [SkillId, SkillId, SkillId] }> = {
  warrior: { name: { m: ['Guerrero', 'Warrior'], f: ['Guerrera', 'Warrior'] }, desc: ['De cerca. Aguanta y rompe escudos.', 'Close range. Tough, and breaks shields.'], weapon: 'sword', gift: 'axe', hp: 5, speed: 0, skills: ['spin', 'charge', 'ward'] },
  mage: { name: { m: ['Mago', 'Mage'], f: ['Maga', 'Mage'] }, desc: ['A distancia. Explosiones y hielo; poca vida.', 'Ranged. Blasts and frost; low health.'], weapon: 'staff', gift: 'wand', hp: -8, speed: 0, skills: ['meteor', 'nova', 'blink'] },
  hunter: { name: { m: ['Cazador', 'Hunter'], f: ['Cazadora', 'Hunter'] }, desc: ['A distancia. Rápido, con saetas y trampas.', 'Ranged. Quick, with bolts and traps.'], weapon: 'handbow', gift: 'knives', hp: -8, speed: 6, skills: ['volley', 'trap', 'leap'] },
};
/** Ataque básico y pasiva: vienen con la clase desde el primer minuto. */
export type PassiveId = 'grit' | 'surge' | 'quarry';
export const BASIC: Record<ClassId, { name: Tx; desc: Tx }> = {
  warrior: { name: ['Tajo', 'Slash'], desc: ['Golpea de cerca a todo lo que tienes delante. El tercer golpe seguido aturde.', 'Hits everything in front of you. Every third blow staggers.'] },
  mage: { name: ['Descarga', 'Bolt'], desc: ['Dispara energía a distancia. Según el arma estalla, atraviesa o se divide.', 'Fires energy from afar. Depending on the weapon it bursts, pierces or splits.'] },
  hunter: { name: ['Disparo', 'Shot'], desc: ['Tira a distancia sin dejar de moverte. Según el arma atraviesa o lanza varios.', 'Shoots from afar while you move. Depending on the weapon it pierces or fires several.'] },
};
export const PASSIVES: Record<ClassId, { id: PassiveId; name: Tx; desc: Tx }> = {
  warrior: { id: 'grit', name: ['Temple', 'Grit'], desc: ['Recibes un 5 % menos de daño por cada enemigo cercano, hasta un 20 %.', 'Take 5% less damage per nearby enemy, up to 20%.'] },
  mage: { id: 'surge', name: ['Resonancia', 'Resonance'], desc: ['Tras usar una habilidad, tu siguiente ataque básico pega un 50 % más.', 'After using a skill, your next basic attack hits 50% harder.'] },
  hunter: { id: 'quarry', name: ['Rastro', 'On the scent'], desc: ['Al vencer a un enemigo corres un 15 % más durante 3 segundos.', 'Beating an enemy makes you run 15% faster for 3 seconds.'] },
};
export const defaultHero = (cls: ClassId = 'warrior', sex: Sex = 'm'): Hero => ({ cls, sex, name: '', style: 0, skin: 1, hair: sex === 'm' ? 3 : 2, cloth: { warrior: 0, mage: 3, hunter: 2 }[cls], hat: false });
/** El nombre se muestra en pantalla: solo letras, números y separadores sencillos. */
export const NAME_MAX = 14;
const plain = (s: unknown) => String(s ?? '').normalize('NFC').replace(/[^\p{L}\p{N} .'’-]/gu, '').trimStart();
export const cleanName = (s: unknown) => plain(s).slice(0, NAME_MAX);
/** Lo escrito, ya limpio, y qué se ha quitado: un signo que no vale o lo que pasa del límite. */
export const checkName = (s: string): { name: string; bad?: 'sign' | 'long' } => { const name = cleanName(s); return plain(s).length > NAME_MAX ? { name, bad: 'long' } : plain(s) !== s.normalize('NFC').trimStart() ? { name, bad: 'sign' } : { name }; };
export function readHero(h: unknown): Hero | null {
  const o = h as Hero; if (!o || !(o.cls in CLASSES) || !['m', 'f'].includes(o.sex)) return null;
  const n = (v: unknown, max: number) => Number.isInteger(v) && (v as number) >= 0 && (v as number) < max ? v as number : 0;
  return { cls: o.cls, sex: o.sex, name: cleanName(o.name), style: n(o.style, 2), skin: n(o.skin, SKINS.length), hair: n(o.hair, HAIRS.length), cloth: n(o.cloth, CLOTHS.length), hat: !!o.hat };
}

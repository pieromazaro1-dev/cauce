/** Qué toca hacer ahora, dicho una sola vez. De aquí salen la pastilla de arriba, la flecha dorada y los consejos del prólogo. */
import { WEIGHT } from './bags';
import { ENEMIES, type Tx } from './data';
import { COACH, type Step } from './lesson';
import { finds, type News } from './news';
import { BUILD, type Item, type Profile } from './profile';
import { bounty, tracked, type Quest } from './quests';
import type { Room, Usable } from './room';
import { might, withItem } from './sheet';
import { LAST, type RoomType, type ZoneId } from './run';
import { WHO } from './story';
import { knows, learning, type Tutor } from './tutor';

/** De más a menos urgente: lección, decisión y misión. `danger` solo es la lección de esquivar. */
export interface Goal { kind: 'danger' | 'lesson' | 'choice' | 'quest'; text: Tx; /** Botón que toca: late, y el resto se apaga. */ press?: string; /** Lo que señala la flecha. Sin él no hay un único sitio al que ir. */ to?: (u: Usable) => boolean; /** Pantalla del menú donde se cumple: se resalta su botón al abrirlo. */ menu?: News | 'map' }
const ENTER: Record<ZoneId, Tx> = { crypt: ['Entra en la Cripta', 'Enter the Crypt'], forest: ['Entra en el Bosque', 'Enter the Wood'], ruins: ['Entra en las Ruinas', 'Enter the Ruins'], mines: ['Baja a las Minas', 'Go down the Mines'], palace: ['Sube al Palacio', 'Climb to the Palace'] };
const is = (...k: Usable['kind'][]) => (u: Usable) => !u.used && k.includes(u.kind);

function errand(q: Quest): Goal {
  const at = q.at;
  if ('zone' in at) return { kind: 'quest', text: ENTER[at.zone], to: u => (u.kind === 'crypt' || u.kind === 'closed') && (u.ref ?? 'crypt') === at.zone };
  if ('site' in at) { const n = BUILD[at.site].name; return { kind: 'quest', text: [`Reconstruye ${n[0]}`, `Rebuild ${n[1]}`], to: u => u.kind === 'site' && u.ref === at.site }; }
  if (q.id === 'pages') return { kind: 'quest', text: ['Busca páginas tras muros agrietados', 'Find pages behind cracked walls'] };
  const n = WHO[at.who].name.map(t => t.split(',')[0]); return { kind: 'quest', text: [`Habla con ${n[0].replace(/^El /, 'el ')}`, `Talk to ${n[1].replace(/^The /, 'the ')}`], to: u => u.kind === 'npc' && u.ref === at.who };
}
/** La mejor pieza que trajiste y aún no llevas. Mirarla no basta: sigue hasta que te la pones, la vendes o sales sin ella. La primera vez se insiste siempre. */
export function wanted(p: Profile): Item | undefined {
  const f = p.flags, all = finds(p, []).filter(i => p.bag.includes(i)), old = f.leftGear ??= f.newGear ?? 0, at = f.leftGearAt ??= f.newGearAt ?? 0, list = learning(p) && !knows(p, 'equip') ? all : all.filter(i => i.uid > old || (i.need ?? 1) > at);
  return list.length > 1 ? list.map(i => [i, might(withItem(p, i))] as const).reduce((a, b) => b[1] > a[1] ? b : a)[0] : list[0];
}
/** Sale de expedición sin ponérsela: no se vuelve a insistir con lo que deja en casa. */
export function leaveGear(p: Profile) { p.flags.leftGear = p.nextUid - 1; p.flags.leftGearAt = p.level; }
function atHome(p: Profile): Goal {
  if (wanted(p)) return { kind: 'choice', text: ['Equipa lo que trajiste', 'Equip what you brought'], menu: 'gear' };
  const q = tracked(p); if (q) return errand(q);
  return bounty(p) ? { kind: 'quest', text: ['Cumple el encargo de Tomo', 'Fulfil Tomo\'s request'], menu: 'quests' } : { kind: 'quest', text: ['Elige tu próxima expedición', 'Choose your next expedition'], menu: 'map' };
}
const outside = (r: Room): Goal => ({ kind: 'quest', text: REACH[r.region!], to: is('crypt') });
/** Aviso de golpe: va aparte del objetivo, que no se mueve ni cambia por él. En el paso que enseña a esquivar ya lo dice la lección. */
export function warning(r: Room, step?: Step): Tx | undefined {
  const z = step === 'dodge' || r.hero.state === 'dead' || !r.region && (!r.run || r.cleared) ? undefined : r.threat; if (!z) return;
  return z.shape === 'flood' ? ['¡Sube a una tarima!', 'Get on a deck!'] : ['¡Esquiva!', 'Dodge!'];
}
/** «Sala 2 de 6», o el piso de la Pesadilla. */
export const where = (run: { night?: number; depth: number }): Tx => run.night ? [`Pesadilla ${run.night}`, `Nightmare ${run.night}`] : [`Sala ${run.depth + 1} de ${LAST + 1}`, `Room ${run.depth + 1} of ${LAST + 1}`];
const REACH: Record<ZoneId, Tx> = { crypt: ['Llega a la Cripta', 'Reach the Crypt'], forest: ['Llega al Bosque', 'Reach the Wood'], mines: ['Llega a las Minas', 'Reach the Mines'], ruins: ['Llega a las Ruinas', 'Reach the Ruins'], palace: ['Llega al Palacio', 'Reach the Palace'] };
export function goal(p: Profile, r: Room, step?: Step, keys = false, tutor?: Tutor): Goal {
  const run = r.run; if (!run) return r.region ? outside(r) : atHome(p);
  const say = step && step !== 'done' ? keys && COACH[step].k || COACH[step].t : undefined;
  if (step === 'dodge') return { kind: 'danger', text: say!, press: 'dodge' };
  if (say) return { kind: 'lesson', text: say, press: COACH[step as 'load'].press, to: step === 'chest' ? is('chest') : step === 'home' ? is('exit') : undefined };
  const tip = tutor?.room === r ? tutor.say : undefined; if (tip) return { kind: 'lesson', ...tip };
  const boss = r.boss; if (boss && boss.gold > 0) return { kind: 'quest', text: ['Rompe su armadura de monedas', 'Break its coin armour'] };
  if (boss) { const n = ENEMIES[boss.kind].name; return { kind: 'quest', text: [`Vence a ${n[0]}`.replace('a El ', 'al ').replace('a La ', 'a la '), `Defeat ${n[1].replace(/^The /, 'the ')}`] }; }
  const torches = r.lamps.filter(l => l.lit).length; if (torches < r.lamps.length) return { kind: 'quest', text: [`Enciende las antorchas · ${torches} de ${r.lamps.length}`, `Light the torches · ${torches} of ${r.lamps.length}`] };
  if (!r.cleared) { if (run.prologue) return { kind: 'quest', text: ['Sal de la Cripta', 'Get out of the Crypt'] }; const w = where(run); return { kind: 'quest', text: [`${w[0]} · Sobrevive`, `${w[1]} · Survive`] }; }
  const doors = r.uses.filter(is('door')).length, out = r.uses.some(is('exit'));
  if (r.uses.some(is('bag'))) return { kind: 'quest', text: ['Recoge tu bolsa', 'Pick up your bag'], to: is('bag') };
  if (doors && out) return { kind: 'choice', text: ['¿Sigues o vuelves?', 'Press on or go home?'] };
  if (doors > 1) return { kind: 'choice', text: ['Elige una puerta', 'Choose a door'] };
  return doors ? { kind: 'quest', text: ['Cruza la puerta', 'Go through the door'], to: is('door') } : { kind: 'quest', text: ['Vuelve a casa', 'Go home'], to: is('exit') };
}

/** Qué hay tras cada puerta: peligro de 0 a 3, y lo que se saca. */
export const BEHIND: Record<RoomType, [number, Tx]> = {
  combat: [2, ['Un favor', 'A favour']], elite: [3, ['Objeto y favor', 'Item and favour']], treasure: [1, ['Cofres', 'Chests']], shrine: [0, ['Vida o favor', 'Health or favour']], merchant: [0, ['Compras', 'Goods for coins']], story: [0, ['Un encuentro', 'A meeting']],
  dark: [3, ['Cofre de la Penumbra', 'Gloom Chest']], flood: [2, ['Cofre y favor', 'Chest and favour']], sleeper: [2, ['Cofre y favor', 'Chest and favour']], hoard: [3, ['Muchas monedas', 'Lots of coins']], boss: [3, ['Gran botín', 'Great loot']], secret: [0, ['Tesoro', 'Treasure']], village: [0, ['', '']] };
export const RISK: Tx[] = [['Sin peligro', 'No danger'], ['Peligro bajo', 'Low danger'], ['Peligro medio', 'Medium danger'], ['Peligro alto', 'High danger']];
/** Estado de la carga, para la barra: icono y palabra; el color lo pone la barra. */
export const LOADS: { icon: string; name: Tx }[] = [{ icon: '👣', name: ['ligero', 'light'] }, { icon: '⚖', name: ['cargado', 'loaded'] }, { icon: '🪨', name: ['pesado', 'heavy'] }];
/** Lo que cambia de verdad al pasar de un estado a otro. Las cifras salen de las reglas. */
export function loadNote(r: Room): Tx {
  const b = r.burden, slow = Math.round((1 - WEIGHT.walk[b]) * 100), last = r.type === 'boss' || (r.run?.depth ?? 0) >= LAST;
  if (!b) return ['Ligero: corres y esquivas a tope', 'Light: full speed and dodge'];
  if (b === 1) return r.nimble ? ['Cargado: mejor botín y nada te frena', 'Loaded: better loot and nothing slows you'] : [`Cargado: ${slow} % más lento, mejor botín`, `Loaded: ${slow}% slower, better loot`];
  return last ? [`Pesado: ${slow} % más lento, mejor botín`, `Heavy: ${slow}% slower, better loot`] : [`Pesado: ${slow} % más lento. El Cobrador te busca`, `Heavy: ${slow}% slower. The Collector is after you`];
}
/** «Has vencido al Tesorero». */
export const beaten = (k: import('./data').EnemyKind): Tx => { const n = ENEMIES[k].name; return [`Has vencido a ${n[0]}`.replace(' a El ', ' al ').replace(' a La ', ' a la '), `You beat ${n[1].replace(/^The /, 'the ')}`]; };

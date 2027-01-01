/** Qué toca hacer ahora, dicho una sola vez. De aquí salen la pastilla de arriba, la flecha dorada y los consejos del prólogo. */
import { ENEMIES, type Tx } from './data';
import { COACH, type Step } from './lesson';
import { news } from './news';
import { BUILD, type Profile } from './profile';
import { bounty, tracked, type Quest } from './quests';
import type { Room, Usable } from './room';
import { LAST, type ZoneId } from './run';
import { WHO } from './story';

/** De más a menos urgente: peligro, lección, decisión y misión. */
export interface Goal { kind: 'danger' | 'lesson' | 'choice' | 'quest'; text: Tx; /** Lo que señala la flecha. Sin él no hay un único sitio al que ir. */ to?: (u: Usable) => boolean }
const ENTER: Record<ZoneId, Tx> = { crypt: ['Entra en la Cripta', 'Enter the Crypt'], forest: ['Entra en el Bosque', 'Enter the Wood'], ruins: ['Entra en las Ruinas', 'Enter the Ruins'], mines: ['Baja a las Minas', 'Go down the Mines'], palace: ['Sube al Palacio', 'Climb to the Palace'] };
const is = (...k: Usable['kind'][]) => (u: Usable) => !u.used && k.includes(u.kind);

function errand(q: Quest): Goal {
  const at = q.at;
  if ('zone' in at) return { kind: 'quest', text: ENTER[at.zone], to: u => (u.kind === 'crypt' || u.kind === 'closed') && (u.ref ?? 'crypt') === at.zone };
  if ('site' in at) { const n = BUILD[at.site].name; return { kind: 'quest', text: [`Reconstruye ${n[0]}`, `Rebuild ${n[1]}`], to: u => u.kind === 'site' && u.ref === at.site }; }
  if (q.id === 'pages') return { kind: 'quest', text: ['Busca páginas tras muros agrietados', 'Find pages behind cracked walls'] };
  const n = WHO[at.who].name.map(t => t.split(',')[0]); return { kind: 'quest', text: [`Habla con ${n[0].replace(/^El /, 'el ')}`, `Talk to ${n[1].replace(/^The /, 'the ')}`], to: u => u.kind === 'npc' && u.ref === at.who };
}
function atHome(p: Profile): Goal {
  if (news(p).gear) return { kind: 'choice', text: ['Equipa lo que trajiste', 'Equip what you brought'] };
  const q = tracked(p); if (q) return errand(q);
  return { kind: 'quest', text: bounty(p) ? ['Cumple el encargo de Tomo', 'Fulfil Tomo\'s request'] : ['Elige tu próxima expedición', 'Choose your next expedition'] };
}
export function goal(p: Profile, r: Room, step?: Step, keys = false): Goal {
  const run = r.run; if (!run) return atHome(p);
  const say = step && step !== 'done' ? keys && COACH[step].k || COACH[step].t : undefined, risk = r.hero.state === 'dead' ? undefined : r.threat;
  if (step === 'dodge') return { kind: 'danger', text: say! };
  if (risk) return { kind: 'danger', text: risk.shape === 'flood' ? ['¡Sube a una tarima!', 'Get on a deck!'] : ['¡Esquiva!', 'Dodge!'] };
  if (say) return { kind: 'lesson', text: say, to: step === 'chest' ? is('chest') : step === 'home' ? is('exit') : undefined };
  const boss = r.boss; if (boss && boss.gold > 0) return { kind: 'quest', text: ['Rompe su armadura de monedas', 'Break its coin armour'] };
  if (boss) { const n = ENEMIES[boss.kind].name; return { kind: 'quest', text: [`Vence a ${n[0]}`.replace('a El ', 'al ').replace('a La ', 'a la '), `Defeat ${n[1].replace(/^The /, 'the ')}`] }; }
  if (!r.cleared) { if (run.prologue) return { kind: 'quest', text: ['Sal de la Cripta', 'Get out of the Crypt'] }; return { kind: 'quest', text: run.night ? [`Pesadilla ${run.night} · Sobrevive`, `Nightmare ${run.night} · Survive`] : [`Sala ${run.depth + 1} de ${LAST + 1} · Sobrevive`, `Room ${run.depth + 1} of ${LAST + 1} · Survive`] }; }
  const doors = r.uses.filter(is('door')).length, out = r.uses.some(is('exit'));
  if (r.uses.some(is('bag'))) return { kind: 'quest', text: ['Recoge tu bolsa', 'Pick up your bag'], to: is('bag') };
  if (doors && out) return { kind: 'choice', text: ['¿Sigues o vuelves?', 'Press on or go home?'] };
  if (doors > 1) return { kind: 'choice', text: ['Elige una puerta', 'Choose a door'] };
  return doors ? { kind: 'quest', text: ['Cruza la puerta', 'Go through the door'], to: is('door') } : { kind: 'quest', text: ['Vuelve a casa', 'Go home'], to: is('exit') };
}

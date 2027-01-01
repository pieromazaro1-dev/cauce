/** Cuándo merece un punto de aviso cada pantalla: solo si hay algo que no se ha visto todavía. Lo visto se anota en la partida. */
import { masteryPoints } from './growth';
import { classOf, talentOpen, type Item, type Profile } from './profile';
import { QUESTS, questDone } from './quests';
import { better } from './sheet';
import { talentsOf } from './talents';

export type News = 'gear' | 'hero' | 'quests';
/** Puntos de atributo, de maestría y talentos por elegir. */
const points = (p: Profile) => p.points + masteryPoints(p) + talentsOf(classOf(p)).filter(t => talentOpen(p, t)).length;
const ready = (p: Profile) => QUESTS.filter(q => questDone(p, q) || (!q.when || q.when(p)) && q.have(p) >= q.need).length;
/** Comparar cada pieza cuesta; solo se repite si cambia algo que decide cuál es mejor. */
let last = '', best: Item[] = [];
export function finds(p: Profile, found: Item[]) {
  const all = [...p.bag, ...found], key = [p.level, p.points, classOf(p), p.talents.length, Object.values(p.mastery).join(), Object.values(p.gear).map(i => i ? `${i.uid}+${i.plus}` : '').join(), all.map(i => `${i.uid}+${i.plus}`).join()].join('|');
  if (key !== last) { last = key; best = all.filter(i => better(p, i)); } return best;
}

export function news(p: Profile, found: Item[] = []): Record<News, boolean> {
  const f = p.flags, n = points(p), q = ready(p);
  // Gastar puntos baja la marca: el siguiente vuelve a avisar.
  if (n < (f.newHero ?? 0)) f.newHero = n; f.newQuest ??= q;
  return { hero: n > (f.newHero ?? 0), quests: q > f.newQuest, gear: finds(p, found).some(i => i.uid > (f.newGear ?? 0) || (i.need ?? 1) > (f.newGearAt ?? 0)) };
}
export function seen(p: Profile, k: News) {
  const f = p.flags; if (k === 'hero') f.newHero = points(p); else if (k === 'quests') f.newQuest = ready(p); else { f.newGear = p.nextUid - 1; f.newGearAt = p.level; }
}

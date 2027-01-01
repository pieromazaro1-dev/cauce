/** Cómo acaba una expedición: qué se trae, cuánto se ha crecido y qué se abre. La pantalla solo lo enseña. */
import { LOST, type Tx } from './data';
import { BUILD, canBuild, xpNeed, type Building, type Item, type Profile } from './profile';
import { RULES, ZONES, danger, type RunState, type ZoneId } from './run';
import { better } from './sheet';

/** Cómo se salió de casa. Se guarda con la expedición; en las empezadas antes de la 0.26.0 falta, y no se cuenta lo ganado. */
export interface Start { level: number; xp: number; danger: number; zones: ZoneId[] }
export interface Loot { item: Item; better: boolean; /** La mochila estaba llena y se fundió. */ melted?: boolean }
export interface Growth { gain: number; level: number; now: number; from: number; to: number }
export interface Outcome { tone: 'win' | 'home' | 'fall'; title: string; text: string; loot: Loot[]; coins: number; coinsText: string; mats: [icon: string, n: number, name: string][]; grown?: Growth; opens: { icon: string; text: Tx; more?: Tx }[]; notes: string[]; btn: string }

const openZones = (p: Profile) => (Object.keys(ZONES) as ZoneId[]).filter(z => ZONES[z].open(p));
export const startOf = (p: Profile, z: ZoneId = 'crypt'): Start => ({ level: p.level, xp: p.xp, danger: danger(p, z), zones: openZones(p) });
export const affordable = (p: Profile) => (Object.keys(BUILD) as Building[]).filter(b => canBuild(p, b));
/** Experiencia ganada y cómo queda la barra: `from` y `to`, de 0 a 1, dentro del nivel de ahora. */
export function growth(p: Profile, s?: Start): Growth | undefined {
  if (!s || p.level < s.level) return; let gain = p.xp - s.xp; for (let l = s.level; l < p.level; l++) gain += xpNeed(l);
  return { gain: Math.max(0, gain), level: s.level, now: p.level, from: p.level > s.level ? 0 : s.xp / xpNeed(p.level), to: p.xp / xpNeed(p.level) };
}
/** Lo mejor, delante. Hay que llamarlo antes de guardar: después ya no se sabe qué era nuevo. */
export const lootOf = (p: Profile, items: Item[]): Loot[] => items.map(item => ({ item, better: better(p, item) })).sort((a, b) => +b.better - +a.better || b.item.rarity - a.item.rarity);
export const melt = (p: Profile, loot: Loot[]) => { for (const l of loot) l.melted = !p.bag.includes(l.item); };
/** Lo que no estaba al salir: zona, peligro, vecinos y obras que ya se pueden pagar. */
export function opened(p: Profile, r: RunState, could: Building[]): Outcome['opens'] {
  const s = r.from, out: Outcome['opens'] = [], now = danger(p, r.zone);
  const fresh = s ? openZones(p).filter(z => !s.zones.includes(z)).map(z => ZONES[z].name) : [];
  if (fresh.length) out.push({ icon: '🗺', text: [`Se abre${fresh.length > 1 ? 'n' : ''}: ${fresh.map(n => n[0]).join(' y ')}`, `Now open: ${fresh.map(n => n[1]).join(' and ')}`] });
  if (s && now > s.danger) { const rule = RULES.find(x => x.at === now); out.push({ icon: '💀', text: [`Peligro ${now}: mejor botín`, `Danger ${now}: better loot`], more: rule && [`${rule.name[0]}: ${rule.text[0]}`, `${rule.name[1]}: ${rule.text[1]}`] }); }
  for (const n of r.names) { const l = LOST.find(l => l.id === n); if (l) out.push({ icon: '✨', text: [`${l.name} vuelve a la aldea`, `${l.name} returns to the village`] }); }
  const site = affordable(p).find(b => !could.includes(b)); if (site) out.push({ icon: '🔨', text: [`Ya puedes reconstruir ${BUILD[site].name[0]}`, `You can now rebuild ${BUILD[site].name[1]}`], more: BUILD[site].gain });
  return out;
}

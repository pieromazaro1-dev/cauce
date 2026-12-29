import type { ClassId } from './hero';
/** Texto en [español, inglés]. Ningún texto va dentro de imágenes. */
export type Tx = readonly [string, string];
export type Slot = 'weapon' | 'armor' | 'amulet' | 'pack';
export const SLOTS: Slot[] = ['weapon', 'armor', 'amulet', 'pack'];
export type StatId = 'dmg' | 'crit' | 'hp' | 'speed' | 'coins' | 'leech' | 'dodge' | 'skill' | 'armor' | 'carry';

export interface WeaponStyle { dmg: number; range: number; arc: number; dur: number; hitAt: number; cd: number; stagger: boolean; model: string; shield?: string; shot?: Shot }
/** Armas a distancia: cuántos proyectiles salen y qué hacen al dar. */
export interface Shot { look: 'orb' | 'spark' | 'bolt' | 'knife'; speed: number; n: number; spread: number; pierce: number; splash: number }
export interface Base { id: string; slot: Slot; name: Tx; stat?: Partial<Record<StatId, number>>; weapon?: WeaponStyle; legend?: Tx; icon: string; cls?: ClassId }
export const BASES: Base[] = [
  { id: 'sword', cls: 'warrior', slot: 'weapon', icon: '⚔', name: ['Espada y escudo', 'Sword and shield'], weapon: { dmg: 13, range: 2.0, arc: 1.9, dur: 0.42, hitAt: 0.18, cd: 0.1, stagger: false, model: 'sword_1handed', shield: 'shield_square_color' }, stat: { armor: 6 } },
  { id: 'greatsword', cls: 'warrior', slot: 'weapon', icon: '⚔', name: ['Mandoble', 'Greatsword'], weapon: { dmg: 22, range: 2.7, arc: 2.8, dur: 0.78, hitAt: 0.36, cd: 0.16, stagger: true, model: 'sword_2handed_color' } },
  { id: 'axe', cls: 'warrior', slot: 'weapon', icon: '⚒', name: ['Hacha de leñador', 'Woodcutter axe'], weapon: { dmg: 17, range: 2.1, arc: 1.7, dur: 0.56, hitAt: 0.25, cd: 0.1, stagger: false, model: 'axe_1handed', shield: 'shield_round_color' }, stat: { crit: 10 } },
  { id: 'mail', slot: 'armor', icon: '⛨', name: ['Cota remendada', 'Patched mail'], stat: { armor: 8, hp: 10 } },
  { id: 'plate', slot: 'armor', icon: '⛨', name: ['Coraza de guardia', 'Guard plate'], stat: { armor: 16, speed: -4 } },
  { id: 'leather', slot: 'armor', icon: '⛨', name: ['Cuero de viajero', 'Traveller leather'], stat: { armor: 4, speed: 6, dodge: 8 } },
  { id: 'tooth', slot: 'amulet', icon: '◈', name: ['Diente de plata', 'Silver tooth'], stat: { crit: 6 } },
  { id: 'bell', slot: 'amulet', icon: '◈', name: ['Campanilla muda', 'Mute bell'], stat: { skill: 12 } },
  { id: 'ring', slot: 'amulet', icon: '◈', name: ['Anillo prestado', 'Borrowed ring'], stat: { hp: 18 } },
  { id: 'sack', slot: 'pack', icon: '▣', name: ['Saco de grano', 'Grain sack'], stat: { carry: 6 } },
  { id: 'frame', slot: 'pack', icon: '▣', name: ['Armazón de buhonero', 'Pedlar frame'], stat: { carry: 14, speed: -3 } },
  { id: 'satchel', slot: 'pack', icon: '▣', name: ['Zurrón ligero', 'Light satchel'], stat: { carry: 3, speed: 4 } },
  { id: 'staff', cls: 'mage', slot: 'weapon', icon: '⚚', name: ['Bastón de fresno', 'Ash staff'], weapon: { dmg: 15, range: 7, arc: 0, dur: 0.66, hitAt: 0.28, cd: 0.14, stagger: false, model: 'staff', shot: { look: 'orb', speed: 11, n: 1, spread: 0, pierce: 0, splash: 1.7 } }, stat: { skill: 6 } },
  { id: 'wand', cls: 'mage', slot: 'weapon', icon: '⚚', name: ['Varita inquieta', 'Restless wand'], weapon: { dmg: 8.2, range: 6.2, arc: 0, dur: 0.38, hitAt: 0.15, cd: 0.08, stagger: false, model: 'wand', shot: { look: 'spark', speed: 15, n: 1, spread: 0, pierce: 0, splash: 0 } }, stat: { crit: 8 } },
  { id: 'tome', cls: 'mage', slot: 'weapon', icon: '❡', name: ['Grimorio', 'Grimoire'], weapon: { dmg: 5.4, range: 5.4, arc: 0, dur: 0.64, hitAt: 0.28, cd: 0.14, stagger: false, model: 'spellbook_open', shot: { look: 'spark', speed: 11, n: 3, spread: 0.55, pierce: 1, splash: 0 } }, stat: { hp: 12 } },
  { id: 'handbow', cls: 'hunter', slot: 'weapon', icon: '➶', name: ['Ballesta de mano', 'Hand crossbow'], weapon: { dmg: 8.9, range: 6.6, arc: 0, dur: 0.44, hitAt: 0.16, cd: 0.1, stagger: false, model: 'crossbow_1handed', shot: { look: 'bolt', speed: 17, n: 1, spread: 0, pierce: 0, splash: 0 } }, stat: { dodge: 6 } },
  { id: 'arbalest', cls: 'hunter', slot: 'weapon', icon: '➶', name: ['Ballesta pesada', 'Heavy crossbow'], weapon: { dmg: 15.5, range: 7.8, arc: 0, dur: 0.95, hitAt: 0.32, cd: 0.2, stagger: true, model: 'crossbow_2handed', shot: { look: 'bolt', speed: 21, n: 1, spread: 0, pierce: 2, splash: 0 } } },
  { id: 'knives', cls: 'hunter', slot: 'weapon', icon: '†', name: ['Cuchillos', 'Throwing knives'], weapon: { dmg: 4.2, range: 4.6, arc: 0, dur: 0.5, hitAt: 0.2, cd: 0.1, stagger: false, model: 'dagger', shield: 'dagger', shot: { look: 'knife', speed: 14, n: 3, spread: 0.4, pierce: 0, splash: 0 } }, stat: { crit: 8, speed: 3 } },
];
const like = (id: string) => BASES.find(b => b.id === id)!;
/** Legendarias: cambian una regla, no solo un número. */
export const LEGENDS: Base[] = [
  { ...BASES[0], id: 'collector', name: ['El Recaudador', 'The Collector\'s Due'], legend: ['Cada enemigo rematado suelta una moneda más.', 'Every kill drops one more coin.'] },
  { ...BASES[1], id: 'widow', name: ['La Viuda', 'The Widow'], legend: ['Con carga media o pesada, rematar provoca una explosión.', 'With a medium or heavy load, kills explode.'] },
  { ...like('staff'), id: 'comet', name: ['Cometa', 'Comet'], legend: ['Tus orbes estallan en un área mucho mayor.', 'Your orbs burst over a much wider area.'] },
  { ...like('arbalest'), id: 'verdict', name: ['Veredicto', 'Verdict'], legend: ['La saeta los atraviesa a todos y pega más a cada uno.', 'The bolt pierces everyone and hits harder each time.'] },
  { ...BASES[4], id: 'leadheart', name: ['Corazón de plomo', 'Leaden Heart'], legend: ['Con carga pesada recibes un 35 % menos de daño.', 'With a heavy load you take 35% less damage.'] },
  { ...BASES[8], id: 'nameless', name: ['Sin Nombre', 'Nameless'], legend: ['Una vez por expedición, un golpe mortal te quita las monedas y no la vida.', 'Once per run, a killing blow takes your coins instead of your life.'] },
];
export const baseOf = (id: string) => [...BASES, ...LEGENDS].find(b => b.id === id)!;
export const RARITY: { name: Tx; color: string; mark: string }[] = [
  { name: ['Común', 'Common'], color: '#d8d2c4', mark: '●' }, { name: ['Rara', 'Rare'], color: '#6fb7ff', mark: '◆' },
  { name: ['Épica', 'Epic'], color: '#c98bff', mark: '★' }, { name: ['Legendaria', 'Legendary'], color: '#ffb52e', mark: '✦' },
];
export const STATS: Record<StatId, { name: Tx; unit: string; roll: [number, number] }> = {
  dmg: { name: ['Daño', 'Damage'], unit: '%', roll: [5, 14] }, crit: { name: ['Crítico', 'Critical'], unit: '%', roll: [3, 9] },
  hp: { name: ['Vida', 'Health'], unit: '', roll: [8, 22] }, speed: { name: ['Velocidad', 'Speed'], unit: '%', roll: [3, 7] },
  coins: { name: ['Monedas extra', 'Extra coins'], unit: '%', roll: [10, 25] }, leech: { name: ['Vida al rematar', 'Health on kill'], unit: '', roll: [1, 3] },
  dodge: { name: ['Esquiva más rápida', 'Faster dodge'], unit: '%', roll: [6, 14] }, skill: { name: ['Habilidad más rápida', 'Faster skill'], unit: '%', roll: [6, 14] },
  armor: { name: ['Armadura', 'Armour'], unit: '', roll: [2, 7] }, carry: { name: ['Carga', 'Carry'], unit: '', roll: [4, 9] },
};

export type AttrId = 'str' | 'end' | 'cun';
export const ATTRS: Record<AttrId, { name: Tx; desc: Tx }> = {
  str: { name: ['Fuerza', 'Strength'], desc: ['+6 % de daño', '+6% damage'] },
  end: { name: ['Aguante', 'Endurance'], desc: ['+10 de vida y +3 de carga', '+10 health and +3 carry'] },
  cun: { name: ['Astucia', 'Cunning'], desc: ['+2 % de crítico y mejor botín', '+2% critical and better loot'] },
};
export type TalentId = 'ram' | 'vigil' | 'lightfoot' | 'grudge';
export const TALENTS: Record<TalentId, { level: number; name: Tx; desc: Tx }> = {
  ram: { level: 3, name: ['Embate', 'Ram'], desc: ['Esquivar a través de enemigos los golpea y aturde.', 'Dodging through enemies hits and staggers them.'] },
  vigil: { level: 3, name: ['Vigilia', 'Vigil'], desc: ['Bloqueas el primer golpe de cada sala.', 'You block the first hit in every room.'] },
  lightfoot: { level: 6, name: ['Pies ligeros', 'Light feet'], desc: ['La carga media ya no te frena.', 'A medium load no longer slows you.'] },
  grudge: { level: 6, name: ['Rencor', 'Grudge'], desc: ['Tras recibir daño, tu siguiente golpe es crítico.', 'After taking damage, your next hit is critical.'] },
};

export type BoonId = 'ember' | 'tornbag' | 'echo' | 'executioner' | 'greed' | 'shadow' | 'thorns' | 'spark' | 'fortune' | 'whirl';
export const BOONS: Record<BoonId, { name: Tx; desc: Tx; icon: string }> = {
  ember: { icon: '🔥', name: ['Moneda ardiente', 'Burning coin'], desc: ['Tus golpes queman: +25 % de daño. Las monedas que sueltas, también.', 'Your hits burn for +25% damage. Coins you drop burn too.'] },
  tornbag: { icon: '👝', name: ['Bolsa rota', 'Torn bag'], desc: ['+20 de carga, pero al esquivar se te caen 2 monedas.', '+20 carry, but dodging spills 2 coins.'] },
  echo: { icon: '〰', name: ['Eco', 'Echo'], desc: ['Uno de cada tres golpes se repite.', 'Every third strike repeats.'] },
  executioner: { icon: '🩸', name: ['Verdugo', 'Executioner'], desc: ['Rematar te cura 5 de vida.', 'Kills heal 5 health.'] },
  greed: { icon: '👑', name: ['Avaricia', 'Greed'], desc: ['Cuanto más cargas, más dañas: hasta +25 %.', 'The more you carry the harder you hit: up to +25%.'] },
  shadow: { icon: '👣', name: ['Pies de sombra', 'Shadow feet'], desc: ['Tu esquiva ignora el peso, se recarga antes y el golpe siguiente es crítico.', 'Your dodge ignores weight, recharges sooner and makes your next hit critical.'] },
  thorns: { icon: '🌵', name: ['Zarzal', 'Bramble'], desc: ['Quien te golpea recibe 35 de daño, y tú un 12 % menos.', 'Whoever hits you takes 35 damage, and you take 12% less.'] },
  spark: { icon: '⚡', name: ['Chispa', 'Spark'], desc: ['+20 % de crítico, y los críticos saltan a otro enemigo.', '+20% critical, and criticals jump to another enemy.'] },
  fortune: { icon: '🍀', name: ['Buena estrella', 'Good star'], desc: ['+15 % de crítico, críticos más fuertes y más objetos.', '+15% critical, stronger criticals and more items.'] },
  whirl: { icon: '🌀', name: ['Torbellino', 'Whirlwind'], desc: ['Tus habilidades pegan más, llegan más lejos y se recargan antes.', 'Your skills hit harder, reach further and recharge sooner.'] },
};

export type EnemyKind = 'minion' | 'guard' | 'stalker' | 'mage' | 'boss' | 'debt';
export interface EnemyDef { name: Tx; hp: number; dmg: number; speed: number; r: number; xp: number; coins: [number, number]; reach: number; wind: number; rest: number }
export const ENEMIES: Record<EnemyKind, EnemyDef> = {
  minion: { name: ['Peón', 'Thrall'], hp: 38, dmg: 17, speed: 2.7, r: 0.5, xp: 6, coins: [1, 3], reach: 1.7, wind: 0.6, rest: 0.9 },
  guard: { name: ['Guardia', 'Guard'], hp: 84, dmg: 28, speed: 1.9, r: 0.65, xp: 14, coins: [3, 5], reach: 2.1, wind: 0.8, rest: 1.3 },
  stalker: { name: ['Acechador', 'Stalker'], hp: 47, dmg: 22, speed: 3.5, r: 0.5, xp: 10, coins: [2, 4], reach: 5.5, wind: 0.7, rest: 1.6 },
  mage: { name: ['Hechicero', 'Sorcerer'], hp: 49, dmg: 23, speed: 2.0, r: 0.5, xp: 14, coins: [3, 6], reach: 8, wind: 1.0, rest: 1.7 },
  boss: { name: ['El Tesorero', 'The Treasurer'], hp: 1020, dmg: 30, speed: 2.0, r: 1.25, xp: 140, coins: [30, 30], reach: 4, wind: 0.95, rest: 1.1 },
  debt: { name: ['El Cobrador', 'The Debt Collector'], hp: 1e9, dmg: 0, speed: 2.5, r: 0.5, xp: 0, coins: [0, 0], reach: 0, wind: 0, rest: 0 },
};
export type Trait = 'swift' | 'armored' | 'explosive';
export const TRAITS: Record<Trait, Tx> = { swift: ['Veloz', 'Swift'], armored: ['Blindado', 'Armoured'], explosive: ['Explosivo', 'Explosive'] };

/** Nombres que susurran las monedas. */
export const NAMES = ['Gaspar', 'Leonor', 'Tobías', 'Candela', 'Hugo', 'Aurelia', 'Simón', 'Violeta', 'Nicanor', 'Berta', 'Matías', 'Olalla', 'Jacinto', 'Remedios', 'Fermín'];
/** Nombres perdidos de la zona 1: cada uno devuelve un vecino a la aldea. */
export const LOST: { id: string; name: string; memory: Tx }[] = [
  { id: 'marta', name: 'Marta', memory: ['Vendía pan antes del alba. Nadie lo ha probado igual.', 'She sold bread before dawn. None has tasted like it since.'] },
  { id: 'elias', name: 'Elías', memory: ['Tocaba el violín para que las vacas durmieran.', 'He played the fiddle so the cows would sleep.'] },
  { id: 'rosaura', name: 'Rosaura', memory: ['Contó las estrellas dos veces. No salió el mismo número.', 'She counted the stars twice and got two numbers.'] },
  { id: 'bruno', name: 'Bruno', memory: ['Construyó el puente. Nunca se atrevió a cruzarlo.', 'He built the bridge and never dared to cross it.'] },
  { id: 'ines', name: 'Inés', memory: ['Escribía cartas al mar. Una vez, el mar contestó.', 'She wrote letters to the sea. Once, it wrote back.'] },
];

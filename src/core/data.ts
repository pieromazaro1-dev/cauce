import type { ClassId, MemId } from './hero';
/** Texto en [español, inglés]. Ningún texto va dentro de imágenes. */
export type Tx = readonly [string, string];
export type Slot = 'weapon' | 'helm' | 'armor' | 'boots' | 'amulet' | 'pack';
export const SLOTS: Slot[] = ['weapon', 'helm', 'armor', 'boots', 'amulet', 'pack'];
export const SLOT_NAME: Record<Slot, Tx> = { weapon: ['Arma', 'Weapon'], helm: ['Casco', 'Helmet'], armor: ['Armadura', 'Armour'], boots: ['Botas', 'Boots'], amulet: ['Accesorio', 'Accessory'], pack: ['Mochila', 'Pack'] };
export type SetId = 'siege' | 'wolves' | 'stars' | 'frost' | 'dusk' | 'hunt';
export type StatId = 'dmg' | 'crit' | 'hp' | 'speed' | 'coins' | 'leech' | 'dodge' | 'skill' | 'armor' | 'carry';

export interface WeaponStyle { /** Sus golpes pasan por encima de los escudos. */ breaks?: boolean; dmg: number; range: number; arc: number; dur: number; hitAt: number; cd: number; stagger: boolean; model: string; shield?: string; shot?: Shot }
/** Armas a distancia: cuántos proyectiles salen y qué hacen al dar. */
export interface Shot { look: 'orb' | 'spark' | 'bolt' | 'knife'; speed: number; n: number; spread: number; pierce: number; splash: number }
export interface Base { id: string; slot: Slot; name: Tx; stat?: Partial<Record<StatId, number>>; weapon?: WeaponStyle; legend?: Tx; icon: string; cls?: ClassId;
  /** Conjunto al que pertenece. */
  set?: SetId;
  /** Objeto normal del que toma la figura. */
  from?: string;
  /** Habilidad que enseña a quien la lleva. Va aquí y no en lo guardado: así la enseñan también las piezas que la gente ya tiene. */
  memory?: MemId;
  /** Solo se encuentra en esta zona. */
  zone?: 'forest' | 'mines' | 'ruins' | 'palace' }
export const BASES: Base[] = [
  { id: 'sword', cls: 'warrior', slot: 'weapon', icon: '⚔', name: ['Espada y escudo', 'Sword and shield'], weapon: { dmg: 13, range: 2.0, arc: 1.9, dur: 0.42, hitAt: 0.18, cd: 0.1, stagger: false, model: 'sword_1handed', shield: 'shield_square_color' }, stat: { armor: 6 } },
  { id: 'greatsword', cls: 'warrior', slot: 'weapon', icon: '⚔', name: ['Mandoble', 'Greatsword'], weapon: { dmg: 22, range: 2.7, arc: 2.8, dur: 0.78, hitAt: 0.36, cd: 0.16, stagger: true, model: 'sword_2handed_color' } },
  { id: 'axe', cls: 'warrior', slot: 'weapon', icon: '⚒', name: ['Hacha de leñador', 'Woodcutter axe'], weapon: { dmg: 17, range: 2.1, arc: 1.7, dur: 0.56, hitAt: 0.25, cd: 0.1, stagger: false, model: 'axe_1handed', shield: 'shield_round_color' }, stat: { crit: 10 } },
  { id: 'mail', slot: 'armor', icon: '⛨', name: ['Cota remendada', 'Patched mail'], stat: { armor: 8, hp: 10 } },
  { id: 'plate', slot: 'armor', icon: '⛨', name: ['Coraza de guardia', 'Guard plate'], stat: { armor: 16, speed: -4 } },
  { id: 'leather', slot: 'armor', icon: '⛨', name: ['Cuero de viajero', 'Traveller leather'], stat: { armor: 4, speed: 6, dodge: 8 } },
  { id: 'tooth', slot: 'amulet', icon: '◈', name: ['Diente de plata', 'Silver tooth'], stat: { crit: 6 } },
  { id: 'bell', memory: 'chime', slot: 'amulet', icon: '◈', name: ['Campanilla muda', 'Mute bell'], stat: { skill: 12 } },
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
  // Fase 2. Siempre al final: las legendarias se apoyan en el orden y las partidas en el `id`.
  { id: 'greataxe', cls: 'warrior', slot: 'weapon', icon: '⚒', name: ['Hacha de verdugo', 'Headsman axe'], weapon: { dmg: 27, range: 2.4, arc: 1.5, dur: 0.9, hitAt: 0.42, cd: 0.18, stagger: true, model: 'axe_2handed' } },
  { id: 'bonestaff', cls: 'mage', slot: 'weapon', icon: '⚚', name: ['Báculo de hueso', 'Bone staff'], weapon: { dmg: 13.6, range: 7.4, arc: 0, dur: 0.6, hitAt: 0.26, cd: 0.12, stagger: false, model: 'Skeleton_Staff', shot: { look: 'spark', speed: 13, n: 1, spread: 0, pierce: 2, splash: 0 } } },
  { id: 'twins', cls: 'hunter', slot: 'weapon', icon: '➶', name: ['Ballestas gemelas', 'Twin crossbows'], weapon: { dmg: 5.4, range: 5.2, arc: 0, dur: 0.46, hitAt: 0.16, cd: 0.1, stagger: false, model: 'crossbow_1handed', shield: 'crossbow_1handed', shot: { look: 'bolt', speed: 17, n: 2, spread: 0.22, pierce: 0, splash: 0 } } },
  { id: 'siege', set: 'siege', cls: 'warrior', slot: 'armor', icon: '⛨', name: ['Coraza de asedio', 'Siege plate'], stat: { armor: 20, hp: 8, speed: -7 } },
  { id: 'wolf', memory: 'howl', set: 'wolves', cls: 'warrior', slot: 'armor', icon: '⛨', name: ['Piel de lobo', 'Wolf pelt'], stat: { armor: 7, dmg: 8, hp: 6 } },
  { id: 'gilded', cls: 'warrior', slot: 'armor', icon: '⛨', name: ['Arnés dorado', 'Gilded harness'], stat: { armor: 10, skill: 10, crit: 3 } },
  { id: 'stargown', set: 'stars', cls: 'mage', slot: 'armor', icon: '⛨', name: ['Toga estelar', 'Star gown'], stat: { armor: 3, skill: 14, hp: 6 } },
  { id: 'frostmantle', set: 'frost', cls: 'mage', slot: 'armor', icon: '⛨', name: ['Manto de escarcha', 'Frost mantle'], stat: { armor: 13, hp: 8 } },
  { id: 'emberrobe', memory: 'embers', cls: 'mage', slot: 'armor', icon: '⛨', name: ['Túnica de brasas', 'Ember robe'], stat: { armor: 4, dmg: 10 } },
  { id: 'shade', memory: 'fade', set: 'dusk', cls: 'hunter', slot: 'armor', icon: '⛨', name: ['Capa de sombra', 'Shade cloak'], stat: { armor: 5, dodge: 14, speed: 4 } },
  { id: 'scales', cls: 'hunter', slot: 'armor', icon: '⛨', name: ['Coselete de escamas', 'Scale vest'], stat: { armor: 13, hp: 8 } },
  { id: 'scout', set: 'hunt', cls: 'hunter', slot: 'armor', icon: '⛨', name: ['Arreos de batidor', 'Scout rig'], stat: { armor: 5, crit: 8, carry: 4 } },
  { id: 'pierced', slot: 'amulet', icon: '◈', name: ['Moneda agujereada', 'Pierced coin'], stat: { coins: 18 } },
  { id: 'claw', memory: 'flock', slot: 'amulet', icon: '◈', name: ['Garra de cuervo', 'Raven claw'], stat: { leech: 2 } },
  { id: 'feather', slot: 'amulet', icon: '◈', name: ['Pluma de lechuza', 'Owl feather'], stat: { dodge: 10, speed: 3 } },
  // Fase 4: solo salen en las Minas Ahogadas.
  { id: 'pick', memory: 'rift', zone: 'mines', cls: 'warrior', slot: 'weapon', icon: '⛏', name: ['Pico de veta', 'Vein pick'], weapon: { dmg: 18, range: 2.2, arc: 1.5, dur: 0.6, hitAt: 0.27, cd: 0.1, stagger: false, breaks: true, model: '~pick' }, stat: { hp: 10 } },
  { id: 'lantern', memory: 'wisp', zone: 'mines', cls: 'mage', slot: 'weapon', icon: '⚚', name: ['Farol de mina', 'Mine lantern'], weapon: { dmg: 12.4, range: 6, arc: 0, dur: 0.5, hitAt: 0.2, cd: 0.1, stagger: false, model: '~lantern', shot: { look: 'orb', speed: 12, n: 1, spread: 0, pierce: 0, splash: 1.3 } }, stat: { skill: 6 } },
  { id: 'harpoon', memory: 'tether', zone: 'mines', cls: 'hunter', slot: 'weapon', icon: '➶', name: ['Arpón de pozo', 'Pit harpoon'], weapon: { dmg: 12.4, range: 6.2, arc: 0, dur: 0.76, hitAt: 0.27, cd: 0.14, stagger: true, model: '~harpoon', shot: { look: 'bolt', speed: 18, n: 1, spread: 0, pierce: 1, splash: 0 } }, stat: { hp: 8 } },
  // Fase 5: solo salen en el Palacio.
  { id: 'halberd', memory: 'hook', zone: 'palace', cls: 'warrior', slot: 'weapon', icon: '⚔', name: ['Alabarda de corte', 'Court halberd'], weapon: { dmg: 21, range: 3.1, arc: 2.2, dur: 0.76, hitAt: 0.34, cd: 0.14, stagger: true, model: '~halberd' } },
  { id: 'scepter', zone: 'palace', cls: 'mage', slot: 'weapon', icon: '⚚', name: ['Cetro sin dueño', 'Unowned scepter'], weapon: { dmg: 6.7, range: 6.8, arc: 0, dur: 0.54, hitAt: 0.22, cd: 0.1, stagger: false, model: '~scepter', shot: { look: 'spark', speed: 14, n: 2, spread: 0.24, pierce: 1, splash: 0 } }, stat: { crit: 6 } },
  { id: 'fangs', zone: 'palace', cls: 'hunter', slot: 'weapon', icon: '†', name: ['Colmillos de corte', 'Court fangs'], weapon: { dmg: 5.9, range: 5.6, arc: 0, dur: 0.48, hitAt: 0.18, cd: 0.1, stagger: false, model: '~fang', shield: '~fang', shot: { look: 'knife', speed: 16, n: 2, spread: 0.16, pierce: 1, splash: 0 } }, stat: { speed: 4 } },
  // Fase 7: solo salen en el Bosque o en las Ruinas.
  { id: 'thornblade', zone: 'forest', cls: 'warrior', slot: 'weapon', icon: '⚔', name: ['Podadera', 'Billhook'], weapon: { dmg: 15.5, range: 2.4, arc: 2.6, dur: 0.54, hitAt: 0.24, cd: 0.1, stagger: false, model: '~billhook' }, stat: { leech: 1 } },
  { id: 'rootstaff', memory: 'roots', zone: 'forest', cls: 'mage', slot: 'weapon', icon: '⚚', name: ['Vara viva', 'Living rod'], weapon: { dmg: 10.2, range: 6.6, arc: 0, dur: 0.56, hitAt: 0.24, cd: 0.1, stagger: false, model: '~rod', shot: { look: 'spark', speed: 13, n: 2, spread: 0.16, pierce: 0, splash: 0 } }, stat: { hp: 10 } },
  { id: 'thornbow', zone: 'forest', cls: 'hunter', slot: 'weapon', icon: '†', name: ['Púas de zarza', 'Bramble quills'], weapon: { dmg: 6.6, range: 5.4, arc: 0, dur: 0.46, hitAt: 0.18, cd: 0.1, stagger: false, model: '~quill', shield: '~quill', shot: { look: 'knife', speed: 16, n: 2, spread: 0.2, pierce: 1, splash: 0 } }, stat: { leech: 1 } },
  { id: 'chisel', zone: 'ruins', cls: 'warrior', slot: 'weapon', icon: '⚒', name: ['Mazo de cantero', 'Mason maul'], weapon: { dmg: 25, range: 2.4, arc: 2, dur: 0.86, hitAt: 0.4, cd: 0.16, stagger: true, breaks: true, model: '~maul' }, stat: { armor: 4 } },
  { id: 'sundial', memory: 'stillhour', zone: 'ruins', cls: 'mage', slot: 'weapon', icon: '⚚', name: ['Gnomon', 'Gnomon'], weapon: { dmg: 13, range: 7.8, arc: 0, dur: 0.62, hitAt: 0.28, cd: 0.12, stagger: false, model: '~gnomon', shot: { look: 'spark', speed: 18, n: 1, spread: 0, pierce: 4, splash: 0 } }, stat: { crit: 5 } },
  { id: 'chakram', memory: 'disc', zone: 'ruins', cls: 'hunter', slot: 'weapon', icon: '†', name: ['Discos de bronce', 'Bronze discs'], weapon: { dmg: 10.6, range: 6, arc: 0, dur: 0.6, hitAt: 0.22, cd: 0.12, stagger: false, model: '~disc', shield: '~disc', shot: { look: 'knife', speed: 15, n: 1, spread: 0, pierce: 3, splash: 0 } }, stat: { speed: 3 } },
  // Fase 6: cascos, botas y piezas de conjunto.
  { id: 'hood', slot: 'helm', icon: '♛', name: ['Capucha de lana', 'Wool hood'], stat: { armor: 2 } },
  { id: 'cask', slot: 'helm', icon: '♛', name: ['Casco de guardia', 'Guard helmet'], stat: { armor: 7, speed: -1 } },
  { id: 'band', slot: 'helm', icon: '♛', name: ['Cinta de viajero', 'Traveller band'], stat: { crit: 4, speed: 2 } },
  { id: 'wraps', slot: 'boots', icon: '♞', name: ['Botas gastadas', 'Worn boots'], stat: { speed: 1 } },
  { id: 'greaves', slot: 'boots', icon: '♞', name: ['Grebas de guardia', 'Guard greaves'], stat: { armor: 6 } },
  { id: 'striders', slot: 'boots', icon: '♞', name: ['Botas de viajero', 'Traveller boots'], stat: { speed: 5 } },
  { id: 'siegehelm', cls: 'warrior', set: 'siege', slot: 'helm', icon: '♛', name: ['Yelmo de asedio', 'Siege helm'], stat: { armor: 8, hp: 6 } },
  { id: 'siegeboots', cls: 'warrior', set: 'siege', slot: 'boots', icon: '♞', name: ['Escarpes de asedio', 'Siege sabatons'], stat: { armor: 7 } },
  { id: 'siegeseal', cls: 'warrior', set: 'siege', slot: 'amulet', icon: '◈', name: ['Sello de asedio', 'Siege seal'], stat: { armor: 5, hp: 8 } },
  { id: 'wolfhelm', cls: 'warrior', set: 'wolves', slot: 'helm', icon: '♛', name: ['Cabeza de lobo', 'Wolf head'], stat: { dmg: 4, armor: 3 } },
  { id: 'wolfboots', cls: 'warrior', set: 'wolves', slot: 'boots', icon: '♞', name: ['Botas de piel', 'Fur boots'], stat: { speed: 4, armor: 2 } },
  { id: 'wolffang', cls: 'warrior', set: 'wolves', slot: 'amulet', icon: '◈', name: ['Colmillo de manada', 'Pack fang'], stat: { dmg: 5 } },
  { id: 'starhelm', cls: 'mage', set: 'stars', slot: 'helm', icon: '♛', name: ['Diadema estelar', 'Star circlet'], stat: { skill: 6 } },
  { id: 'starboots', cls: 'mage', set: 'stars', slot: 'boots', icon: '♞', name: ['Zapatos de noche', 'Night slippers'], stat: { speed: 3, skill: 3 } },
  { id: 'starcharm', cls: 'mage', set: 'stars', slot: 'amulet', icon: '◈', name: ['Astrolabio', 'Astrolabe'], stat: { skill: 8, crit: 3 } },
  { id: 'frosthelm', cls: 'mage', set: 'frost', slot: 'helm', icon: '♛', name: ['Corona de escarcha', 'Frost crown'], stat: { armor: 5, hp: 6 } },
  { id: 'frostboots', cls: 'mage', set: 'frost', slot: 'boots', icon: '♞', name: ['Botas de nieve', 'Snow boots'], stat: { armor: 4, dodge: 5 } },
  { id: 'frostcharm', cls: 'mage', set: 'frost', slot: 'amulet', icon: '◈', name: ['Copo eterno', 'Everlasting flake'], stat: { hp: 14 } },
  { id: 'duskhelm', cls: 'hunter', set: 'dusk', slot: 'helm', icon: '♛', name: ['Embozo de sombra', 'Shade cowl'], stat: { dodge: 6, armor: 2 } },
  { id: 'duskboots', cls: 'hunter', set: 'dusk', slot: 'boots', icon: '♞', name: ['Pasos callados', 'Quiet steps'], stat: { speed: 5 } },
  { id: 'duskcharm', cls: 'hunter', set: 'dusk', slot: 'amulet', icon: '◈', name: ['Luna menguante', 'Waning moon'], stat: { dodge: 8 } },
  { id: 'hunthelm', cls: 'hunter', set: 'hunt', slot: 'helm', icon: '♛', name: ['Gorro de batidor', 'Scout cap'], stat: { crit: 5 } },
  { id: 'huntboots', cls: 'hunter', set: 'hunt', slot: 'boots', icon: '♞', name: ['Botas de monte', 'Trail boots'], stat: { speed: 3, carry: 3 } },
  { id: 'huntcharm', cls: 'hunter', set: 'hunt', slot: 'amulet', icon: '◈', name: ['Brújula de cuerno', 'Horn compass'], stat: { crit: 5, carry: 3 } },
];
const like = (id: string) => BASES.find(b => b.id === id)!;
/** Legendarias: cambian una regla, no solo un número. */
export const LEGENDS: Base[] = [
  { ...BASES[0], from: 'sword', id: 'collector', name: ['El Recaudador', 'The Collector\'s Due'], legend: ['Cada enemigo rematado suelta una moneda más.', 'Every kill drops one more coin.'] },
  { ...BASES[1], from: 'greatsword', id: 'widow', name: ['La Viuda', 'The Widow'], legend: ['Con carga media o pesada, rematar provoca una explosión.', 'With a medium or heavy load, kills explode.'] },
  { ...like('staff'), from: 'staff', id: 'comet', name: ['Cometa', 'Comet'], legend: ['Tus orbes estallan en un área mucho mayor.', 'Your orbs burst over a much wider area.'] },
  { ...like('arbalest'), from: 'arbalest', id: 'verdict', name: ['Veredicto', 'Verdict'], legend: ['La saeta los atraviesa a todos y pega más a cada uno.', 'The bolt pierces everyone and hits harder each time.'] },
  { ...BASES[4], from: 'plate', id: 'leadheart', name: ['Corazón de plomo', 'Leaden Heart'], legend: ['Con carga pesada recibes un 35 % menos de daño.', 'With a heavy load you take 35% less damage.'] },
  { ...BASES[8], from: 'ring', id: 'nameless', name: ['Sin Nombre', 'Nameless'], legend: ['Una vez por expedición, un golpe mortal te quita las monedas y no la vida.', 'Once per run, a killing blow takes your coins instead of your life.'] },
  { ...like('greataxe'), from: 'greataxe', id: 'headsman', name: ['Última palabra', 'Last Word'], legend: ['Pegas un 50 % más a quien tiene menos de media vida.', 'Hit 50% harder against anyone below half health.'] },
  { ...like('gilded'), from: 'gilded', id: 'oath', name: ['Juramento', 'Oath'], legend: ['Usar una habilidad te cura 5 de vida.', 'Using a skill heals you for 5.'] },
  { ...like('frostmantle'), from: 'frostmantle', id: 'lastwinter', name: ['Último invierno', 'Last Winter'], legend: ['Al recibir un golpe, congelas a los cercanos. Una vez cada 6 segundos.', 'When you are hit, nearby enemies freeze. Once every 6 seconds.'] },
  { ...like('shade'), from: 'shade', id: 'moonless', name: ['Manto sin luna', 'Moonless Cloak'], legend: ['Tras esquivar, tu siguiente golpe es crítico.', 'After a dodge, your next hit is critical.'] },
  { ...like('satchel'), from: 'satchel', id: 'bottomless', name: ['Zurrón sin fondo', 'Bottomless Satchel'], legend: ['La carga media no te frena.', 'A medium load does not slow you.'] },
  { ...like('bell'), from: 'bell', id: 'splitbell', name: ['Campana partida', 'Split Bell'], legend: ['Entras en cada sala con 15 más de carga de definitiva.', 'You enter every room with 15 more ultimate charge.'] },
  { ...like('ring'), from: 'ring', zone: 'mines', id: 'undertow', name: ['Resaca', 'Undertow'], legend: ['Pegas un 8 % más. Con los pies en el agua, un 30 %, y no te frena.', 'Hit 8% harder. With your feet in water, 30%, and it does not slow you.'] },
  { ...like('frame'), from: 'frame', zone: 'mines', id: 'shortfuse', name: ['Mecha corta', 'Short Fuse'], legend: ['Al esquivar dejas una carga que estalla.', 'Dodging leaves a charge that blows up.'] },
  { ...like('mail'), from: 'mail', zone: 'mines', id: 'lastlight', name: ['Última luz', 'Last Light'], legend: ['Cada diez golpes, un destello aturde a los cercanos.', 'Every ten hits, a flash stuns nearby enemies.'] },
  { ...like('ring'), from: 'ring', zone: 'forest', id: 'evergreen', name: ['Hoja perenne', 'Evergreen'], legend: ['Al limpiar una sala recuperas un 12 % de tu vida.', 'Clearing a room heals 12% of your health.'] },
  { ...like('leather'), from: 'leather', zone: 'forest', id: 'briarheart', name: ['Corazón de zarza', 'Briarheart'], legend: ['Las zarzas no te frenan ni te hieren, y quien te golpea recibe la mitad de tu daño.', 'Brambles neither slow nor hurt you, and whoever hits you takes half your damage.'] },
  { ...like('tooth'), from: 'tooth', zone: 'ruins', id: 'sundisc', name: ['Disco solar', 'Sun Disc'], legend: ['Cada diez golpes lanzas un rayo que lo atraviesa todo.', 'Every ten hits you cast a ray that pierces everything.'] },
  { ...like('cask'), from: 'cask', zone: 'ruins', id: 'stoneface', name: ['Cara de piedra', 'Stoneface'], legend: ['Si llevas casi un segundo sin moverte, recibes un 40 % menos de daño.', 'After almost a second standing still, you take 40% less damage.'] },
  { ...like('satchel'), from: 'satchel', zone: 'palace', id: 'paidoff', name: ['Deuda saldada', 'Paid in Full'], legend: ['Cada 10 monedas que llevas, un 4 % más de daño. Hasta un 20 %.', 'Every 10 coins you carry add 4% damage. Up to 20%.'] },
  { ...like('claw'), from: 'claw', zone: 'palace', id: 'kingsbane', name: ['Azote de reyes', 'Kingsbane'], legend: ['Pegas un 20 % más a jefes y élites.', 'Hit bosses and elites 20% harder.'] },
  { ...like('pierced'), from: 'pierced', zone: 'palace', id: 'ownname', name: ['Nombre propio', 'A Name of One\'s Own'], legend: ['Empiezas cada expedición con un favor.', 'You start every run with a favour.'] },
  { ...like('cask'), from: 'cask', id: 'highbrow', name: ['Frente alta', 'Head Held High'], legend: ['Con más del 80 % de vida pegas un 15 % más.', 'Above 80% health you hit 15% harder.'] },
  { ...like('striders'), from: 'striders', id: 'longroad', name: ['Camino largo', 'The Long Road'], legend: ['Tras esquivar corres un 25 % más durante 2 segundos.', 'After a dodge you run 25% faster for 2 seconds.'] },
];
/** Conjuntos: cuatro piezas (casco, armadura, botas y accesorio). Con dos ya dan algo; con las cuatro cambian cómo se juega. */
export const SETS: Record<SetId, { name: Tx; stat: Partial<Record<StatId, number>>; two: Tx; four: Tx }> = {
  siege: { name: ['Asedio', 'Siege'], stat: { armor: 10 }, two: ['+10 de defensa', '+10 defence'], four: ['Quien te golpea recibe el 80 % de tu daño.', 'Whoever hits you takes 80% of your damage.'] },
  wolves: { name: ['Manada', 'The Pack'], stat: { dmg: 8 }, two: ['+8 % de daño', '+8% damage'], four: ['Vencer a un enemigo te da un 15 % más de daño y velocidad durante 3 segundos.', 'Beating an enemy gives you 15% more damage and speed for 3 seconds.'] },
  stars: { name: ['Firmamento', 'Firmament'], stat: { skill: 10 }, two: ['Habilidades un 10 % más rápidas', 'Skills 10% faster'], four: ['Cada habilidad hace caer una estrella sobre el enemigo más cercano.', 'Every skill drops a star on the nearest enemy.'] },
  frost: { name: ['Ventisca', 'Blizzard'], stat: { hp: 20 }, two: ['+20 de vida', '+20 health'], four: ['Pegas un 30 % más a los enemigos congelados o aturdidos.', 'Hit frozen or staggered enemies 30% harder.'] },
  dusk: { name: ['Crepúsculo', 'Dusk'], stat: { dodge: 10 }, two: ['Esquiva un 10 % más rápida', 'Dodge 10% faster'], four: ['Durante 2 segundos tras esquivar, pegas un 30 % más.', 'For 2 seconds after a dodge, you hit 30% harder.'] },
  hunt: { name: ['Batida', 'The Hunt'], stat: { crit: 6 }, two: ['+6 % de crítico', '+6% critical'], four: ['Cada crítico adelanta tus habilidades 0,4 segundos.', 'Every critical recharges your skills by 0.4 seconds.'] },
};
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
  armor: { name: ['Defensa', 'Defence'], unit: '', roll: [2, 7] }, carry: { name: ['Carga', 'Carry'], unit: '', roll: [4, 9] },
};

export type AttrId = 'str' | 'int' | 'agi' | 'end' | 'cun';
export const ATTRS: Record<AttrId, { name: Tx; desc: Tx }> = {
  str: { name: ['Fuerza', 'Strength'], desc: ['Guerrero: +6 % de daño. Todos: +1 de defensa y de peso', 'Warrior: +6% damage. Everyone: +1 defence and weight'] },
  int: { name: ['Inteligencia', 'Intellect'], desc: ['Mago: +6 % de daño. Todos: habilidades y definitiva antes', 'Mage: +6% damage. Everyone: sooner skills and ultimate'] },
  agi: { name: ['Agilidad', 'Agility'], desc: ['Cazador: +6 % de daño. Todos: velocidad y esquiva antes', 'Hunter: +6% damage. Everyone: speed and sooner dodge'] },
  end: { name: ['Aguante', 'Endurance'], desc: ['+10 de vida y +3 de peso', '+10 health and +3 weight'] },
  cun: { name: ['Astucia', 'Cunning'], desc: ['+2 % de crítico, críticos más fuertes y mejor botín', '+2% critical, stronger criticals and better loot'] },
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

export type EnemyKind = 'minion' | 'guard' | 'stalker' | 'mage' | 'boss' | 'debt' | 'archer' | 'ringer' | 'digger' | 'mimic' | 'colossus' | 'bell' | 'miner' | 'drowned' | 'snuffer' | 'foreman' | 'halberdier' | 'herald' | 'thief' | 'king' | 'wolf' | 'sprout' | 'spitter' | 'stag' | 'matron' | 'scarab' | 'statue' | 'seer' | 'discus' | 'archivist';
export const isBoss = (k: EnemyKind) => k === 'boss' || k === 'bell' || k === 'foreman' || k === 'king' || k === 'matron' || k === 'archivist';
export interface EnemyDef { name: Tx; hp: number; dmg: number; speed: number; r: number; xp: number; coins: [number, number]; reach: number; wind: number; rest: number }
/** Consejos del bestiario: se leen tras el primer encuentro. */
export const TIPS: Partial<Record<EnemyKind, Tx>> = {
  minion: ['Va en grupo. Un barrido vale por tres golpes.', 'Comes in groups. One sweep is worth three hits.'],
  guard: ['Su escudo para los golpes de frente. Rodéalo o espera a que ataque.', 'His shield stops frontal blows. Go around or wait for his swing.'],
  stalker: ['Salta sobre ti. Esquiva cuando veas el círculo.', 'Leaps at you. Dodge when you see the circle.'],
  mage: ['Quema el suelo y llama a otros. Ve a por él.', 'Burns the ground and calls others. Go for him.'],
  archer: ['Dispara en línea recta. Ponte tras una columna.', 'Shoots in a straight line. Hide behind a pillar.'],
  ringer: ['Mientras suena su campana, los demás reciben menos daño. Primero él.', 'While his bell rings, the others take less damage. Him first.'],
  digger: ['Levanta a los caídos. Cualquier golpe lo interrumpe.', 'Raises the fallen. Any hit interrupts him.'],
  mimic: ['Un cofre que se mueve no es un cofre.', 'A chest that twitches is no chest.'],
  colossus: ['Lento y enorme. Tras su golpe queda expuesto.', 'Slow and huge. After his blow he is exposed.'],
  boss: ['Rompe su armadura de monedas. La vuelve a fundir al final.', 'Break his coin armour. He casts it again near the end.'],
  miner: ['Deja cargas que estallan, también contra los suyos. El agua apaga la mecha.', 'Leaves charges that blow up, his own side included. Water kills the fuse.'],
  drowned: ['En el agua es rápido y sale de ella. En seco se arrastra: espéralo sobre una tarima.', 'Fast in water, and rises from it. On dry ground he drags: wait for him on a deck.'],
  snuffer: ['Apaga la luz de la sala. Golpéalo mientras sopla, o véncelo para recuperarla.', 'Puts out the room\'s light. Hit him while he blows, or beat him to get it back.'],
  foreman: ['Cuando abra las compuertas, súbete a una tarima. Luego buscará romperla.', 'When he opens the gates, climb a deck. Then he will try to break it.'],
  halberdier: ['Su barrido llega lejos, pero no de cerca: pégate a él.', 'His sweep reaches far, but not close: hug him.'],
  herald: ['Nombra a otro y lo vuelve intocable. Sigue el hilo de luz y calla al Heraldo.', 'Names another and makes them untouchable. Follow the thread of light and silence him.'],
  thief: ['Si te toca, se lleva un favor. Atrápalo y lo recuperas.', 'If he touches you, he takes a favour. Catch him to get it back.'],
  king: ['Cobra según lo que cargas. Baja con pocas monedas, y calla a sus Heraldos.', 'He charges by what you carry. Come with few coins, and silence his Heralds.'],
  wolf: ['Te rodea y salta uno cada vez. Tras el salto queda de espaldas.', 'They circle and leap one at a time. After the leap, its back is to you.'],
  sprout: ['Débil, pero donde cae crecen zarzas. Elige dónde vencerlo.', 'Weak, but brambles grow where it falls. Choose where to beat it.'],
  spitter: ['Escupe semillas que dejan zarzas. Si te acercas se entierra: córtale el paso al salir.', 'Spits seeds that leave brambles. Get close and it burrows: meet it where it comes up.'],
  stag: ['Embiste en línea recta. Ponte delante de un tronco y apártate: se quedará aturdido.', 'Charges in a straight line. Stand before a trunk and step aside: he will be stunned.'],
  matron: ['Corta sus zarzas antes de acercarte. Cuando se arranque del suelo, guarda la distancia.', 'Cut her brambles before you close in. When she tears free of the ground, keep your distance.'],
  scarab: ['Rueda y rebota en los muros. Al parar queda panza arriba: pégale entonces.', 'Rolls and bounces off walls. When it stops it lies on its back: hit it then.'],
  statue: ['Mientras lo miras es piedra. No le des la espalda.', 'While you look at it, it is stone. Do not turn your back.'],
  seer: ['Al golpearla se desvanece y deja un estallido. Apártate y búscala de nuevo.', 'Hit her and she vanishes, leaving a blast. Step away and find her again.'],
  discus: ['Su disco va y vuelve por la misma línea. No regreses a ella demasiado pronto.', 'His disc goes out and comes back along the same line. Do not step back too soon.'],
  archivist: ['Cuando gire el sol del obelisco, ponte tras una columna. Al final derribará dos.', 'When the obelisk\'s sun turns, get behind a column. Near the end he will topple two.'],
  bell: ['Sus anillos dejan hueco: muévete hacia donde ya sonó. Si llama a un Campanero, ve a por él.', 'Her rings leave a gap: step where it already tolled. If she calls a Ringer, go for him.'],
};
export const ENEMIES: Record<EnemyKind, EnemyDef> = {
  minion: { name: ['Peón', 'Thrall'], hp: 42, dmg: 18, speed: 2.7, r: 0.5, xp: 6, coins: [1, 3], reach: 1.7, wind: 0.6, rest: 0.9 },
  guard: { name: ['Guardia', 'Guard'], hp: 92, dmg: 30, speed: 1.9, r: 0.65, xp: 14, coins: [3, 5], reach: 2.1, wind: 0.8, rest: 1.3 },
  stalker: { name: ['Acechador', 'Stalker'], hp: 52, dmg: 23, speed: 3.5, r: 0.5, xp: 10, coins: [2, 4], reach: 5.5, wind: 0.7, rest: 1.6 },
  mage: { name: ['Hechicero', 'Sorcerer'], hp: 54, dmg: 24, speed: 2.0, r: 0.5, xp: 14, coins: [3, 6], reach: 8, wind: 1.0, rest: 1.7 },
  boss: { name: ['El Tesorero', 'The Treasurer'], hp: 1160, dmg: 32, speed: 2.0, r: 1.25, xp: 140, coins: [30, 30], reach: 4, wind: 0.95, rest: 1.1 },
  archer: { name: ['Arquero', 'Archer'], hp: 46, dmg: 22, speed: 2.1, r: 0.5, xp: 11, coins: [2, 4], reach: 9, wind: 0.95, rest: 1.4 },
  ringer: { name: ['Campanero', 'Ringer'], hp: 60, dmg: 16, speed: 1.9, r: 0.5, xp: 15, coins: [3, 5], reach: 2.4, wind: 1.0, rest: 1.4 },
  digger: { name: ['Enterrador', 'Gravedigger'], hp: 70, dmg: 22, speed: 2.0, r: 0.55, xp: 15, coins: [3, 6], reach: 1.9, wind: 0.75, rest: 1.2 },
  mimic: { name: ['Mímico', 'Mimic'], hp: 130, dmg: 26, speed: 3.0, r: 0.6, xp: 25, coins: [8, 12], reach: 3.8, wind: 0.65, rest: 1.1 },
  colossus: { name: ['Coloso', 'Colossus'], hp: 210, dmg: 40, speed: 1.3, r: 0.95, xp: 28, coins: [6, 9], reach: 2.9, wind: 1.25, rest: 1.9 },
  bell: { name: ['La Campanera', 'The Bell Warden'], hp: 1130, dmg: 25, speed: 1.5, r: 1.2, xp: 150, coins: [35, 35], reach: 12, wind: 1.0, rest: 1.1 },
  miner: { name: ['Minero', 'Miner'], hp: 68, dmg: 28, speed: 2.3, r: 0.55, xp: 14, coins: [3, 5], reach: 5, wind: 0.6, rest: 0.5 },
  drowned: { name: ['Ahogado', 'Drowned'], hp: 64, dmg: 23, speed: 2.0, r: 0.5, xp: 13, coins: [2, 5], reach: 2.7, wind: 0.65, rest: 1.1 },
  snuffer: { name: ['Farolero', 'Snuffer'], hp: 58, dmg: 21, speed: 2.1, r: 0.5, xp: 16, coins: [3, 6], reach: 8, wind: 1.1, rest: 1.5 },
  foreman: { name: ['El Capataz', 'The Foreman'], hp: 1200, dmg: 28, speed: 1.8, r: 1.25, xp: 190, coins: [40, 40], reach: 12, wind: 1.0, rest: 1.0 },
  halberdier: { name: ['Alabardero', 'Halberdier'], hp: 90, dmg: 27, speed: 2.0, r: 0.6, xp: 18, coins: [3, 6], reach: 3.3, wind: 0.9, rest: 1.3 },
  herald: { name: ['Heraldo', 'Herald'], hp: 60, dmg: 20, speed: 2.1, r: 0.5, xp: 18, coins: [4, 6], reach: 8, wind: 1.1, rest: 1.6 },
  thief: { name: ['Ladrón de nombres', 'Name Thief'], hp: 50, dmg: 14, speed: 3.6, r: 0.5, xp: 16, coins: [4, 7], reach: 1.6, wind: 0.5, rest: 0.6 },
  king: { name: ['El Rey sin Nombre', 'The Nameless King'], hp: 950, dmg: 26, speed: 1.6, r: 1.25, xp: 260, coins: [60, 60], reach: 13, wind: 1.0, rest: 1.0 },
  wolf: { name: ['Lobo de zarza', 'Bramble Wolf'], hp: 54, dmg: 21, speed: 4.3, r: 0.55, xp: 11, coins: [2, 4], reach: 5.6, wind: 0.65, rest: 0.9 },
  sprout: { name: ['Brote', 'Sproutling'], hp: 22, dmg: 13, speed: 3, r: 0.4, xp: 4, coins: [1, 2], reach: 1.4, wind: 0.6, rest: 1 },
  spitter: { name: ['Esporón', 'Sporeling'], hp: 66, dmg: 21, speed: 0, r: 0.6, xp: 14, coins: [3, 5], reach: 11, wind: 1.05, rest: 1.3 },
  stag: { name: ['Ciervo hueco', 'Hollow Stag'], hp: 128, dmg: 34, speed: 2.3, r: 0.75, xp: 22, coins: [5, 8], reach: 15, wind: 1.05, rest: 1.2 },
  matron: { name: ['La Madre Zarza', 'The Bramble Mother'], hp: 1150, dmg: 26, speed: 1.7, r: 1.45, xp: 170, coins: [36, 36], reach: 16, wind: 1.05, rest: 1.05 },
  scarab: { name: ['Escarabajo de cuarzo', 'Quartz Scarab'], hp: 66, dmg: 22, speed: 2.1, r: 0.6, xp: 13, coins: [2, 5], reach: 9, wind: 0.8, rest: 0.6 },
  statue: { name: ['Centinela', 'Sentinel'], hp: 86, dmg: 29, speed: 4.4, r: 0.6, xp: 17, coins: [3, 6], reach: 1.8, wind: 0.6, rest: 1 },
  seer: { name: ['Vidente', 'Seer'], hp: 60, dmg: 22, speed: 2, r: 0.5, xp: 17, coins: [4, 6], reach: 9, wind: 1.05, rest: 1.4 },
  discus: { name: ['Discóbolo', 'Discus Thrower'], hp: 84, dmg: 24, speed: 1.9, r: 0.6, xp: 16, coins: [3, 6], reach: 8.5, wind: 0.85, rest: 1.5 },
  archivist: { name: ['El Archivista', 'The Archivist'], hp: 1180, dmg: 27, speed: 1.6, r: 1.35, xp: 220, coins: [45, 45], reach: 16, wind: 1.05, rest: 1 },
  debt: { name: ['El Cobrador', 'The Debt Collector'], hp: 1e9, dmg: 0, speed: 2.5, r: 0.5, xp: 0, coins: [0, 0], reach: 0, wind: 0, rest: 0 },
};
export type Trait = 'swift' | 'armored' | 'explosive' | 'frost' | 'twin';
export const TRAITS: Record<Trait, Tx> = { swift: ['Veloz', 'Swift'], armored: ['Blindado', 'Armoured'], explosive: ['Explosivo', 'Explosive'], frost: ['Gélido', 'Frozen'], twin: ['Gemelo', 'Twin'] };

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

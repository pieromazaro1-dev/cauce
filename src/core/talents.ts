import type { Tx } from './data';
import type { ClassId } from './hero';
/** Definitiva: se carga peleando, no con el tiempo, y el progreso pasa de una sala a otra. */
export type UltId = 'quake' | 'stars' | 'storm';
export const ULTS: Record<ClassId, { id: UltId; name: Tx; desc: Tx }> = {
  warrior: { id: 'quake', name: ['Terremoto', 'Earthquake'], desc: ['Tres ondas cada vez más anchas que rompen escudos y aturden.', 'Three ever wider waves that break shields and stagger.'] },
  mage: { id: 'stars', name: ['Lluvia de estrellas', 'Starfall'], desc: ['Nueve estrellas caen sobre tus enemigos mientras te mueves.', 'Nine stars fall on your enemies while you keep moving.'] },
  hunter: { id: 'storm', name: ['Tormenta de saetas', 'Bolt storm'], desc: ['Tres segundos disparando a todos sin dejar de correr.', 'Three seconds shooting everyone without breaking stride.'] },
};
export type TalentId =
  | 'ram' | 'vigil' | 'aftershock' | 'stampede' | 'breaker' | 'momentum' | 'grudge' | 'bastion' | 'lightfoot' | 'lastbreath' | 'fault' | 'oath'
  | 'frostwake' | 'well' | 'twin' | 'deepfrost' | 'overload' | 'farsight' | 'twostep' | 'winter' | 'phoenix' | 'drift' | 'constellation' | 'zero'
  | 'rollshot' | 'fleet' | 'dense' | 'twintrap' | 'weakspot' | 'longshot' | 'nimble' | 'venom' | 'forager' | 'instinct' | 'deluge' | 'shrapnel';
/** Seis escalones por clase, dos opciones en cada uno. La primera es la recomendada para empezar. */
export const TIERS = [3, 6, 9, 12, 15, 18];
type T = { cls: ClassId; level: number; name: Tx; desc: Tx };
const tree = (cls: ClassId, list: [TalentId, Tx, Tx][]) => list.map(([id, name, desc], k) => [id, { cls, level: TIERS[k >> 1], name, desc }] as const);
export const TALENTS = Object.fromEntries([
  ...tree('warrior', [
    ['vigil', ['Vigilia', 'Vigil'], ['El primer golpe de cada sala te hace menos de la mitad de daño.', 'The first hit in every room deals less than half damage.']],
    ['ram', ['Embate', 'Ram'], ['Esquivar a través de enemigos los golpea y aturde.', 'Dodging through enemies hits and staggers them.']],
    ['aftershock', ['Réplica', 'Aftershock'], ['Giro golpea una segunda vez.', 'Spin hits a second time.']],
    ['stampede', ['Estampida', 'Stampede'], ['Cada enemigo que arrolla Embestida te cura 4.', 'Each enemy hit by Charge heals you 4.']],
    ['momentum', ['Inercia', 'Momentum'], ['El tercer golpe seguido pega un 60 % más.', 'Every third blow hits 60% harder.']],
    ['breaker', ['Rompescudos', 'Shieldbreaker'], ['Tus golpes ignoran los escudos y pegan un 10 % más.', 'Your blows ignore shields and hit 10% harder.']],
    ['grudge', ['Rencor', 'Grudge'], ['Tras recibir daño, tu siguiente golpe es crítico.', 'After taking damage, your next hit is critical.']],
    ['bastion', ['Bastión', 'Bastion'], ['Muro dura 2 segundos más.', 'Bulwark lasts 2 seconds longer.']],
    ['lastbreath', ['Último aliento', 'Last breath'], ['Con menos del 30 % de vida, pegas un 30 % más y recibes un 20 % menos.', 'Below 30% health, hit 30% harder and take 20% less.']],
    ['lightfoot', ['Pies ligeros', 'Light feet'], ['La carga media ya no te frena.', 'A medium load no longer slows you.']],
    ['fault', ['Falla', 'Fault line'], ['Terremoto lanza dos ondas más.', 'Earthquake sends two more waves.']],
    ['oath', ['Juramento', 'Oath'], ['Terremoto te cura un 10 % de la vida y activa Muro un momento.', 'Earthquake heals 10% of your health and briefly raises Bulwark.']],
  ]),
  ...tree('mage', [
    ['frostwake', ['Estela helada', 'Frost wake'], ['Al esquivar, congelas a quien pasa cerca.', 'Dodging freezes anyone you pass.']],
    ['well', ['Pozo', 'Wellspring'], ['Cada enemigo vencido adelanta 1 segundo tus habilidades.', 'Each kill recharges your skills by 1 second.']],
    ['twin', ['Meteoro gemelo', 'Twin meteor'], ['Cae un segundo meteoro, a media fuerza.', 'A second meteor falls at half strength.']],
    ['deepfrost', ['Hielo profundo', 'Deep frost'], ['Lo que toca Escarcha recibe un 40 % más de daño durante 3 segundos.', 'Anything hit by Frost takes 40% more damage for 3 seconds.']],
    ['overload', ['Sobrecarga', 'Overload'], ['Uno de cada cinco disparos pega el doble.', 'Every fifth shot hits twice as hard.']],
    ['farsight', ['Vista lejana', 'Farsight'], ['+25 % de daño a enemigos lejanos.', '+25% damage to distant enemies.']],
    ['winter', ['Invierno', 'Winter'], ['Escarcha llega más lejos y se recarga antes.', 'Frost reaches further and recharges sooner.']],
    ['twostep', ['Doble umbral', 'Double threshold'], ['Paso arcano también explota donde apareces.', 'Arcane step also explodes where you arrive.']],
    ['phoenix', ['Fénix', 'Phoenix'], ['Una vez por expedición, renaces con un cuarto de la vida.', 'Once per run, you rise again with a quarter of your health.']],
    ['drift', ['Levitar', 'Drift'], ['La carga media no te frena y corres un 8 % más.', 'A medium load no longer slows you and you run 8% faster.']],
    ['constellation', ['Constelación', 'Constellation'], ['Caen tres estrellas más.', 'Three more stars fall.']],
    ['zero', ['Cero absoluto', 'Absolute zero'], ['Cada estrella congela un segundo.', 'Each star freezes for one second.']],
  ]),
  ...tree('hunter', [
    ['rollshot', ['Rodar y tirar', 'Roll and fire'], ['Al terminar de esquivar disparas una saeta.', 'You fire a bolt as each dodge ends.']],
    ['fleet', ['Zancada', 'Long stride'], ['Corres un 12 % más rápido.', 'You run 12% faster.']],
    ['dense', ['Andanada densa', 'Dense volley'], ['Andanada lanza diez saetas en vez de siete.', 'Volley fires ten bolts instead of seven.']],
    ['twintrap', ['Cepo doble', 'Twin traps'], ['Trampa deja otra a tu espalda.', 'Trap leaves another one behind you.']],
    ['weakspot', ['Punto débil', 'Weak spot'], ['El primer golpe a un enemigo ileso es crítico.', 'The first hit on an unhurt enemy is critical.']],
    ['longshot', ['Tiro largo', 'Long shot'], ['+25 % de daño a enemigos lejanos.', '+25% damage to distant enemies.']],
    ['venom', ['Cepo venenoso', 'Venom trap'], ['Quien cae en la trampa recibe un 40 % más de daño durante 3 segundos.', 'Trapped enemies take 40% more damage for 3 seconds.']],
    ['nimble', ['Ágil', 'Nimble'], ['Salto atrás se recarga un 30 % antes.', 'Leap back recharges 30% sooner.']],
    ['forager', ['Buen olfato', 'Forager'], ['Los enemigos sueltan el doble de corazones.', 'Enemies drop twice as many hearts.']],
    ['instinct', ['Instinto', 'Instinct'], ['Con menos de media vida, esquivas mucho más a menudo.', 'Below half health, you dodge far more often.']],
    ['deluge', ['Diluvio', 'Deluge'], ['Tormenta de saetas dura segundo y medio más.', 'Bolt storm lasts a second and a half longer.']],
    ['shrapnel', ['Metralla', 'Shrapnel'], ['Tormenta de saetas pega un 25 % más y aturde.', 'Bolt storm hits 25% harder and staggers.']],
  ]),
]) as Record<TalentId, T>;
/** Dos rutas por clase. Se pueden mezclar; con cuatro talentos de la misma se domina y da un extra. */
export interface Route { id: string; name: Tx; desc: Tx; mastery: Tx; stat: Partial<Record<'dmg' | 'armor' | 'skill' | 'crit', number>>; talents: TalentId[] }
export const MASTERY = 4;
export const ROUTES: Record<ClassId, [Route, Route]> = {
  warrior: [
    { id: 'wall', name: ['Muralla', 'Rampart'], desc: ['Aguantar, curarte y romper escudos.', 'Endure, heal and break shields.'], mastery: ['+12 de defensa', '+12 defence'], stat: { armor: 12 }, talents: ['vigil', 'stampede', 'breaker', 'bastion', 'lightfoot', 'oath'] },
    { id: 'fury', name: ['Furia', 'Fury'], desc: ['Golpear más y más fuerte.', 'Strike more, and harder.'], mastery: ['+10 % de daño', '+10% damage'], stat: { dmg: 10 }, talents: ['ram', 'aftershock', 'momentum', 'grudge', 'lastbreath', 'fault'] },
  ],
  mage: [
    { id: 'frost', name: ['Escarcha', 'Frost'], desc: ['Congelar y mantener la distancia.', 'Freeze and keep your distance.'], mastery: ['Habilidades un 12 % más rápidas', 'Skills 12% faster'], stat: { skill: 12 }, talents: ['frostwake', 'deepfrost', 'farsight', 'winter', 'drift', 'zero'] },
    { id: 'blaze', name: ['Estallido', 'Blaze'], desc: ['Más explosiones y más seguidas.', 'More blasts, more often.'], mastery: ['+10 % de daño', '+10% damage'], stat: { dmg: 10 }, talents: ['well', 'twin', 'overload', 'twostep', 'phoenix', 'constellation'] },
  ],
  hunter: [
    { id: 'bolts', name: ['Saetas', 'Bolts'], desc: ['Disparar más, desde más lejos.', 'Shoot more, from further away.'], mastery: ['+10 % de daño', '+10% damage'], stat: { dmg: 10 }, talents: ['rollshot', 'dense', 'longshot', 'nimble', 'instinct', 'deluge'] },
    { id: 'stalk', name: ['Acecho', 'Stalking'], desc: ['Trampas, velocidad y primer golpe.', 'Traps, speed and the first strike.'], mastery: ['+8 % de crítico', '+8% critical'], stat: { crit: 8 }, talents: ['fleet', 'twintrap', 'weakspot', 'venom', 'forager', 'shrapnel'] },
  ],
};
export const routeOf = (t: TalentId) => ROUTES[TALENTS[t].cls].find(r => r.talents.includes(t))!;
export const talentsOf = (cls: ClassId) => (Object.keys(TALENTS) as TalentId[]).filter(t => TALENTS[t].cls === cls);

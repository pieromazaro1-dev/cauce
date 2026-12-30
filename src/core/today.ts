import type { Tx } from './data';
import type { Profile } from './profile';
import { sub } from './dungeon';
import { ORDER } from './run';

/** Lo que cambia en la aldea sin que el jugador haga nada: el día, la hora y lo que se cuenta de la última bajada. */

// ---------- Precios del día ----------
export type Ware = 'gear' | 'iron' | 'cloth' | 'potion' | 'sell';
export interface Market { cheap: Ware; dear: Ware }
export const WARES: Record<Ware, Tx> = { gear: ['equipo', 'gear'], iron: ['hierro', 'iron'], cloth: ['retales', 'cloth'], potion: ['pociones', 'potions'], sell: ['lo que vendas', 'what you sell'] };
/** Cada día algo sale mejor y algo peor. El día es el mismo para todo el mundo. */
export function market(day: number): Market { const r = sub(day, 'mercado'), all: Ware[] = ['gear', 'iron', 'cloth', 'potion', 'sell'], cheap = all.splice(r.int(all.length), 1)[0]; return { cheap, dear: all[r.int(all.length)] }; }
/** Por cuánto se multiplica un precio hoy. Vender «barato» quiere decir que Olmo paga más. */
export function factor(p: Profile, w: Ware): number {
  const m = p.day ? market(p.day) : undefined, good = m?.cheap === w, bad = m?.dear === w; if (w === 'sell') return good ? 1.25 : bad ? 0.85 : 1;
  // Con el trato roto se vive más barato; con corona nueva, la aldea paga y cobra.
  return (good ? 0.75 : bad ? 1.25 : 1) * (p.flags.ending === 1 ? 0.92 : 1);
}
export const TRIBUTE = 25;
/** Empieza el día. Un reloj hacia atrás no lo repite. Con la corona puesta, la aldea trae su tributo. */
export function newDay(p: Profile, day: number): number { if (p.day && day <= p.day) return 0; const first = !p.day; p.day = day; if (first || p.flags.ending !== 2) return 0; p.bank += TRIBUTE; return TRIBUTE; }

// ---------- Hora ----------
export type Hour = 'morning' | 'day' | 'evening' | 'night';
export const hourOf = (h: number): Hour => h < 6 || h >= 22 ? 'night' : h < 11 ? 'morning' : h < 18 ? 'day' : 'evening';

// ---------- La última bajada ----------
export interface Last { zone: string; won: boolean; died: boolean; coins: number; heavy: boolean; deep: boolean; night?: number }
type How = 'won' | 'died' | 'heavy' | 'light';
const how = (l: Last): How => l.died ? 'died' : l.won ? 'won' : l.heavy ? 'heavy' : 'light';
export const zoneName: Record<string, Tx> = { crypt: ['la Cripta', 'the Crypt'], forest: ['el Bosque', 'the Wood'], mines: ['las Minas', 'the Mines'], ruins: ['las Ruinas', 'the Ruins'], palace: ['el Palacio', 'the Palace'] };
const SAY: Record<string, Partial<Record<How, Tx>>> = {
  tomo: { won: ['Se ha oído hasta aquí. Hoy la sopa lleva carne de {zona}. Es broma. Creo.', 'We heard it from here. Today\'s soup has meat from {zona}. I am joking. I think.'], died: ['Te dejé el plato en la mesa. Se enfrió, pero no lo quité.', 'I left your plate on the table. It went cold, but I did not clear it.'], heavy: ['{monedas} monedas. Se te oía venir desde el puente.', '{monedas} coins. We heard you from the bridge.'], light: ['Volver también cuenta. Mucha gente no lo hace.', 'Coming back counts too. Plenty of people don\'t.'] },
  brasa: { won: ['En {zona} ya no manda quien mandaba. Buen trabajo. No lo repetiré.', 'Someone new will have to run {zona}. Good work. I won\'t say it twice.'], died: ['La armadura se arregla. Tú, a ratos. Trae las dos cosas la próxima vez.', 'Armour can be mended. You, now and then. Bring both back next time.'], heavy: ['Con tanto peso se pega más fuerte y se corre peor. Elige cuándo.', 'With that weight you hit harder and run worse. Choose when.'], light: ['Vienes ligero de bolsa. La fragua no se enciende con aire.', 'Your bag is light. A forge does not run on air.'] },
  agata: { won: ['He encendido una vela por quien venciste. También fue alguien.', 'I lit a candle for the one you beat. They were someone, too.'], died: ['Te encontré frío. Ya pasó. Bebe esto y no me des las gracias.', 'I found you cold. It is over. Drink this and don\'t thank me.'], heavy: ['Esa espalda. {monedas} monedas son {monedas} razones para sentarse.', 'That back of yours. {monedas} coins are {monedas} reasons to sit down.'], light: ['Has vuelto pronto y con todos los dedos. Es un buen día.', 'Back early, with all your fingers. That is a good day.'] },
  lope: { won: ['¿{zona}? ¿Y saliste por la puerta? Yo tardé años.', '{zona}? And you walked out the door? It took me years.'], died: ['Las bolsas que se quedan abajo no se mueven. Vuelve por la tuya.', 'Bags left below don\'t move. Go back for yours.'], heavy: ['En la mina, quien hacía ruido cavaba solo. O acompañado, que es peor.', 'In the mine, whoever made noise dug alone. Or in company, which is worse.'] },
  iria: { won: ['He apuntado {zona} en el mapa. Con tu nombre.', 'I put {zona} on the map. With your name.'], died: ['Te vi caer desde la torre. He marcado el sitio.', 'I saw you fall from the tower. I marked the spot.'], heavy: ['Dejas un rastro que seguiría un ciego.', 'You leave a trail a blind man could follow.'] },
  teo: { won: ['Voy a tallarte algo. Pequeño. No te emociones.', 'I shall carve you something. Small. Don\'t get excited.'], died: ['La piedra también se cae. Luego sirve de escalón.', 'Stone falls as well. Then it makes a good step.'] },
};
/** Un comentario por persona y por bajada, sobre lo que acaba de pasar. */
export function echo(p: Profile, who: string): Tx | undefined {
  const l = p.last, t = l && SAY[who]?.[how(l)]; if (!t || p.flags['eco_' + who] === p.runs) return; p.flags['eco_' + who] = p.runs; const z = zoneName[l.zone] ?? zoneName[ORDER[0]], up = (s: string, k: number) => { const w = z[k]; return s.replace(/^(¿?)\{zona\}/, (_, q) => q + w[0].toUpperCase() + w.slice(1)).replace('{zona}', w).replace(/\{monedas\}/g, String(l.coins)).replace('de el ', 'del '); };
  return [up(t[0], 0), up(t[1], 1)];
}

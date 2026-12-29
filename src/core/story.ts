import type { Tx } from './data';
import type { Profile } from './profile';

export type Who = 'hero' | 'brasa' | 'tomo' | 'agata' | 'debt' | 'ferran' | 'boss' | 'bell' | 'foreman' | 'lope' | 'voice';
export const WHO: Record<Who, { name: Tx; color: string }> = {
  hero: { name: ['Tú', 'You'], color: '#9fd0ff' }, brasa: { name: ['Brasa, herrera', 'Brasa, smith'], color: '#ff9d5c' }, tomo: { name: ['Tomo, tabernero', 'Tomo, innkeeper'], color: '#ffd166' },
  agata: { name: ['Ágata, boticaria', 'Agata, apothecary'], color: '#9be88f' }, debt: { name: ['El Cobrador', 'The Debt Collector'], color: '#c9a0ff' }, ferran: { name: ['Peón que recuerda', 'Thrall who remembers'], color: '#e8e2cf' },
  boss: { name: ['El Tesorero', 'The Treasurer'], color: '#ffb52e' }, bell: { name: ['La Campanera', 'The Bell Warden'], color: '#7fd8d0' }, foreman: { name: ['El Capataz', 'The Foreman'], color: '#ffa860' }, lope: { name: ['Lope, minero', 'Lope, miner'], color: '#e8c48a' }, voice: { name: ['', ''], color: '#e8e2cf' },
};
export interface Line { who: Who; t: Tx; opts?: { t: Tx; fx?: string; then?: Line[] }[]; fx?: string }
interface Talk { id: string; who: Who; when: (p: Profile) => boolean; lines: Line[] }
const L = (who: Who, es: string, en: string, more: Partial<Line> = {}): Line => ({ who, t: [es, en], ...more });

export const INTRO: Line[] = [
  L('voice', 'Hubo un rey que no quiso morir.', 'There was once a king who refused to die.'),
  L('voice', 'Pagó su eternidad con lo único que su pueblo tenía: sus nombres. Los fundió y los acuñó en monedas.', 'He paid for eternity with all his people had: their names. He melted them down and struck them into coins.'),
  L('voice', 'Quien pierde su nombre baja a la cripta. Y ya no sube.', 'Whoever loses their name goes down to the crypt. They do not come back up.'),
  L('voice', 'Tú despiertas en Valdehondo. No recuerdas el tuyo.', 'You wake in Valdehondo. You cannot remember yours.'),
];

const TALKS: Talk[] = [
  // ----- Tomo: busca a su hermano -----
  { id: 'tomo1', who: 'tomo', when: () => true, lines: [
    L('tomo', '¡Anda, si respira! Te encontré junto al pozo, {abrazado|abrazada} a tu arma.', 'Well, look who\'s breathing! Found you by the well, hugging your weapon.'),
    L('tomo', '¿Cómo te llamas?', 'What do they call you?', { opts: [
      { t: ['No lo sé.', 'I don\'t know.'], then: [L('tomo', 'Ya. Aquí es una respuesta bastante común.', 'Right. That\'s a fairly common answer around here.')] },
      { t: ['¿Importa?', 'Does it matter?'], then: [L('tomo', 'En este pueblo es lo único que importa, {amigo|amiga}.', 'In this village it\'s the only thing that matters, friend.')] } ] }),
    L('tomo', 'La cripta está al norte. Entra, trae monedas, y sal ANTES de que pesen. Los muertos oyen lo que llevas.', 'The crypt is to the north. Go in, bring coins, and get out BEFORE they grow heavy. The dead can hear what you carry.'),
    L('tomo', 'Y si ves a uno que tararea... mi hermano Ferrán siempre tarareaba.', 'And if you see one humming... my brother Ferrán was always humming.', { fx: 'quest' }) ] },
  { id: 'tomoFerran', who: 'tomo', when: p => !!p.flags.metFerran, lines: [
    L('hero', 'Vi a tu hermano. Todavía tararea.', 'I saw your brother. He still hums.'),
    L('tomo', '...', '...'),
    L('tomo', '¿La de la cosecha? Desafinaba siempre en la misma nota.', 'The harvest one? He always missed the same note.', { opts: [
      { t: ['La misma nota.', 'The same note.'], then: [L('tomo', 'Entonces es él. Todavía es él.', 'Then it\'s him. It\'s still him.')] },
      { t: ['Me dejó pasar.', 'He let me through.'], then: [L('tomo', 'Pues claro. Ferrán no ha hecho daño ni a una gallina.', 'Of course he did. Ferrán never hurt so much as a hen.')] } ] }),
    L('tomo', 'Toma. Era suyo. Tráelo a casa cuando puedas, ¿quieres?', 'Here. This was his. Bring him home when you can, will you?', { fx: 'giftRing' }) ] },
  { id: 'tomoTavern', who: 'tomo', when: p => p.build.tavern > 0, lines: [L('tomo', '¡Techo! ¡Tengo techo! Hoy ceno mirando vigas y no goteras.', 'A roof! I have a roof! Tonight I dine under beams, not drips.'), L('tomo', 'Desde ahora, plato caliente antes de cada bajada. Invita la casa.', 'From now on, a hot plate before every descent. On the house.')] },
  { id: 'tomoSecret', who: 'tomo', when: p => p.runs >= 1, lines: [L('tomo', 'Un consejo de quien levantó muros: si una pared está agrietada, está hueca. Y nadie construye huecos por gusto.', 'Advice from someone who\'s built walls: a cracked one is a hollow one. And nobody builds hollows for fun.')] },
  { id: 'tomoBoss', who: 'tomo', when: p => !!p.flags.bossKills, lines: [L('tomo', '¿El Tesorero? ¿TÚ? Mi abuela decía que ese contaba hasta los suspiros.', 'The Treasurer? YOU? My gran said he counted even the sighs.'), L('tomo', 'Mira la plaza. Hay gente. Hacía años que no había gente.', 'Look at the square. There are people. There haven\'t been people in years.')] },
  // ----- Brasa: hizo la corona -----
  { id: 'brasa1', who: 'brasa', when: () => true, lines: [
    L('brasa', 'Esa arma está llorando. ¿La cuidas alguna vez o solo le echas la culpa?', 'That weapon is weeping. Do you ever look after it, or just blame it?'),
    L('brasa', 'Tráeme hierro de la cripta y monedas para el carbón. Yo pongo el mal genio.', 'Bring me iron from the crypt and coins for the coal. I\'ll supply the bad temper.', { opts: [
      { t: ['¿No te importa usar esas monedas?', 'Doesn\'t it bother you, using those coins?'], then: [L('brasa', 'Al fundirlas, el nombre se suelta. Oigo cómo se va a su casa. ¿Por qué crees que tengo la fragua siempre encendida?', 'When they melt, the name comes loose. I hear it go home. Why do you think I never let the forge go out?')] },
      { t: ['Trato hecho.', 'Deal.'], then: [L('brasa', 'Trato no. Aquí nadie usa ya esa palabra.', 'Not a deal. Nobody here uses that word any more.')] } ] }) ] },
  { id: 'brasaDeath', who: 'brasa', when: p => p.deaths >= 1, lines: [L('brasa', 'Has vuelto {entero|entera}. Más o menos.', 'You came back in one piece. More or less.'), L('brasa', 'Los guardias son puro escudo. Rodéalos, o espera a que ataquen: entonces lo bajan.', 'The guards are all shield. Circle them, or wait until they swing: that\'s when it drops.')] },
  { id: 'brasaForge', who: 'brasa', when: p => p.build.forge > 0, lines: [L('brasa', 'Yunque nuevo. Fuelle nuevo. Casi me haces sonreír.', 'New anvil. New bellows. You almost made me smile.'), L('brasa', 'Casi.', 'Almost.')] },
  { id: 'brasaCrown', who: 'brasa', when: p => !!p.flags.bossKills, lines: [
    L('brasa', 'El Tesorero llevaba un sello en el pecho. ¿Lo viste?', 'The Treasurer wore a seal on his chest. Did you see it?', { opts: [
      { t: ['Era tu marca.', 'It was your mark.'], then: [L('brasa', 'Yo hice la corona. Dijo que era para una boda. Eso es todo lo que vas a sacarme hoy.', 'I made the crown. He said it was for a wedding. That\'s all you\'ll get from me today.')] },
      { t: ['No me fijé.', 'I didn\'t notice.'], then: [L('brasa', 'Mejor. No... mejor no. Fíjate la próxima vez.', 'Good. No... not good. Look next time.')] } ] }) ] },
  { id: 'brasaSilver', who: 'brasa', when: p => p.silver > 0 && p.build.forge > 0, lines: [L('brasa', 'Eso es plata ahogada. Se templó sola, bajo el agua, durante años.', 'That is drowned silver. It tempered itself, under water, for years.'), L('brasa', 'Con ella paso de seis martillazos a ocho. No me preguntes cómo. Pregúntame cuánto.', 'With it I can go from six hammerings to eight. Don\'t ask how. Ask how much.')] },
  // ----- Lope: el minero que volvió -----
  { id: 'lope1', who: 'lope', when: () => true, lines: [
    L('lope', 'Tres golpes y pausa. Así pedimos ayuda abajo. Llevaba tanto dando golpes que ya no esperaba respuesta.', 'Three knocks and a rest. That\'s how we call for help down there. I\'d knocked so long I no longer expected an answer.'),
    L('lope', 'El Capataz abre las compuertas cuando algo no le cuadra. Las tarimas son nuestras: las clavamos altas por eso.', 'The Foreman opens the gates whenever something won\'t add up. The decks are ours: that\'s why we nailed them high.', { opts: [
      { t: ['¿Quedan más ahí abajo?', 'Are there more down there?'], then: [L('lope', 'Quedan cascos. Lo que hay debajo de los cascos… ya lo has visto.', 'There are helmets. What\'s under the helmets… you\'ve seen.')] },
      { t: ['Descansa.', 'Rest.'], then: [L('lope', 'Luego. Primero quiero ver el río desde arriba. Desde abajo cansa.', 'Later. First I want to see the river from above. From below it gets old.')] } ] }) ] },
  { id: 'lopeForeman', who: 'lope', when: p => !!p.flags.mineKills, lines: [L('lope', 'He bajado hasta la boca de la mina. No suena el silbato.', 'I went down to the mouth of the mine. The whistle is quiet.'), L('lope', 'Era un buen capataz, antes. Contaba a la gente al salir. Un día empezó a contarla al entrar.', 'He was a good foreman, once. He counted people on their way out. One day he started counting them on the way in.')] },
  { id: 'tomoLope', who: 'tomo', when: p => !!p.flags.metLope, lines: [L('tomo', 'Ese Lope se ha comido tres platos y ha pedido la cuenta. ¡La cuenta! En este pueblo nadie pide eso.', 'That Lope ate three plates and asked for the tab. The tab! Nobody asks for that in this village.')] },
  // ----- Ágata: sabe quién eres -----
  { id: 'agata1', who: 'agata', when: () => true, lines: [
    L('agata', 'Tú...', 'You...'),
    L('agata', 'Perdona. Me has recordado a alguien. Pociones, vendas, consejos: lo que necesites.', 'Forgive me. You reminded me of someone. Potions, bandages, advice: whatever you need.', { opts: [
      { t: ['¿A quién te recuerdo?', 'Who do I remind you of?'], then: [L('agata', 'A nadie que quieras conocer. Bebe esto antes de bajar.', 'Nobody you\'d want to meet. Drink this before you go down.', { fx: 'potion' })] },
      { t: ['Una poción, gracias.', 'A potion, thanks.'], then: [L('agata', 'La primera es un regalo. Por los viejos... por si acaso.', 'The first is a gift. For old times\'... just in case.', { fx: 'potion' })] } ] }) ] },
  { id: 'agataHeavy', who: 'agata', when: p => !!p.flags.diedHeavy, lines: [L('agata', 'Te encontraron con la espalda doblada. Cargabas con demasiados.', 'They found you bent double. You were carrying too many.'), L('agata', 'No puedes salvarlos a todos en un viaje. Alguien lo intentó una vez, y por eso estamos aquí.', 'You can\'t save them all in one trip. Someone tried that once, and that is why we are here.')] },
  { id: 'agataNames', who: 'agata', when: p => p.names.length >= 2, lines: [L('agata', 'Hoy ha venido una vecina a pedirme jarabe. Hace nueve años que la enterramos.', 'A neighbour came in for syrup today. We buried her nine years ago.'), L('agata', 'Tosía. Nunca me había alegrado tanto de oír una tos.', 'She was coughing. I have never been so glad to hear a cough.')] },
  { id: 'agataTruth', who: 'agata', when: p => !!p.flags.bossKills, lines: [
    L('hero', 'En la sala del tesoro había un libro de cuentas. Con mi letra.', 'There was a ledger in the treasury. In my handwriting.'),
    L('agata', 'No recuerdas tu nombre, pero reconoces tu letra. Qué cruel es eso.', 'You can\'t recall your name, yet you know your own hand. How cruel that is.', { opts: [
      { t: ['¿Qué firmé?', 'What did I sign?'], then: [L('agata', 'Baja a las Minas cuando se abran. La segunda hoja está allí. Yo no tengo valor para leértela.', 'Go down to the Mines when they open. The second page is there. I haven\'t the courage to read it to you.')] },
      { t: ['Dime mi nombre.', 'Tell me my name.'], then: [L('agata', 'Si te lo digo, el rey también lo oirá. Todavía no.', 'If I say it, the king will hear it too. Not yet.')] } ] }) ] },
  { id: 'agataSecond', who: 'agata', when: p => !!p.flags.mineKills, lines: [
    L('hero', 'La segunda hoja. La primera deuda del libro es la mía. Y al lado hay un nombre raspado.', 'The second page. The first debt in the ledger is mine. And next to it, a name scratched out.'),
    L('agata', 'Lo raspé yo. Era el mío.', 'I scratched it out. It was mine.'),
    L('agata', 'Me iban a cobrar a mí. Tú ofreciste tu nombre en mi lugar, y el rey descubrió que un nombre se podía pagar con otro. Así empezó todo.', 'They were going to collect me. You offered your name in my place, and the king learned that one name could pay for another. That is how it all began.', { opts: [
      { t: ['¿Por qué no me lo dijiste?', 'Why didn\'t you tell me?'], then: [L('agata', 'Porque cada mañana que no te acordabas, podía seguir fingiendo que no te debía nada.', 'Because every morning you didn\'t remember, I could go on pretending I owed you nothing.')] },
      { t: ['Lo volvería a firmar.', 'I would sign it again.'], then: [L('agata', 'Eso es lo que me da miedo. Queda una hoja. Está en el Palacio, y la guarda él.', 'That is what frightens me. One page is left. It is in the Palace, and he keeps it himself.')] } ] }) ] },
  // ----- El Cobrador: te devuelve al morir -----
  { id: 'debt1', who: 'debt', when: p => p.deaths >= 1, lines: [
    L('debt', 'Arriba. Aún debes demasiado para morirte.', 'Up you get. You still owe too much to die.'),
    L('hero', '¿Quién eres?', 'Who are you?'),
    L('debt', 'El que cobra. Lo que llevabas encima ya está en su sitio. Tú, por desgracia, también.', 'The one who collects. What you were carrying is back where it belongs. So, sadly, are you.') ] },
  { id: 'debtHeavy', who: 'debt', when: p => !!p.flags.diedHeavy, lines: [
    L('debt', 'Muchas monedas. Muchas personas. ¿Pesaban?', 'So many coins. So many people. Were they heavy?', { opts: [
      { t: ['Demasiado.', 'Too heavy.'], then: [L('debt', 'Al menos esta vez lo has notado.', 'At least this time you noticed.')] },
      { t: ['Devuélvemelas.', 'Give them back.'], then: [L('debt', 'Eso mismo dijiste la primera vez que firmaste.', 'That is exactly what you said the first time you signed.')] } ] }) ] },
  { id: 'debt3', who: 'debt', when: p => p.deaths >= 3, lines: [L('debt', 'Tres veces. Empiezo a reconocer tus pasos en la escalera.', 'Three times. I am starting to know your step on the stair.'), L('debt', 'No me malinterpretes. Es agradable. Aquí abajo nadie vuelve.', 'Don\'t misunderstand me. It is pleasant. Down here, nobody comes back.')] },
  { id: 'debtBoss', who: 'debt', when: p => !!p.flags.bossKills, lines: [L('debt', 'Has vaciado su tesoro. Mi señor ha preguntado por ti. Por tu nombre.', 'You emptied his treasury. My lord asked about you. By name.'), L('debt', 'Le dije que lo había olvidado. No me hagas mentir dos veces.', 'I told him I had forgotten it. Do not make me lie twice.')] },
];
const BARKS: Partial<Record<Who, Tx[]>> = {
  tomo: [['Baja ligero, sube {vivo|viva}.', 'Go down light, come up alive.'], ['Si oyes tararear, no pegues primero.', 'If you hear humming, don\'t swing first.'], ['Hoy hay sopa. Ayer también. Mañana, sopa.', 'Soup today. Soup yesterday. Tomorrow, soup.']],
  brasa: [['El hierro no miente. La gente sí.', 'Iron doesn\'t lie. People do.'], ['Pega cuando descansen, no cuando griten.', 'Strike when they rest, not when they roar.'], ['No toques eso. Ni eso.', 'Don\'t touch that. Or that.']],
  agata: [['El círculo rojo avisa. Hazle caso.', 'The red circle is a warning. Heed it.'], ['Bebe antes de necesitarlo.', 'Drink before you need to.'], ['Hoy tienes mejor cara. Peor pelo.', 'You look better today. Your hair, less so.']],
  lope: [['Si el agua avisa, sube. Luego preguntas.', 'If the water warns you, climb. Ask later.'], ['Una carga en el agua no es una carga. Es un barril.', 'A charge in the water is no charge. It\'s a barrel.'], ['Todavía me despierto a la hora del turno.', 'I still wake at shift time.']],
  debt: [['Llevo la cuenta. Siempre llevo la cuenta.', 'I keep count. I always keep count.'], ['Suelta unas monedas y los muertos mirarán a otro lado.', 'Drop a few coins and the dead will look away.'], ['¿Otra vez? Ponte {cómodo|cómoda}.', 'Again? Make yourself comfortable.']],
};
export function pending(p: Profile, who: Who) { return TALKS.find(t => t.who === who && !p.seen.includes(t.id) && t.when(p)); }
/** Primero lo nuevo e importante; si no hay nada, una frase suelta. */
export function talk(p: Profile, who: Who, roll: number): Line[] {
  const t = pending(p, who);
  if (t) { p.seen.push(t.id); return t.lines; }
  const b = BARKS[who] ?? [['...', '...'] as Tx]; return [{ who, t: b[Math.floor(roll * b.length) % b.length] }];
}
export const FERRAN: Line[] = [
  L('voice', 'Un esqueleto barre el suelo vacío. Tararea. Desafina siempre en la misma nota.', 'A skeleton sweeps the empty floor, humming. It always misses the same note.'),
  L('ferran', 'No... no debería hablar contigo. Hay turnos. Hay... ¿tú conoces esta canción?', 'I... I shouldn\'t talk to you. There are shifts. There are... do you know this song?', { opts: [
    { t: ['Tomo te busca, Ferrán.', 'Tomo is looking for you, Ferrán.'], fx: 'ferranName', then: [L('ferran', 'Ferrán... Eso sonaba a pan. A domingo.', 'Ferrán... That sounded like bread. Like Sunday.'), L('ferran', 'Dile que la cosecha fue buena. Toma, esto no lo cuentan.', 'Tell him the harvest was good. Take this, they don\'t count it.')] },
    { t: ['Sigue tarareando.', 'Keep humming.'], fx: 'ferranHum', then: [L('ferran', 'Sí. Mientras tarareo, no se me olvida del todo.', 'Yes. While I hum, I don\'t quite forget.'), L('ferran', 'Descansa aquí. Yo vigilo la puerta.', 'Rest here. I\'ll watch the door.')] } ] }),
];
/** La primera sala tranquila de las Minas. */
export const LOPE: Line[] = [
  L('voice', 'Tres golpes. Pausa. Tres golpes. Alguien pica la roca desde el otro lado del derrumbe.', 'Three knocks. A rest. Three knocks. Someone is picking at the rock from beyond the cave-in.'),
  L('lope', '¿Eres del turno de día? Di que sí. Aunque no lo seas.', 'Are you the day shift? Say yes. Even if you\'re not.', { opts: [
    { t: ['Soy del turno de día.', 'I\'m the day shift.'], fx: 'lope', then: [L('lope', 'Ya era hora. Me llamo Lope. Lo repito cada noche para que no se me gaste.', 'About time. I\'m Lope. I say it every night so it won\'t wear out.'), L('lope', 'Toma esta plata. El agua la deja atrás cuando se va. Subo yo solo: conozco el camino.', 'Take this silver. The water leaves it behind when it goes. I\'ll climb out alone: I know the way.')] },
    { t: ['Hay una aldea arriba.', 'There is a village above.'], fx: 'lope', then: [L('lope', '¿Arriba sigue habiendo arriba? Bueno. Bueno, entonces subo.', 'There\'s still an above, up above? Well. Well then, up I go.'), L('lope', 'Llévate esta plata. Pesa menos que las monedas y no dice nombres.', 'Take this silver. It weighs less than the coins, and it says no names.')] } ] }),
];
/** Se cuenta una vez, cuando la verja de las Minas se abre. */
export const GATE: Line[] = [
  L('voice', 'Al otro lado del puente cruje el hierro. La verja de las Minas, sellada durante años, está abierta.', 'Across the bridge, iron groans. The gate of the Mines, sealed for years, stands open.'),
  L('tomo', 'Esa verja la cerró el sello del Tesorero. Sin quien cuente, no hay quien cierre.', 'It was the Treasurer\'s seal that shut that gate. With no one to count, there\'s no one to lock.'),
  L('agata', 'La segunda hoja está abajo. Y el agua sube, así que mira dónde pisas.', 'The second page is down there. And the water rises, so watch your step.'),
];
export const FOREMAN_IN: Line[] = [
  L('foreman', '¡Llegas tarde! El turno empezó hace nueve años.', 'You\'re late! The shift started nine years ago.'),
  L('hero', 'La gente de aquí ya no trabaja para ti.', 'The people here no longer work for you.'),
  L('foreman', 'Trabajan todos. Ahogados, pero puntuales. ¡Abrid las compuertas!', 'They all work. Drowned, but on time. Open the gates!'),
];
export const FOREMAN_AGAIN: Line[] = [
  L('foreman', 'He cambiado las compuertas. Ahora abren más deprisa.', 'I replaced the gates. They open faster now.'),
  L('foreman', 'Otra vez en la lista. Te apunto en el turno de noche.', 'On the list again. I\'m putting you on the night shift.'),
];
export const FOREMAN_OUT: Line[] = [
  L('foreman', 'Fin… del turno.', 'End… of shift.'),
  L('voice', 'En su cartera, seca y doblada en cuatro, está la segunda hoja del libro. La primera deuda lleva tu firma. A su lado, un nombre raspado con prisa.', 'In his satchel, dry and folded in four, is the second page of the ledger. The first debt bears your signature. Beside it, a name scratched out in a hurry.'),
];
export const BOSS_IN: Line[] = [
  L('boss', '¡{Ladrón|Ladrona}! Cuatrocientas doce mil noventa y una. Las cuento cada noche. ¡Y hoy FALTAN!', 'Thief! Four hundred and twelve thousand and ninety-one. I count them every night. And tonight some are MISSING!'),
  L('hero', 'No son monedas.', 'They aren\'t coins.'),
  L('boss', 'Todo es monedas, contable. Tú me lo enseñaste.', 'Everything is coins, bookkeeper. You taught me that.'),
];
/** El Tesorero recuerda las veces que cayó. */
export const BOSS_AGAIN: Line[] = [
  L('boss', '¿Otra vez tú? Tuve que empezar a contar desde el uno. ¡Desde el UNO!', 'You again? I had to start counting from one. From ONE!'),
  L('boss', 'Fundí mi armadura con más cuidado. Esta vez cierra bien.', 'I cast my armour with more care. This time it closes properly.'),
  L('boss', 'He anotado cada golpe que me diste. Con intereses.', 'I wrote down every blow you gave me. With interest.'),
];
export const BELL_IN: Line[] = [
  L('bell', 'Una campanada por cada nombre cobrado. ¿Oyes cuántas faltan todavía?', 'One toll for every name collected. Do you hear how many are left?'),
  L('hero', 'He venido a que dejes de tocar.', 'I came to make you stop ringing.'),
  L('bell', 'Entonces la siguiente será la tuya.', 'Then the next one will be yours.'),
];
export const BELL_AGAIN: Line[] = [
  L('bell', 'Cosí la grieta de mi campana. Suena peor. Me gusta más.', 'I stitched the crack in my bell. It sounds worse. I like it better.'),
  L('bell', 'Te guardé una campanada. Llevo días esperando darla.', 'I saved you a toll. I have waited days to give it.'),
];
export const BELL_OUT: Line[] = [
  L('bell', 'Qué… silencio.', 'Such… silence.'),
  L('voice', 'La campana se raja. Por dentro está llena de nombres grabados a mano. El último quedó a medias.', 'The bell cracks. Inside it is covered in names carved by hand. The last one was left unfinished.'),
];
export const BOSS_OUT: Line[] = [
  L('boss', 'Cuatrocientas... doce mil... ¿por dónde iba?', 'Four hundred... and twelve thousand... where was I?'),
  L('voice', 'Entre el oro hay un libro de cuentas. Cada deuda, cada nombre, cada firma del rey. Y debajo, una letra de contable.', 'Among the gold lies a ledger. Every debt, every name, every royal signature. And beneath, a bookkeeper\'s hand.'),
  L('voice', 'La reconoces. Es la tuya.', 'You recognise it. It is your own.'),
];

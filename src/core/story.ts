import { echo } from './today';
import type { Tx } from './data';
import type { Profile } from './profile';

export type Who = 'olmo' | 'hero' | 'brasa' | 'tomo' | 'agata' | 'debt' | 'ferran' | 'boss' | 'bell' | 'foreman' | 'king' | 'brother' | 'lope' | 'iria' | 'teo' | 'matron' | 'archivist' | 'voice' | 'petra' | 'fresno' | 'salina' | 'cosme' | 'nevia';
export const WHO: Record<Who, { name: Tx; color: string }> = {
  petra: { name: ['Petra, sepulturera', 'Petra, gravedigger'], color: '#c8b8e8' }, fresno: { name: ['Fresno, leñador', 'Ash, woodcutter'], color: '#a8d878' }, salina: { name: ['Salina, barquera', 'Salina, ferrywoman'], color: '#8fd8e0' }, cosme: { name: ['Cosme, copista', 'Cosmo, copyist'], color: '#f0d890' }, nevia: { name: ['Nevia, guía', 'Nevia, guide'], color: '#d8e4ff' },
  hero: { name: ['Tú', 'You'], color: '#9fd0ff' }, olmo: { name: ['Olmo, buhonero', 'Olmo, pedlar'], color: '#8fd0c0' }, brasa: { name: ['Brasa, herrera', 'Brasa, smith'], color: '#ff9d5c' }, tomo: { name: ['Tomo, tabernero', 'Tomo, innkeeper'], color: '#ffd166' },
  agata: { name: ['Ágata, boticaria', 'Agata, apothecary'], color: '#9be88f' }, debt: { name: ['El Cobrador', 'The Debt Collector'], color: '#c9a0ff' }, ferran: { name: ['Peón que recuerda', 'Thrall who remembers'], color: '#e8e2cf' },
  boss: { name: ['El Tesorero', 'The Treasurer'], color: '#ffb52e' }, bell: { name: ['La Campanera', 'The Bell Warden'], color: '#7fd8d0' }, foreman: { name: ['El Capataz', 'The Foreman'], color: '#ffa860' }, king: { name: ['El Rey sin Nombre', 'The Nameless King'], color: '#e0c8ff' }, brother: { name: ['Ferrán, hermano de Tomo', 'Ferrán, Tomo\'s brother'], color: '#ffe0a0' }, lope: { name: ['Lope, minero', 'Lope, miner'], color: '#e8c48a' }, iria: { name: ['Iria, guía', 'Iria, guide'], color: '#a8e07a' }, teo: { name: ['Teo, cantero', 'Teo, stonemason'], color: '#e8d09a' }, matron: { name: ['La Madre Zarza', 'The Bramble Mother'], color: '#b8e070' }, archivist: { name: ['El Archivista', 'The Archivist'], color: '#ffe0a0' }, voice: { name: ['', ''], color: '#e8e2cf' },
};
/** `if` guarda una frase para quien respondió algo antes: `m_x` la pide, `!m_x` la evita. */
export interface Line { who: Who; t: Tx; opts?: { t: Tx; fx?: string; if?: string; then?: Line[] }[]; fx?: string; if?: string }
interface Talk { id: string; who: Who; when: (p: Profile) => boolean; lines: Line[] }
const L = (who: Who, es: string, en: string, more: Partial<Line> = {}): Line => ({ who, t: [es, en], ...more });

const TALKS: Talk[] = [
  // ----- Tomo: busca a su hermano -----
  { id: 'tomo1', who: 'tomo', when: () => true, lines: [
    L('tomo', '¡Anda, si respira! Te encontré junto al pozo, {abrazado|abrazada} a tu arma.', 'Well, look who\'s breathing! Found you by the well, hugging your weapon.'),
    L('tomo', '¿Cómo te llamas?', 'What do they call you?', { opts: [
      { t: ['No lo sé.', 'I don\'t know.'], fx: 'mem:tomoLost', then: [L('tomo', 'Ya. Aquí es una respuesta bastante común.', 'Right. That\'s a fairly common answer around here.')] },
      { t: ['¿Importa?', 'Does it matter?'], fx: 'mem:tomoProud', then: [L('tomo', 'En este pueblo es lo único que importa, {amigo|amiga}.', 'In this village it\'s the only thing that matters, friend.')] } ] }),
    L('tomo', 'La cripta está al norte. Entra, trae monedas, y sal ANTES de que pesen. Los muertos oyen lo que llevas.', 'The crypt is to the north. Go in, bring coins, and get out BEFORE they grow heavy. The dead can hear what you carry.'),
    L('tomo', 'Y si ves a uno que tararea... mi hermano Ferrán siempre tarareaba.', 'And if you see one humming... my brother Ferrán was always humming.', { fx: 'quest' }) ] },
  { id: 'tomoFerran', who: 'tomo', when: p => !!p.flags.metFerran, lines: [
    L('hero', 'Vi a tu hermano. Todavía tararea.', 'I saw your brother. He still hums.'), L('hero', 'Le dije su nombre. Dijo que sonaba a pan.', 'I told him his name. He said it sounded like bread.', { if: 'm_ferranNamed' }),
    L('tomo', '...', '...'),
    L('tomo', '¿La de la cosecha? Desafinaba siempre en la misma nota.', 'The harvest one? He always missed the same note.', { opts: [
      { t: ['La misma nota.', 'The same note.'], then: [L('tomo', 'Entonces es él. Todavía es él.', 'Then it\'s him. It\'s still him.')] },
      { t: ['Me dejó pasar.', 'He let me through.'], then: [L('tomo', 'Pues claro. Ferrán no ha hecho daño ni a una gallina.', 'Of course he did. Ferrán never hurt so much as a hen.')] } ] }),
    L('tomo', 'Toma. Era suyo. Tráelo a casa cuando puedas, ¿quieres?', 'Here. This was his. Bring him home when you can, will you?', { fx: 'giftRing' }) ] },
  { id: 'tomoNight', who: 'tomo', when: p => p.runs >= 2 && p.seen.includes('tomo1'), lines: [
    L('tomo', 'Fue hace nueve años. Se acostó un pueblo entero y se levantó medio. Las sopas seguían calientes.', 'It was nine years ago. A whole village went to bed and half of one got up. The soup was still warm.'),
    L('tomo', 'Yo dormía en la bodega. Ferrán, en mi cama, porque la suya tenía goteras. Vinieron a cobrarme a mí.', 'I was asleep in the cellar. Ferrán was in my bed, because his had a leak. It was me they came to collect.', { opts: [
      { t: ['No fue culpa tuya.', 'It was not your fault.'], fx: 'mem:tomoKind', then: [L('tomo', 'Eso me digo. Luego oigo gotear y se me pasa.', 'So I tell myself. Then I hear a drip, and it wears off.')] },
      { t: ['Vamos a traerlo.', 'We will bring him back.'], fx: 'mem:tomoVow', then: [L('tomo', '«Vamos». Hacía mucho que nadie decía «vamos».', '"We". It has been a long time since anyone said "we".')] } ] }) ] },
  { id: 'tomoMemory', who: 'tomo', when: p => p.seen.includes('tomoBoss') && !!(p.flags.m_tomoProud || p.flags.m_tomoLost), lines: [
    L('tomo', 'El primer día me preguntaste si un nombre importa. ¿Sigues pensando lo mismo?', 'On the first day you asked me whether a name matters. Do you still think the same?', { if: 'm_tomoProud' }),
    L('tomo', 'El primer día no sabías ni cómo te llamabas. Mira ahora: te saluda hasta el pozo.', 'On the first day you did not even know what you were called. Look now: even the well says hello.', { if: '!m_tomoProud' }),
    L('hero', 'Importa. Por eso bajo.', 'It matters. That is why I go down.') ] },
  { id: 'tomoTavern', who: 'tomo', when: p => p.build.tavern > 0, lines: [L('tomo', '¡Techo! ¡Tengo techo! Hoy ceno mirando vigas y no goteras.', 'A roof! I have a roof! Tonight I dine under beams, not drips.'), L('tomo', 'Desde ahora, plato caliente antes de cada bajada. Invita la casa.', 'From now on, a hot plate before every descent. On the house.')] },
  { id: 'tomoSecret', who: 'tomo', when: p => p.runs >= 1, lines: [L('tomo', 'Un consejo de quien levantó muros: si una pared está agrietada, está hueca. Y nadie construye huecos por gusto.', 'Advice from someone who\'s built walls: a cracked one is a hollow one. And nobody builds hollows for fun.')] },
  { id: 'tomoBoss', who: 'tomo', when: p => !!p.flags.bossKills, lines: [L('tomo', '¿El Tesorero? ¿TÚ? Mi abuela decía que ese contaba hasta los suspiros.', 'The Treasurer? YOU? My gran said he counted even the sighs.'), L('tomo', 'Mira la plaza. Hay gente. Hacía años que no había gente.', 'Look at the square. There are people. There haven\'t been people in years.')] },
  // ----- Brasa: hizo la corona -----
  { id: 'brasa1', who: 'brasa', when: () => true, lines: [
    L('brasa', 'Esa arma está llorando. ¿La cuidas alguna vez o solo le echas la culpa?', 'That weapon is weeping. Do you ever look after it, or just blame it?'),
    L('brasa', 'Tráeme hierro de la cripta y monedas para el carbón. Yo pongo el mal genio.', 'Bring me iron from the crypt and coins for the coal. I\'ll supply the bad temper.', { opts: [
      { t: ['¿No te importa usar esas monedas?', 'Doesn\'t it bother you, using those coins?'], fx: 'mem:brasaAsk', then: [L('brasa', 'Al fundirlas, el nombre se suelta. Oigo cómo se va a su casa. ¿Por qué crees que tengo la fragua siempre encendida?', 'When they melt, the name comes loose. I hear it go home. Why do you think I never let the forge go out?')] },
      { t: ['Trato hecho.', 'Deal.'], fx: 'mem:brasaDeal', then: [L('brasa', 'Trato no. Aquí nadie usa ya esa palabra.', 'Not a deal. Nobody here uses that word any more.')] } ] }) ] },
  { id: 'brasaDeath', who: 'brasa', when: p => p.deaths >= 1, lines: [L('brasa', 'Has vuelto {entero|entera}. Más o menos.', 'You came back in one piece. More or less.'), L('brasa', 'Los guardias son puro escudo. Rodéalos, o espera a que ataquen: entonces lo bajan.', 'The guards are all shield. Circle them, or wait until they swing: that\'s when it drops.')] },
  { id: 'brasaForge', who: 'brasa', when: p => p.build.forge > 0, lines: [L('brasa', 'Yunque nuevo. Fuelle nuevo. Casi me haces sonreír.', 'New anvil. New bellows. You almost made me smile.'), L('brasa', 'Casi.', 'Almost.')] },
  { id: 'brasaCrown', who: 'brasa', when: p => !!p.flags.bossKills, lines: [
    L('brasa', 'El Tesorero llevaba un sello en el pecho. ¿Lo viste?', 'The Treasurer wore a seal on his chest. Did you see it?', { opts: [
      { t: ['Era tu marca.', 'It was your mark.'], fx: 'mem:sealSeen', then: [L('brasa', 'Yo hice la corona. Dijo que era para una boda. Eso es todo lo que vas a sacarme hoy.', 'I made the crown. He said it was for a wedding. That\'s all you\'ll get from me today.')] },
      { t: ['No me fijé.', 'I didn\'t notice.'], fx: 'mem:sealMissed', then: [L('brasa', 'Mejor. No... mejor no. Fíjate la próxima vez.', 'Good. No... not good. Look next time.')] } ] }) ] },
  { id: 'brasaWeight', who: 'brasa', when: p => !!p.flags.bossKills && p.seen.includes('brasa1'), lines: [
    L('brasa', 'Me preguntaste si me molestaba fundirlas. Hoy te contesto en serio.', 'You asked whether it bothered me to melt them. Today I will answer you properly.', { if: 'm_brasaAsk' }),
    L('brasa', 'Llamaste «trato» a lo nuestro. Te lo perdono si escuchas esto.', 'You called what we have a "deal". I will forgive you if you listen to this.', { if: '!m_brasaAsk' }),
    L('brasa', 'El oro pesa lo que pesa. Estas no. Una de un crío me dobló la muñeca. Pesan lo que les quedaba por vivir.', 'Gold weighs what it weighs. Not these. A child\'s bent my wrist. They weigh whatever life they had left.'),
    L('brasa', 'Él se gasta esos años, uno a uno. Cada moneda que subes es un año que no se come.', 'He spends those years, one by one. Every coin you carry up is a year he does not get to eat.') ] },
  { id: 'brasaSeal', who: 'brasa', when: p => !!p.flags.forestKills && !!(p.flags.m_sealMissed || p.flags.m_sealSeen), lines: [
    L('brasa', '¿Te fijaste esta vez en el sello?', 'Did you look at the seal this time?', { if: 'm_sealMissed' }),
    L('brasa', 'Reconociste mi marca y no se lo has contado a nadie. Lo sé: aquí las paredes son de tabla.', 'You recognised my mark and told nobody. I know: the walls here are planks.', { if: 'm_sealSeen' }),
    L('brasa', 'Un martillo y una luna partida. La pongo en todo lo que no me avergüenza. Aquella vez me equivoqué de sitio.', 'A hammer and a broken moon. I put it on everything I am not ashamed of. That once, I put it in the wrong place.') ] },
  { id: 'brasaSilver', who: 'brasa', when: p => p.silver > 0 && p.build.forge > 0, lines: [L('brasa', 'Eso es plata ahogada. Se templó sola, bajo el agua, durante años.', 'That is drowned silver. It tempered itself, under water, for years.'), L('brasa', 'Con ella paso de seis martillazos a ocho. No me preguntes cómo. Pregúntame cuánto.', 'With it I can go from six hammerings to eight. Don\'t ask how. Ask how much.')] },
  // ----- Lope: el minero que volvió -----
  { id: 'lope1', who: 'lope', when: () => true, lines: [
    L('lope', 'Tres golpes y pausa. Así pedimos ayuda abajo. Llevaba tanto dando golpes que ya no esperaba respuesta.', 'Three knocks and a rest. That\'s how we call for help down there. I\'d knocked so long I no longer expected an answer.'),
    L('lope', 'El Capataz abre las compuertas cuando algo no le cuadra. Las tarimas son nuestras: las clavamos altas por eso.', 'The Foreman opens the gates whenever something won\'t add up. The decks are ours: that\'s why we nailed them high.', { opts: [
      { t: ['¿Quedan más ahí abajo?', 'Are there more down there?'], fx: 'mem:lopeMore', then: [L('lope', 'Quedan cascos. Lo que hay debajo de los cascos… ya lo has visto.', 'There are helmets. What\'s under the helmets… you\'ve seen.')] },
      { t: ['Descansa.', 'Rest.'], fx: 'mem:lopeRest', then: [L('lope', 'Luego. Primero quiero ver el río desde arriba. Desde abajo cansa.', 'Later. First I want to see the river from above. From below it gets old.')] } ] }) ] },
  { id: 'lopeForeman', who: 'lope', when: p => !!p.flags.mineKills, lines: [L('lope', 'He bajado hasta la boca de la mina. No suena el silbato.', 'I went down to the mouth of the mine. The whistle is quiet.'), L('lope', 'Era un buen capataz, antes. Contaba a la gente al salir. Un día empezó a contarla al entrar.', 'He was a good foreman, once. He counted people on their way out. One day he started counting them on the way in.')] },
  { id: 'lopeMemory', who: 'lope', when: p => p.seen.includes('lope1') && !!p.flags.forestKills, lines: [
    L('lope', 'Me mandaste descansar. Probé. Soñé que descansaba y me desperté cansado.', 'You told me to rest. I tried. I dreamt I was resting and woke up tired.', { if: 'm_lopeRest' }),
    L('lope', 'Preguntaste si quedaban más abajo. Desde entonces dejo la puerta sin cerrar.', 'You asked if there were more down there. I have left my door unlocked ever since.', { if: '!m_lopeRest' }) ] },
  { id: 'tomoLope', who: 'tomo', when: p => !!p.flags.metLope, lines: [L('tomo', 'Ese Lope se ha comido tres platos y ha pedido la cuenta. ¡La cuenta! En este pueblo nadie pide eso.', 'That Lope ate three plates and asked for the tab. The tab! Nobody asks for that in this village.')] },
  // ----- Ágata: sabe quién eres -----
  { id: 'agata1', who: 'agata', when: () => true, lines: [
    L('agata', 'Tú...', 'You...'),
    L('agata', 'Perdona. Me has recordado a alguien. Pociones, vendas, consejos: lo que necesites.', 'Forgive me. You reminded me of someone. Potions, bandages, advice: whatever you need.', { opts: [
      { t: ['¿A quién te recuerdo?', 'Who do I remind you of?'], fx: 'mem:agataWho', then: [L('agata', 'A nadie que quieras conocer. Bebe esto antes de bajar.', 'Nobody you\'d want to meet. Drink this before you go down.', { fx: 'potion' })] },
      { t: ['Una poción, gracias.', 'A potion, thanks.'], then: [L('agata', 'La primera es un regalo. Por los viejos... por si acaso.', 'The first is a gift. For old times\'... just in case.', { fx: 'potion' })] } ] }) ] },
  { id: 'agataHeavy', who: 'agata', when: p => !!p.flags.diedHeavy, lines: [L('agata', 'Te encontraron con la espalda doblada. Cargabas con demasiados.', 'They found you bent double. You were carrying too many.'), L('agata', 'No puedes salvarlos a todos en un viaje. Alguien lo intentó una vez, y por eso estamos aquí.', 'You can\'t save them all in one trip. Someone tried that once, and that is why we are here.')] },
  { id: 'agataNames', who: 'agata', when: p => p.names.length >= 2, lines: [L('agata', 'Hoy ha venido una vecina a pedirme jarabe. Hace nueve años que la enterramos.', 'A neighbour came in for syrup today. We buried her nine years ago.'), L('agata', 'Tosía. Nunca me había alegrado tanto de oír una tos.', 'She was coughing. I have never been so glad to hear a cough.')] },
  { id: 'agataTruth', who: 'agata', when: p => !!p.flags.bossKills, lines: [
    L('hero', 'En la sala del tesoro había un libro de cuentas. Con mi letra.', 'There was a ledger in the treasury. In my handwriting.'),
    L('agata', 'No recuerdas tu nombre, pero reconoces tu letra. Qué cruel es eso.', 'You can\'t recall your name, yet you know your own hand. How cruel that is.', { opts: [
      { t: ['¿Qué firmé?', 'What did I sign?'], then: [L('agata', 'La segunda hoja se guardó en el Archivo, al otro lado del Bosque. Hoy son ruinas. Yo no tengo valor para leértela.', 'The second page was kept in the Archive, beyond the Wood. It is all ruins now. I haven\'t the courage to read it to you.')] },
      { t: ['Dime mi nombre.', 'Tell me my name.'], then: [L('agata', 'Si te lo digo, el rey también lo oirá. Todavía no.', 'If I say it, the king will hear it too. Not yet.')] } ] }) ] },
  { id: 'agataSecond', who: 'agata', when: p => !!p.flags.ruinKills || !!p.flags.palaceKept, lines: [
    L('hero', 'La segunda hoja. La primera deuda del libro es la mía. Y al lado hay un nombre raspado.', 'The second page. The first debt in the ledger is mine. And next to it, a name scratched out.'),
    L('agata', 'Lo raspé yo. Era el mío.', 'I scratched it out. It was mine.'),
    L('agata', 'Me iban a cobrar a mí. Tú ofreciste tu nombre en mi lugar, y el rey descubrió que un nombre se podía pagar con otro. Así empezó todo.', 'They were going to collect me. You offered your name in my place, and the king learned that one name could pay for another. That is how it all began.', { opts: [
      { t: ['¿Por qué no me lo dijiste?', 'Why didn\'t you tell me?'], fx: 'mem:agataBlame', then: [L('agata', 'Porque cada mañana que no te acordabas, podía seguir fingiendo que no te debía nada.', 'Because every morning you didn\'t remember, I could go on pretending I owed you nothing.')] },
      { t: ['Lo volvería a firmar.', 'I would sign it again.'], fx: 'mem:agataAgain', then: [L('agata', 'Eso es lo que me da miedo. Queda una hoja. Está en el Palacio, y la guarda él.', 'That is what frightens me. One page is left. It is in the Palace, and he keeps it himself.')] } ] }) ] },
  { id: 'agataBefore', who: 'agata', when: p => !!p.flags.gate2 && p.seen.includes('agataSecond') && !p.flags.ending && !!(p.flags.m_agataBlame || p.flags.m_agataAgain), lines: [
    L('agata', 'Me preguntaste por qué callé. He ensayado la respuesta tres noches. No hay ninguna buena.', 'You asked why I kept quiet. I rehearsed the answer for three nights. There is no good one.', { if: 'm_agataBlame' }),
    L('agata', 'Dijiste que lo volverías a firmar. He escondido todas las plumas de la casa.', 'You said you would sign it again. I have hidden every pen in the house.', { if: '!m_agataBlame' }),
    L('agata', 'Arriba te ofrecerán dos salidas. Quemar el trato es soltarlo: ya nadie podrá cobrar, ni tampoco proteger. Heredarlo es quedarte de guardia para siempre.', 'Up there you will be offered two ways out. To burn the deal is to let go: no one can collect any more, nor protect. To inherit it is to stand guard forever.'),
    L('agata', 'No te diré cuál. Solo que te espero para cenar, elijas la que elijas.', 'I will not tell you which. Only that supper will be waiting, whichever you choose.') ] },
  { id: 'agataBreak', who: 'agata', when: p => p.flags.ending === 1, lines: [
    L('hero', 'Me llamo {yo}.', 'My name is {yo}.'),
    L('agata', 'Dilo otra vez.', 'Say it again.', { opts: [
      { t: ['{yo}.', '{yo}.'], then: [L('agata', 'Ahí estás. Nueve años curando a todo el pueblo, y lo que me faltaba era oír eso.', 'There you are. Nine years healing a whole village, and what I needed was to hear that.')] },
      { t: ['¿Y el tuyo?', 'And yours?'], then: [L('agata', 'Ágata. Lo he llevado encima todo este tiempo gracias a ti. Hoy, por fin, no me pesa.', 'Ágata. I\'ve carried it all this time because of you. Today, at last, it weighs nothing.')] } ] }) ] },
  { id: 'agataCrown', who: 'agata', when: p => p.flags.ending === 2, lines: [
    L('agata', 'Te queda bien. Eso es lo peor de todo.', 'It suits you. That is the worst part.'),
    L('hero', 'Nadie volverá a pagar con su nombre.', 'No one will ever pay with their name again.'),
    L('agata', 'Él también empezó con una promesa. Yo te lo recordaré cada mañana. Con jarabe, si hace falta.', 'He started with a promise too. I will remind you every morning. With syrup, if need be.') ] },
  // ----- Iria y Teo: los que volvieron por el camino -----
  { id: 'iria1', who: 'iria', when: () => true, lines: [
    L('iria', 'Aquí el cielo se ve entero. Se me había olvidado que era tan grande.', 'You can see the whole sky from here. I had forgotten it was this big.'),
    L('iria', 'En mitad de cada zona hay una piedra de camino. Si llegas a ella, se enciende y no se apaga.', 'Halfway through each zone stands a waystone. Reach it and it lights up, and it stays lit.', { opts: [
      { t: ['¿Y sirve para volver?', 'And it helps me get back?'], then: [L('iria', 'Para volver, siempre. Para ir necesito verla desde arriba. Levanta la torre y te llevo hasta la piedra que quieras.', 'To come back, always. To go, I need to see it from above. Raise the tower and I will take you to any stone you like.')] },
      { t: ['¿Cuánto tiempo estuviste allí?', 'How long were you out there?'], then: [L('iria', 'Conté los inviernos por los nudos de una cuerda. Se me acabó la cuerda.', 'I counted winters by the knots in a rope. I ran out of rope.')] } ] }) ] },
  { id: 'iriaTower', who: 'iria', when: p => p.build.tower > 0, lines: [L('iria', 'Desde arriba se ven todas las piedras. Elige zona y te digo por dónde atajar.', 'You can see every stone from up there. Pick a zone and I will tell you the shortcut.'), L('iria', 'Pero ojo: quien ataja llega con menos favores encima.', 'Mind you: whoever takes the shortcut arrives with fewer favours.')] },
  { id: 'iriaMatron', who: 'iria', when: p => !!p.flags.forestKills, lines: [L('iria', 'He oído pájaros en la Umbría. Pájaros de verdad.', 'I heard birds in the Umbra. Real ones.'), L('iria', 'Nueve años callados. Hoy no había quien los hiciera callar.', 'Nine years of silence. Today nothing could shut them up.')] },
  { id: 'teo1', who: 'teo', when: () => true, lines: [
    L('teo', 'Nueve años tallando el mismo nombre para que no se borrara. El mío. Teo. Corto, por suerte.', 'Nine years carving the same name so it would not wear away. Mine. Teo. Short, luckily.'),
    L('teo', 'Tenéis una capilla hecha escombros. Me ofende. Tráeme lo que falta y la levanto.', 'You have a chapel lying in rubble. It offends me. Bring me what is missing and I will raise it.', { opts: [
      { t: ['¿Quién la usaría?', 'Who would use it?'], then: [L('teo', 'Tú. Una llama antes de salir. Elige qué favor te llevas, en vez de esperar a encontrarlo.', 'You. A flame before you set out. Choose which favour you take, instead of waiting to find one.')] },
      { t: ['Trato… quiero decir, vale.', 'Deal… I mean, all right.'], then: [L('teo', 'Aprendes rápido.', 'You learn fast.')] } ] }) ] },
  { id: 'teoChapel', who: 'teo', when: p => p.build.chapel > 0, lines: [L('teo', 'Recta. Ni un dedo de desvío. Lo he medido cuatro veces.', 'Straight. Not a finger off. I measured it four times.'), L('teo', 'Bueno, un dedo. Pero es mi dedo.', 'Well, one finger. But it is my finger.')] },
  { id: 'agataMatron', who: 'agata', when: p => !!p.flags.forestKills, lines: [L('agata', 'La Madre Zarza cuidaba el huerto de la botica, antes. Le pusieron precio a su nombre y echó raíces para no pagarlo.', 'The Bramble Mother tended the apothecary garden once. They put a price on her name, and she took root rather than pay it.'), L('agata', 'He plantado un esqueje suyo. Uno pequeño. Por si se acuerda.', 'I planted a cutting of hers. A small one. In case she remembers.')] },
  { id: 'tomoRuins', who: 'tomo', when: p => !!p.flags.gateRuins, lines: [L('tomo', 'El Archivo. Mi madre me llevaba a ver las estanterías. Decía que allí cabía el pueblo entero.', 'The Archive. My mother used to take me to see the shelves. She said the whole village fitted in there.'), L('tomo', 'Resulta que era verdad. Qué mala gracia.', 'Turns out it was true. Not very funny.')] },
  // ----- Después del Rey -----
  { id: 'ferranHome', who: 'brother', when: () => true, lines: [
    L('brother', 'Tomo dice que desafino en la misma nota de siempre.', 'Tomo says I still miss the same old note.'),
    L('brother', 'La recordé entera, ¿sabes? La canción. Pero si la canto bien, él se pone a llorar. Así que la canto mal.', 'I remembered it all, you know? The song. But if I sing it right, he starts to cry. So I sing it wrong.', { opts: [
      { t: ['Cántala mal, entonces.', 'Sing it wrong, then.'], then: [L('brother', 'Con gusto.', 'Gladly.')] },
      { t: ['Bienvenido a casa.', 'Welcome home.'], then: [L('brother', 'Casa. Sabe a pan. Ya te lo dije: a domingo.', 'Home. It tastes like bread. I told you: like Sunday.')] } ] }) ] },
  { id: 'tomoEnd', who: 'tomo', when: p => !!p.flags.ending, lines: [
    L('tomo', 'Ha vuelto. Mi hermano ha vuelto y lo primero que ha hecho es decir que la sopa está sosa.', 'He is back. My brother is back, and the first thing he did was call my soup bland.'),
    L('tomo', 'No tengo palabras. Yo. Sin palabras. Apúntalo, que no se repite.', 'I have no words. Me. No words. Write it down, it won\'t happen twice.') ] },
  { id: 'brasaPalace', who: 'brasa', when: p => !!p.flags.gate2, lines: [
    L('brasa', 'Vas a subir al Palacio. Entonces te toca saberlo.', 'You are going up to the Palace. Then you should know.'),
    L('brasa', 'La corona no era para una boda. Me pidió un molde. Uno que pudiera guardar un pueblo entero. Y yo, orgullosa, lo hice bien.', 'The crown was not for a wedding. He asked me for a mould. One that could hold a whole village. And I, proud as I was, made it well.', { opts: [
      { t: ['No lo sabías.', 'You didn\'t know.'], then: [L('brasa', 'No pregunté. Es peor. Dale fuerte en la corona: la soldadura izquierda siempre fue mala.', 'I didn\'t ask. That is worse. Hit the crown hard: the left weld was always poor.')] },
      { t: ['¿Se puede romper?', 'Can it be broken?'], then: [L('brasa', 'Todo lo que hago se puede romper. Es lo único honrado que tiene este oficio.', 'Everything I make can be broken. It is the one honest thing about this trade.')] } ] }) ] },
  { id: 'brasaBreak', who: 'brasa', when: p => p.flags.ending === 1, lines: [L('brasa', 'Me trajiste los pedazos. Los fundí esta mañana.', 'You brought me the pieces. I melted them this morning.'), L('brasa', 'He hecho cucharas. Una para cada casa. Es la mejor corona que he forjado.', 'I made spoons. One for every house. It is the best crown I ever forged.')] },
  { id: 'brasaCrown2', who: 'brasa', when: p => p.flags.ending === 2, lines: [L('brasa', 'La llevas torcida. Ven.', 'You are wearing it crooked. Come here.'), L('brasa', 'Le he limado el cierre. Ahora se quita sola cuando quieras. La de él no se quitaba.', 'I filed down the clasp. Now it comes off whenever you like. His never did.')] },
  { id: 'lopeEnd', who: 'lope', when: p => !!p.flags.ending, lines: [L('lope', 'El río baja limpio. He metido los pies y no me ha llamado nadie.', 'The river runs clean. I put my feet in and nobody called me.'), L('lope', 'Voy a pescar. Sin horario. Ya veremos quién se cansa antes, si el pez o yo.', 'I am going fishing. No shift. We\'ll see who tires first, the fish or me.')] },
  // ----- El Cobrador: te devuelve al morir -----
  { id: 'debtBreak', who: 'debt', when: p => p.flags.ending === 1, lines: [
    L('debt', 'He cerrado el libro. Es raro. No sé qué hacer con las manos.', 'I closed the ledger. It is strange. I do not know what to do with my hands.'),
    L('hero', '¿Y tu nombre?', 'And your name?'),
    L('debt', 'Estaba en la última moneda. «Martín». Suena a alguien que llega tarde. Me gusta.', 'It was on the last coin. "Martín". It sounds like someone who arrives late. I like it.'),
    L('debt', 'Si vuelves a caer ahí abajo, te subiré igual. Esta vez, porque quiero.', 'If you fall down there again, I will still carry you up. This time, because I want to.') ] },
  { id: 'debtCrown', who: 'debt', when: p => p.flags.ending === 2, lines: [
    L('debt', 'Majestad. Las cuentas del día: cero deudas. Es el libro más aburrido que he llevado.', 'Majesty. The day\'s accounts: zero debts. It is the dullest ledger I have ever kept.'),
    L('hero', 'Que siga así.', 'Keep it that way.'),
    L('debt', 'Eso mismo dijo él, la primera noche. Te vigilaré, por si acaso. Con cariño.', 'He said just that, on his first night. I will watch you, just in case. Fondly.') ] },
  { id: 'debt1', who: 'debt', when: p => p.deaths >= 1, lines: [
    L('debt', 'Arriba. Aún debes demasiado para morirte.', 'Up you get. You still owe too much to die.'),
    L('hero', '¿Quién eres?', 'Who are you?'),
    L('debt', 'El que cobra. Lo que llevabas encima ya está en su sitio. Tú, por desgracia, también.', 'The one who collects. What you were carrying is back where it belongs. So, sadly, are you.') ] },
  { id: 'debtHeavy', who: 'debt', when: p => !!p.flags.diedHeavy, lines: [
    L('debt', 'Muchas monedas. Muchas personas. ¿Pesaban?', 'So many coins. So many people. Were they heavy?', { opts: [
      { t: ['Demasiado.', 'Too heavy.'], fx: 'mem:heavyKnew', then: [L('debt', 'Al menos esta vez lo has notado.', 'At least this time you noticed.')] },
      { t: ['Devuélvemelas.', 'Give them back.'], fx: 'mem:heavyBack', then: [L('debt', 'Eso mismo dijiste la primera vez que firmaste.', 'That is exactly what you said the first time you signed.')] } ] }) ] },
  { id: 'debtMemory', who: 'debt', when: p => !!(p.flags.m_heavyKnew || p.flags.m_heavyBack) && p.deaths >= 2, lines: [
    L('debt', 'La otra vez me pediste que te las devolviera. He mirado el reglamento. No hay impreso para eso.', 'Last time you asked me to give them back. I checked the rules. There is no form for that.', { if: 'm_heavyBack' }),
    L('debt', 'La otra vez admitiste que pesaban. Casi nadie lo admite. Lo apunté en el margen.', 'Last time you admitted they were heavy. Hardly anyone does. I noted it in the margin.', { if: '!m_heavyBack' }) ] },
  { id: 'debtPalace', who: 'debt', when: p => !!p.flags.metClerk && !p.flags.ending && !!(p.flags.m_clerkAsked || p.flags.m_clerkInvited), lines: [
    L('debt', '«¿Mereció la pena?» Llevo días sin poder sumar por culpa de tu pregunta.', '"Was it worth it?" I have not been able to add up for days because of your question.', { if: 'm_clerkAsked' }),
    L('debt', 'Me dijiste «ven conmigo». Nadie me había invitado a ninguna parte. No sabía qué cara poner.', 'You told me "come with me". No one had ever invited me anywhere. I did not know what face to make.', { if: '!m_clerkAsked' }) ] },
  { id: 'debt3', who: 'debt', when: p => p.deaths >= 3, lines: [L('debt', 'Tres veces. Empiezo a reconocer tus pasos en la escalera.', 'Three times. I am starting to know your step on the stair.'), L('debt', 'No me malinterpretes. Es agradable. Aquí abajo nadie vuelve.', 'Don\'t misunderstand me. It is pleasant. Down here, nobody comes back.')] },
  { id: 'debtBoss', who: 'debt', when: p => !!p.flags.bossKills, lines: [L('debt', 'Has vaciado su tesoro. Mi señor ha preguntado por ti. Por tu nombre.', 'You emptied his treasury. My lord asked about you. By name.'), L('debt', 'Le dije que lo había olvidado. No me hagas mentir dos veces.', 'I told him I had forgotten it. Do not make me lie twice.')] },
];
const BARKS: Partial<Record<Who, Tx[]>> = {
  iria: [['El camino corto es el que ya conoces.', 'The short way is the one you already know.'], ['Si una zarza te corta el paso, córtala tú primero.', 'If a bramble bars your way, cut it first.'], ['El Ciervo no gira. Tú sí.', 'The Stag cannot turn. You can.'], ['Las piedras no se mueven. Es lo que más me gusta de ellas.', 'Stones do not move. It is what I like best about them.']],
  teo: [['Una columna es media vida. La otra media es ponerse detrás.', 'A column is half your life. The other half is standing behind it.'], ['A las Centinelas no les des la espalda. Tampoco a los andamios.', 'Never turn your back on a Sentinel. Or on scaffolding.'], ['La piedra también se cansa. Se le nota en las esquinas.', 'Stone gets tired too. It shows at the corners.'], ['¿Has visto mi cincel? Lo tengo en la mano. Vale.', 'Have you seen my chisel? It is in my hand. Right.']],
  brother: [['Laralá, lará… ¡no, así no era!', 'Lara-la, lara… no, that wasn\'t it!'], ['Barro la taberna. Esta vez con polvo de verdad.', 'I sweep the tavern. With real dust, this time.'], ['Tomo me ha contado tres veces. Sigo siendo uno.', 'Tomo has counted me three times. I am still one.']],
  tomo: [['Baja ligero, sube {vivo|viva}.', 'Go down light, come up alive.'], ['Si oyes tararear, no pegues primero.', 'If you hear humming, don\'t swing first.'], ['Hoy hay sopa. Ayer también. Mañana, sopa.', 'Soup today. Soup yesterday. Tomorrow, soup.']],
  brasa: [['El hierro no miente. La gente sí.', 'Iron doesn\'t lie. People do.'], ['Pega cuando descansen, no cuando griten.', 'Strike when they rest, not when they roar.'], ['No toques eso. Ni eso.', 'Don\'t touch that. Or that.']],
  agata: [['El círculo rojo avisa. Hazle caso.', 'The red circle is a warning. Heed it.'], ['Bebe antes de necesitarlo.', 'Drink before you need to.'], ['Hoy tienes mejor cara. Peor pelo.', 'You look better today. Your hair, less so.']],
  lope: [['Si el agua avisa, sube. Luego preguntas.', 'If the water warns you, climb. Ask later.'], ['Una carga en el agua no es una carga. Es un barril.', 'A charge in the water is no charge. It\'s a barrel.'], ['Todavía me despierto a la hora del turno.', 'I still wake at shift time.']],
  debt: [['Llevo la cuenta. Siempre llevo la cuenta.', 'I keep count. I always keep count.'], ['Suelta unas monedas y los muertos mirarán a otro lado.', 'Drop a few coins and the dead will look away.'], ['¿Otra vez? Ponte {cómodo|cómoda}.', 'Again? Make yourself comfortable.']],
};
export function pending(p: Profile, who: Who) { return TALKS.find(t => t.who === who && !p.seen.includes(t.id) && t.when(p)); }
/** Deja solo lo que corresponde a lo que ya se respondió. */
const holds = (p: Profile, c?: string) => !c || (c[0] === '!' ? !p.flags[c.slice(1)] : !!p.flags[c]);
export function recall(p: Profile, ls: Line[]): Line[] { return ls.filter(l => holds(p, l.if)).map(l => l.opts ? { ...l, opts: l.opts.filter(o => holds(p, o.if)).map(o => o.then ? { ...o, then: recall(p, o.then) } : o) } : l); }
export const talks = TALKS;
/** Primero lo nuevo e importante; si no hay nada, una frase suelta. */
export function talk(p: Profile, who: Who, roll: number): Line[] {
  const t = pending(p, who);
  if (t) { p.seen.push(t.id); return recall(p, t.lines); }
  const now = echo(p, who); if (now) return [{ who, t: now }];
  const b = BARKS[who] ?? [['...', '...'] as Tx]; return [{ who, t: b[Math.floor(roll * b.length) % b.length] }];
}
export const FERRAN: Line[] = [
  L('voice', 'Un esqueleto barre el suelo vacío. Tararea. Desafina siempre en la misma nota.', 'A skeleton sweeps the empty floor, humming. It always misses the same note.'),
  L('ferran', 'No... no debería hablar contigo. Hay turnos. Hay... ¿tú conoces esta canción?', 'I... I shouldn\'t talk to you. There are shifts. There are... do you know this song?', { opts: [
    { t: ['Tomo te busca, Ferrán.', 'Tomo is looking for you, Ferrán.'], fx: 'ferranName mem:ferranNamed', then: [L('ferran', 'Ferrán... Eso sonaba a pan. A domingo.', 'Ferrán... That sounded like bread. Like Sunday.'), L('ferran', 'Dile que la cosecha fue buena. Toma, esto no lo cuentan.', 'Tell him the harvest was good. Take this, they don\'t count it.')] },
    { t: ['Sigue tarareando.', 'Keep humming.'], fx: 'ferranHum mem:ferranHummed', then: [L('ferran', 'Sí. Mientras tarareo, no se me olvida del todo.', 'Yes. While I hum, I don\'t quite forget.'), L('ferran', 'Descansa aquí. Yo vigilo la puerta.', 'Rest here. I\'ll watch the door.')] } ] }),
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
  L('agata', 'Ahí abajo hay gente que aún cumple turno. No hace falta que bajes. Pero si bajas, el agua sube: mira dónde pisas.', 'There are people down there still working their shift. You need not go. But if you do, the water rises: watch your step.'),
];
/** La sala tranquila del Bosque. */
export const IRIA: Line[] = [
  L('voice', 'Un claro. En el centro, una piedra alta y, apoyada en ella, alguien que dibuja un mapa sobre corteza.', 'A clearing. In the middle, a tall stone and, leaning on it, someone drawing a map on bark.'),
  L('iria', 'Shh. Los lobos cuentan pasos. Has dado cuarenta y uno desde el último árbol.', 'Shh. The wolves count steps. You took forty-one from the last tree.', { opts: [
    { t: ['Olmo pregunta por ti.', 'Olmo is asking about you.'], fx: 'iria', then: [L('iria', '¿Olmo? Me debe un farol. Entonces todavía hay quien se acuerda. Iria. Soy Iria.', 'Olmo? He owes me a lantern. So someone still remembers. Iria. I am Iria.'), L('iria', 'Voy por el camino corto. Tú sigue: lo que hay al fondo no te dejará volver sin saludar.', 'I will take the short way. You go on: what waits at the end will not let you leave without a word.')] },
    { t: ['¿Estás perdida?', 'Are you lost?'], fx: 'iria', then: [L('iria', '¿Yo? Sé dónde está cada árbol. Lo que no sabía era si quedaba algún sitio al que volver.', 'Me? I know where every tree is. What I did not know was whether there was still a place to go back to.')] } ] }),
];
/** La sala tranquila de las Ruinas. */
export const TEO: Line[] = [
  L('voice', 'Clinc. Clinc. Un hombre lleno de polvo talla tres letras en una pared que ya las tiene cien veces.', 'Clink. Clink. A dust-covered man carves three letters into a wall that already bears them a hundred times.'),
  L('teo', 'No me distraigas. Si paro, se borra.', 'Do not distract me. If I stop, it fades.', { opts: [
    { t: ['Te llamas Teo. Lo pone ahí.', 'Your name is Teo. It says so there.'], fx: 'teo', then: [L('teo', '…Teo. Dicho por otro suena distinto. Suena a alguien.', '…Teo. It sounds different when someone else says it. It sounds like somebody.'), L('teo', 'Guardo el cincel. Pero cuidado con el sol de ahí dentro: gira. Usa las columnas. Las hice yo, aguantan.', 'I am putting the chisel away. But mind the sun in there: it turns. Use the columns. I made them, they hold.')] },
    { t: ['Hay una pared nueva en la aldea.', 'There is a new wall in the village.'], fx: 'teo', then: [L('teo', '¿Sin tallar? ¿Entera? No me lo digas dos veces.', 'Uncarved? A whole one? Do not say it twice.')] } ] }),
];
/** Se cuentan una vez, cuando cada camino se abre. */
export const GATE_FOREST: Line[] = [
  L('voice', 'Al oeste, las zarzas que cerraban el Bosque se han secado en una noche. Queda un arco de ramas, y detrás, verde.', 'To the west, the brambles that sealed the Wood withered overnight. An arch of branches remains and, beyond it, green.'),
  L('agata', 'El camino del Archivo pasa por la Umbría. Si algo brota a tus pies, córtalo sin pensar.', 'The road to the Archive runs through the Umbra. If something sprouts at your feet, cut it without thinking.'),
];
export const GATE_RUINS: Line[] = [
  L('voice', 'Al noreste, tras el río, asoman columnas blancas. El Bosque las había tapado durante nueve años.', 'To the north-east, across the river, white columns rise. The Wood had hidden them for nine years.'),
  L('agata', 'Allí se guardaba cada nombre del valle. Y allí sigue quien los guardaba.', 'Every name in the valley was kept there. And the one who kept them is still there.'),
];
export const MATRON_IN: Line[] = [
  L('matron', 'Otro par de pies. Pisan, pisan… y nunca preguntan a quién pisan.', 'Another pair of feet. Treading, treading… and never asking whom they tread on.'),
  L('hero', 'Solo quiero pasar.', 'I only want to pass.'),
  L('matron', 'Eso dijeron los que vinieron a cobrarme. Ahora son abono.', 'So said the ones who came to collect me. They are compost now.'),
];
export const MATRON_AGAIN: Line[] = [
  L('matron', 'Me cortaste. He vuelto a brotar. Es lo único que sé hacer.', 'You cut me. I sprouted again. It is the only thing I know how to do.'),
  L('matron', 'Esta vez he echado raíces más hondas.', 'This time I put down deeper roots.'),
];
export const MATRON_OUT: Line[] = [
  L('matron', 'Ah… el huerto. ¿Alguien ha regado el huerto?', 'Ah… the garden. Has anyone watered the garden?'),
  L('voice', 'Las zarzas se abren como una cortina. Entre las raíces hay un delantal de boticaria, doblado con cuidado.', 'The brambles part like a curtain. Among the roots lies an apothecary\'s apron, neatly folded.'),
];
export const ARCHIVIST_IN: Line[] = [
  L('archivist', 'Silencio en la sala. Expediente setenta y siete: «Contable». Ausente desde hace nueve años.', 'Silence in the hall. File seventy-seven: "Bookkeeper". Absent these nine years.'),
  L('hero', 'Dame la segunda hoja.', 'Give me the second page.'),
  L('archivist', 'Nada sale del Archivo. Ni las hojas. Ni quien las pide.', 'Nothing leaves the Archive. Not the pages. Not those who ask for them.'),
];
export const ARCHIVIST_AGAIN: Line[] = [
  L('archivist', 'He abierto un expediente nuevo sobre tus visitas. Ya tiene tomo segundo.', 'I opened a new file on your visits. It is already in its second volume.'),
  L('archivist', 'Volví a colocar cada losa por orden alfabético. No toques nada.', 'I put every slab back in alphabetical order. Touch nothing.'),
];
export const ARCHIVIST_OUT: Line[] = [
  L('archivist', 'Préstamo… autorizado. Devuélvase… cuando…', 'Loan… approved. To be returned… when…'),
  L('voice', 'Bajo la máscara hay un cajón. Dentro, la segunda hoja del libro. La primera deuda lleva tu firma. A su lado, un nombre raspado con prisa.', 'Beneath the mask is a drawer. Inside, the second page of the ledger. The first debt bears your signature. Beside it, a name scratched out in a hurry.'),
];
/** Para quien ya tenía la segunda hoja antes de que existieran las Ruinas. */
export const ARCHIVIST_COPY: Line[] = [ARCHIVIST_OUT[0], L('voice', 'Bajo la máscara hay un cajón. Dentro, una copia de la hoja que ya conoces. En el margen, con otra letra: «No reclamar. Pagó por amor».', 'Beneath the mask is a drawer. Inside, a copy of the page you already know. In the margin, in another hand: "Do not collect. Paid out of love."')];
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
  L('voice', 'En su cartera, seca y doblada en cuatro, está la lista del turno. Cientos de nombres. Al lado de cada uno, la misma palabra: «presente».', 'In his satchel, dry and folded in four, is the shift list. Hundreds of names. Beside each one, the same word: "present".'),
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
/** La sala tranquila del Palacio: el despacho del Cobrador. */
export const CLERK: Line[] = [
  L('voice', 'Un despacho pequeño entre tanto mármol. Un farol, una silla coja y un libro abierto. Alguien te esperaba.', 'A small office amid all the marble. A lantern, a lame chair and an open ledger. Someone was waiting for you.'),
  L('debt', 'Aquí no cobro. Es mi descanso. Dura lo que tarda la vela.', 'I do not collect here. This is my break. It lasts as long as the candle.'),
  L('debt', 'Yo fui el primero, ¿sabes? Antes que tú, antes que el pueblo. Vendí mi nombre por un trabajo fijo.', 'I was the first, you know. Before you, before the village. I sold my name for steady work.', { opts: [
    { t: ['¿Y mereció la pena?', 'Was it worth it?'], fx: 'clerk mem:clerkAsked', then: [L('debt', 'Nadie me lo había preguntado. No.', 'No one had ever asked me. No.'), L('debt', 'Llévate esto. Y escucha: tras cada muro agrietado hay una página que arranqué del libro. Una por zona. Con las tres, el Rey tendría que negociar.', 'Take this. And listen: behind each cracked wall is a page I tore from the ledger. One per zone. With all three, the King would have to bargain.')] },
    { t: ['Ven conmigo.', 'Come with me.'], fx: 'clerk mem:clerkInvited', then: [L('debt', 'Si me voy, ¿quién te sube cuando caes?', 'If I leave, who carries you up when you fall?'), L('debt', 'Toma. Y busca tras los muros agrietados: escondí tres páginas del libro, una por zona. Con las tres, el Rey tendría que negociar.', 'Here. And look behind the cracked walls: I hid three pages of the ledger, one per zone. With all three, the King would have to bargain.')] } ] }),
];
/** Se cuenta una vez, cuando el Palacio se abre. */
export const GATE_PALACE: Line[] = [
  L('voice', 'En las montañas, una puerta que nunca respondió se abre sin que nadie la toque.', 'Up in the mountains, a gate that never answered opens with no one touching it.'),
  L('agata', 'Te ha visto venir. La tercera hoja la guarda él, en persona.', 'He has seen you coming. He keeps the third page himself.'),
  L('tomo', 'Sus losas cobran a quien las pisa. Si brillan, no te quedes a admirarlas.', 'His slabs charge whoever stands on them. If they glow, don\'t stay to admire them.'),
];
export const KING_IN: Line[] = [
  L('king', 'Contable. Nueve años tarde, y aún traes la misma cara de hacer cuentas.', 'Bookkeeper. Nine years late, and still that same face of doing sums.'),
  L('hero', 'Vengo a por la última hoja.', 'I have come for the last page.'),
  L('king', 'Es la única que está en blanco. La guardo para mí. El día que alguien escriba en ella mi nombre, moriré.', 'It is the only blank one. I keep it for myself. The day someone writes my name on it, I will die.'),
  L('king', 'Por suerte, lo he olvidado.', 'Fortunately, I have forgotten it.'),
];
export const KING_AGAIN: Line[] = [
  L('king', 'Un rey sin nombre no puede morir del todo. Solo se repite.', 'A nameless king cannot quite die. He only repeats.'),
  L('king', 'Otra vez tú. Vacía los bolsillos: hoy cobro doble.', 'You again. Empty your pockets: today I charge double.'),
  L('king', 'He soñado que me llamabas por mi nombre. Fue un sueño horrible.', 'I dreamt you called me by my name. It was a horrible dream.'),
];
export const KING_OUT: Line[] = [
  L('king', 'Espera. Espera… Recuerdo algo. Una mujer me llamaba para cenar. ¿Cómo… cómo me llamaba?', 'Wait. Wait… I remember something. A woman calling me to supper. What… what did she call me?'),
  L('voice', 'La corona rueda por el mármol. En la tercera hoja, la que creía en blanco, hay una línea casi borrada. Es tu letra. Es tu nombre.', 'The crown rolls across the marble. On the third page, the one he thought blank, there is a line almost gone. It is your handwriting. It is your name.'),
  L('hero', '{yo}. Me llamo {yo}.', '{yo}. My name is {yo}.'),
];
export const ENDINGS: Record<1 | 2, { name: Tx; text: Tx; lines: Line[]; seen: string }> = {
  1: { seen: 'endBreak', name: ['Romper el trato', 'Break the deal'], text: ['Quemar el libro y devolver cada nombre.', 'Burn the ledger and give every name back.'], lines: [
    L('voice', 'Acercas la hoja a la antorcha. Arde despacio, como arden las cosas que han esperado mucho.', 'You bring the page to the torch. It burns slowly, the way things burn when they have waited long.'),
    L('voice', 'Cuatrocientas doce mil noventa y una monedas dicen su nombre a la vez. Suena como la lluvia.', 'Four hundred and twelve thousand and ninety-one coins say their names at once. It sounds like rain.'),
    L('king', 'Anselmo. Era… Anselmo. La sopa se enfría.', 'Anselmo. It was… Anselmo. The soup is getting cold.'),
    L('voice', 'El trono está vacío. Abajo, en el valle, alguien abre una ventana. Luego otra. Luego todas.', 'The throne is empty. Down in the valley, someone opens a window. Then another. Then all of them.') ] },
  2: { seen: 'endCrown', name: ['Heredar la corona', 'Inherit the crown'], text: ['Firmar con las tres páginas y cambiar las reglas desde dentro.', 'Sign with the three pages and change the rules from within.'], lines: [
    L('voice', 'Juntas las tres páginas. Encajan. Son las condiciones que él nunca leyó: quien lleve la corona decide qué se cobra.', 'You join the three pages. They fit. They are the terms he never read: whoever wears the crown decides what is owed.'),
    L('hero', 'Entonces firmo. Y no se cobra nada.', 'Then I sign. And nothing is owed.'),
    L('king', 'Yo también dije eso. Que te dure más que a mí, {yo}.', 'I said that too. May it last you longer than it did me, {yo}.'),
    L('voice', 'La corona pesa más de lo que parece. Los nombres vuelven al valle. El tuyo se queda arriba, de guardia, para que nadie vuelva a venderlo.', 'The crown is heavier than it looks. The names go back to the valley. Yours stays above, on watch, so that no one ever sells it again.') ] },
};
export const CREDITS: Tx[] = [
  ['Valdehondo', 'Valdehondo'], ['Figuras 3D: KayKit, de Kay Lousberg (CC0)', '3D figures: KayKit, by Kay Lousberg (CC0)'], ['Motor gráfico: Three.js (MIT)', 'Graphics engine: Three.js (MIT)'], ['Diseño, historia, código y sonido hechos para este juego', 'Design, story, code and sound made for this game'], ['Gracias por bajar. Y por volver.', 'Thank you for going down. And for coming back.'],
];

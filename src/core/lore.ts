/** La historia que no se cuenta hablando: capítulos, lo que se va sabiendo, notas de las salas, objetos y lo que gritan los jefes. */
import { BASES, LEGENDS, type SetId, type Tx } from './data';
import type { Line } from './story';
import type { Profile } from './profile';
import type { BossKind, ZoneId } from './run';

const f = (p: Profile, k: string) => !!p.flags[k];
/** Cada capítulo termina cuando cae quien lo guarda. El primero que no se cumple es el actual. */
export interface Chapter { name: Tx; done: (p: Profile) => boolean; now: Tx; past: Tx }
export const CHAPTERS: Chapter[] = [
  { name: ['Despertar sin nombre', 'Waking Nameless'], done: p => f(p, 'bossKills'), now: ['Alguien te quitó el nombre. Baja a la Cripta y vence a quien guarda las monedas.', 'Someone took your name. Go down to the Crypt and beat whoever guards the coins.'], past: ['Venciste a quien contaba los nombres. En su libro había una letra que conocías: la tuya.', 'You beat the one who counted the names. In the ledger was a hand you knew: your own.'] },
  { name: ['Con tu propia letra', 'In Your Own Hand'], done: p => f(p, 'forestKills') || f(p, 'ruinKills') || f(p, 'palaceKept'), now: ['Al libro le falta la segunda hoja. Está en el Archivo, al otro lado del Bosque.', 'The ledger is missing its second page. It lies in the Archive, beyond the Wood.'], past: ['Cruzaste la Umbría. Quien cerraba el paso solo defendía su huerto.', 'You crossed the Umbra. The one barring the way was only guarding a garden.'] },
  { name: ['La segunda hoja', 'The Second Page'], done: p => f(p, 'ruinKills') || f(p, 'palaceKept'), now: ['Las Ruinas están abiertas. Encuentra la segunda hoja del libro.', 'The Ruins are open. Find the second page of the ledger.'], past: ['La primera deuda del libro es tuya. Diste tu nombre para que no cobraran a Ágata.', 'The first debt in the ledger is yours. You gave your name so they would not collect Ágata.'] },
  { name: ['El Rey sin Nombre', 'The Nameless King'], done: p => f(p, 'kingKills'), now: ['La última hoja la guarda él. Sube al Palacio y recupera tu nombre.', 'He keeps the last page himself. Climb to the Palace and take back your name.'], past: ['En la hoja que él creía en blanco estaba tu nombre.', 'On the page he thought blank, there was your name.'] },
  { name: ['Lo que hiciste con el trato', 'What You Did with the Deal'], done: () => false, now: ['El trato es tuyo. El valle sigue, y abajo aún quedan nombres.', 'The deal is yours. The valley goes on, and there are still names below.'], past: ['', ''] },
];
export const chapter = (p: Profile) => CHAPTERS.findIndex(c => !c.done(p));

/** Lo que el jugador sabe y cómo lo supo. Lo que falta se enseña como un hueco, sin contar qué dirá. */
export interface Clue { t: Tx; when: (p: Profile) => boolean }
const note = (id: string) => (p: Profile) => p.seen.includes('note:' + id), told = (id: string) => (p: Profile) => p.seen.includes(id), any = (...w: Clue['when'][]) => (p: Profile) => w.some(x => x(p));
export const MYSTERIES: { q: Tx; clues: Clue[] }[] = [
  { q: ['¿Quién soy?', 'Who am I?'], clues: [
    { t: ['Desperté en la Cripta, entre monedas, sin nombre.', 'I woke in the Crypt, among coins, without a name.'], when: p => f(p, 'intro') },
    { t: ['Llevaba las cuentas del Rey. El libro tiene mi letra.', 'I kept the King\'s accounts. The ledger is in my hand.'], when: p => f(p, 'bossKills') },
    { t: ['Entregué mi nombre a cambio del de Ágata.', 'I gave up my name in exchange for Ágata\'s.'], when: any(p => f(p, 'ruinKills'), told('agataSecond')) },
    { t: ['Me llamo {yo}.', 'My name is {yo}.'], when: p => f(p, 'ending') } ] },
  { q: ['¿Qué pasó en Valdehondo?', 'What happened in Valdehondo?'], clues: [
    { t: ['El Rey cobró a cada vecino con su nombre. Quien lo pierde, baja y olvida.', 'The King charged every neighbour their name. Whoever loses it goes down, and forgets.'], when: p => f(p, 'intro') },
    { t: ['Todo empezó una noche, hace nueve años: una sola firma, y al alba faltaba medio pueblo.', 'It all began one night, nine years ago: a single signature, and by dawn half the village was gone.'], when: any(note('crypt2'), told('tomoNight')) },
    { t: ['Mi firma le enseñó que un nombre puede pagar por otro. Desde entonces cobró a familias enteras.', 'My signature taught him that one name can pay for another. After that he collected whole families.'], when: any(p => f(p, 'ruinKills'), told('agataSecond')) } ] },
  { q: ['¿Por qué pesan las monedas?', 'Why are the coins so heavy?'], clues: [
    { t: ['Cada moneda es el nombre de alguien. Brasa los oye irse al fundirlas.', 'Every coin is someone\'s name. Brasa hears them leave as they melt.'], when: any(told('brasa1'), p => f(p, 'ending')) },
    { t: ['Pesan los años que a cada uno le quedaban por vivir. La moneda de un niño pesa más que la de un viejo.', 'What weighs is the years each one had left to live. A child\'s coin is heavier than an old man\'s.'], when: any(note('mines1'), told('brasaWeight')) },
    { t: ['Los muertos no oyen el metal: oyen que alguien los lleva hacia arriba.', 'The dead do not hear the metal: they hear someone carrying them upward.'], when: any(note('ruins2'), told('ferranHome')) } ] },
  { q: ['¿Quién es el Rey sin Nombre?', 'Who is the Nameless King?'], clues: [
    { t: ['Un rey que no quiso morir. La muerte llama por el nombre, así que borró el suyo.', 'A king who refused to die. Death calls you by name, so he erased his own.'], when: any(note('forest2'), told('brasaPalace')) },
    { t: ['No es eterno: gasta los años que guardan las monedas.', 'He is not eternal: he spends the years the coins hold.'], when: any(note('palace1'), p => f(p, 'kingKills')) },
    { t: ['Se llamaba Anselmo. Alguien lo esperaba para cenar.', 'He was called Anselmo. Someone was waiting for him at supper.'], when: p => f(p, 'endBreak') } ] },
  { q: ['¿Qué se puede hacer con el trato?', 'What can be done with the deal?'], clues: [
    { t: ['El libro sigue en vigor mientras exista la última hoja.', 'The ledger holds for as long as the last page exists.'], when: any(note('ruins3'), told('agataSecond')) },
    { t: ['Romperlo: nadie vuelve a tener poder sobre un nombre, ni para cobrarlo ni para protegerlo.', 'Break it: no one ever again holds power over a name, neither to collect it nor to protect it.'], when: p => f(p, 'endBreak') || f(p, 'kingKills') },
    { t: ['Heredarlo: nadie paga, pero alguien tiene que quedarse arriba vigilando que siga así. Y ese alguien eres tú.', 'Inherit it: nobody pays, but someone must stay up there making sure of it. And that someone is you.'], when: any(note('palace3'), p => f(p, 'endCrown')) } ] },
];
export const known = (p: Profile) => MYSTERIES.reduce((n, m) => n + m.clues.filter(c => c.when(p)).length, 0);
export const CLUES = MYSTERIES.reduce((n, m) => n + m.clues.length, 0);

/** Hojas sueltas: una por expedición como mucho, siempre en una sala ya limpia. */
export const NOTES: Record<ZoneId, { id: string; from: Tx; t: Tx }[]> = {
  crypt: [
    { id: 'crypt1', from: ['Arañado en la pared', 'Scratched on the wall'], t: ['«Me llamo Se. Me llamo Seb. Me llamo S.» Debajo, la misma mano ha dibujado un perro. Del perro sí se acordaba.', '"My name is Se. My name is Seb. My name is S." Below, the same hand has drawn a dog. The dog, they still remembered.'] },
    { id: 'crypt2', from: ['Carta sin enviar', 'Unsent letter'], t: ['«Anoche firmaron algo en el palacio. Una sola firma. Esta mañana la calle del molino está vacía y las mesas siguen puestas.»', '"They signed something at the palace last night. One signature. This morning Mill Street is empty and the tables are still laid."'] },
    { id: 'crypt3', from: ['Tablilla del Tesorero', 'The Treasurer\'s tablet'], t: ['«Un nombre se olvida. Una moneda, no. Le estamos haciendo un favor al pueblo.» La segunda frase está subrayada tres veces.', '"A name is forgotten. A coin is not. We are doing the people a favour." The second sentence is underlined three times.'] },
  ],
  forest: [
    { id: 'forest1', from: ['Etiqueta de un huerto', 'Garden label'], t: ['«Manzanilla. Para Ágata, que duerme mal.» La estaca tiene brotes nuevos.', '"Chamomile. For Ágata, who sleeps badly." The stake has sprouted.'] },
    { id: 'forest2', from: ['Diario de un paje', 'A page\'s diary'], t: ['«Hoy el Rey ha mandado raspar su nombre de los cuadros, de las cucharas y de la tumba de su madre. Dice que la muerte llama por el nombre, y que a él no le va a encontrar.»', '"Today the King had his name scraped off the portraits, the spoons and his mother\'s grave. He says death calls you by name, and it will not find him."'] },
    { id: 'forest3', from: ['Corteza tallada', 'Carved bark'], t: ['«Á. y…, el año de la buena cosecha.» El segundo nombre está raspado. El corazón, torcido. La letra te resulta familiar.', '"Á. and…, the year of the good harvest." The second name is scraped off. The heart is crooked. The handwriting looks familiar.'] },
    { id: 'forest4', from: ['Nota clavada en un tronco', 'Note nailed to a trunk'], t: ['«El cuervo del camino se fue cuando se fue la gente. Volverá con ella. Conoce la garra de los suyos, y solo se acerca a quien sabe esperar sin moverse.»', '"The raven of the road left when the people left. It will return with them. It knows the claw of its kin, and only comes close to those who can wait without moving."'] },
  ],
  mines: [
    { id: 'mines1', from: ['Libreta de pesos', 'Weight log'], t: ['«Viejo del horno: tres adarmes. Moza del río: once. El niño de Lope: veintiséis. No es el metal. Son los años que les quedaban.»', '"Old man from the bakehouse: three drams. Girl from the river: eleven. Lope\'s boy: twenty-six. It is not the metal. It is the years they had left."'] },
    { id: 'mines2', from: ['Parte de turno', 'Shift report'], t: ['«Entran 40. Salen 40. Entran 40. Salen 31. Entran 40.» El Capataz corrigió el 31 a mano.', '"40 in. 40 out. 40 in. 31 out. 40 in." The Foreman corrected the 31 by hand.'] },
    { id: 'mines3', from: ['Casco abandonado', 'Abandoned helmet'], t: ['Dentro, con tiza: «Si lo encuentras, no me busques. Busca a mi hija y dile que el agua no duele».', 'Inside, in chalk: "If you find this, do not look for me. Find my daughter and tell her the water does not hurt."'] },
    { id: 'mines4', from: ['Cordel con un hueco', 'String with a gap'], t: ['«La Campanera se quedó con la voz de todas las campanas. La mía no suena desde entonces. La llevaré al cuello el día que caiga, por si se la devuelve.»', '"The Bell Warden kept the voice of every bell. Mine has been mute ever since. I will wear it round my neck the day she falls, in case she gives it back."'] },
  ],
  ruins: [
    { id: 'ruins1', from: ['Ficha del Archivo', 'Archive card'], t: ['«Aquí se guarda el nombre de cada recién nacido, para que nadie pueda quitárselo.» Sello tachado. Sello nuevo encima: el del Rey.', '"Here the name of every newborn is kept, so that no one can take it." Seal crossed out. A new seal on top: the King\'s.'] },
    { id: 'ruins2', from: ['Estudio sobre los huesos', 'A study of bones'], t: ['«No atacan a quien roba. Atacan a quien sube. Creo que quieren ir con él y ya no saben pedirlo.»', '"They do not attack thieves. They attack whoever climbs. I think they want to go along, and no longer know how to ask."'] },
    { id: 'ruins3', from: ['Cláusula suelta', 'Loose clause'], t: ['«El trato dura lo que dure su última hoja. Si arde, queda saldado. Si se firma de nuevo, cambia de dueño.»', '"The deal lasts as long as its last page. If it burns, it is settled. If it is signed anew, it changes hands."'] },
    { id: 'ruins4', from: ['Base de un reloj', 'Base of a dial'], t: ['«Lleva la sombra en la mano y deja que el rayo dé su vuelta entera sin rozarte. Entonces sabrás qué hora es cuando no es ninguna.»', '"Carry the shadow in your hand and let the ray make its full turn without touching you. Then you will know what time it is when it is no time at all."'] },
  ],
  palace: [
    { id: 'palace1', from: ['Cuenta de la despensa', 'Pantry account'], t: ['«Gastado hoy por Su Majestad: nueve monedas. Nueve años de otro. Ha pedido que mañana sean menos. No serán menos.»', '"Spent today by His Majesty: nine coins. Nine years of someone else\'s. He asked for fewer tomorrow. It will not be fewer."'] },
    { id: 'palace2', from: ['Menú de una cena', 'Supper menu'], t: ['«Sopa de ajo. Servida cada noche a las ocho desde hace nueve años. Nadie la toma. Nadie se atreve a preguntar por qué.»', '"Garlic soup. Served every night at eight for nine years. Nobody eats it. Nobody dares to ask why."'] },
    { id: 'palace3', from: ['Consejo a mi sucesor', 'Advice to my successor'], t: ['«La corona no te hace dueño. Te hace guardia. Yo pedí ser dueño.» Sin firma, claro.', '"The crown does not make you the owner. It makes you the guard. I asked to be the owner." Unsigned, of course.'] },
  ],
};
export const noteOf = (id: string) => Object.values(NOTES).flat().find(n => n.id === id)!;
export const nextNote = (p: Profile, z: ZoneId) => NOTES[z].find(n => !p.seen.includes('note:' + n.id));

/** De dónde viene cada objeto con nombre propio. */
export const LEGEND_LORE: Record<string, Tx> = {
  collector: ['Colgaba detrás de la mesa del Tesorero. Nunca la usó: decía que mancharla era perder dinero.', 'It hung behind the Treasurer\'s desk. He never used it: staining it, he said, was losing money.'],
  widow: ['La empuñó una panadera la noche de la firma. Bajó a buscar a su marido y nadie la vio subir.', 'A baker carried it on the night of the signature. She went down for her husband and nobody saw her climb back.'],
  comet: ['Rosaura la talló para señalar estrellas. Las estrellas empezaron a venir.', 'Rosaura carved it to point at stars. The stars began to come.'],
  verdict: ['El último juez del valle la colgó sobre su puerta: «Para todos por igual».', 'The last judge of the valley hung it over the door: "The same for everyone".'],
  leadheart: ['Un recaudador cosió dentro las monedas que no quiso entregar. Son once. Todas de niños.', 'A tax collector sewed inside it the coins they refused to hand over. There are eleven. All children\'s.'],
  nameless: ['El primer nombre que se fundió dejó esta muesca. Quien lo llevaba se llamaba Martín.', 'The first name ever melted left this notch. Its owner was called Martín.'],
  headsman: ['El verdugo dejaba hablar a todos antes. De ahí el nombre del hacha.', 'The headsman let everyone speak first. Hence the name of the axe.'],
  oath: ['Prometía proteger al Rey. La inscripción sigue; el nombre del Rey, raspado.', 'It swore to protect the King. The inscription remains; the King\'s name, scraped off.'],
  lastwinter: ['Tejida con la nieve de un año sin primavera. Fue el año en que el Rey dejó de envejecer.', 'Woven from the snow of a year without spring. It was the year the King stopped ageing.'],
  moonless: ['La usaba quien llevaba cartas entre la aldea y los de abajo. Llegaron casi todas.', 'It belonged to whoever carried letters between the village and those below. Nearly all arrived.'],
  bottomless: ['Olmo jura que metió aquí un farol y que aún lo busca.', 'Olmo swears he put a lantern in here and is still looking for it.'],
  splitbell: ['Sonó una vez por cada nombre cobrado. Se rajó con el último: el de un recién nacido.', 'It rang once for each name collected. It cracked on the last: a newborn\'s.'],
  undertow: ['El anillo de una minera. El agua se lo quitó y luego se lo devolvió, avergonzada.', 'A miner\'s ring. The water took it from her, then gave it back, ashamed.'],
  shortfuse: ['La mochila de quien quiso volar las compuertas. Le faltó un minuto.', 'The pack of someone who tried to blow up the gates. They were one minute short.'],
  lastlight: ['Nueve mineros se turnaron la misma lámpara. Aún está caliente.', 'Nine miners took turns with one lamp. It is still warm.'],
  evergreen: ['La primera hoja del huerto de la Madre Zarza, antes de que tuviera ese nombre.', 'The first leaf of the Bramble Mother\'s garden, from before she had that name.'],
  briarheart: ['Las zarzas crecieron alrededor de quien dormía en el bosque. Para abrigarlo, creían.', 'The brambles grew around someone asleep in the wood. To keep them warm, they thought.'],
  sundisc: ['Marcaba la hora de abrir el Archivo. Desde la firma marca siempre la misma.', 'It told the hour the Archive opened. Since the signature it always tells the same one.'],
  stoneface: ['Un guardián del Archivo no quiso marcharse. Con los años dejó de poder.', 'A keeper of the Archive refused to leave. In time, they no longer could.'],
  paidoff: ['Dentro hay un recibo: «Pagado por amor. No reclamar». La letra es de Ágata.', 'Inside is a receipt: "Paid out of love. Do not collect." The hand is Ágata\'s.'],
  kingsbane: ['Brasa la forjó el día después de entregar la corona. Nunca dijo para quién.', 'Brasa forged it the day after delivering the crown. She never said for whom.'],
  ownname: ['Una medalla de cuna. Alguien raspó el nombre y dejó sitio para otro.', 'A cradle medal. Someone scraped the name off and left room for another.'],
  highbrow: ['La llevaba la única persona que no se inclinó ante el Rey. Era bajita. Ayudaba el casco.', 'Worn by the only person who did not bow to the King. They were short. The helmet helped.'],
  longroad: ['Iria las dejó en la última piedra de camino, por si alguien venía detrás.', 'Iria left them at the last waystone, in case someone came after.'],
};
export const SET_LORE: Record<SetId, Tx> = {
  siege: ['De los que defendieron la puerta de la aldea la noche de la firma. Aguantaron hasta el alba.', 'From those who held the village gate on the night of the signature. They lasted until dawn.'],
  wolves: ['De los pastores de la Umbría. Los lobos y ellos tenían un acuerdo, y nadie tuvo que firmarlo.', 'From the shepherds of the Umbra. They and the wolves had an agreement, and nobody had to sign it.'],
  stars: ['De quienes contaban estrellas en el Archivo. Decían que eran nombres que nadie podría cobrar.', 'From those who counted stars at the Archive. They called them names no one could ever collect.'],
  frost: ['Del año sin primavera. Quien la llevaba salía a buscar a los que no volvían.', 'From the year without spring. Its wearers went out looking for those who did not return.'],
  dusk: ['De los que sacaban gente del valle de noche. Ninguno dejó escrito su nombre. Por eso se salvaron.', 'From those who smuggled people out of the valley by night. None wrote down their name. That is what saved them.'],
  hunt: ['De los batidores que siguieron a los recaudadores hasta el Palacio. Volvió su perro.', 'From the scouts who followed the collectors to the Palace. Their dog came back.'],
};
/** Historia de un objeto: la suya si tiene nombre propio, o la de su conjunto. */
export const loreOf = (base: string): Tx | undefined => LEGEND_LORE[base] ?? (b => b?.set && SET_LORE[b.set])([...BASES, ...LEGENDS].find(b => b.id === base));

/** Lo que dicen los jefes sin parar la pelea. */
export const SHOUTS: Record<BossKind, { two: Tx; three: Tx; hurt: Tx; heavy: Tx }> = {
  boss: { two: ['¡Cuidado con el suelo! ¡Está todo contado!', 'Mind the floor! It is all counted!'], three: ['¡Mi armadura! ¡Son ahorros!', 'My armour! Those are savings!'], hurt: ['Eso va a tu cuenta.', 'That goes on your tab.'], heavy: ['¡Llevas lo mío encima! ¡Lo OIGO!', 'You are carrying what is mine! I can HEAR it!'] },
  bell: { two: ['Más fuerte. Aún duermen.', 'Louder. They are still asleep.'], three: ['¡Que se despierten todos!', 'Let them all wake!'], hurt: ['Una por ti.', 'One toll for you.'], heavy: ['Tintineas al andar. Qué bonito.', 'You jingle as you walk. How lovely.'] },
  foreman: { two: ['¡Horas extra!', 'Overtime!'], three: ['¡Nadie ficha la salida!', 'Nobody clocks out!'], hurt: ['¡Más brío ahí!', 'Look lively there!'], heavy: ['¡Con esa carga no flotas!', 'You will not float with that load!'] },
  matron: { two: ['No me pises las raíces.', 'Stay off my roots.'], three: ['¡Florece! ¡Aunque duela!', 'Bloom! Even if it hurts!'], hurt: ['Así se abona la tierra.', 'That is how you feed the soil.'], heavy: ['Traes semillas en los bolsillos. Déjalas caer.', 'You carry seeds in your pockets. Let them fall.'] },
  archivist: { two: ['Queda anotado.', 'So noted.'], three: ['¡Silencio! ¡SILENCIO!', 'Silence! SILENCE!'], hurt: ['Error corregido.', 'Error corrected.'], heavy: ['Material sin catalogar. Entréguelo.', 'Uncatalogued material. Hand it over.'] },
  king: { two: ['Un rey no tiene prisa. Tiene años. Los de todos.', 'A king is never in a hurry. He has years. Everyone\'s.'], three: ['¡No me mires como si me conocieras!', 'Do not look at me as if you knew me!'], hurt: ['Eso era un año de tu vida.', 'That was a year of your life.'], heavy: ['Me traes la cena. Qué detalle.', 'You bring me supper. How thoughtful.'] },
};

/** Cinemática de entrada. Cada plano cuenta una sola cosa. */
export const FILM: { t: Tx; s: number }[] = [
  { t: ['Hubo un rey que no quiso morir.', 'There was once a king who refused to die.'], s: 4.2 },
  { t: ['Fundió los nombres de su pueblo en monedas, y se quedó con sus años.', 'He melted his people\'s names into coins, and kept their years.'], s: 5.6 },
  { t: ['Por eso pesan: cada moneda es alguien.', 'That is why they weigh so much: every coin is someone.'], s: 4.4 },
  { t: ['Despiertas entre ellas. No recuerdas tu nombre.', 'You wake among them. You cannot remember your name.'], s: 4.4 },
  { t: ['Encuéntralo. Y no vuelvas con las manos vacías.', 'Find it. And do not come back empty-handed.'], s: 3.6 },
];
export const WAKE: Line[] = [
  { who: 'voice', t: ['Arriba huele a pan. Es Valdehondo: medio pueblo falta, y el otro medio finge que no.', 'Above, it smells of bread. This is Valdehondo: half the village is missing, and the other half pretends otherwise.'] },
  { who: 'voice', t: ['Tu nombre sigue ahí abajo, en alguna moneda. Los suyos también.', 'Your name is still down there, in some coin. So are theirs.'] },
];

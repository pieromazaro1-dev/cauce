import { signOf } from './core/emblems';
import { signAt } from './view/places';
import { cutOpen, OFFER, REGIONS, cacheOf, known, matOf, newTrip, pack, regionRules, type SpotId, type Trip, type WayId } from './core/region';
import { TALES, guideTalk } from './core/tales';
import { backdrop, shoot } from './ui/ventana';
import { bagPanel } from './ui/equipo';
import { soundPanel } from './ui/sonido';
import { optionsPanel, pausePanel, sure } from './ui/pausa';
import { canShare, goBack as backKey, home, isApp, share as shareOut } from './ui/device';
import { danger, raise, LAST, RULES, WAY, advance, logRun, pages, prologue, startRun, wayOpen, ZONES, newSeed, roomSeed, shareOf, type BossKind, type RoomType, type ZoneId, type RunState } from './core/run';
import { ATTRS, BOONS, ENEMIES, LOST, NAMES, TIPS, baseOf, isBoss, type EnemyKind, type Tx } from './core/data';
import { CLASSES, SKILLS, THIRD_SKILL, type Hero, type MemId } from './core/hero';
import { anyRecalled, asked, isMem, kit, place, remember, theItem, unplaced } from './core/memorias';
import { codexPanel, recallPanel } from './ui/codice';
import { VOICE } from './view/memorias';
import { BUILD, canBuild, construct, gainXp, makeItem, maxPotions, played, setHero, stats, store, swapCommon, type Building, classOf } from './core/profile';
import { ULTS } from './core/talents';
import { claim, claimBounty } from './core/quests';
import { seen } from './core/news';
import { FALLEN, behind, goBack, leave, type Bag } from './core/bags';
import { hourOf, market, newDay, WARES } from './core/today';
import { PLAIN, lookOpen, LOOKS } from './core/looks';
import { GIVE, buildWork, giveBack, returned, riverLights, wellOpen, worksLeft } from './core/works';
import { cardPanel } from './ui/card';
import { MAIN, addRep, xpNeed } from './core/growth';
import { board, bossBeaten, claimWork, goalText, seedZone, settleRun, weekSeed } from './core/contracts';
import { MODS, deepen, modsFor, dayOf, nightTop, startNight, weekOf, weekZone, type ModId } from './core/night';
import { Room, type Ev, type Input, type Usable } from './core/room';
import { Rng } from './core/rng';
import { ARCHIVIST_AGAIN, ARCHIVIST_COPY, ARCHIVIST_IN, ARCHIVIST_OUT, GATE_FOREST, GATE_RUINS, IRIA, MATRON_AGAIN, MATRON_IN, MATRON_OUT, TEO, BELL_AGAIN, BELL_IN, BELL_OUT, BOSS_AGAIN, BOSS_IN, BOSS_OUT, CLERK, CREDITS, ENDINGS, FERRAN, FOREMAN_AGAIN, FOREMAN_IN, FOREMAN_OUT, GATE, GATE_PALACE, KING_AGAIN, KING_IN, KING_OUT, LOPE, WHO, pending, talk, type Line, type Who } from './core/story';
import { CHAPTERS, NOTES, SHOUTS, WAKE, chapter } from './core/lore';
import { Lesson } from './core/lesson';
import { GOODS, type Good } from './core/goods';
import { BEHIND, beaten, goal, leaveGear, loadNote, LOADS, warning, type Goal } from './core/goal';
import { affordable, growth, lootOf, melt, opened, startOf, type Outcome } from './core/outcome';
import { Tutor, again, knowAll, knows, learning, lessons, shown, type Tip } from './core/tutor';
import { around, softened, how, stomp, hitOf, hush, mix, nowPlaying, play, record, bossPhase, setMood, setNight, threat, unlock } from './ui/audio';
import { offerFound, savesPanel } from './ui/saves';
import { askClash } from './ui/account';
import { resume } from './cloud/account';
import { frameTime, note, saveFlow, summary, wipeDiary } from './ui/diary';
import { bindInput, byKeys, readInput } from './ui/input';
import { KEYS } from './ui/teclas'; import { applyControls, buzz, keepSafe, loadProfile, lost, reopen, saveFlags, saveProfile, saveSettings, settings, state, testing, tx, voice, wipe } from './ui/store';
import { headline, telling, carePanel, cost, shopPanel, $, Hud, menu, menuOpen, L, banner, choose, converse, createPanel, diary, faces, forgePanel, heroPanel, itemIcon, number, paused, pickBoon, questPanel, outcome, report, setFaces, setIcons, setModel, setPortrait, graphicsPanel, signsPanel, survey, title, toast, coach, film, leaf, shout, type Body, type Press } from './ui/ui';
import { mapPanel } from './ui/map';
import { adPanel, offered, reviveOffer, simulated } from './ui/ads';
import { showAd, useProvider } from './ads/provider';
import { AD, boosted, giveBoost, waitFor, watched, type Perk } from './core/ads';
import { decode, encode, sub, type Shared } from './core/dungeon';
import { need } from './view/assets';
import { GATES, river, villageRules } from './core/village';
import { Stage } from './view/stage';
import { stripes } from './view/fx';
import { layer } from './view/capas';

/** Los sucesos se explican en una frase al entrar. */
const HOW: Partial<Record<RoomType, Tx>> = { dark: ['Quédate junto a cada antorcha hasta que prenda', 'Stand by each torch until it catches'], flood: ['El agua frena a todos. En las tarimas se pelea en seco', 'Water slows everyone. Fight dry on the platforms'], sleeper: ['Ve ligero y despacio, o golpea tú primero', 'Go light and slow, or strike first'], hoard: ['Cuanto más cojas, más pesa y más se oye', 'The more you take, the heavier and louder'] };
const ROOMS: Record<RoomType, [string, Tx]> = { dark: ['🔦', ['Sala oscura', 'Dark room']], flood: ['🌊', ['Sala inundada', 'Flooded room']], sleeper: ['💤', ['Algo ronca', 'Something snores']], hoard: ['⚱️', ['Tesoro pesado', 'Heavy hoard']], combat: ['⚔️', ['Combate', 'Combat']], elite: ['💀', ['Élite', 'Elite']], treasure: ['💰', ['Tesoro', 'Treasure']], shrine: ['🕯️', ['Altar', 'Shrine']], merchant: ['⚖️', ['Mercader', 'Merchant']], story: ['🎵', ['Alguien tararea', 'Someone hums']], secret: ['✨', ['Sala secreta', 'Secret room']], boss: ['👑', ['El Tesorero', 'The Treasurer']], village: ['🏠', ['Aldea', 'Village']] };
/** Lo que dice cada jefe, qué marca deja en la partida y cómo se anuncia. */
const BOSSES: Record<BossKind, { seen: string; first: Line[]; again: Line[]; out: Line[]; hint: Tx; won: Tx }> = {
  boss: { seen: 'bossSeen', first: BOSS_IN, again: BOSS_AGAIN, out: BOSS_OUT, hint: ['Rompe su armadura de monedas', 'Break his coin armour'], won: ['El Tesorero ha caído', 'The Treasurer has fallen'] },
  bell: { seen: 'bellSeen', first: BELL_IN, again: BELL_AGAIN, out: BELL_OUT, hint: ['Muévete entre sus anillos', 'Move between her rings'], won: ['La Campanera ha caído', 'The Bell Warden has fallen'] },
  foreman: { seen: 'foremanSeen', first: FOREMAN_IN, again: FOREMAN_AGAIN, out: FOREMAN_OUT, hint: ['Cuando suene el silbato, sube a una tarima', 'When the whistle blows, climb a deck'], won: ['El Capataz ha caído', 'The Foreman has fallen'] },
  matron: { seen: 'matronSeen', first: MATRON_IN, again: MATRON_AGAIN, out: MATRON_OUT, hint: ['Corta las zarzas para abrirte paso', 'Cut the brambles to clear a path'], won: ['La Madre Zarza ha caído', 'The Bramble Mother has fallen'] },
  archivist: { seen: 'archivistSeen', first: ARCHIVIST_IN, again: ARCHIVIST_AGAIN, out: ARCHIVIST_OUT, hint: ['Cuando gire el sol, ponte tras una columna', 'When the sun turns, get behind a column'], won: ['El Archivista ha caído', 'The Archivist has fallen'] },
  king: { seen: 'kingSeen', first: KING_IN, again: KING_AGAIN, out: KING_OUT, hint: ['Sal de las losas y calla a sus Heraldos', 'Leave the slabs and silence his Heralds'], won: ['El Rey ha caído', 'The King has fallen'] },
};
const KNOCK: [string, Tx] = ['⛏️', ['Alguien golpea la roca', 'Someone knocks on rock']], LIGHT: [string, Tx] = ['🕯️', ['Una luz encendida', 'A light left on']], SOMEONE: Partial<Record<ZoneId, [string, Tx]>> = { mines: KNOCK, palace: LIGHT, forest: ['🧭', ['Alguien dibuja un mapa', 'Someone draws a map']], ruins: ['🔨', ['Un cincel que no para', 'A chisel that never stops']] }, roomOf = (t: RoomType, z?: ZoneId) => t === 'story' && z && SOMEONE[z] || ROOMS[t];
/** Lo que tarda un rótulo en entrar o salir, en ms. Va con `.lbl` en ui.css. */
const FADE = 150;
interface Box { left: number; right: number; top: number; bottom: number }
/** Cómo se llama lo que hay en las salas. */
const THINGS: Partial<Record<Usable['kind'], Tx>> = { chest: ['Cofre', 'Chest'], gold: ['Cofre con cerradura', 'Locked chest'], cursed: ['Cofre maldito', 'Cursed chest'], altar: ['Altar', 'Shrine'], merchant: ['El Cobrador', 'The Collector'], note: ['Una hoja', 'A page'], bag: ['Tu bolsa', 'Your bag'], hoard: ['Tesoro pesado', 'Heavy hoard'], stab: ['Está dormido', 'Fast asleep'], crack: ['Muro agrietado', 'Cracked wall'] };
const GO: Record<ZoneId, Tx> = { crypt: ['Entrar en la cripta', 'Enter the crypt'], forest: ['Entrar en el Bosque', 'Enter the Wood'], ruins: ['Entrar en las Ruinas', 'Enter the Ruins'], mines: ['Bajar a las Minas', 'Go down the Mines'], palace: ['Subir al Palacio', 'Climb to the Palace'] };
const CARE: Record<ZoneId, Tx> = { crypt: ['', ''], forest: ['Las zarzas brotan a tus pies: córtalas. ', 'Brambles sprout at your feet: cut them. '], ruins: ['El obelisco quema: usa las columnas. ', 'The obelisk burns: use the columns. '], mines: ['El agua sube: busca las tarimas. ', 'The water rises: look for the decks. '], palace: ['Las losas que brillan te cobran: sal de ellas. ', 'Glowing slabs charge you: step off them. '] };
/** Qué espera en cada camino, en el cartel. */
const HINT: Record<WayId, Tx> = { safe: ['Sin peligro · descanso', 'No danger · rest'], risk: ['Peligro · cofre', 'Danger · chest'], cut: ['El más corto', 'The shortest'] };
const KILLS: Record<BossKind, string> = { boss: 'bossKills', bell: 'bossKills', matron: 'forestKills', archivist: 'ruinKills', foreman: 'mineKills', king: 'kingKills' };
const CLOSED: Record<string, Tx> = { forest: ['Bosque de la Umbría: las zarzas cierran el paso. Se abre al vencer a un jefe de la Cripta.', 'Umbra Wood: brambles bar the way. It opens once you beat a Crypt boss.'], ruins: ['Ruinas del Archivo: el bosque tapa el camino. Se abre al vencer a la Madre Zarza.', 'Archive Ruins: the wood hides the road. It opens once you beat the Bramble Mother.'], mines: ['Minas Ahogadas: la verja está sellada. Se abre al vencer a un jefe de la Cripta.', 'Drowned Mines: the gate is sealed. It opens once you beat a Crypt boss.'], palace: ['Palacio del Rey: nadie responde. Su puerta se abre al vencer al Archivista.', 'The King\'s Palace: no answer. Its gate opens once you beat the Archivist.'] };
/** Cómo se cuenta que un camino nuevo se abre: marca en la partida, escena y dónde está. */
const OPENS: [string, ZoneId, Line[], Tx][] = [
  ['gateForest', 'forest', GATE_FOREST, ['Al oeste de la plaza, o elígelo en el Mapa', 'West of the square, or pick it on the Map']],
  ['gate', 'mines', GATE, ['Cruza el puente, o elige en el Mapa', 'Cross the bridge, or pick it on the Map']],
  ['gateRuins', 'ruins', GATE_RUINS, ['Al noreste, pasado el puente, o en el Mapa', 'North-east, past the bridge, or on the Map']],
  ['gate2', 'palace', GATE_PALACE, ['Al noroeste, o elígelo en el Mapa', 'To the north-west, or pick it on the Map']],
];
/** Lo que trae hoy el mercader: cuatro cosas de seis, y siempre una poción. */
const wares = (s: RunState) => { const r = sub(roomSeed(s), 'mercader'), all = [1, 2, 3, 4, 5], out = [0]; while (out.length < 4) out.push(all.splice(r.int(all.length), 1)[0]); return out.sort((a, b) => a - b); };
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

class Game {
  p = loadProfile(); room!: Room; stage!: Stage; hud = new Hud(k => this.press(k)); busy = true; speed = 1;
  private want: Input = { x: 0, z: 0 }; private last = 0; private freeze = 0; private labels = new Map<number, HTMLElement>(); private pt = { x: 0, y: 0 }; private fresh = new Map<Good, { n: number; t: number }>(); /** Último estado de la carga del que se avisó, y cuánto lleva el nuevo. */ private load = { run: undefined as RunState | undefined, said: 0, t: 0 }; private fpsN = 0; private hitOnce = false; private fpsT = 0;

  async boot() {
    document.documentElement.lang = settings.lang ? 'en' : 'es';
    // Quien empieza va directo a pelear: la aldea se descarga mientras tanto.
    const fresh = !this.p.flags.intro && !this.p.run, bar = (a: number, b: number) => (k: number) => { $('#boot i').style.transform = `scaleX(${a + (b - a) * k})`; };
    voice.f = this.p.hero?.sex === 'f'; voice.name = this.p.hero?.name ?? ''; await need('core', bar(0, fresh ? 1 : 0.5)); if (!fresh) await need('village', bar(0.5, 1));
    void need(fresh ? 'film' : 'heroes').then(() => need('village')).then(() => need('foes')).catch(() => {});
    this.stage = new Stage($<HTMLCanvasElement>('#c')); applyControls(); Room.physics = layer('physics'); this.stage.shaking = settings.shake; stripes(settings.marks); this.stage.onsplash = () => play('splash', this.room.burden / 2); let bare = 0;
    this.stage.onstep = (on, load, foot) => { how.foot = foot; how.floor = on; play(on, this.room.burden / 2); if (load > 0.3 && ++bare > 2 + (foot > 0 ? 1 : 0)) { bare = 0; play('jingle', load * 0.5); } }; this.stage.onland = on => { how.floor = on; play('land', this.room.burden / 2); }; this.stage.onstomp = stomp; this.stage.start(this.p.hero); setPortrait(p => this.stage.shot(p).body); setModel((c, p, still) => this.stage.model(c, p, still)); setIcons((b, p, paint) => this.stage.icon(b, p, paint)); this.draw();
    bindInput($('#c'), unlock); for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, unlock, { capture: true, passive: true }); addEventListener('keydown', e => this.key(e));
    if (isApp) await import('./ui/native').then(n => n.start(leave => backKey(() => !this.busy, () => void this.press('pause'), leave), off => this.away(off)));
    document.addEventListener('visibilitychange', () => this.away(document.hidden));
    if (fresh) this.showPrologue(); else this.showVillage(); note('inicio', { s: +(performance.now() / 1000).toFixed(1) }); requestAnimationFrame(t => { this.last = t; this.frame(t); }); $('#boot').style.opacity = '0'; setTimeout(() => $('#boot').remove(), 450);
    await this.menu();
  }
  /** Al salir del juego se calla y se pausa; al volver, suena otra vez. */
  private away(off: boolean) { hush(off); if (off && !this.busy && !paused() && this.room.type !== 'village') void this.press('pause'); }
  private async menu(): Promise<void> {
    this.hud.hide(); this.busy = true;
    if (lost.save) { lost.save = false; await choose(L('No se pudo abrir tu partida', 'Your save could not be opened'), L('Está dañada o es de otra versión. Guardamos una copia en este navegador y empiezas una nueva.', 'It is damaged or from another version. We kept a copy in this browser and you start a new one.'), [], L('Entendido', 'Got it')); }
    if (this.first) { this.first = false; if (await resume()) { location.reload(); return new Promise(() => {}); } } await askClash();
    if (!played(this.p)) await offerFound();
    for (;;) {
      const r = await title(this.p); unlock(); if (r === 'saves') { await savesPanel(); continue; }
      if (r === 'lang') { settings.lang = settings.lang ? 0 : 1; saveSettings(); document.documentElement.lang = settings.lang ? 'en' : 'es'; continue; }
      if (r === 'new') { if (await choose(L('¿Empezar de nuevo?', 'Start over?'), L('Empiezas de cero: nivel, equipo y aldea. La partida de ahora se guarda aparte en «Mis partidas», hasta que borres otra.', 'You start from zero: level, gear and village. The current save is set aside in “My saves” until you erase another one.'), [{ icon: '↺', title: L('Empezar de cero', 'Start from zero'), text: '' }], L('Volver', 'Back')) !== 0) continue; this.p = wipe(); }
      break;
    }
    // Partidas de antes de las clases también pasan por aquí una vez, sin perder nada.
    if (!this.p.hero) { if (!this.p.flags.intro) await this.film(); await this.create(); if (!this.p.flags.intro) this.showPrologue(); else this.showVillage(); }
    if (this.p.run) { this.busy = false; return this.go(this.p.run); }
    if (!this.p.flags.intro) { this.busy = false; this.hud.build(false, this.p); setMood('fight'); this.lesson = new Lesson(this.room); this.teach(); return; }
    this.busy = false; this.hud.build(true, this.p); setMood('village'); saveProfile(this.p); keepSafe(); this.tip(); await this.gate(); this.chapter(); await this.invited();
  }
  /** Cinemática de entrada: se puede tocar para avanzar o saltar entera. */
  private async film() {
    this.busy = true; this.hud.hide(); await this.veil(async () => { await need('film'); this.stage.openFilm(); this.stage.cut(0, 4); }); this.busy = true; setMood('title'); const all = await film((k, s) => { this.stage.cut(k, s); if (k === 1) play('name'); }); note('cine', { entero: +all }); await this.veil(() => { this.stage.closeFilm(); }); this.busy = true; setMood('none');
  }
  /** La cinemática otra vez, desde el diario. */
  private async replay() { const run = !!this.room.run; await this.film(); this.busy = false; this.hud.build(!run, this.p); setMood(run ? 'calm' : 'village'); }
  private lesson?: Lesson;
  private teach() { const s = this.lesson?.step; if (!s || s === 'done') return coach(); if (s === 'load') this.p.flags.ver_drop = 1; coach(s === 'move'); note('leccion', { paso: s }); }
  /** Capítulo nuevo: se anuncia una vez, al volver a casa. */
  private chapter() { const p = this.p, k = chapter(p) + 1; if ((p.flags.chapter ?? 0) >= k) return; const first = !p.flags.chapter && p.runs > 0; p.flags.chapter = k; saveProfile(p); if (!first) banner(`<small>${L('Capítulo', 'Chapter')} ${k}</small><br>${tx(CHAPTERS[k - 1].name)}`, L('Anotado en el diario', 'Noted in the journal')); }
  /** Cada puerta se abre delante de todos, una sola vez. */
  private async gate() {
    const p = this.p; for (const [flag, zone, lines, where] of OPENS) { if (p.flags[flag] || this.room.run || !ZONES[zone].open(p)) continue; p.flags[flag] = 1; saveProfile(p); play('open'); await converse(lines, () => {}); banner(tx(ZONES[zone].name), tx(where)); await wait(700); }
  }
  private tip() { if (!this.p.seen.includes('tomo1')) toast(byKeys() ? L('Camina con W, A, S, D', 'Walk with W, A, S, D') : L('Arrastra el dedo para caminar', 'Drag to walk')); }

  /** Crea o cambia el personaje; al cancelar, todo queda como estaba. */
  private async create() {
    const p = this.p, before = p.hero; this.busy = true; this.hud.hide(); await this.veil(async () => { await need('heroes'); this.stage.openStudio(); }); this.busy = true;
    let last = ''; const show = (h: Hero) => { voice.f = h.sex === 'f'; this.stage.dress(h); if (last !== h.cls + h.sex) this.stage.pose(CLASSES[h.cls].weapon); else this.stage.hold(CLASSES[h.cls].weapon); last = h.cls + h.sex; };
    const h = await createPanel(before, show, a => this.stage.turn(a), LOOKS.map((_, k) => k + PLAIN).filter(k => lookOpen(p, k))); if (h) { setHero(p, h); note('heroe', { clase: h.cls, sexo: h.sex }); saveProfile(p); }
    const now = p.hero!; voice.f = now.sex === 'f'; voice.name = now.name; this.stage.dress(now); this.stage.closeStudio(); this.draw();
  }

  // ---------- Escenas ----------
  private draw(guide?: Who) { setFaces({ ...this.stage.portraits(faces, guide), hero: this.stage.shot(this.p).face }); }
  private showPrologue() { const r = prologue(this.p, stats(this.p).maxHp); this.room = new Room(this.p, r, 'combat'); this.enter(); }
  /** Sale de la cripta por primera vez: aquí se cuenta el resto de la historia. */
  private async wake() {
    const p = this.p, r = this.room.run!; p.bank += r.coins; p.iron += r.iron; p.cloth += r.cloth ?? 0; p.essence += r.essence ?? 0; store(p, r.items); p.flags.intro = 1; note('prologo'); this.lesson = undefined; coach(); await this.home(); this.busy = true; await converse(WAKE, () => {}); this.busy = false; this.chapter(); this.tip(); void this.invited();
  }
  private showVillage(fresh = false) { this.room = new Room(this.p, null, 'village'); villageRules(this.room, this.p, hourOf(new Date().getHours()), fresh); this.enter(); if (fresh && this.p.last?.won) this.stage.party(); }
  private tutor?: Tutor; /** Avisos que esperan a que acabe la lección. */ private late: Ev[] = [];
  private keep = () => saveFlags(lessons(this.p), k => k === 'learn' || /^(ya|ver)_/.test(k));
  /** «Ya sé jugar»: se acaba la lección y se ve todo. */
  private know() { knowAll(this.p); this.keep(); note('yase', { en: this.lesson ? 'prologo' : 'pausa' }); if (this.lesson) { this.lesson = undefined; this.room.hold = false; coach(); } this.hud.build(!this.room.run, this.p); }
  private enter() { const r = this.room; how.hall = !!r.run && (r.place === 'crypt' || r.place === 'mines' || r.place === 'palace'); how.wear = ({ warrior: 'mail', mage: 'cloth', hunter: 'leather' } as const)[classOf(this.p)]; this.late = []; this.tutor = this.room.run ? new Tutor(this.room, this.p, this.keep) : undefined; this.stage.weapon = this.p.gear.weapon.base; this.stage.enter(this.room, this.p); this.relabel(); if (!r.run?.prologue) this.recall(); }
  private async veil(fn: () => void | Promise<void>) { this.busy = true; const v = $('#veil'); v.classList.add('on'); await wait(290); try { await fn(); } catch { toast(L('Falta conexión. Reintentando…', 'No connection. Retrying…')); await wait(2500); location.reload(); return; } await wait(60); v.classList.remove('on'); this.busy = false; }
  private relabel() { $('#labels').replaceChildren(); this.labels.clear(); this.tag = undefined; }
  /** Cobra las misiones y encargos cumplidos. */
  private rewards() { for (const { q, item } of claim(this.p)) { play('name'); toast(`✔ ${tx(q.text)}${item ? '<br>' + itemIcon(item) : ''}`); } for (let b = claimBounty(this.p); b; b = claimBounty(this.p)) { play('name'); toast(`✔ ${tx(b.text)}<br>${tx(b.reward)}`); } const level = this.p.level; for (const c of claimWork(this.p)) { play('name'); toast(`✔ ${tx(goalText(c))}<br>🪙 ${c.coins}${c.essence ? ` · 🔮 ${c.essence}` : ''} · ${c.xp} XP`); } if (this.p.level > level) toast(`⬆ ${L('Nivel', 'Level')} ${this.p.level}`); }
  async home(back = false) { this.p.run = null; saveProfile(this.p); await this.veil(async () => { await need('village'); this.draw(); this.showVillage(back); this.hud.build(true, this.p); }); setMood('village'); this.rewards(); board(this.p, Date.now()); this.morning(); saveProfile(this.p); await this.gate(); if (this.p.flags.chapter) this.chapter(); if (wellOpen(this.p) && !this.p.flags.wellSeen && this.p.bank >= 120) { this.p.flags.wellSeen = 1; toast(L('💧 <b>El pozo de la plaza brilla.</b><br>Acércate cuando te sobren monedas.', '💧 <b>The well in the square is glowing.</b><br>Come by when you have coins to spare.')); saveProfile(this.p); } await askClash(); }
  async go(run: RunState) {
    // Se guarda al entrar en cada sala: cerrar el juego nunca pierde más de una.
    this.p.run = run; saveProfile(this.p);
    note('sala', { tipo: run.type, n: run.depth }); await this.veil(async () => { await need('village'); await need('foes'); if (run.zone === 'mines') await need('mines'); this.draw(); this.room = new Room(this.p, run, run.type); this.enter(); this.hud.build(false, this.p); });
    const [icon, name] = roomOf(run.type, run.zone), who = run.boss ?? 'boss', B = BOSSES[who]; setMood(run.type === 'boss' ? 'boss' : this.room.cleared ? 'calm' : 'fight', this.room.place);
    if (run.type === 'boss') { const f = this.p.flags, beat = this.p.slain[who] ?? (who === 'boss' ? f.bossKills ?? 0 : 0); if (!f[B.seen] || beat) await converse(f[B.seen] ? [B.again[(beat - 1) % B.again.length]] : B.first, () => {}); f[B.seen] = 1; banner(tx(ENEMIES[who].name), tx(B.hint)); }
    else banner(`${icon} ${tx(name)}`, run.type === 'secret' ? L('Nadie había entrado aquí en años', 'No one had been here in years') : HOW[run.type] ? tx(HOW[run.type]!) : `${run.night ? `🌙 ${run.night} · ` : ''}${tx(ZONES[run.zone ?? 'crypt'].name)} · ${run.depth + 1}/${LAST + 1}`);
  }
  /** Código que llegó en el enlace: se ofrece una vez, al estar en la aldea. */
  private invite = new URLSearchParams(location.search).get('semilla') ?? '';
  private async invited() { const c = this.invite; if (!c || this.room.run || !this.p.flags.intro) return; this.invite = ''; history.replaceState(null, '', location.pathname); await this.sow(c); }
  /** Empezar una expedición con la semilla de otra persona. */
  private async sow(code: string) {
    const p = this.p, s = decode(code); if (!s) { toast(L('Ese código no vale: está mal copiado o es de otra versión del juego.', 'That code does not work: it was mistyped or belongs to another version of the game.')); return; }
    if (!ZONES[s.zone].open(p)) { toast(L(`Esa semilla es de ${ZONES[s.zone].name[0]}, y todavía no has abierto esa zona.`, `That seed belongs to ${ZONES[s.zone].name[1]}, and you have not opened that zone yet.`)); return; }
    const top = danger(p, s.zone), level = Math.min(s.danger, top); if (await choose(L('🌱 Semilla compartida', '🌱 Shared seed'), `${tx(ZONES[s.zone].name)} · ${L('Peligro', 'Danger')} ${level}${level < s.danger ? L(`. Se creó en peligro ${s.danger}: irás al tuyo más alto y habrá menos enemigos.`, `. It was made at danger ${s.danger}: you will play at your highest and meet fewer enemies.`) : ''}<br>${L('Las mismas salas, enemigos, trampas y cofres. Los objetos salen para tu clase y nivel.', 'Same rooms, enemies, traps and chests. Items match your class and level.')}`, [{ icon: '⚔️', title: L('Bajar', 'Descend'), text: encode(s), color: '#a8e07a' }], L('Ahora no', 'Not now')) !== 0) return;
    await this.launch(s.zone, level, false, { ...s, danger: level });
  }
  /** Copia o comparte el enlace de la expedición en curso. */
  private async share(r: RunState) { const s = shareOf(r); if (!s) return; const code = encode(s), url = `${home()}?semilla=${code}`; note('semilla', { zona: s.zone }); try { if (canShare() && matchMedia('(pointer:coarse)').matches) await shareOut({ title: 'Valdehondo', text: `${tx(ZONES[s.zone].name)} · ${code}`, url }); else { await navigator.clipboard.writeText(url); toast(L(`Enlace copiado: <b>${code}</b>`, `Link copied: <b>${code}</b>`)); } } catch (e) { if ((e as Error).name !== 'AbortError') toast(`🌱 <b>${code}</b>`); } }
  /** Sale al camino de una zona. Lo ganado en él baja contigo; si vuelves a la aldea antes de bajar, te espera. */
  private trip?: Trip;
  private async walk(zone: ZoneId, from: 'home' | 'gate' = 'home') {
    const p = this.p, t = this.trip = this.trip?.zone === zone ? this.trip : newTrip(zone); await this.veil(async () => { await need('village'); this.draw(REGIONS[zone].guide.who); this.room = new Room(p, null, 'village'); regionRules(this.room, p, zone, t, from); this.enter(); this.hud.build(true, p, true); }); setMood('calm', zone); banner(L('De camino', 'On the road'), tx(ZONES[zone].name));
  }
  /** De vuelta a la aldea por el camino: se aparece ante su puerta. */
  private async back() { const z = this.room.region!, [x, c] = GATES[z], l = Math.hypot(x, c) || 1; await this.veil(() => { this.draw(); this.showVillage(); const h = this.room.hero; for (let k = 2.6; k < 9; k += 0.4) if (!this.room.blockedAt(x - x / l * k, c - c / l * k, 0.5)) { h.x = x - x / l * k; h.z = c - c / l * k; break; } h.face = Math.atan2(-x, -c); this.stage.enter(this.room, this.p); this.hud.build(true, this.p); }); setMood('village'); }
  /** Un alto en el camino: cada sitio da a elegir o cuenta algo. */
  private async stop(u: Usable) {
    const p = this.p, z = this.room.region!, t = this.trip!, h = this.room.hero, max = this.room.st.maxHp, id = u.ref as SpotId, name = tx(REGIONS[z].spots[id].name), done = (s: string) => { u.used = true; t.taken.push(id); play(s as 'potion'); };
    if (id === 'bar') { p.flags[`cut_${z}`] = 1; saveProfile(p); play('wood'); const { x, z: c } = h; await this.veil(() => { this.room = new Room(p, null, 'village'); regionRules(this.room, p, z, t, 'gate'); this.room.hero.x = x; this.room.hero.z = c; this.enter(); }); banner(L('Atajo abierto', 'Shortcut open'), L('Para siempre, desde los dos lados.', 'For good, from both ends.')); return; }
    if (id === 'rest') { const k = await choose(name, L('Una cosa por viaje.', 'One thing per trip.'), [{ icon: '🧪', title: L('Beber y llenar un frasco', 'Drink and fill a flask'), text: L('Vida entera y una poción más para bajar.', 'Full health and one more potion for the descent.'), color: '#8fe8ff' }, { icon: '🪙', title: L(`Echar ${OFFER} monedas`, `Toss in ${OFFER} coins`), text: p.bank < OFFER ? L(`Tienes ${p.bank}.`, `You have ${p.bank}.`) : L('Bajas con un favor.', 'You descend with a favour.'), off: p.bank < OFFER, color: '#ffd060' }], L('Ahora no', 'Not now')); if (k < 0) return; if (k) { p.bank -= OFFER; t.boons++; saveProfile(p); } else { t.hp = 1; h.hp = max; t.potions++; } done(k ? 'name' : 'potion'); return; }
    if (id === 'cache') { const c = cacheOf(p, z), m = GOODS[matOf(z)].icon, k = await choose(name, L('Llevarlo pesa, y se pierde si caes.', 'Carrying it weighs you down, and it is lost if you fall.'), [{ icon: '🎒', title: L(`Llevarlo · 🪙 ${c.coins} ${m} ${c.mats}`, `Carry it · 🪙 ${c.coins} ${m} ${c.mats}`), text: L('Bajas con ello en la bolsa.', 'You descend with it in your bag.'), color: '#ffd060' }, { icon: '🏠', title: L(`Enviarlo a casa · 🪙 ${c.home}`, `Send it home · 🪙 ${c.home}`), text: L('Menos, pero ya es tuyo.', 'Less, but already yours.'), color: '#a8e07a' }], L('Dejarlo', 'Leave it')); if (k < 0) return; if (k) { p.bank += c.home; saveProfile(p); } else { t.coins += c.coins; t.mats += c.mats; } done('item'); return; }
    const first = !p.flags[`tale_${z}`]; if (first) { p.flags[`tale_${z}`] = 1; const ups = gainXp(p, 20); saveProfile(p); if (ups) this.event({ t: 'level', ups }); } done('name'); await choose(name, tx(TALES[z]) + (first ? '<br><b>+20 XP</b>' : ''), [], L('Seguir', 'Go on'));
  }
  private async descend(zone: ZoneId = 'crypt') {
    const p = this.p, foot = !this.room.region && !learning(p), top = danger(p, zone), levels = [...new Set([top, top - 1, top - 2, 0])].filter(d => d >= 0), pick = await choose(tx(ZONES[zone].name), tx(CARE[zone]) + L('Seis salas. Lo que lleves encima se pierde si caes; lo que traigas a casa es tuyo.', 'Six rooms. What you carry is lost if you fall; what you bring home is yours.'), levels.map((d, k) => ({ icon: d ? '💀' : '⚔️', title: top ? `${L('Bajar', 'Descend')} · ${L('Peligro', 'Danger')} ${d}` : L('Bajar', 'Descend'), text: (d ? (RULES.filter(x => x.at <= d).map(x => tx(x.name)).join(' · ') || L('Enemigos más duros, mejor botín', 'Tougher enemies, better loot')) + '. ' : k ? L('Como la primera vez.', 'Like the first time.') : '') + (k ? '' : L(`Nivel ${p.level} · ${maxPotions(p)} pociones`, `Level ${p.level} · ${maxPotions(p)} potions`)), color: k ? '#8fd8ff' : '#ffc94d' })).concat(foot ? [{ icon: '👣', title: L('Ir andando', 'Walk there'), text: L('Dos caminos: uno tranquilo y otro con cofre. Lo que ganes baja contigo.', 'Two roads: one calm, one with a chest. What you earn goes down with you.'), color: '#a8e07a' }] : []), L('Todavía no', 'Not yet')); if (pick < 0) return; if (pick === levels.length) return this.walk(zone);
    // El atajo: con la torre en pie se puede empezar en la piedra de camino, con un favor en vez de los de las salas saltadas.
    let way = false; if (p.build.tower && wayOpen(p, zone)) { const k = await choose(L('¿Por dónde entras?', 'Which way in?'), L('Desde la torre se ve la piedra de camino.', 'You can see the waystone from the tower.'), [{ icon: '🚪', title: L('Por la puerta', 'Through the gate'), text: L('Seis salas y más botín.', 'Six rooms and more loot.'), color: '#ffc94d' }, { icon: '🗿', title: L('Por el atajo', 'By the shortcut'), text: L('Empiezas en la piedra, a dos salas del jefe, con un favor.', 'You start at the waystone, two rooms from the boss, with one favour.'), color: '#a8e07a' }], L('Volver', 'Back')); if (k < 0) return; way = k === 1; }
    await this.launch(zone, levels[pick], way);
  }
  /** Desde la torre se ve la bolsa: se va directo a esa sala, se pelea una vez y se vuelve. */
  private async rescue(k: number) { const b = this.p.bags[k]; if (!b) return; await this.set(() => { const p = this.p, r = startRun(p, newSeed(p, (Date.now() ^ p.runs * 7919) >>> 0, Math.min(2, danger(p, b.zone)), b.zone), stats(p).maxHp, Math.min(2, danger(p, b.zone)), b.zone); goBack(r, b, false); return r; }); }
  private rules = (m: ModId[]) => m.map(k => `${MODS[k].icon} ${tx(MODS[k].name)}: ${tx(MODS[k].text)}`).join('<br>');
  /** La Pesadilla: se elige piso; las dos reglas se ven antes de entrar. */
  private async dream() {
    const p = this.p, top = nightTop(p), week = board(p, Date.now())?.week ?? weekOf(dayOf(Date.now())), zone = weekZone(week), floors = [...new Set([top, Math.max(1, top - 3), 1])], seeds = floors.map(n => newSeed(p, (Date.now() ^ (p.runs + n) * 7919) >>> 0, 3, zone));
    const pick = await choose(L('🌙 Pesadilla', '🌙 Nightmare'), L(`Salida de esta semana: ${ZONES[zone].name[0]}. Seis salas por piso; tras cada jefe puedes volver a casa o bajar otro, en otra zona.`, `This week\'s start: ${ZONES[zone].name[1]}. Six rooms per floor; after each boss you can go home or go deeper, in another zone.`), floors.map((n, k) => ({ icon: '🌙', title: `${L('Piso', 'Floor')} ${n}`, text: this.rules(modsFor(seeds[k], n)), color: k ? '#8fd8ff' : '#c98bff' })), L('Todavía no', 'Not yet')); if (pick < 0) return;
    await this.set(() => startNight(p, seeds[pick], stats(p).maxHp, floors[pick], zone));
  }
  /** La semilla de la semana es la misma para todo el mundo. */
  private async week() {
    const p = this.p, w = board(p, Date.now()); if (!w) return; const zone = seedZone(p, w.week), level = Math.min(3, danger(p, zone)), s = { zone, danger: level, foes: 4, seed: weekSeed(w.week) };
    if (await choose(L('📅 Semilla de la semana', '📅 Seed of the week'), `${tx(ZONES[zone].name)} · ${L('Peligro', 'Danger')} ${level}<br>${L('Las mismas salas para todo el mundo. Puedes repetirla las veces que quieras.', 'The same rooms for everyone. Repeat it as often as you like.')}`, [{ icon: '⚔️', title: L('Bajar', 'Descend'), text: encode(s), color: '#a8e07a' }], L('Ahora no', 'Not now')) === 0) await this.launch(zone, level, false, s);
  }
  private async launch(zone: ZoneId, level: number, way: boolean, from?: Shared) {
    const p = this.p; if (zone === 'crypt') p.flags.danger = danger(p, zone);
    const trip = this.room.region === zone ? this.trip : undefined; await this.set(() => startRun(p, newSeed(p, (Date.now() ^ p.runs * 7919) >>> 0, level, zone), stats(p).maxHp, level, zone, way, from), way, trip);
  }
  /** Sale de la aldea con todo listo. */
  private async set(make: () => RunState, way = false, trip?: Trip) {
    const p = this.p; p.potions = Math.max(p.potions, maxPotions(p)); p.meal = p.build.tavern > 0; p.runs++; leaveGear(p); note('bajar', { clase: p.hero?.cls ?? '-', nivel: p.level, arma: p.gear.weapon.base }); const from = startOf(p), run = make(); run.from = { ...from, danger: danger(p, run.zone) }; p.flags[`seen_${run.zone}`] = 1; if (trip) { pack(run, trip); p.potions = Math.min(maxPotions(p) + 1, p.potions + trip.potions); this.trip = undefined; }
    await this.go(run); for (let k = 0; k < +way + +(p.build.chapel > 0); k++) await this.boon(k < +way ? undefined : L('La llama de la capilla', 'The chapel flame')); for (let k = 0; k < (trip?.boons ?? 0); k++) await this.boon(L('Lo que echaste a la fuente', 'What you tossed in the spring'));
  }
  /** Volver a casa: aquí se decide qué queda guardado para siempre. */
  private async bringHome(won: boolean) {
    const p = this.p, r = this.room.run!; this.busy = true; if (won) await this.ending; logRun(p, r, won); const marks = settleRun(p, r, true, won); if (r.names.length) addRep(p, 'names', 4 * r.names.length); play('win'); const loot = lootOf(p, r.items), could = affordable(p); note('casa', { sala: r.depth, monedas: r.coins }); p.bank += r.coins; p.iron += r.iron; p.silver += r.silver ?? 0; p.cloth += r.cloth ?? 0; p.essence += r.essence ?? 0; p.flags.iron = (p.flags.iron ?? 0) + r.iron; p.names.push(...r.names); store(p, r.items); melt(p, loot); p.best = Math.max(p.best, r.depth + 1); p.last = { zone: r.zone ?? 'crypt', won, died: false, coins: r.coins, heavy: this.room.burden === 2, deep: marks.length > 0, night: r.night };
    const back = NAMES.slice(0, Math.min(3, r.coins)).map((_, k) => NAMES[(p.runs * 5 + k * 3) % NAMES.length]).join(', ');
    await outcome(p, { tone: won ? 'win' : 'home', title: won ? r.night ? L(`Pesadilla ${r.night} superada`, `Nightmare ${r.night} cleared`) : tx(beaten(r.boss ?? 'boss')) : L('Vuelves a casa', 'You make it home'), text: r.coins ? L(`Al fundir las monedas se oyen nombres: ${back}…`, `As the coins melt you hear names: ${back}…`) : L('Vuelves con las manos vacías, pero vuelves.', 'You return empty-handed, but you return.'), loot, coins: r.coins, coinsText: L('a casa', 'brought home'), mats: this.mats(r), grown: growth(p, r.from), opens: opened(p, r, could), notes: [...this.markRows(marks), ...this.seedRow(r)], btn: L('Volver a casa', 'Go home') }, won ? this.stage.mug(r.boss ?? 'boss') : undefined); await this.home(true); if (won) await this.spoils(); await this.askTester();
  }
  private mats = (r: RunState): Outcome['mats'] => (['iron', 'cloth', 'essence', 'silver'] as const).filter(k => r[k]).map(k => [GOODS[k].icon, r[k]!, tx(GOODS[k].name).toLowerCase()]);
  private markRows = (m: string[]) => m.map(k => `🏅 ${L('Marca nueva', 'New record')}: ${{ coins: L('monedas de una vez', 'coins in one run'), kills: L('enemigos en una expedición', 'enemies in one run'), time: L('tiempo en esta zona', 'time in this zone') }[k]}`);
  private seedRow(r: RunState) { const s = shareOf(r); return s ? [`🌱 ${L('Semilla', 'Seed')}: <b class="code">${encode(s)}</b>`] : []; }
  private async fall() {
    if (await this.rise()) return;
    const p = this.p, r = this.room.run!; this.busy = true; logRun(p, r, false); const marks = settleRun(p, r, false, false); setMood('none'); play('dead'); note('muerte', { por: this.room.lastHit, sala: `${r.depth + 1}-${r.type}`, arma: p.gear.weapon.base, nivel: p.level }); const first = !p.deaths, saved = Math.floor(r.coins * (first ? 1 : FALLEN)), depth = Math.min(r.depth, LAST - 1), loot = first ? lootOf(p, r.items) : []; if (first) { p.iron += r.iron; p.cloth += r.cloth ?? 0; p.essence += r.essence ?? 0; p.silver += r.silver ?? 0; store(p, r.items); melt(p, loot); } else if (r.home) p.gear = r.home;
    leave(p, { zone: r.zone ?? 'crypt', depth, coins: saved, run: -1, fell: true }); p.last = { zone: r.zone ?? 'crypt', won: false, died: true, coins: r.coins, heavy: this.room.burden === 2, deep: false, night: r.night }; p.deaths++; p.best = Math.max(p.best, r.depth + 1); if (this.room.burden === 2) p.flags.diedHeavy = 1; await wait(1300);
    const lost = [`🪙 ${r.coins - saved}`, ...this.mats(r).map(([i, n]) => `${i} ${n}`), ...(r.items.length ? [`🎒 ${r.items.length}`] : [])].filter(t => !t.endsWith(' 0'));
    await outcome(p, { tone: 'fall', title: L('Has caído', 'You have fallen'), text: first ? L('La primera caída sale gratis: conservas el equipo y los materiales.', 'The first fall is free: you keep the gear and materials.') : L('Una mano fría te levanta por la capa.', 'A cold hand lifts you by the cloak.'), loot, coins: saved, coinsText: saved ? L(`te esperan en la sala ${depth + 1}`, `wait for you in room ${depth + 1}`) : '', mats: first ? this.mats(r) : [], grown: growth(p, r.from), opens: [], notes: [...(!first && lost.length ? [`${L('Se quedan abajo', 'Left below')}: ${lost.join(' · ')}`] : []), `${L('Llegaste a la sala', 'You reached room')} <b>${r.depth + 1}/${LAST + 1}</b> · ${r.kills} ${L('enemigos vencidos', 'enemies beaten')}`, ...this.markRows(marks), ...this.seedRow(r)], btn: L('Despertar', 'Wake up') });
    await this.home(true); if (pending(p, 'debt')) await this.speak('debt'); await this.askTester();
  }

  // ---------- Conversaciones y objetos ----------
  private fx = (all: string) => { for (const id of all.split(' ')) if (id.startsWith('mem:')) this.p.flags['m_' + id.slice(4)] = 1; else this.act(id); };
  private act = (id: string) => {
    const p = this.p, r = this.room.run;
    if (id === 'potion') { p.potions = Math.min(4, p.potions + 1); toast(L('+1 poción', '+1 potion')); } if (id === 'quest') toast(L('Nuevo encargo: encuentra a Ferrán', 'New quest: find Ferrán'));
    if (id === 'lope') { p.flags.metLope = 1; this.room.drop('silver', 0, -0.6); this.room.drop('silver', 0, -0.6); this.room.drop('key', 0, -0.6); }
    if (id === 'clerk') { p.flags.metClerk = 1; p.potions = Math.min(4, p.potions + 1); this.room.drop('silver', 0, -0.6); this.room.drop('silver', 0, -0.6); this.room.drop('key', 0, -0.6); }
    if (id === 'iria' || id === 'teo') { p.flags[id === 'iria' ? 'metIria' : 'metTeo'] = 1; for (let k = 0; k < 2; k++) this.room.drop(id === 'iria' ? 'cloth' : 'essence', 0, -0.6); this.room.drop('key', 0, -0.6); }
    if (id === 'giftRing') { const i = makeItem(p, new Rng(5), 0, 2); i.base = 'ring'; i.rarity = 2; i.need = 1; i.affixes = [['leech', 2], ['coins', 15]]; store(p, [i]); toast(itemIcon(i)); }
    if (id.startsWith('ferran')) { p.flags.metFerran = 1; if (id === 'ferranName') { for (let k = 0; k < 10; k++) this.room.drop('coin', 0, -0.6); this.room.drop('key', 0, -0.6); this.room.drop('iron', 0, -0.6); } else { this.room.hero.hp = Math.min(this.room.st.maxHp, this.room.hero.hp + this.room.st.maxHp * 0.4); play('potion'); } if (r) r.spared = false; }
  };
  /** Empieza el día en la aldea: precios nuevos y, con corona, tributo. */
  private morning() { const p = this.p, was = p.day, gift = newDay(p, dayOf(Date.now())); if (gift) toast(L(`👑 Tributo del día: +${gift} monedas`, `👑 Today's tribute: +${gift} coins`)); if (was !== p.day && p.runs > 1) { const m = market(p.day!); toast(L(`Hoy en el puesto de Olmo: mejor precio en ${WARES[m.cheap][0]}, peor en ${WARES[m.dear][0]}.`, `Today at Olmo's stall: better price on ${WARES[m.cheap][1]}, worse on ${WARES[m.dear][1]}.`)); } }
  /** Volver a por una bolsa de esta misma expedición. */
  private async fetch(b: Bag, won: boolean) { const r = this.room.run!; r.hp = this.room.hero.hp; if (won) await this.ending; goBack(r, b, won); note('bolsa', { sala: b.depth + 1 }); await this.go(r); }
  private bagRow = (b: Bag) => ({ icon: '👝', title: L(`Volver a por la bolsa · 🪙 ${b.coins}`, `Go back for the bag · 🪙 ${b.coins}`), text: L(`Sala ${b.depth + 1}. Habrá pelea, y de allí a casa.`, `Room ${b.depth + 1}. Expect a fight, then straight home.`), color: '#ffc94d' });
  /** La primera victoria se aprovecha acompañado: qué hacer con lo que traes. */
  private async spoils() {
    const p = this.p; if (p.flags.taughtWin || Object.values(ZONES).reduce((n, z) => n + (p.flags[z.kills] ?? 0), 0) !== 1) return; p.flags.taughtWin = 1; const site = (['forge', 'tavern', 'church'] as const).find(b => canBuild(p, b));
    for (const done = new Set<number>(); done.size < 3;) {
      const k = await choose(L('Tu primera victoria', 'Your first victory'), L('Lo que traes sirve para crecer. Tres cosas que puedes hacer ahora, en el orden que quieras.', 'What you bring helps you grow. Three things you can do now, in any order.'), [
        { icon: done.has(0) ? '✔' : '⬆', title: L('Repartir puntos', 'Spend points'), text: p.points ? L(`Tienes ${p.points}. Tu clase pega más con ${tx(ATTRS[MAIN[p.hero!.cls]].name)}.`, `You have ${p.points}. Your class hits harder with ${tx(ATTRS[MAIN[p.hero!.cls]].name)}.`) : L('Ya están puestos. Mira cómo ha cambiado tu daño.', 'All spent. See how your damage changed.'), color: '#8fd8ff' },
        { icon: done.has(1) ? '✔' : '🔨', title: site && !done.has(1) ? L(`Reconstruir ${tx(BUILD[site].name)}`, `Rebuild ${tx(BUILD[site].name)}`) : L('Reconstruir la aldea', 'Rebuild the village'), text: done.has(1) ? L('Hecho. Cada edificio abre algo nuevo.', 'Done. Every building opens something new.') : site ? `${tx(BUILD[site].gain)}. 🪙 ${BUILD[site].cost}` : L('Acércate a un solar con el martillo cuando tengas monedas.', 'Walk up to a plot with a hammer once you have the coins.'), color: '#ffc94d' },
        { icon: done.has(2) ? '✔' : '🗺️', title: L('Mirar el mapa', 'Look at the map'), text: L('Se han abierto zonas, y ahora puedes elegir más peligro.', 'New zones are open, and you can now choose more danger.'), color: '#a8e07a' }], L('Ya me apaño', 'I\'ll manage')); if (k < 0) return;
      done.add(k); if (k === 0) await heroPanel(p, () => { this.changed(); this.hud.build(true, p); }, true, () => {}); if (k === 1 && site && construct(p, site)) { play('forge'); saveProfile(p); this.showVillage(); this.hud.build(true, p); } if (k === 2) { const z = await mapPanel(p); if (z && z in ZONES) { await this.descend(z as ZoneId); return; } }
    }
  }
  private async speak(who: Who) { await converse(talk(this.p, who, Math.random()), this.fx); saveProfile(this.p); }
  private async using(u: Usable) {
    const p = this.p, room = this.room, run = room.run!;
    if (u.kind === 'door' && u.ref === 'deep') { run.hp = Math.min(room.st.maxHp, room.hero.hp + room.st.maxHp * 0.35); await this.ending; logRun(p, run, true); deepen(p, run); note('pesadilla', { piso: run.night! }); toast(this.rules(run.mods as ModId[])); return this.go(run); }
    if (u.kind === 'door') { play('door'); run.hp = room.hero.hp; const z = run.zone ?? 'crypt', lit = wayOpen(p, z); advance(p, run, u.to!); await this.go(run); if (run.depth === WAY && !lit) { play('name'); toast(L('🗿 Piedra de camino encendida. Sirve para volver a casa y, con la torre, para empezar aquí.', '🗿 Waystone lit. Use it to go home and, with the watchtower, to start from here.')); } return; }
    if (u.kind === 'crack') { u.used = true; play('boom'); this.stage.jolt(0.7); run.hp = room.hero.hp; advance(p, run, 'secret'); return this.go(run); }
    if (u.kind === 'exit') {
      if (run.prologue) return this.wake(); room.sweep(); const left = behind(p, run), boss = room.type === 'boss'; if (run.back || boss && !left.length) return this.bringHome(boss || !!run.won);
      if (left.length) { const k = await choose(L('¿Volver a casa?', 'Go home?'), L('Has dejado una bolsa por el camino. Seguirá marcada en el mapa si no vas ahora.', 'You left a bag along the way. It stays marked on the map if you do not go now.'), [{ icon: '🏠', title: L('Volver ahora', 'Go home now'), text: `🪙 ${run.coins}`, color: '#8fd8ff' }, ...left.map(this.bagRow)], L('Seguir aquí', 'Stay here')); if (k < 0) return; return k ? this.fetch(left[k - 1], boss) : this.bringHome(boss); }
      if (await choose(u.ref === 'way' ? L('🗿 Piedra de camino', '🗿 Waystone') : L('¿Volver a casa?', 'Go home?'), `${room.shut ? `<b class="dn">${L('Queda un cofre sin abrir.', 'A chest is still closed.')}</b><br>` : ''}${L('Guardas todo lo que llevas y termina la expedición.', 'You keep everything you carry and the run ends.')}`, [{ icon: '🏠', title: L('Volver ahora', 'Go home now'), text: `🪙 ${run.coins} · ⛏ ${run.iron}${run.items.length ? ` · 🎒 ${run.items.length}` : ''}`, color: '#8fd8ff' }], L('Seguir bajando', 'Keep going')) === 0) await this.bringHome(false); return;
    }
    if (u.kind === 'gold') { toast(L('🗝 Necesitas una llave. Las élites suelen llevarlas.', '🗝 You need a key. Elites often carry them.')); return; }
    if (u.kind === 'note') { u.used = true; p.seen.push('note:' + u.ref); play('name'); saveProfile(p); const all = Object.values(NOTES).flat(); await leaf(u.ref!, `${all.filter(n => p.seen.includes('note:' + n.id)).length}/${all.length}`); return; }
    if (u.kind === 'altar') {
      const learnt = Math.round(Math.max(60, Math.round(xpNeed(p.level) * 0.15)) * boosted(p));
      const cost = Math.round(room.st.maxHp * 0.2), k = await choose(L('Altar de los nombres', 'Shrine of names'), L('La llama espera. Solo concede una cosa.', 'The flame waits. It grants one thing only.'), [{ icon: '💚', title: L('Curarte', 'Heal'), text: L('Recuperas la mitad de la vida', 'Recover half your health') }, { icon: '🩸', title: L('Ofrecer sangre', 'Offer blood'), text: L(`Pierdes ${cost} de vida y eliges un favor`, `Lose ${cost} health and choose a favour`), off: room.hero.hp <= cost }, { icon: '🪙', title: L('Liberar 15 monedas', 'Free 15 coins'), text: L(`Ganas ${learnt} de experiencia`, `Gain ${learnt} experience`), off: run.coins < 15 }], L('Irse', 'Leave')); if (k < 0) return; u.used = true;
      if (k === 0) { room.hero.hp = Math.min(room.st.maxHp, room.hero.hp + room.st.maxHp / 2); play('potion'); } if (k === 1) { room.hero.hp -= cost; await this.boon(); } if (k === 2) { run.coins -= 15; const ups = gainXp(p, learnt); play('name'); if (ups) this.event({ t: 'level', ups }); } return;
    }
    if (u.kind === 'merchant') {
      const sold = new Set<number>(), stock = run.gen ? wares(run) : [0, 1, 2, 3]; for (;;) { const have = run.coins, offer = (k: number, cost: number, icon: string, t: string, d: string) => ({ icon, title: `${t} · 🪙 ${cost}`, text: sold.has(k) ? L('Vendido', 'Sold') : d, off: sold.has(k) || have < cost, color: '#c98bff' });
        const j = await choose(L('El Cobrador hace negocios', 'The Collector does business'), `${L('«Yo también tengo gastos.»', '"I have expenses too."')} · 🪙 ${have}`, stock.map(k => [() => offer(0, 8, '🧪', L('Poción', 'Potion'), L('Cura casi la mitad de la vida', 'Heals almost half your health')), () => offer(1, 14, '🗝', tx(GOODS.key.name), tx(GOODS.key.use)), () => offer(2, 20, '🎁', L('Objeto sin mirar', 'Unseen item'), L('Raro o mejor', 'Rare or better')), () => offer(3, 26, '🌟', L('Un favor', 'A favour'), L('Elige uno entre tres', 'Choose one of three')), () => offer(4, 10, GOODS.iron.icon, `+3 ${tx(GOODS.iron.name)}`, tx(GOODS.iron.use)), () => offer(5, 12, '💚', L('Vendas', 'Bandages'), L('Recuperas la mitad de la vida ahora', 'Recover half your health now'))][k]()), L('Irse', 'Leave')); if (j < 0) return; const k = stock[j];
        run.coins -= [8, 14, 20, 26, 10, 12][k]; sold.add(k); if (k === 4) run.iron += 3; if (k === 5) room.hero.hp = Math.min(room.st.maxHp, room.hero.hp + room.st.maxHp / 2); play('item'); if (k === 0) p.potions++; if (k === 1) run.keys++; if (k === 2) { const i = makeItem(p, room.rng, 0.05, 1, room.place); run.items.push(i); toast(itemIcon(i)); } if (k === 3) await this.boon(); }
    }
    if (u.kind === 'hoard') {
      const n = (k: number) => Math.round(room.st.carry * k), pick = await choose(L('Tesoro pesado', 'Heavy hoard'), L(`Un montón de monedas hasta la cintura. Tú cargas ${room.st.carry} con soltura.`, `Coins piled waist-high. You carry ${room.st.carry} with ease.`), [{ icon: '👛', title: L(`Un puñado · 🪙 ${n(0.45)}`, `A handful · 🪙 ${n(0.45)}`), text: L('Nadie se entera.', 'Nobody notices.'), color: '#a8e07a' }, { icon: '⚱️', title: L(`Todo · 🪙 ${n(1.15)} y un objeto`, `Everything · 🪙 ${n(1.15)} and an item`), text: L('Irás pesado, saltarán los guardianes y el Cobrador te olerá.', 'You will be heavy, the guardians will jump you and the Collector will smell it.'), color: '#ffc94d' }], L('Dejarlo', 'Leave it')); if (pick < 0) return; room.haul(pick === 1); if (pick === 1) { play('quake'); setMood('fight', room.place); banner(L('¡Emboscada!', 'Ambush!'), L('Suelta monedas si no llegas', 'Drop coins if you cannot keep up')); } return;
    }
    if (u.kind === 'ferran') { u.used = true; await converse(u.ref === 'iria' ? IRIA : u.ref === 'teo' ? TEO : u.ref === 'lope' ? LOPE : u.ref === 'debt' ? CLERK : FERRAN, this.fx); return; }
    if (u.kind === 'road') return this.back(); if (u.kind === 'spot') return this.stop(u);
    if (u.kind === 'crypt' && !this.room.region && !known(p, u.ref as ZoneId)) return this.walk(u.ref as ZoneId);
    if (u.kind === 'crypt') return this.descend((u.ref ?? 'crypt') as ZoneId);
    if (u.kind === 'closed') { toast(tx(CLOSED[u.ref!])); return; }
    if (u.kind === 'shop') return shopPanel(p, () => this.changed());
    if (u.kind === 'well') return this.well();
    if (u.kind === 'site') {
      const b = BUILD[u.ref as Building], ok = canBuild(p, u.ref as Building); if (b.when && !b.when(p)) { toast(`🔨 <b>${tx(b.name)}</b><br>${tx(b.wait!)}`); return; }
      if (await choose(L(`Reconstruir ${b.name[0]}`, `Rebuild ${b.name[1]}`), L('Para siempre.', 'For good.'), [{ icon: '🔨', title: cost({ bank: b.cost, ...b.mats }), text: tx(b.gain) + (ok ? '' : L(` (tienes ${cost({ bank: p.bank, iron: b.mats?.iron && p.iron, cloth: b.mats?.cloth && p.cloth, essence: b.mats?.essence && p.essence }, true)})`, ` (you have ${cost({ bank: p.bank, iron: b.mats?.iron && p.iron, cloth: b.mats?.cloth && p.cloth, essence: b.mats?.essence && p.essence }, true)})`)), off: !ok, color: '#ffc94d' }], L('Más tarde', 'Later')) !== 0 || !construct(p, u.ref as Building)) return;
      play('forge'); saveProfile(p); const { x, z } = this.room.hero; await this.veil(() => { this.room = new Room(p, null, 'village'); villageRules(this.room, p); this.room.hero.x = x; this.room.hero.z = z; this.enter(); }); play('win'); banner(L('Reconstruida', 'Rebuilt'), tx(b.gain)); this.rewards(); saveProfile(p); this.relabel(); return;
    }
    if (u.kind === 'npc' && room.region) { await converse(guideTalk(p, room.region), () => {}); return; }
    if (u.kind === 'npc') {
      if (u.ref!.startsWith('lost:')) { const l = LOST.find(l => l.id === u.ref!.slice(5))!; toast(`<b>${l.name}</b><br>${tx(l.memory)}`); return; }
      const fresh = !!pending(p, u.ref as Who); await this.speak(u.ref as Who); this.relabel(); if (u.ref === 'brasa' && (!fresh || p.runs > 0)) { await forgePanel(p, () => this.changed()); }
      if (fresh || !p.runs) return; if (u.ref === 'agata') await carePanel(p, () => this.changed()); if (u.ref === 'tomo') board(p, Date.now()); if (u.ref === 'tomo') await questPanel(p, k => this.stage.mug(k), () => this.retrack(), 'q'); if (u.ref === 'iria' && p.build.tower) await this.press('map');
    }
  }
  /** La aldea se vuelve a levantar sin mover al jugador. */
  private async raiseAgain() { const { x, z } = this.room.hero; await this.veil(() => { this.room = new Room(this.p, null, 'village'); villageRules(this.room, this.p, hourOf(new Date().getHours())); this.room.hero.x = x; this.room.hero.z = z; this.enter(); }); }
  /** Pozo de la plaza: adornos para la aldea, y monedas que vuelven al río. */
  private async well(): Promise<void> {
    const p = this.p; for (;;) {
      const left = worksLeft(p).slice(0, 3), n = returned(p), next = LOOKS.find(l => l.how[0].includes('al pozo') && l.have(p) < l.need), num = (v: number) => v.toLocaleString(L('es', 'en'));
      const k = await choose(L('El pozo de la plaza', 'The well in the square'), `${n ? L(`Has devuelto <b>${num(n)}</b>. `, `You have returned <b>${num(n)}</b>. `) : L('Cada moneda fue una persona. El río se acuerda del camino. ', 'Every coin was a person. The river remembers the way. ')}${next ? L(`A las ${num(next.need)}, un color nuevo para tu ropa.`, `At ${num(next.need)}, a new colour for your clothes.`) : ''}<br>🪙 ${num(p.bank)} · ${L('Todo es adorno: no te hace más fuerte.', 'All of it is decoration: it does not make you stronger.')}`,
        [...left.map(w => ({ icon: w.icon, title: `${tx(w.name)} · 🪙 ${num(w.cost)}`, text: tx(w.text), off: p.bank < w.cost, color: '#ffc94d' })), ...GIVE.map(g => ({ icon: '💧', title: L(`Devolver ${g} monedas`, `Return ${g} coins`), text: L('Bajan al mar hechas luz', 'They go down to the sea as light'), off: p.bank < g, color: '#9fe3ea' }))], L('Irse', 'Leave')); if (k < 0) return;
      const w = left[k]; if (w) { if (!buildWork(p, w.id)) continue; play('forge'); saveProfile(p); await this.raiseAgain(); play('win'); banner(tx(w.name), tx(w.text)); this.rewards(); return; }
      const was = riverLights(p), open = LOOKS.filter(l => l.have(p) >= l.need).length; if (!giveBack(p, GIVE[k - left.length])) continue; play('name'); saveProfile(p); this.rewards();
      const won = LOOKS.filter(l => l.have(p) >= l.need); if (won.length > open) toast(`👕 <b>${tx(won[won.length - 1].name)}</b><br>${L('Color nuevo. Póntelo en Colección.', 'New colour. Wear it from Collection.')}`); if (riverLights(p) > was) await this.raiseAgain();
    }
  }
  private async boon(head?: string) { const ids = this.room.offerBoons(); if (!ids.length) return; const k = await pickBoon(ids, head); note('favor', { si: ids[k], no: ids.filter((_, n) => n !== k).join() }); this.room.run!.boons.push(ids[k]); this.room.refresh(); play('item'); }
  /** «Recuerdas: Giro». Ante un jefe llegan juntos. */
  private learnt(all: Tip[]) { const k3 = { skill: 0, skill2: 1, skill3: 2 } as Partial<Record<Tip, number>>, name = (k: Tip) => k === 'potion' ? L('Poción', 'Potion') : k === 'drop' ? L('Soltar monedas', 'Drop coins') : k === 'ult' ? tx(ULTS[classOf(this.p)].name) : tx(SKILLS[kit(this.p)[k3[k]!]].name); play('name'); this.stage.recall(); this.hud.recall(`${L('Recuerdas', 'You remember')}: ${all.map(name).join(' · ')}`, all); }
  private retrack() { this.relabel(); if (!this.room.run) saveProfile(this.p); }
  private wore = '';
  private changed() { const w = Object.values(this.p.gear).map(i => i?.uid).join(); if (this.wore && this.wore !== w && learning(this.p) && !knows(this.p, 'equip')) { this.p.flags.ya_equip = 1; this.keep(); } this.wore = w; const face = this.stage.shot(this.p).face; if (faces.hero !== face) { faces.hero = face; const who = $('.who'); if (who) who.style.backgroundImage = `url(${face})`; } this.stage.weapon = this.p.gear.weapon.base; this.stage.gear(this.p); this.room.refresh(); this.recall(); if (!this.room.run) saveProfile(this.p); }
  /** ¿Hay una Memoria esperando a que se elija su botón? */ private owed = false;
  /** Repasa las Memorias: lo que se ve al ponérselo y lo que ya se ha aprendido. */
  private recall() { const { found, learned } = remember(this.p); if (found.length) play('name'); for (const id of learned) this.mastered(id); this.owed = unplaced(this.p).length > 0; }
  private mastered(id: MemId) { play('level'); const a = L(`Ya es tuya: ${SKILLS[id].name[0]}`, `Yours for good: ${SKILLS[id].name[1]}`), t = tx(theItem(id)), b = L(`Ya no necesitas ${t}`, `You no longer need ${t}`); if (paused()) toast(`✦ <b>${a}</b><br>${b}`); else banner(a, b); note('memoria', { id, aprendida: 1 }); }
  /** Se pregunta una vez por cada una; después, el Códice. */
  private async settle() { this.owed = false; const p = this.p; for (const id of unplaced(p)) { asked(p, id); note('memoria', { id }); const k = await recallPanel(p, id); if (k >= 0) place(p, id, k as 0 | 1 | 2); this.changed(); this.hud.build(!this.room.run, p, !!this.room.region); } }

  // ---------- Entrada ----------
  private key(e: KeyboardEvent) {
    // Esc cierra primero lo que esté abierto, igual que Atrás en Android. La película lleva su propia tecla.
    if (e.code === 'Escape' && !e.repeat && $('#modal').children.length && !this.stage.inFilm) { e.preventDefault(); return backKey(() => false, () => {}, () => {}); }
    if (e.repeat || (e.target as HTMLElement).closest?.('#modal')) return; if ((e.code === 'Enter' || e.code === 'Space') && (e.target as HTMLElement).matches?.('#hud button:focus-visible')) return; if (e.code === 'Escape' && menuOpen()) { e.preventDefault(); return menu(false); } const k: Press | undefined = e.code === 'KeyJ' && this.room.run ? 'skill' : (KEYS as Record<string, Press>)[e.code]; if (k) { e.preventDefault(); void this.press(k); } }
  private layersOn = '';
  /** Si cambió alguna capa gráfica, se vuelve a montar lo que se ve. La sala y la partida siguen igual. */
  private layered() { const now = JSON.stringify([settings.layers, settings.lite]); if (now === (this.layersOn ||= JSON.stringify([{}, false]))) return; this.layersOn = now; Room.physics = layer('physics'); this.stage.relayer(this.p); }
  /** Vuelve a la pantalla principal desde cualquier sitio. Antes dice qué se pierde, y nunca da por guardado lo que no lo está. */
  private async leave(): Promise<boolean> {
    const run = this.room.run, intro = run?.prologue, road = this.room.region; if (!await sure(L('¿Salir al título?', 'Quit to title?'), this.fate()[0], L('Salir', 'Quit'), L('Quedarme', 'Stay'))) return true;
    // La sala ya se guardó al entrar: guardarla a medias dejaría repetirla con lo ganado. Con otra pestaña por delante avisa `trouble`.
    if (!run) saveProfile(this.p); const how = state(); if (how === 'other') return false;
    if (how === 'full' && !await sure(L('No se ha podido guardar', 'Could not save'), L('Este navegador no deja guardar. Puedes salir y continuar después, pero si cierras el juego se pierde lo último.', 'This browser is not letting the game save. You can quit and continue later, but closing the game loses your latest progress.'), L('Salir igual', 'Quit anyway'), L('Quedarme', 'Stay'))) return true;
    note('salir', { sala: run ? this.room.type : road ? 'camino' : 'aldea' }); this.hud.hide(); setMood('none');
    await this.veil(() => { this.lesson = undefined; coach(); this.fresh.clear(); this.trip = undefined; if (run) this.p = reopen(); if (run || road) this.draw(); if (intro) this.showPrologue(); else if (run || road) this.showVillage(); else this.relabel(); });
    await this.menu(); return false;
  }
  /** Qué pasa de verdad si se sale desde aquí: entero, para la pregunta, y en corto, para la Pausa. */
  private fate(): [string, string] {
    const run = this.room.run; if (run?.prologue) return [L('El prólogo se empieza de nuevo.', 'The prologue starts over.'), L('El prólogo empezará de nuevo', 'The prologue will start over')];
    if (run) return [L('Al continuar, repites esta sala desde el principio.', 'When you continue, you replay this room from the start.'), L('Repetirás esta sala', 'You will replay this room')];
    return this.room.region ? [L('Al continuar, apareces en la aldea. Lo recogido en este camino puede perderse.', 'When you continue, you start in the village. What you picked up on this road may be lost.'), L('Volverás a la aldea', 'You will return to the village')] : [L('Tu partida se guarda antes de salir. No pierdes nada.', 'Your game is saved before you quit. You lose nothing.'), L('Se guarda antes de salir', 'Saves before quitting')];
  }
  /** Cambió un ajuste: se vuelve a montar lo que se ve. */
  private retune = () => { mix(); this.stage.shaking = settings.shake; stripes(settings.marks); this.layered(); this.hud.build(!this.room.run, this.p); this.aimAt = 0; this.target(this.room); this.hud.update(this.p, this.room, this.useText(this.room), this.aim); this.relabel(); };
  /** Pausa. De cada ventana que abre se vuelve a ella, con el foco donde estaba; solo «Seguir jugando» devuelve al juego. */
  private async pause(from = ''): Promise<void> {
    for (;;) {
      const run = this.room.run, r = from = await pausePanel(this.p, { learning: learning(this.p), quit: this.fate()[1] }, () => { this.changed(); this.retune(); }, from);
      if (r === 'gfx') await graphicsPanel(this.retune); else if (r === 'sound') await soundPanel(this.retune); else if (r === 'options') { if (!await this.options()) return; }
      else if (r === 'diary') { await this.press('quests'); if (this.busy || this.stage.inFilm || this.room.run !== run) return; /* Desde el diario se puede volver a ver la historia. */ }
      else if (r === 'quit') { if (!await this.leave()) return; } else return r === 'know' ? this.know() : undefined;
    }
  }
  /** Ajustes. Falso si lo elegido devuelve al juego. */
  private async options(): Promise<boolean> {
    const at: Parameters<typeof optionsPanel>[2] = { tab: 'hands' };
    for (;;) {
      const run = this.room.run, seed = run && shareOf(run), r = at.from = await optionsPanel({ seed: seed ? encode(seed) : undefined, inRun: !!run, learning: learning(this.p), prologue: !!run?.prologue, ad: () => offered() && !!this.p.runs && !run?.prologue, testing: testing || !!import.meta.env?.DEV }, this.retune, at);
      if (!r) return true; if (r === 'seed') await this.share(run!); if (r === 'signs') await signsPanel(); if (r === 'rate') await this.ask(); if (r === 'saves') { saveProfile(this.p); await savesPanel(); } if (r === 'data') { saveFlow(); await diary(summary(), wipeDiary); }
      if (r === 'ads') { await this.support(); return false; } if (r === 'again') { again(this.p); this.keep(); this.hud.build(!this.room.run, this.p); toast(L('Las ayudas han vuelto', 'Tips are back')); return false; }
    }
  }
  async press(k: Press, from = ''): Promise<void> {
    if (k === 'mute') { settings.mute = !settings.mute; saveSettings(); mix(); return; }
    if (this.busy || paused() || k === 'map' && this.room.run) return; menu(false); if (k === 'know') return this.know(); const since = this.p.flags.newGear ?? 0; if (k === 'gear' || k === 'hero' || k === 'quests') { seen(this.p, k); this.hud.look(); if (!this.room.run) saveProfile(this.p); } if (!this.room.run) board(this.p, Date.now());
    if (k === 'ads') { if (offered()) await this.support(); return; }
    if ((k === 'skill' || k === 'skill2' || k === 'skill3' || k === 'ult' || k === 'drop' || k === 'potion') && !shown(this.p, k)) return; // Aún no lo recuerda: ni botón ni tecla.
    if (k === 'codex') { if (anyRecalled(this.p)) await codexPanel(this.p, () => this.changed()); return; }
    if (k === 'dodge' || k === 'skill' || k === 'skill2' || k === 'skill3' || k === 'ult' || k === 'drop' || k === 'use' || k === 'potion') { if (k === 'drop' && this.room.canDrop && !this.p.flags.ya_soltar) { this.p.flags.ya_soltar = 1; this.keep(); } this.hud.tap(k); this.want[k] = true; return; }
    if (k === 'gear') { this.wore = Object.values(this.p.gear).map(i => i?.uid).join(); const r = this.room; await bagPanel(this.p, { found: r.run?.items, boons: r.run?.boons, coins: r.run ? r.coins : undefined, home: r.type === 'village' && !r.region, since }, () => this.changed()); return; } if (k === 'hero') { const open = (tab?: 'skills') => heroPanel(this.p, () => { this.changed(); this.hud.build(!this.room.run, this.p); }, !this.room.run, t => note('talento', { id: t }), this.room.run?.boons, tab); let out = await open(); while (out === 'codex') { await codexPanel(this.p, () => this.changed()); out = await open('skills'); } if (out === 'edit') { await this.create(); this.showVillage(); this.hud.build(true, this.p); this.busy = false; } return; } if (k === 'quests') return questPanel(this.p, k => this.stage.mug(k), () => this.retrack(), 'd', () => void this.replay(), { icon: b => this.stage.icon(b, this.p, true), wear: k => { this.p.hero!.cloth = k; this.stage.dress(this.p.hero!); this.changed(); }, card: () => void cardPanel(this.p, this.stage.shot(this.p).body) }); if (k === 'map') { const z = await mapPanel(this.p); if (z.startsWith('👝')) await this.rescue(+z.slice(2)); else if (z.startsWith('👣')) await this.walk(z.slice(2) as ZoneId); else if (z === '🌙') await this.dream(); else if (z === '📅') await this.week(); else if (z.startsWith('🌱')) await this.sow(z.slice(2)); else if (z) await (known(this.p, z as ZoneId) ? this.descend(z as ZoneId) : this.walk(z as ZoneId)); return; }
    await this.pause(from);
  }

  // ---------- Anuncios opcionales ----------
  /** Enseña uno. Solo si se ve entero hay premio y empieza la espera. */
  private async watch(perk: Perk) {
    hush(true); const out = await showAd(); hush(false); note('anuncio', { para: perk, fin: out }); if (out === 'done') { watched(this.p, Date.now()); return true; }
    toast(out === 'closed' ? L('Anuncio cerrado. No has gastado nada.', 'Ad closed. Nothing was used up.') : L('Ahora no hay anuncio. No has gastado nada.', 'No ad right now. Nothing was used up.')); return false;
  }
  private async support(): Promise<void> {
    const p = this.p, home = !this.room.run, perk = await adPanel(p, home); if (!perk) return; let uid = 0;
    if (perk === 'reroll') { const list = p.bag.filter(i => !i.rarity && !i.lock), k = await choose(L('¿Qué pieza cambias?', 'Which piece do you swap?'), L('Se cambia al acabar el anuncio.', 'It is swapped when the ad ends.'), list.map(i => ({ icon: baseOf(i.base).icon, title: itemIcon(i), text: '' })), L('Volver', 'Back')); if (k < 0) return this.support(); uid = list[k].uid; }
    if (!await this.watch(perk)) return;
    if (perk === 'xp') { giveBoost(p, Date.now()); toast(L(`📈 <b>+${p.ads!.pct} % de experiencia</b><br>${p.ads!.left / 60} min de juego en salas`, `📈 <b>+${p.ads!.pct}% experience</b><br>${p.ads!.left / 60} min of play in rooms`)); }
    if (perk === 'potion') { p.potions = Math.min(AD.potions, p.potions + 1); toast(L('🧪 +1 poción', '🧪 +1 potion')); }
    if (perk === 'sale') { p.ads!.sale = true; toast(L('🛒 10 % menos en la próxima pieza de Olmo', '🛒 10% off your next piece at Olmo\'s')); }
    if (perk === 'reroll') { const i = swapCommon(p, uid, new Rng((Date.now() ^ p.nextUid * 7919) >>> 0)); if (i) toast(`🎲 ${itemIcon(i)}`); }
    play(perk === 'potion' ? 'potion' : 'item'); if (home) { saveProfile(p); this.changed(); }
  }
  /** Al caer se puede volver una vez. Sin prisa y con el «no» delante. */
  private async rise() {
    const r = this.room; if (!offered() || !r.canRise || waitFor(this.p, Date.now())) return false; this.busy = true; await wait(900);
    if (!await reviveOffer(r.run!.coins) || !await this.watch('revive') || !r.rise()) return false; play('name'); this.busy = false; return true;
  }

  private async ask() { const a = await survey(); if (!a) return; note('opinion', a); saveFlow(); toast(L('¡Gracias! Copia o comparte el resumen con quien te invitó.', 'Thank you! Copy or share the summary with whoever invited you.')); await diary(summary(), wipeDiary); }
  /** En las sesiones de prueba se pregunta una vez, al acabar la segunda expedición. */
  private async askTester() { const p = this.p; if (!settings.test || p.flags.asked || p.runs < 2) return; p.flags.asked = 1; saveProfile(p); await this.ask(); }

  /** Lo que se oye alrededor: agua y fuego según lo cerca que estén, y el tiempo que hace. */
  private listen(r: Room) {
    const home = r.type === 'village' && !r.region, c = this.stage.climate, ember = this.stage.embers(r), blaze = this.stage.nearFire(r.hero.x, r.hero.z), open = home || !!r.region || r.place === 'forest' || r.place === 'ruins', [water, side] = this.water(r), wind = open ? { clear: 0.22, cloudy: 0.34, rain: 0.4, mist: 0.12, gale: 1 }[c.weather] + (r.place === 'ruins' && !home ? 0.15 : 0) : r.place === 'crypt' ? 0.16 : 0.08;
    around({ river: water, side, fire: Math.max(blaze, ember[0]), hearth: ember[0] >= blaze ? ember[1] : 0, wind, rain: open && c.weather === 'rain' ? 1 : 0, life: open ? c.hour === 'night' ? 'night' : r.place === 'ruins' && !home ? 'none' : 'birds' : r.place === 'mines' ? 'drips' : r.place === 'crypt' ? 'crypt' : 'none' }); setNight(c.hour === 'night');
    if (r.run && !r.cleared) { const n = r.enemies.reduce((a, e) => a + (e.state !== 'dead' ? 1 : 0), 0); threat(r.boss ? 0.55 + 0.45 * (1 - r.boss.hp / r.boss.max) : n ? Math.min(1, 0.6 + n * 0.05 + (r.hero.hp < r.st.maxHp * 0.3 ? 0.15 : 0)) : 0.3); }
  }
  /** El río, el mar y las crecidas: cuánto suenan y por qué lado. */
  private water(r: Room): [number, number] { const h = r.hero; if (r.type !== 'village' || r.region) return [(r.tide?.level ?? 0) * 0.55, 0]; const dx = river(h.z) - h.x, sea = 17 - h.z, d = Math.min(Math.abs(dx), sea); return [Math.max(0, 1 - Math.max(0, d - 1.2) / 10) ** 2, Math.abs(dx) < sea ? Math.max(-0.8, Math.min(0.8, dx / 8)) : 0]; }

  // ---------- Bucle ----------
  /** El guardado ha fallado: se dice en el momento, no cuando ya se ha perdido. */
  private async trouble() {
    if (lost.full) { lost.full = false; if (!this.told) { this.told = true; toast(L('⚠ Este navegador no deja guardar. Si cierras, se pierde. ¿Es una pestaña privada?', '⚠ This browser is not letting the game save. If you close it, progress is lost. Is this a private tab?')); } }
    if (lost.other && !this.stale) { this.stale = true; await choose(L('Partida abierta en otra pestaña', 'Save open in another tab'), L('Allí se siguió jugando. Para no pisar ese progreso, esta pestaña ya no guarda. Al continuar se abre lo último.', 'It was played further there. To protect that progress, this tab no longer saves. Continue to load the latest.'), [], L('Abrir lo último', 'Load the latest')); location.reload(); }
  }
  private first = true; private told = false; private stale = false;
  private frame = (t: number) => {
    requestAnimationFrame(this.frame); if (lost.full || lost.other) void this.trouble(); const real = Math.min(0.1, (t - this.last) / 1000); this.last = t; if (this.stage.inFilm) return this.stage.renderFilm(real); if (this.stage.inStudio) return this.stage.renderStudio(real); if (backdrop.done) return; /* Ventana abierta con su foto puesta: el 3D descansa. */ let dt = Math.min(0.05, real) * this.speed; const r = this.room, live = !this.busy && !paused() && !(r.run && menuOpen());
    if (this.freeze > 0) { this.freeze -= real; dt *= 0.08; } else if (live && this.lesson?.room === r && this.lesson.step === 'dodge') dt *= 0.75;
    if (live) { const [x, z] = readInput(), n = Math.max(1, Math.ceil(dt * 60)); for (let k = 0; k < n && this.room === r; k++) { r.step(dt / n, { ...this.want, x, z }); if (this.want.use || this.want.dodge || this.want.skill || this.want.skill2 || this.want.skill3 || this.want.ult || this.want.drop || this.want.potion) this.want = { x: 0, z: 0 }; } this.tutor?.update(dt); if (this.tutor?.born.length && !r.threat && !headline()) this.learnt(this.tutor.born.splice(0)); if (this.owed && !r.threat && !telling()) void this.settle(); if (this.late.length && !this.tutor?.say && !telling()) r.events.push(this.late.shift()!); for (const e of r.events.splice(0)) this.event(e); if (this.lesson?.room === r && this.lesson.update(dt)) this.teach(); }
    // Una pulsación espera al siguiente paso del juego aunque haya un tirón; en pausa se olvida.
    else this.want = { x: 0, z: 0 };
    if (this.room !== r) return; this.stage.sync(r, live || r.hero.state === 'dead' ? dt : paused() ? 0 : dt); this.stage.render(real); if (backdrop.want) shoot(this.stage.renderer.domElement, settings.lite); this.listen(r); if (live) frameTime(real); if (live && !this.lesson) this.stage.finish(real); if (live && r.run) { this.fpsT += real; if (++this.fpsN === 600) { note('fps', { n: Math.round(600 / this.fpsT) }); this.fpsN = this.fpsT = 0; } } if (live) { this.weigh(r, real); this.present(real); this.spare(r); this.target(r); const risk = warning(r, this.lesson?.room === r ? this.lesson.step : undefined); this.hud.update(this.p, r, this.useText(r), this.aim, risk, risk ? this.fighters(r) : []); } this.drawLabels(r); this.guide(r);
  };
  /** Recurso recogido. La primera vez, con nombre y uso, juntando los que caen seguidos; después, icono y cantidad. */
  private gain(k: Good) { const h = this.room.hero; if (this.p.flags[`ya_res_${k}`] || k !== 'key' && this.p[k === 'coins' ? 'bank' : k] > 0) this.pop(h.x, 2.6, h.z, `+1 ${GOODS[k].icon}`, 'good'); else { const g = this.fresh.get(k); this.fresh.set(k, { n: (g?.n ?? 0) + 1, t: 0 }); } }
  private present(dt: number) { for (const [k, g] of this.fresh) if ((g.t += dt) > 0.7) { this.fresh.delete(k); this.p.flags[`ya_res_${k}`] = 1; this.keep(); toast(`<b>${GOODS[k].icon} +${g.n} ${tx(GOODS[k].name)}</b><br>${tx(GOODS[k].use)}`); } }
  /** Al cambiar de ligero a cargado o pesado, qué supone. Espera un poco: recoger lo que se acaba de soltar no es noticia. */
  private weigh(r: Room, dt: number) {
    const l = this.load, b = r.burden; if (l.run !== r.run || this.lesson || b === l.said || r.hero.state === 'dead') { if (l.run !== r.run || this.lesson) l.said = b; l.run = r.run ?? undefined; l.t = 0; return; }
    if ((l.t += dt) > 0.5) { l.said = b; l.t = 0; toast(`${LOADS[b].icon} ${tx(loadNote(r))}`); }
  }
  private useText(r: Room) {
    if (r.type === 'village' && !r.region) return byKeys() ? '' : this.verb(r.near);
    const t = this.roomUse(r); return t && byKeys() ? `<kbd>E</kbd> ${t}` : t;
  }
  /** Botón de la aldea: el nombre ya está escrito encima de quien se tiene delante. */
  private verb(u: Usable | null) { return !u ? '' : ({ npc: L('Hablar', 'Talk'), shop: L('Comerciar', 'Trade'), crypt: L('Entrar', 'Enter'), closed: L('Mirar', 'Look'), site: L('Reconstruir', 'Rebuild'), well: L('Asomarse', 'Look in') } as Partial<Record<Usable['kind'], string>>)[u.kind] ?? L('Usar', 'Use'); }
  /** Nombre de un vecino sin el oficio, o de un lugar. */
  private called(u: Usable) { const t = u.kind === 'npc' && u.ref!.startsWith('lost:') ? LOST.find(l => l.id === u.ref!.slice(5))!.name : u.kind === 'npc' ? tx(WHO[u.ref as Who].name) : u.kind === 'shop' ? tx(WHO.olmo.name) : u.kind === 'site' ? tx(BUILD[u.ref as Building].name) : u.kind === 'well' ? L('el pozo', 'the well') : u.kind in THINGS ? tx(THINGS[u.kind]!) : tx(ZONES[(u.ref ?? 'crypt') as ZoneId].name); return t.split(',')[0]; }
  /** Con teclado, todo en una pastilla: «E · Hablar con Tomo». */
  /** Nombre de lo que hay en una sala: una línea, y en las salidas otra con lo que se saca. El peligro lo cuentan las llamas. */
  private sayRoom(r: Room, u: Usable) {
    const two = (a: string, b = '') => `${a}${b ? `<small>${b}</small>` : ''}`, keep = L(`Guardas 🪙 ${r.coins}`, `You keep 🪙 ${r.coins}`);
    if (u.kind === 'exit') return r.run?.prologue ? L('Salida', 'Way out') : two(u.ref === 'way' ? L('Piedra de camino', 'Waystone') : L('A casa', 'Home'), keep);
    if (u.kind === 'door') return u.ref === 'deep' ? L('Más hondo', 'Deeper') : two(tx(u.to === 'boss' ? ENEMIES[r.run?.boss ?? 'boss'].name : roomOf(u.to!, r.place)[1]), tx(BEHIND[u.to!][1]));
    if (u.kind === 'ferran') return tx(WHO[(u.ref ?? 'ferran') as Who].name).split(',')[0]; if (u.kind === 'gold' && u.ref === 'free') return L('Cofre sin cerrar', 'Unlocked chest'); if (u.ref === 'lamp') return L('Cofre de la Penumbra', 'Gloom Chest'); return this.called(u);
  }
  private phrase(u: Usable) { const n = this.called(u); return u.kind === 'npc' ? L(`Hablar con ${n.replace(/^El /, 'el ')}`, `Talk to ${n.replace(/^The /, 'the ')}`) : u.kind === 'shop' ? L(`Comerciar con ${n}`, `Trade with ${n}`) : u.kind === 'site' ? L(`Reconstruir ${n}`, `Rebuild ${n}`) : u.kind === 'well' ? L('Asomarse al pozo', 'Look into the well') : u.kind === 'closed' ? L('Mirar la puerta', 'Look at the gate') : tx(GO[(u.ref ?? 'crypt') as ZoneId] ?? GO.crypt); }
  private mark(box: HTMLElement, u: Usable, talk: string) { const e = document.createElement('div'); e.className = 'mark off'; e.dataset.talk = talk; e.textContent = '!'; box.append(e); this.labels.set(u.id, e); }
  private tag?: { e: HTMLElement; u: Usable; key: string; w: number; h: number; x: number; y: number; off: number; seat?: number; sat?: number };
  /** Se nombra una sola cosa: la que se tiene delante. En la aldea, quien tenga algo que contar enseña «!» hasta que te acercas. */
  private drawNear(r: Room) {
    const box = $('#labels'); box.hidden = paused() || this.busy; if (box.hidden) return; const now = performance.now(), want = r.facing, news = (u: Usable) => u.kind === 'npc' && !u.ref!.startsWith('lost:') && !!pending(this.p, u.ref as Who) ;
    if (!this.tag && !this.labels.size) for (const u of r.uses) if (news(u)) this.mark(box, u, 'talk');
    if (r.type === 'village') for (const u of r.uses) if (this.aims(u) && !this.labels.has(u.id)) this.mark(box, u, '');
    for (const u of r.uses) { const e = this.labels.get(u.id); if (!e) continue; const aim = this.aims(u); e.classList.toggle('aim', aim); this.stage.project(u.x, this.tall(u), u.z, this.pt); const off = !aim && !e.dataset.talk || u === want || this.tag?.u === u || this.pt.x < 0 || this.pt.x > innerWidth || this.pt.y - 30 < this.roof(this.pt.x, 14) || this.pt.y > innerHeight; e.classList.toggle('off', off); if (!off || u === want) e.style.transform = `translate(${this.pt.x.toFixed(1)}px,${this.pt.y.toFixed(1)}px) translate(-50%,-100%)`; }
    if (r.type !== 'village') this.showSigns(r, box); if (!this.tag) { if (!want) return; const e = document.createElement('div'); e.className = 'lbl off'; e.addEventListener('pointerdown', ev => { if (this.room.near) { ev.preventDefault(); void this.press('use'); } }); box.append(e); this.tag = { e, u: want, key: '', w: 0, h: 0, x: 0, y: 0, off: -1e9 }; }
    const t = this.tag, inRoom = r.type !== 'village', ready = !inRoom && !!want && r.near === want && byKeys(), key = want ? `${want.id}${ready ? 'e' : ''}${want.kind === 'exit' ? r.coins : ''}` : '';
    if (key !== t.key) {
      // Cambiar de vecino espera a que el anterior se apague; acercarse al mismo no espera.
      if (t.key && t.u !== want) { t.key = ''; t.off = now; t.e.classList.add('off'); }
      else if (want && (t.key || now - t.off >= FADE)) { t.u = want; t.key = key; const mark = this.labels.has(want.id) ? '<i>!</i>' : '', n = inRoom ? '' : this.called(want); t.e.innerHTML = inRoom ? this.sayRoom(r, want) : ready ? `<kbd>E</kbd> ${this.phrase(want)}` : `${mark}${want.kind === 'closed' ? '🔒 ' : want.kind === 'site' ? '🔨 ' : ''}${n.charAt(0).toUpperCase()}${n.slice(1)}`; t.e.classList.toggle('do', ready); t.w = t.e.offsetWidth / 2; t.h = t.e.offsetHeight; t.e.classList.remove('off'); }
    }
    if (!t.key && now - t.off > FADE) return; const [x, y] = this.seat(r, t); t.x = x; t.y = y; t.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;
  }
  /** Sitio del rótulo: encima de la cosa; si ahí no cabe o pisa al héroe o la señal, a un lado o debajo. No salta mientras el sitio siga valiendo. */
  private seat(r: Room, t: NonNullable<Game['tag']>): [number, number] {
    const u = t.u, sign = !!signOf(u), P = this.pt, w = t.w, h = t.h, fit = (x: number) => Math.max(w + 8, Math.min(innerWidth - w - 8, x)); this.stage.project(u.x, this.tall(u), u.z + (sign ? signAt(u)[1] : 0), P); const tx0 = P.x, top = P.y; let side = 26, mid = top + 30, low = top + 60;
    if (sign) { const [y, z] = signAt(u), k = u.auto ? 1.2 : 1; this.stage.project(u.x + k, y, u.z + z, P); side = P.x - tx0 + 8; mid = P.y; } this.stage.project(u.x, 0, u.z, P); low = Math.max(P.y, mid + side); const fx = P.x, me = this.fighters(r)[0], wide = (me.foot - me.top) * 0.35 + 24;
    const at: [number, number][] = [[fit(tx0), Math.min(innerHeight - (r.type === 'village' ? 200 : 8), top)], [tx0 + side + w, mid + h / 2], [tx0 - side - w, mid + h / 2], [tx0 - side - w, Math.max(mid + h / 2, this.roof(tx0 - side - w, w) + h + 5)], [fit(fx), low + h + 8], [fit(me.x), me.top - 26], ...[1, -1].map((s): [number, number] => { const x = me.x + s * (wide + w + 2); return [x, Math.max(mid + h / 2, this.roof(x, w) + h + 5)]; })], hands = this.thumbs(), signs = r.uses.filter(o => o !== u && signOf(o)).map(o => this.signBox(o));
    const clash = (x: number, y: number, l: Box[]) => l.some(b => x + w > b.left - 4 && x - w < b.right + 4 && y > b.top - 4 && y - h < b.bottom + 4), ok = ([x, y]: [number, number]) => x - w >= 7 && x + w <= innerWidth - 7 && y <= innerHeight - 7 && y - h >= this.roof(x, w) + 4 && !(Math.abs(x - me.x) < w + wide && y > me.top - 24 && y - h < me.foot + 24) && !clash(x, y, hands), best = (q: [number, number]) => ok(q) && !clash(q[0], q[1], signs);
    if (t.seat !== undefined && t.sat === u.id && best(at[t.seat])) return at[t.seat]; t.sat = u.id; let k = at.findIndex(best); if (k < 0) k = at.findIndex(ok); t.seat = k < 0 ? undefined : k; return k < 0 ? [at[0][0], Math.max(this.roof(at[0][0], w) + h + 6, at[0][1])] : at[k];
  }
  /** Lo que ocupa en pantalla la señal de una salida, con sus llamas. */
  private signBox(u: Usable): Box { const [y, z] = signAt(u), k = u.auto ? 1.2 : 1, P = this.pt; this.stage.project(u.x - k, y, u.z + z, P); const left = P.x, mid = P.y; this.stage.project(u.x + k, y, u.z + z, P); const half = (P.x - left) / 2; return { left, right: P.x, top: mid - half, bottom: mid + half * (u.auto && BEHIND[u.to!][0] ? 1.7 : 1) }; }
  private hint?: { e: HTMLElement; t: number };
  /** La primera vez que hay que elegir puerta: un aro sobre la señal más peligrosa y qué significa. Se calla al nombrarse algo. */
  private showSigns(r: Room, box: HTMLElement) {
    if (this.p.flags.tipSigns || !r.run || r.run.prologue || !r.cleared || this.lesson) { this.hint?.e.remove(); this.hint = undefined; return; }
    const u = r.uses.filter(u => u.kind === 'door' && u.auto).sort((a, b) => BEHIND[b.to!][0] - BEHIND[a.to!][0])[0]; if (!u || r.uses.filter(u => u.kind === 'door').length < 2) return;
    if (!this.hint?.e.isConnected) { const e = document.createElement('div'); e.className = 'signtip'; e.innerHTML = `<i></i><p>${L('La señal dice qué hay detrás. Las llamas, cuánto peligro.', 'The sign says what lies behind. The flames, how dangerous.')}</p>`; box.append(e); this.hint = { e, t: 0 }; }
    const now = performance.now(), h = this.hint!, b = this.signBox(u), p = h.e.lastChild as HTMLElement, ring = h.e.firstChild as HTMLElement, me = this.fighters(r)[0], w = p.offsetWidth / 2, x = Math.max(w + 8, Math.min(innerWidth - w - 8, (b.left + b.right) / 2)), y = b.bottom + 12, off = !!r.facing || b.top < this.roof((b.left + b.right) / 2, 12) - 30 || y + p.offsetHeight > me.top - 24 && Math.abs(x - me.x) < w + 50;
    h.e.style.visibility = off ? 'hidden' : 'visible'; ring.style.cssText = `left:${b.left - 8}px;top:${b.top - 8}px;width:${b.right - b.left + 16}px;height:${b.bottom - b.top + 16}px`; p.style.transform = `translate(${x - w}px,${y}px)`;
    if (!off) { h.t ||= now; } if (h.t && now - h.t > 6000) { this.p.flags.tipSigns = 1; this.keep(); }
  }
  private hands: DOMRect[] = []; private handsAt = 0;
  /** Botones de la parte baja. Se miran dos veces por segundo. */
  private thumbs() { const now = performance.now(); if (now - this.handsAt > 500) { this.handsAt = now; this.hands = [...document.querySelectorAll('.act button, #hud .use, #hud .menu')].map(e => e.getBoundingClientRect()).filter(b => b.width); } return this.hands; }
  private tall(u: Usable) { const s = signOf(u); return s ? signAt(u)[0] + (u.auto ? 1.35 : 1.1) : u.kind === 'npc' || u.kind === 'shop' ? 2.9 : u.kind === 'door' || u.kind === 'crypt' ? 4.1 : 2.3; }
  private tops: DOMRect[] = []; private topAt = 0;
  /** Hasta dónde baja el marcador en esa columna: ningún rótulo se mete debajo. Se mira dos veces por segundo. */
  private topW = 0; private topH = 0;
  private roof(x: number, w: number) { const now = performance.now(); if (now - this.topAt > 500 || this.topW !== innerWidth || this.topH !== innerHeight) { this.topAt = now; this.topW = innerWidth; this.topH = innerHeight; this.tops = [...document.querySelectorAll('#hud .goal, #hud .who, #hud .bars, #hud .sq, #hud .boss')].map(e => e.getBoundingClientRect()).filter(b => b.width && b.top < innerHeight / 2); } return this.tops.reduce((m, b) => x + w > b.left - 6 && x - w < b.right + 6 ? Math.max(m, b.bottom) : m, 8); }
  private roomUse(r: Room) {
    const u = r.near; if (!u || u.auto || !r.cleared && r.type !== 'village') return '';
    if (u.kind === 'gold' && u.ref === 'free') return L('Abrir sin ruido', 'Open quietly'); return { road: L('Volver a la aldea', 'Back to the village'), spot: { rest: L('Parar en la fuente', 'Stop at the spring'), tale: L('Mirar de cerca', 'Take a closer look'), cache: L('Abrir', 'Open'), bar: L('Abrir el atajo', 'Open the shortcut') }[u.ref as 'rest'], sign: '', chest: L('Abrir', 'Open'), gold: L('Abrir 🗝', 'Open 🗝'), cursed: L('Abrir cofre maldito: ¡pesa!', 'Open cursed chest: heavy!'), altar: L('Acercarse a la llama', 'Approach the flame'), merchant: L('Comerciar', 'Trade'), crack: L('Empujar el muro', 'Push the wall'), note: L('Leer', 'Read'), ferran: L('Escuchar', 'Listen'), bag: L('Recoger la bolsa', 'Pick up the bag'), exit: L('Volver a casa', 'Go home'), door: L('Bajar un piso más', 'Go one floor deeper'), npc: L('Hablar', 'Talk'), well: L('Asomarse al pozo', 'Look into the well'), crypt: tx(GO[(u.ref ?? 'crypt') as ZoneId] ?? GO.crypt), closed: L('Mirar', 'Look'), site: L('Reconstruir', 'Rebuild'), shop: L('Comerciar', 'Trade'), hoard: L('Mirar el montón', 'Look at the pile'), stab: L('Golpe a traición', 'Sneak attack') }[u.kind];
  }
  private drawLabels(r: Room) {
    if (!r.region) return this.drawNear(r);
    const box = $('#labels'), put: [number, number, number, number][] = this.tags = []; this.spot.clear(); box.hidden = paused() || this.busy; let me = [0, -999]; if (r.region) { this.stage.project(r.hero.x, 1, r.hero.z, this.pt); me = [this.pt.x, this.pt.y]; }
    for (const u of r.uses) {
      let e = this.labels.get(u.id);
      if (!e) { const npc = u.kind === 'npc' && !u.ref!.startsWith('lost:'), t = u.kind === 'road' ? `<b>🏠</b> Valdehondo` : u.kind === 'sign' ? `<b>${{ safe: '🌿', risk: '⚠', cut: '🔓' }[u.ref as WayId]}</b> ${tx(REGIONS[r.region!].ways[u.ref as WayId].name)}<small>${u.ref === 'cut' && !cutOpen(this.p, r.region!) ? L('Cortado al otro lado', 'Blocked at the far end') : tx(HINT[u.ref as WayId])}</small>` : u.kind === 'spot' ? `<b>${{ rest: '💧', tale: '📖', cache: '🎁', bar: '🔓' }[u.ref as SpotId]}</b> ${tx(REGIONS[r.region!].spots[u.ref as SpotId].name)}` : npc ? tx(WHO[u.ref as Who].name) : u.kind === 'npc' ? LOST.find(l => l.id === u.ref!.slice(5))!.name : u.kind === 'shop' ? tx(WHO.olmo.name) : u.kind === 'site' ? `<b>🔨</b> ${tx(BUILD[u.ref as Building].name)}` : u.kind === 'crypt' ? tx(ZONES[(u.ref ?? 'crypt') as ZoneId].name) : u.kind === 'closed' ? '🔒' : u.kind === 'cursed' ? L('Maldito', 'Cursed') : u.kind === 'gold' ? u.ref === 'free' ? L('Sin cerrar', 'Unlocked') : '🗝' : u.kind === 'well' ? `<b>💧</b> ${L('El pozo', 'The well')}` : u.kind === 'stab' ? '💤' : u.kind === 'hoard' ? L('Tesoro pesado', 'Heavy hoard') : u.kind === 'note' ? '📜' : u.kind === 'bag' ? `<b>👝</b> ${L('Tu bolsa', 'Your bag')}` : ''; e = document.createElement('div'); e.className = 'lbl'; e.innerHTML = t; box.append(e); this.labels.set(u.id, e); if (!t) e.hidden = true; }
      if (e.hidden && !u.used) continue; this.stage.project(u.x, this.tall(u), u.z, this.pt); if (!e.dataset.w && e.offsetWidth) { e.dataset.w = String(e.offsetWidth / 2 + 6); e.dataset.h = String(e.offsetHeight + 4); } const hw = e.dataset.w || 0, tall = +(e.dataset.h ?? 34), off = u.used || u.kind === 'sign' && Math.hypot(r.hero.x - REGIONS[r.region!].start[0], r.hero.z - REGIONS[r.region!].start[1]) > 10 || u.kind === 'spot' && this.pt.y > innerHeight - 100 || this.pt.x < -60 || this.pt.x > innerWidth + 60 || this.pt.y < this.roof(this.pt.x, +hw) + tall || this.pt.y > innerHeight + 20; e.style.visibility = off ? 'hidden' : 'visible'; if (off) continue;
      // Dos rótulos juntos no se tapan: el segundo sube un renglón.
      const x = Math.max(+hw, Math.min(innerWidth - +hw, this.pt.x)); let top = this.pt.y; for (let k = 0; k < 4; k++) { const hit = put.find(o => Math.abs(o[0] - x) < o[2] + +hw && top - tall < o[1] && o[1] - o[3] < top); if (!hit) break; top = hit[1] - hit[3]; } if (r.region && u.kind !== 'npc' && Math.abs(x - me[0]) < +hw + 20 && top > me[1] - 62 && top - tall < me[1] + 34) { e.style.visibility = 'hidden'; continue; } // Nada tapa a quien juega.
      put.push([x, top, +hw, tall]); this.spot.set(u.id, [x, top]);
      e.style.transform = `translate(${x.toFixed(1)}px,${top.toFixed(1)}px) translate(-50%,-100%)`;
    }
  }
  /** Lo que señala la misión elegida: una puerta, una persona o una obra de la aldea. */
  private aims(u: Usable) { return !!this.aim.to?.(u); }
  private aim: Goal = { kind: 'quest', text: ['', ''] }; private aimAt = 0; private aimIn?: Room;
  /** En las salas el objetivo se mira en cada imagen; en la aldea, cuatro veces por segundo. */
  private target(r: Room) { const now = performance.now(); if (!r.run && this.aimIn === r && now < this.aimAt) return; this.aimAt = now + 250; this.aimIn = r; this.aim = goal(this.p, r, this.lesson?.room === r ? this.lesson.step : undefined, byKeys(), this.tutor); }
  /** Dónde se ven en pantalla quien juega y quien le va a pegar: ahí no se pone ningún aviso. */
  private fighters(r: Room): Body[] { const from = r.threat?.from; return [{ b: r.hero, tall: 2.3 }, ...r.enemies.filter(e => e.id === from).map(e => ({ b: e, tall: isBoss(e.kind) ? 4 : 2.3 }))].map(({ b, tall }) => { this.stage.project(b.x, tall, b.z, this.pt); const top = this.pt.y; this.stage.project(b.x, 0, b.z, this.pt); return { x: this.pt.x, top, foot: this.pt.y }; }); }
  /** Ni los avisos ni los títulos tapan a quien juega: si van a pisarlo, suben por encima o bajan por debajo. */
  private spare(r: Room) {
    for (const e of [$('#toasts'), $('#banner').firstElementChild as HTMLElement | null]) {
      if (!e?.childElementCount) { if (e?.style.translate) e.style.translate = ''; continue; } const was = parseFloat(e.style.translate.split(' ')[1] ?? '0') || 0, l = [...e.children].map(c => c.getBoundingClientRect()), b = { left: Math.min(...l.map(c => c.left)), right: Math.max(...l.map(c => c.right)), top: Math.min(...l.map(c => c.top)) - was, bottom: Math.max(...l.map(c => c.bottom)) - was };
      const me = this.fighters(r)[0], half = (me.foot - me.top) * 0.35 + 24, at = (d: number) => b.right > me.x - half && b.left < me.x + half && b.bottom + d > me.top - 24 && b.top + d < me.foot + 24, x = (b.left + b.right) / 2, up = me.top - 26 - b.bottom, down = me.foot + 26 - b.top;
      const go = !at(0) ? 0 : was && !at(was) ? was : b.top + up >= this.roof(x, (b.right - b.left) / 2) + 4 ? up : b.bottom + down <= innerHeight - 8 ? down : up; if (Math.abs(go - was) > 2) e.style.translate = `0 ${go.toFixed(0)}px`;
    }
  }
  private arrow?: HTMLElement;
  private spot = new Map<number, [number, number]>(); private tags: [x: number, bottom: number, half: number, tall: number][] = [];
  /** Flecha dorada: sobre el destino si se ve, o en el borde hacia donde queda. Se va al llegar. */
  private guide(r: Room) {
    const u = this.aim.to && r.uses.find(u => this.aims(u)); if (!u && !this.arrow) return;
    if (!this.arrow) { this.arrow = document.createElement('div'); this.arrow.className = 'arrow'; this.arrow.innerHTML = '<i>➤</i>'; $('#labels').after(this.arrow); }
    this.arrow.hidden = !u || r.near === u || paused() || this.busy; if (this.arrow.hidden || !u) return;
    const w = innerWidth, h = innerHeight, l = 34, b = h - 170, half = Math.PI / 2; this.stage.project(u.x, r.run ? 1.2 : 1.5, u.z, this.pt); const px = this.pt.x, py = this.pt.y, over = (x: number) => this.roof(x, 22) + 24, here = px >= l && px <= w - l && py >= over(px) && py <= b;
    let x: number, y: number, turn: number; const tag = this.tag?.key ? this.tag : undefined, name = this.spot.get(u.id);
    if (here) {
      // Encima de lo que señala: su rótulo, su «!» o la cosa misma. En las salas, debajo del rótulo de la puerta.
      this.stage.project(u.x, this.tall(u), u.z, this.pt); x = px; turn = half; y = name ? name[1] + 26 : tag?.u === u ? tag.y - tag.h - 26 : this.pt.y - (r.run ? 24 : 56); if (tag?.u === u) x = tag.x;
      const sign = tag?.u === u || this.pt.y - 30 >= this.roof(x, 14); if (y < over(x) && !sign) y = over(x);
      else if (y < over(x)) { const side = x + 70 < w - l ? 1 : -1; x += side * (tag?.u === u ? tag.w + 26 : 44); y = Math.max(over(x), this.pt.y - 14); turn = side > 0 ? Math.PI : 0; }
    } else {
      x = Math.max(l, Math.min(w - l, px)); y = Math.max(over(x), Math.min(b, py)); turn = Math.atan2(py - h / 2, px - w / 2); if (name) { x = Math.max(l, Math.min(w - l, name[0])); y = Math.max(y, name[1] + 26); }
      if (tag && Math.abs(x - tag.x) < tag.w + 24 && y > tag.y - tag.h - 24 && y < tag.y + 24) { x = tag.x - tag.w - 26 > l ? tag.x - tag.w - 26 : Math.min(w - l, tag.x + tag.w + 26); y = Math.max(over(x), y); } // Se aparta del rótulo.
    }
    if (r.region && !here) for (let k = 0; k < 5; k++) { const o = this.tags.find(o => Math.abs(o[0] - x) < o[2] + 20 && y > o[1] - o[3] - 20 && y < o[1] + 20); if (!o) break; y = o[1] + 22; }
    this.arrow.classList.toggle('here', here); this.arrow.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; (this.arrow.firstChild as HTMLElement).style.transform = `rotate(${turn.toFixed(2)}rad)`;
  }
  private pop(x: number, y: number, z: number, t: string, c = '') { this.stage.project(x, y, z, this.pt); number(this.pt.x, this.pt.y, t, c); }
  /** Los jefes hablan mientras pelean. Lo importante siempre se dice; las burlas, de vez en cuando. */
  private roared = 0;
  private roar(k: 'two' | 'three' | 'hurt' | 'heavy') { const b = this.room.boss; if (!b || !(b.kind in SHOUTS)) return; const now = this.room.time, big = k === 'two' || k === 'three'; if (now < this.roared) this.roared = 0; if (!big && now - this.roared < 11) return; this.roared = now; const w = b.kind as BossKind; const r = this.room, say = () => { if (this.room === r && b.state !== 'dead') shout(tx(ENEMIES[w].name), tx(SHOUTS[w][k === 'hurt' && r.burden === 2 ? 'heavy' : k]), WHO[w].color); }; if (big) setTimeout(say, 1700); else say(); }
  private event(e: Ev) {
    this.tutor?.saw(e); this.stage.event(e); const h = this.room.hero;
    if (e.t === 'hurt' && this.room.boss) this.roar('hurt'); if (e.t === 'phase') this.roar(e.n === 2 ? 'three' : 'two');
    if (e.t === 'hurt' && this.room.run?.prologue && !this.lesson && !this.p.flags.tipDodge) { this.p.flags.tipDodge = 1; toast(byKeys() ? L('Sal del círculo rojo o pulsa Espacio', 'Leave the red circle or press Space') : L('Sal del círculo rojo o esquiva', 'Leave the red circle or dodge')); }
    switch (e.t) {
      case 'ready': play('ready'); if (!learning(this.p) && !this.p.flags.tipUlt) { this.p.flags.tipUlt = 1; toast(byKeys() ? L('¡Definitiva lista! Pulsa V', 'Ultimate ready! Press V') : L('¡Definitiva lista! Toca el botón que brilla', 'Ultimate ready! Tap the glowing button')); } note('lista'); break;
      case 'ult': play(({ warrior: 'ultWarrior', mage: 'ultMage', hunter: 'ultHunter' } as const)[this.p.hero?.cls ?? 'warrior']); $('#toasts').replaceChildren(); this.freeze = 0.22; buzz(60); banner(`<span class="ultn">${tx(ULTS[this.p.hero?.cls ?? 'warrior'].name)}</span>`); note('definitiva', { id: e.id }); break;
      case 'wave': play('quake'); break;
      case 'close': this.pop(h.x, 2.4, h.z, L('¡Por poco!', 'Close one!'), 'good'); break;
      case 'phoenix': play('name'); banner(L('Fénix', 'Phoenix'), L('Todavía no', 'Not yet')); break;
      case 'hit': if (!this.hitOnce) { this.hitOnce = true; if (this.room.run?.prologue) note('primergolpe', { s: +(performance.now() / 1000).toFixed(1) }); } this.pop(e.x, 2.2, e.z, String(e.n), e.crit ? 'crit' : ''); play(hitOf(this.room.enemies.find(o => o.id === e.id)?.kind), e.crit ? 1 : 0); if (e.crit) this.freeze = Math.max(this.freeze, 0.05); break;
      case 'block': this.pop(e.x, 2.4, e.z, L('bloqueado', 'blocked'), 'blk'); play('block'); if (!this.p.flags.tipBlock) { this.p.flags.tipBlock = 1; toast(L('El guardia se cubre: rodéalo, usa una habilidad o espera a que ataque.', 'The guard is covered: circle him, use a skill or wait for his swing.')); } break;
      case 'hurt': this.pop(h.x, 2.4, h.z, `-${e.n}`, 'me'); play('hurt'); this.freeze = Math.max(this.freeze, 0.06); buzz(30); break;
      case 'guarded': this.pop(h.x, 2.4, h.z, L('¡Vigilia!', 'Vigil!'), 'good'); play('block'); break;
      case 'noise': play('debt'); this.stage.jolt(0.25); toast(L('El tintineo de la bolsa ha atraído a alguien. Párate un momento y dejará de oírse.', 'The clinking of your bag drew someone. Stand still for a moment and it goes quiet.')); break;
      case 'stash': play('coin'); this.relabel(); toast(L(`👝 Dejas aquí la bolsa: 🪙 ${e.coins}. Queda marcada en el mapa.`, `👝 You leave the bag here: 🪙 ${e.coins}. It is marked on the map.`) + (e.lost ? `<br>${L(`Ya tenías tres: se pierde la de ${e.lost} monedas.`, `You already had three: the one with ${e.lost} coins is lost.`)}` : '')); break;
      case 'bag': play('name'); toast(L(`👝 Recuperas la bolsa: 🪙 ${e.coins}`, `👝 You get your bag back: 🪙 ${e.coins}`)); break;
      case 'lured': toast(L('Tu carga atrae a una élite: más peligro, mejor botín.', 'Your load draws an elite: more danger, better loot.')); play('debt'); break;
      case 'swing': { const s = baseOf(this.p.gear.weapon.base).weapon!.shot; const heavy = Math.min(1, Math.max(0, (baseOf(this.p.gear.weapon.base).weapon!.dur - 0.45) / 0.45)); play(!s ? 'swing' : s.look === 'bolt' ? 'shoot' : s.look === 'knife' ? 'knife' : 'cast', heavy); break; }
      case 'cast': play(isMem(e.id) ? VOICE[e.id] : e.id); break; case 'skill': if (e.id === 'meteor') play('boom'); break; case 'burst': play(e.look === 'trap' ? 'boom' : 'bone'); break; case 'ward': play('block'); break; case 'dodge': { const h = this.room.hero; how.side = h.dx * 0.6; how.floor = this.stage.floor(this.room, h.x, h.z); play('dodge', this.room.burden / 2); break; } case 'boom': play('boom'); break; case 'potion': play('potion'); break; case 'land': if (e.r > 1.5) play('boom'); break;
      case 'die': play('die'); this.freeze = Math.max(this.freeze, 0.035); if (isBoss(e.kind)) { this.freeze = 0.5; this.ending = this.bossDown(e.kind); } break;
      case 'pick': if (e.kind === 'coin') { play('coin', Math.min(1, this.room.load)); } else if (e.kind === 'iron' || e.kind === 'cloth' || e.kind === 'essence' || e.kind === 'silver' || e.kind === 'key') { play('item'); this.gain(e.kind); } else if (e.kind === 'item') { play(e.item!.rarity === 3 ? 'legend' : 'item', e.item!.rarity / 3); toast(`${itemIcon(e.item!)}<br>${byKeys() ? L('Pulsa I para verlo', 'Press I to see it') : L('Está en Menú › Equipo', 'It is in Menu › Gear')}`); } else if (e.kind === 'name') { play('name'); banner(e.name ? `«${e.name}»` : '✨', L('Un nombre perdido. Llévalo a casa.', 'A lost name. Bring it home.')); } else if (e.kind === 'page') { play('name'); saveProfile(this.p); banner(L('Página arrancada', 'Torn page'), `${pages(this.p)}/3`); } else play(e.kind === 'heart' ? 'potion' : 'item'); break;
      case 'memory': if (e.learned) this.mastered(e.id); else { play('name'); this.owed = true; } break;
      case 'caught': play('back'); break;
      case 'level': play('level'); this.recall(); if (!learning(this.p) && this.p.level >= THIRD_SKILL && this.p.level - e.ups < THIRD_SKILL) toast(`${L('Tercera habilidad', 'Third skill')}: <b>${tx(SKILLS[CLASSES[this.p.hero?.cls ?? 'warrior'].skills[2]].name)}</b>`); banner(L('¡Subes de nivel!', 'Level up!'), byKeys() ? L('Pulsa C para mejorar', 'Press C to improve') : L('Toca tu retrato para mejorar', 'Tap your portrait to improve')); break;
      case 'open': play('open'); break;
      case 'met': if (this.tutor?.say || telling() || this.room.dark && !this.room.enemies.some(o => o.kind === e.kind && this.room.seen(o.x, o.z))) { this.late.push(e); break; } if (this.tutor) this.tutor.wait = 2.9; toast(`<b>${L('Nuevo', 'New')}: ${tx(ENEMIES[e.kind].name)}</b><br>${tx(TIPS[e.kind]!)}`); break;
      case 'mimic': play('hurt'); setMood('fight'); banner(L('¡Mímico!', 'Mimic!'), L('El cofre tenía dientes', 'The chest had teeth')); break;
      case 'phase': play('quake'); bossPhase(e.n); banner(tx(ENEMIES[this.room.boss?.kind ?? 'boss'].name), e.n === 2 ? L('Última fase', 'Final phase') : L('Segunda fase', 'Second phase')); break;
      case 'tide': if (e.phase === 'warn') { play(this.room.type === 'boss' ? 'whistle' : 'water'); banner(L('¡Sube el agua!', 'The water is rising!'), L('Súbete a una tarima', 'Climb onto a deck')); if (!this.p.flags.tipTide) { this.p.flags.tipTide = 1; toast(L('El agua te frena y se lleva las monedas del suelo. Las tarimas iluminadas quedan secas.', 'Water slows you and carries off coins on the floor. The lit decks stay dry.')); } } else if (e.phase === 'rise') play('water'); break;
      case 'douse': play('douse'); this.pop(e.x, 1.2, e.z, L('apagada', 'doused'), 'blk'); break; case 'emerge': play('water'); break;
      case 'crackdeck': play('wood'); toast(L('¡La tarima se rompe! Busca otra.', 'The deck is breaking! Find another.')); break; case 'sink': play('boom'); break; case 'surge': play('water'); play('quake'); break; case 'cart': play('boom'); break;
      case 'lamp': play('cast'); toast(e.left ? L(`Antorcha encendida. Faltan ${e.left}.`, `Torch lit. ${e.left} to go.`) : this.room.cleared ? L('Vuelve la luz: el cofre se abre.', 'The light is back: the chest opens.') : L('Vuelve la luz: ya no pegan más fuerte. Véncelos y el cofre se abre.', 'The light is back: they no longer hit harder. Beat them and the chest opens.')); if (!e.left) play('ready'); break;
      case 'shut': play('block'); toast(L('Cerrado. Enciende las tres antorchas.', 'Locked. Light the three torches.')); break;
      case 'woke': play('quake'); setMood('fight', this.room.place); banner(L('¡Se ha despertado!', 'It woke up!'), L('Las puertas se cierran hasta que caiga', 'The doors shut until it falls')); this.relabel(); break;
      case 'toll': if (e.phase === 'warn') { play('toll'); if (!this.p.flags.tipToll) { this.p.flags.tipToll = 1; toast(L('Las losas que brillan van a cobrar. Sal de ellas: te quitan monedas y curan a tus enemigos.', 'Glowing slabs are about to charge. Step off: they take coins and heal your enemies.')); } } break;
      case 'tribute': play('pay'); this.pop(h.x, 2.4, h.z, e.n ? `-${e.n} 🪙` : L('-vida', '-health'), 'me'); break;
      case 'immune': this.pop(e.x, 2.6, e.z, L('protegido', 'warded'), 'blk'); play('block'); if (!this.p.flags.tipWard) { this.p.flags.tipWard = 1; toast(L('Un Heraldo lo protege. Sigue el hilo de luz y ve primero a por él.', 'A Herald protects them. Follow the thread of light and get him first.')); } break;
      case 'thorns': if (!this.p.flags.tipThorns) { this.p.flags.tipThorns = 1; toast(L('Las zarzas frenan y pinchan. Pégales: cualquier golpe las corta.', 'Brambles slow and prick you. Hit them: any blow cuts them.')); } break;
      case 'cut': play('swing'); break; case 'prick': this.pop(h.x, 2, h.z, L('zarza', 'bramble'), 'me'); break;
      case 'crash': play('quake'); this.pop(e.x, 2.8, e.z, L('¡aturdido!', 'stunned!'), 'good'); break; case 'bounce': play('block'); break; case 'vanish': play('cast'); break;
      case 'sun': if (e.phase === 'warn') { play('toll'); banner(L('El obelisco despierta', 'The obelisk wakes'), L('Ponte tras una columna', 'Get behind a column')); if (!this.p.flags.tipSun) { this.p.flags.tipSun = 1; toast(L('El rayo da una vuelta entera. Las columnas lo tapan, y puedes rodar a través de él. A ellos también les quema.', 'The ray makes a full turn. Columns block it, and you can roll through it. It burns them too.')); } } else if (e.phase === 'sweep') play('ultMage'); break;
      case 'topple': play('quake'); toast(L('¡Ha derribado una columna!', 'It toppled a column!')); break;
      case 'spikes': if (e.phase === 'up') play('trap'); else if (e.phase === 'warn' && !this.p.flags.tipSpikes) { this.p.flags.tipSpikes = 1; toast(L('Las placas que brillan sacan pinchos. También hieren a los muertos.', 'Glowing plates shoot spikes. They hurt the dead too.')); } break;
      case 'mend': play('potion'); this.pop(h.x, 2.6, h.z, `+${e.n}`, 'good'); break;
      case 'steal': play('steal'); toast(e.boon ? L(`El Ladrón te quita «${BOONS[e.boon].name[0]}». Atrápalo.`, `The Thief takes "${BOONS[e.boon].name[1]}". Catch him.`) : L('El Ladrón te quita monedas. Atrápalo.', 'The Thief takes your coins. Catch him.')); break;
      case 'restore': play('name'); toast(e.boon ? L(`Recuperas «${BOONS[e.boon].name[0]}»`, `You recover "${BOONS[e.boon].name[1]}"`) : L('Recuperas tus monedas', 'You recover your coins')); break;
      case 'dark': play(e.on ? 'douse' : 'ready'); toast(e.on ? L('El Farolero ha apagado la luz. Véncelo para recuperarla.', 'The Snuffer put out the light. Beat him to get it back.') : L('Vuelve la luz', 'The light returns')); break; case 'flash': play('ready'); break;
      case 'raised': play('debt'); break;
      case 'arrow': play('shoot'); break;
      case 'clear': if (this.room.type !== 'boss') void this.cleared(); break;
      case 'dead': void this.fall(); break;
      case 'saved': play('name'); banner(L('Sin Nombre', 'Nameless'), L('Las monedas pagan por ti', 'The coins pay for you')); break;
      case 'debt': if (e.on) { play('debt'); banner(L('El Cobrador', 'The Debt Collector'), L('Viene a por lo que pesa', 'He comes for what weighs you down')); } else if (e.took) { play('hurt'); toast(L(`El Cobrador se lleva ${e.took} monedas`, `The Collector takes ${e.took} coins`)); } break;
      case 'use': void this.using(e.u); break;
      default: break;
    }
  }
  private async cleared() { play('clear'); setMood('calm'); const r = this.room; if (r.run!.prologue) return; await wait(900); while (paused()) await wait(100); if (this.room !== r || r.hero.state === 'dead') return; await this.boon(); if (r.uses.some(u => u.kind === 'crack' && !u.used)) toast(L('Se oye viento detrás de un muro agrietado…', 'You hear wind behind a cracked wall…')); }
  /** Se elige final cada vez que cae el Rey: así se pueden ver los dos en la misma partida. */
  private async finale() {
    const p = this.p, n = pages(p), all = ([1, 2] as const).map(k => ({ icon: k === 1 ? '🔥' : '👑', title: tx(ENDINGS[k].name) + (p.flags[ENDINGS[k].seen] ? ' ✔' : ''), text: k === 2 && n < 3 ? L(`Tienes ${n} de 3 páginas arrancadas. Hay una por zona, tras los muros agrietados; bastan tres.`, `You have ${n} of 3 torn pages. There is one per zone, behind the cracked walls; three are enough.`) : tx(ENDINGS[k].text), off: k === 2 && n < 3, color: k === 1 ? '#ff9d5c' : '#e0c8ff' }));
    let k = -1; while (k < 0) k = await choose(L('La tercera hoja', 'The third page'), L('Tu nombre está en tu mano. ¿Qué haces con el trato?', 'Your name is in your hand. What do you do with the deal?'), all);
    const e = ENDINGS[k ? 2 : 1], first = !p.flags[e.seen]; p.flags.ending = k + 1; p.flags[e.seen] = 1; note('final', { n: k + 1 }); play('name'); await converse(e.lines, () => {});
    if (first) await report(tx(e.name), L('Fin de la historia. La partida sigue.', 'End of the story. Your game goes on.'), CREDITS.map(tx), L('Seguir', 'Continue'));
  }
  /** La charla tras el jefe. Volver a casa espera a que termine. */
  private ending = Promise.resolve();
  private async bossDown(kind: EnemyKind) { const p = this.p; note('jefe', { nivel: p.level }); setMood('victory'); const run = this.room.run!, deeper = bossBeaten(p, run); if (!run.night) raise(p, run); const own = KILLS[kind as BossKind]; p.flags[own] = (p.flags[own] ?? 0) + 1; await wait(1900); if (kind === 'boss' ? p.flags.bossKills === 1 : p.slain[kind] === 1) await converse(kind === 'archivist' && p.flags.palaceKept ? ARCHIVIST_COPY : BOSSES[kind as BossKind].out, () => {}); if (kind === 'king' && !run.night) await this.finale(); if (deeper) toast(`🏅 ${L('Marca nueva: piso', 'New record: floor')} ${run.night}`); setMood('calm'); if (!this.busy) toast(run.night ? L('Vuelve a casa por la luz azul o baja un piso más.', 'Go home through the blue light or go one floor deeper.') : L('Recoge el botín y entra en la luz azul.', 'Gather the loot and step into the blue light.')); }
}
// Sin anuncios hasta tener un proveedor real. Las pruebas encienden el simulado para que el enchufe no se estropee.
if ((window as { __anuncios?: boolean }).__anuncios) useProvider(simulated);
const game = new Game(); Object.assign(window, { __vh: game, __vhSound: { nowPlaying, record, how, softened } });
game.boot().catch(e => { console.error(e); $('#boot').innerHTML = `<h1>Valdehondo</h1><p>${L('No se pudo cargar. Revisa la conexión y recarga la página.', 'Could not load. Check your connection and reload.')}</p>`; });

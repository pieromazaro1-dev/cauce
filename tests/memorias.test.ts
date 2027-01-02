import { describe, expect, it } from 'vitest';
import { CLASSES, SKILLS, type ClassId, type SkillId } from '../src/core/hero';
import { readProfile, skillOpen } from '../src/core/profile';
import { Room } from '../src/core/room';
import { REACH } from '../src/core/tutor';
import { fresh } from './bot';
import { BASES, LEGENDS, baseOf } from '../src/core/data';
import { ASK, MEMORIES, MEMS, anyRecalled, awaken, barred, choose, known, kit, strays, theItem, unplaced, asked, needsOf, place, progress, recalled, remember, teaches, uncover, usable } from '../src/core/memorias';
import { defaultHero, type MemId } from '../src/core/hero';
import { canRead, equip, openProfile, scrap, sell, setHero, setSkill, type Profile } from '../src/core/profile';
import { NOTES } from '../src/core/lore';
import { pack, unpack } from '../src/core/transfer';
import { decide, sum } from '../src/core/sync';
import { startRun } from '../src/core/run';
import { stats } from '../src/core/profile';
import type { Enemy } from '../src/core/room';
const CLS = Object.keys(CLASSES) as ClassId[], ALL = Object.keys(SKILLS) as SkillId[];
describe('Fase 6.1: trampas del código antes de las Memorias', () => {
  it('una habilidad ajena a la clase nunca está abierta, a ningún nivel', () => {
    for (const cls of CLS) for (const level of [1, 4, 30]) { const p = fresh(cls); p.level = level; for (const s of ALL) { const at = CLASSES[cls].skills.indexOf(s); expect(skillOpen(p, s), `${cls} ${s} ${level}`).toBe(at >= 0 && (at < 2 || level >= 4)); } expect(skillOpen(p, 'inventada' as SkillId)).toBe(false); }
  });
  it('cada habilidad tiene su caso: una desconocida falla, no hace Salto atrás', () => {
    const r = Object.create(Room.prototype) as any; r.hero = { x: 0, z: 0, dx: 0, dz: 1, t: 0, struck: false }; r.boon = () => false; r.slide = () => { throw new Error('se movió'); }; expect(() => r.stepSkill('inventada', 0.1)).toThrow('Habilidad sin su caso: inventada');
  });
  it('el tutorial sabe a qué distancia viene a cuento cada una', () => { for (const s of ALL) expect(REACH[s], s).toBeGreaterThan(0); });
  it('lo apuntado de una Memoria sobrevive a guardar y abrir, aunque esta versión no la conozca', () => { const p = fresh('warrior'); p.flags.mem_inventada = 2; expect(readProfile(JSON.stringify(p)).flags.mem_inventada).toBe(2); });
});

const BY = Object.fromEntries(BASES.filter(b => b.memory).map(b => [b.memory!, b.id])) as Record<MemId, string>;
/** Con el objeto en la mochila, listo para ponérselo. */
const give = (p: Profile, id: MemId, plus = 0) => { const uid = p.nextUid++; p.bag.push({ uid, base: BY[id], rarity: 1, plus, affixes: [], need: 1 }); return uid; };
const wearing = (id: MemId, level = 12, plus = 0) => { const p = fresh(MEMORIES[id].cls); p.level = level; equip(p, give(p, id, plus)); remember(p); if (MEMORIES[id].hidden) awaken(p, id); return p; };
const reload = (p: Profile) => openProfile(JSON.stringify(p))!;
describe('Memorias: el reparto', () => {
  it('doce: cuatro por clase, con una escondida; cada una en un objeto que su clase puede llevar y nunca en el inicial', () => {
    expect(MEMS).toHaveLength(12); for (const c of CLS) { const own = MEMS.filter(m => MEMORIES[m].cls === c); expect(own).toHaveLength(4); expect(own.filter(m => MEMORIES[m].hidden)).toHaveLength(1); }
    for (const m of MEMS) { const b = baseOf(BY[m]); expect(b, m).toBeTruthy(); expect(!b.cls || b.cls === MEMORIES[m].cls, m).toBe(true); expect(['sword', 'staff', 'handbow']).not.toContain(b.id); }
  });
  it('ningún nombre repite una habilidad, un favor o una legendaria', () => { for (const l of [0, 1]) { const all = ALL.map(s => SKILLS[s].name[l]); expect(new Set(all).size).toBe(all.length); for (const b of LEGENDS) expect(all).not.toContain(b.name[l]); } });
});
describe('Memorias: prestada', () => {
  it('se descubre al ponerse el objeto y se puede poner en un hueco; sin el objeto asoma la de clase', () => {
    for (const id of MEMS) for (const slot of [0, 1, 2] as const) { const p = wearing(id), own = [...p.skills]; expect(known(p, id)).toBe('borrowed'); expect(place(p, id, slot)).toBe(true); expect(kit(p)[slot]).toBe(id); expect(kit(p).filter((_, k) => k !== slot)).toEqual(own.filter((_, k) => k !== slot)); expect(p.skills).toEqual(own);
      const old = p.bag.at(-1)!, s = baseOf(BY[id]).slot, was = p.gear[s]; p.gear[s] = old; expect(usable(p, id)).toBe(false); expect(skillOpen(p, id)).toBe(false); expect(kit(p)).toEqual(own); expect(place(p, id, 0)).toBe(false); p.gear[s] = was; expect(kit(p)[slot]).toBe(id); }
  });
  it('trampa 1: la Memoria puesta sigue ahí al recargar, y sin el objeto no se cuela', () => { const p = wearing('rift'); place(p, 'rift', 1); expect(kit(reload(p))).toEqual(['spin', 'rift', 'ward']); p.gear.weapon = { uid: 99, base: 'sword', rarity: 0, plus: 0, affixes: [] }; expect(kit(reload(p))).toEqual(['spin', 'charge', 'ward']); });
  it('el tercer hueco sigue pidiendo su nivel', () => { const p = wearing('howl', 3); expect(place(p, 'howl', 2)).toBe(false); expect(kit(p)[2]).toBe('ward'); expect(place(p, 'howl', 0)).toBe(true); });
  it('un hueco lleva una, y una ocupa un hueco', () => { const p = wearing('rift'); p.flags.mem_howl = 2; place(p, 'rift', 0); place(p, 'howl', 0); expect(kit(p)).toEqual(['howl', 'charge', 'ward']); place(p, 'howl', 2); expect(kit(p)).toEqual(['spin', 'charge', 'howl']); place(p, 'rift', 0); expect(kit(p)).toEqual(['rift', 'charge', 'howl']); uncover(p, 0); expect(kit(p)).toEqual(['spin', 'charge', 'howl']); });
  it('mover las de clase por debajo no rompe nada', () => { const p = wearing('rift'); place(p, 'rift', 1); setSkill(p, 0, 'charge'); expect(kit(p)).toEqual(['charge', 'rift', 'ward']); expect([...p.skills].sort()).toEqual(['charge', 'spin', 'ward']); });
});
describe('Memorias: Códice', () => {
  it('elegir una de clase destapa el botón que cubría una Memoria', () => { const p = wearing('rift'); place(p, 'rift', 0); choose(p, 1, 'spin'); expect(kit(p)).toEqual(['rift', 'spin', 'ward']); choose(p, 0, 'charge'); expect(kit(p)).toEqual(['charge', 'spin', 'ward']); });
  it('sin su objeto dice el motivo, con su artículo', () => { const p = wearing('rift'); expect(barred(p, 'rift')).toBeUndefined(); p.gear.weapon = { uid: 99, base: 'sword', rarity: 0, plus: 0, affixes: [] }; expect(barred(p, 'rift')).toEqual(['Ponte el Pico de veta o termina de aprenderla', 'Wear the Vein pick or finish learning it']); expect(MEMS.map(m => theItem(m)[0])).toEqual(['el Pico de veta', 'la Alabarda de corte', 'la Piel de lobo', 'la Campanilla muda', 'el Farol de mina', 'la Vara viva', 'la Túnica de brasas', 'el Gnomon', 'el Arpón de pozo', 'los Discos de bronce', 'la Capa de sombra', 'la Garra de cuervo']); });
  it('se pregunta el botón una vez por cada una; y mientras falte algo queda la frase', () => { const p = wearing('rift'); expect(unplaced(p)).toEqual(['rift']); asked(p, 'rift'); expect(unplaced(p)).toEqual([]); expect(strays(p)).toBe(true); for (const m of MEMS) if (MEMORIES[m].cls === 'warrior') p.flags['mem_' + m] = 2; expect(strays(p)).toBe(false); });
  it('cada escondida tiene su pista en una hoja suelta, sin nombrarla', () => { const all = Object.values(NOTES).flat(), hint = { mines4: 'chime', ruins4: 'stillhour', forest4: 'flock' } as const; for (const [id, m] of Object.entries(hint)) { const n = all.find(o => o.id === id)!; expect(n).toBeTruthy(); for (const l of [0, 1] as const) { expect(n.t[l]).not.toContain(SKILLS[m].name[l]); expect(n.t[l].toLowerCase()).not.toMatch(/memoria|habilidad|memory|skill/); } } });
});
describe('Memorias: aprendida', () => {
  const all = (p: Profile, id: MemId) => { place(p, id, 0); for (let k = 0; k < ASK.hits; k++) progress(p, 'hits', id); for (let k = 0; k < ASK.elites; k++) progress(p, 'elites'); };
  it('pide los tres requisitos: falte el que falte, no se aprende', () => {
    for (const id of MEMS) {
      const lv = MEMORIES[id].level, a = wearing(id, lv, 2); all(a, id); expect(remember(a).learned, 'sin mejora').toEqual([]); const b = wearing(id, lv - 1, 3); all(b, id); expect(remember(b).learned, 'sin nivel').toEqual([]);
      const c = wearing(id, lv, 3); place(c, id, 0); for (let k = 0; k < ASK.hits; k++) progress(c, 'hits', id); expect(remember(c).learned, 'sin élites').toEqual([]); const d = wearing(id, lv, 3); place(d, id, 0); progress(d, 'bosses'); for (let k = 0; k < ASK.hits - 1; k++) progress(d, 'hits', id); expect(remember(d).learned, 'le falta uno').toEqual([]);
      progress(d, 'hits', id); expect(needsOf(d, id).every(n => n.done)).toBe(true); expect(remember(d).learned).toEqual([id]); expect(remember(d).learned, 'solo una vez').toEqual([]); expect(known(d, id)).toBe('learned');
    }
  });
  it('solo avanza si va en un botón', () => { const p = wearing('rift'); progress(p, 'hits'); progress(p, 'elites'); expect(needsOf(p, 'rift')[0].have).toBe(0); expect(needsOf(p, 'rift')[1].have).toBe(0); });
  it('lo avanzado es de la habilidad: fundir o vender el objeto no lo borra, y dos copias no cuentan doble', () => {
    const p = wearing('rift', 12, 3); place(p, 'rift', 1); for (let k = 0; k < 12; k++) progress(p, 'hits', 'rift'); remember(p); const a = p.gear.weapon.uid, b = give(p, 'rift'); equip(p, p.bag.find(i => i.base === 'sword')!.uid); scrap(p, a); sell(p, b); expect(p.bag.some(i => i.base === 'pick')).toBe(false); expect(kit(p)).toEqual(['spin', 'charge', 'ward']);
    equip(p, give(p, 'rift')); remember(p); expect(kit(p)[1]).toBe('rift'); expect(needsOf(p, 'rift').map(n => n.have)).toEqual([12, 0, 3]);
  });
  it('trampas 5 y 6: sin el objeto, tras recargar, por código y tras pasar por otra clase, sigue siendo suya y en su hueco', async () => {
    const p = wearing('rift', 12, 3); all(p, 'rift'); remember(p); place(p, 'rift', 1); p.gear.weapon = { uid: 99, base: 'greataxe', rarity: 0, plus: 0, affixes: [] }; const want = ['spin', 'rift', 'ward']; expect(kit(p)).toEqual(want); expect(kit(reload(p))).toEqual(want);
    const raw = await unpack(await pack(JSON.stringify(p))); expect(kit(openProfile(raw)!)).toEqual(want);
    setHero(p, defaultHero('mage')); expect(kit(p)).toEqual(CLASSES.mage.skills); expect(recalled(p)).toEqual([]); expect(usable(p, 'rift')).toBe(false); setHero(p, defaultHero('warrior')); expect(kit(p)).toEqual(want);
  });
  it('trampa 6: aprender aquí sube a la cuenta; en otro aparato baja con ella en su botón, y si los dos cambiaron se pregunta', () => {
    const p = wearing('rift', 12, 3), before = JSON.stringify(p), base = { uid: 'yo', rev: 3, sum: sum(before) }, cloud = (rev: number, raw: string) => ({ rev, id: 'x', raw, level: 12 }); all(p, 'rift'); remember(p); place(p, 'rift', 1); p.gear.weapon = { uid: 99, base: 'greataxe', rarity: 0, plus: 0, affixes: [] }; const now = JSON.stringify(p);
    expect(decide(now, cloud(3, before), base, 'yo', 12)).toBe('up'); expect(decide(before, cloud(4, now), base, 'yo', 12)).toBe('down'); expect(kit(openProfile(cloud(4, now).raw)!)).toEqual(['spin', 'rift', 'ward']); const other = JSON.parse(before); other.bank += 5; expect(decide(JSON.stringify(other), cloud(4, now), base, 'yo', 12)).toBe('ask');
  });
  it('trampa 6: una versión anterior abre la partida, conserva lo aprendido y no ve habilidades que no conoce', () => { const p = wearing('wisp', 12, 3); all(p, 'wisp'); remember(p); const raw = JSON.stringify(p); expect(canRead(raw)).toBe(true); expect(p.skills.every(s => CLASSES.mage.skills.includes(s))).toBe(true); const old = JSON.parse(raw), q = { ...old, flags: { ...old.flags } }; expect(known(openProfile(JSON.stringify(q))!, 'wisp')).toBe('learned'); });
  it('una partida de antes que ya lleva el pico puesto lo descubre sola, y nada cambia de botón sin permiso', () => { const p = fresh('warrior'); p.level = 9; p.gear.weapon = { uid: 50, base: 'pick', rarity: 1, plus: 0, affixes: [] }; const q = reload(p); expect(remember(q).found).toEqual(['rift']); expect(kit(q)).toEqual(['spin', 'charge', 'ward']); });
});
describe('Memorias: las escondidas', () => {
  const hidden = MEMS.filter(m => MEMORIES[m].hidden);
  it('ponerse el objeto no las descubre ni las nombra; sin el objeto, la hazaña no vale', () => { for (const id of hidden) { const cls = MEMORIES[id].cls, p = fresh(cls); p.level = 12; expect(awaken(p, id)).toBe(false); equip(p, give(p, id)); expect(remember(p).found).toEqual([]); expect(teaches(p, baseOf(BY[id]))).toBeUndefined(); expect(anyRecalled(p)).toBe(false); expect(awaken(p, id)).toBe(true); expect(recalled(p)).toEqual([id]); expect(teaches(p, baseOf(BY[id]))!.text[0]).toContain(SKILLS[id].name[0]); } });
  it('un objeto de todas las clases no promete nada a quien no le enseña', () => { for (const id of ['chime', 'flock'] as MemId[]) for (const c of CLS) if (c !== MEMORIES[id].cls) { const p = fresh(c); p.level = 12; p.flags['mem_' + id] = 2; equip(p, give(p, id)); expect(teaches(p, baseOf(BY[id]))).toBeUndefined(); expect(usable(p, id)).toBe(false); } });
  it('las demás sí avisan en la ficha, sin decir cuál hasta descubrirla', () => { for (const id of MEMS.filter(m => !MEMORIES[m].hidden)) { const p = fresh(MEMORIES[id].cls); expect(teaches(p, baseOf(BY[id]))!.text[0]).toBe('Guarda una memoria'); p.flags['mem_' + id] = 1; expect(teaches(p, baseOf(BY[id]))!.text[0]).toBe(`Enseña: ${SKILLS[id].name[0]}`); } });
});
/** Sala vacía con quien haga falta, de la clase de la Memoria y con ella en el primer botón. */
const arena = (id: MemId, foes: [Enemy['kind'], number, number][], type: 'combat' | 'elite' = 'combat') => {
  const p = wearing(id); place(p, id, 0); const run = startRun(p, 5, 100, undefined, 'crypt'); run.depth = 1; const r = new Room(p, run, type); r.enemies = []; r.obstacles = []; r.zones = []; r.spikes = undefined; r.hero.x = 0; r.hero.z = 0; r.hero.face = Math.PI; (r as any).waves = [[]]; (r as any).nextWave = 1;
  const es = foes.map(([k, x, z]) => { const e = r.spawn(k, x, z); e.state = 'move'; e.hp = e.max = 5000; e.cd = 9; return e; }); r.events = []; r.hero.atkCd = 99; r.st = { ...stats(p), crit: 0 };
  const run_ = (s: number, i: object = {}) => { for (let k = 0; k < Math.round(s * 60); k++) { r.step(1 / 60, { x: 0, z: 0, ...i }); r.hero.hp = r.st.maxHp; if (id !== 'fade') r.hero.atkCd = 99; } }; return { p, r, es, cast: () => r.step(1 / 60, { x: 0, z: 0, skill: true }), go: run_, hits: () => needsOf(p, id)[0].have };
};
const far = (e: Enemy, r: Room) => Math.hypot(e.x - r.hero.x, e.z - r.hero.z);
describe('Memorias: cada una hace lo suyo', () => {
  it('Quiebratierra rompe el escudo en línea recta y no toca a quien está al lado', () => { const a = arena('rift', [['guard', 0, -4], ['minion', 3, -4]]); a.es[0].face = 0; a.cast(); a.go(0.4); expect(a.es[0].hp).toBeLessThan(5000 - 5); expect(a.es[0].state).toBe('stagger'); expect(a.es[1].hp).toBe(5000); expect(a.r.events.some(e => e.t === 'block')).toBe(false); expect(a.hits()).toBe(1); });
  it('Gancho trae a tres como mucho y quedan expuestos', () => { const a = arena('hook', [['minion', 0, -5], ['minion', 3, -4], ['minion', -3, -4], ['minion', 0, -6.5]]); a.cast(); a.go(0.45); expect(a.es.filter(e => far(e, a.r) < 2.2)).toHaveLength(3); expect(a.es.filter(e => e.weak > 1)).toHaveLength(3); expect(a.hits()).toBe(1); });
  it('Aullido: huyen, y vuelven', () => { const a = arena('howl', [['minion', 0, -2.5]]); a.cast(); a.go(1.6); const d = far(a.es[0], a.r); expect(d).toBeGreaterThan(4); expect(a.es[0].hp).toBe(5000); a.go(2.2); expect(far(a.es[0], a.r)).toBeLessThan(d); expect(a.hits()).toBe(1); });
  it('Campanada detiene a toda la sala y corta el golpe que venía', () => { const a = arena('chime', [['minion', 5, -7], ['guard', 0, -1.6]]); a.es[1].cd = 0; a.go(0.1); expect(a.r.zones.length).toBeGreaterThan(0); a.cast(); a.go(0.45); expect(a.r.zones.filter(z => !z.friendly)).toHaveLength(0); expect(a.es.every(e => e.state === 'stagger')).toBe(true); });
  it('Farol errante quema cerca, no lejos, y prende las antorchas', () => { const a = arena('wisp', [['minion', 0, -2], ['minion', 5, -8]]); a.es[1].root = 99; a.r.lamps = [{ x: 2, z: 0, lit: false, t: 0 }]; a.es[0].root = 99; a.cast(); a.go(2); expect(a.es[0].hp).toBeLessThan(5000); expect(a.es[1].hp).toBe(5000); expect(a.r.lamps[0].lit).toBe(true); expect(a.hits()).toBe(1); a.go(5); expect(a.r.allies).toHaveLength(0); });
  it('Raíces: no se mueven 2,5 segundos, pero a mano siguen pegando', () => { const a = arena('roots', [['minion', 0, -5]]); a.cast(); a.go(1.4); const d = far(a.es[0], a.r); a.go(1); expect(far(a.es[0], a.r)).toBeCloseTo(d, 1); a.go(2.5); expect(far(a.es[0], a.r)).toBeLessThan(d - 1); });
  it('Rastro de brasas quema a quien cruza por donde pasaste', () => { const a = arena('embers', [['minion', 0, -3]]); a.cast(); a.go(1.5, { x: 0, z: 1 }); expect(a.r.allies.filter(x => x.kind === 'coal').length).toBeGreaterThan(4); a.go(2); expect(a.es[0].hp).toBeLessThan(5000); a.go(4); expect(a.r.allies).toHaveLength(0); });
  it('Hora quieta congela a los enemigos y sus golpes, y luego siguen donde estaban', () => { const a = arena('stillhour', [['guard', 0, -1.6]]); a.es[0].cd = 0; a.go(0.1); const z = a.r.zones.find(z => !z.friendly)!; a.cast(); a.go(0.2); const t = z.t; a.go(1); expect(z.t).toBe(t); expect(a.r.zones).toContain(z); a.go(1.2); expect(a.r.zones).not.toContain(z); });
  it('Cabo tenso te lleva hasta el enemigo; sin nadie, hasta el muro al que apuntas', () => { const a = arena('tether', [['minion', 0, -7]]); a.cast(); a.go(0.5); expect(far(a.es[0], a.r)).toBeLessThan(2); expect(a.es[0].hp).toBeLessThan(5000); const b = arena('tether', []); b.r.step(1 / 60, { x: 1, z: 0, skill: true }); b.go(0.5); expect(b.r.hero.x).toBeGreaterThan(b.r.hw - 1); });
  it('Disco: pega a la ida y a la vuelta, y recogerlo recarga antes', () => { const a = arena('disc', [['colossus', 0, -4]]); a.es[0].root = 9; a.cast(); a.go(1.6); const n = a.r.events.filter(e => e.t === 'hit').length; expect(n).toBe(2); expect(a.r.events.some(e => e.t === 'caught')).toBe(true); const b = arena('disc', [['colossus', 0, -4]]); b.es[0].root = 9; b.cast(); b.go(1.6, { x: 1, z: 0 }); expect(b.r.events.some(e => e.t === 'caught')).toBe(false); expect(b.r.hero.skillCd[0] - a.r.hero.skillCd[0]).toBeGreaterThan(3); });
  it('Desvanecerse: no te persiguen; moviéndote no atacas, y el golpe que lo termina es crítico', () => { const a = arena('fade', [['minion', 0, -3]]); a.r.hero.atkCd = 0; a.cast(); a.go(1.5, { x: 0.3, z: 0 }); expect(far(a.es[0], a.r)).toBeGreaterThan(2.4); expect(a.r.events.some(e => e.t === 'swing')).toBe(false); a.go(0.8); expect(a.r.events.some(e => e.t === 'swing')).toBe(true); expect(a.r.hero.veil).toBe(0); a.go(0.5); expect(a.r.events.some(e => e.t === 'hit' && e.crit)).toBe(true); });
  it('Bandada: los enemigos van a por los cuervos y no a por ti', () => { const a = arena('flock', [['minion', 0, -5]]); a.cast(); a.go(0.4); const f = a.r.allies.find(x => x.kind === 'flock')!; a.go(2); expect(Math.hypot(a.es[0].x - f.x, a.es[0].z - f.z)).toBeLessThan(1.6); expect(a.es[0].hp).toBeLessThan(5000); expect(a.hits()).toBe(1); });
  it('a un jefe no se le clava, arrastra ni asusta', () => { for (const id of ['hook', 'howl', 'roots', 'rift'] as MemId[]) { const a = arena(id, [['boss', 0, -3.5]]); a.cast(); a.go(0.5); const e = a.es[0]; expect(!!e.drag || !!e.fear || !!e.root || e.state === 'stagger', id).toBe(false); } });
  it('ni botón ni tecla sin el objeto: pulsar usa la de clase', () => { const a = arena('rift', [['minion', 0, -2]]); a.p.gear.weapon = { uid: 99, base: 'sword', rarity: 0, plus: 0, affixes: [] }; a.cast(); a.go(0.1); expect(a.r.events.find(e => e.t === 'cast')).toMatchObject({ id: 'spin' }); });
  it('sala de élite y jefe cuentan una vez, llevándola', () => { const a = arena('rift', [['minion', 0, -3]], 'elite'); a.es[0].hp = 1; a.cast(); a.go(1.5); expect(a.r.cleared).toBe(true); expect(needsOf(a.p, 'rift')[1].have).toBe(1); });
  it('la Campanera vencida con la campanilla despierta Campanada; el rayo sin quemarse, Hora quieta', () => {
    const p = fresh('warrior'); p.level = 9; equip(p, give(p, 'chime')); const run = startRun(p, 5, 100, undefined, 'crypt'); run.boss = 'bell'; const r = new Room(p, run, 'boss'); r.events = []; r.damage(r.enemies[0], 1e7, false); expect(known(p, 'chime')).toBe('borrowed'); expect(r.events.some(e => e.t === 'memory' && e.id === 'chime')).toBe(true);
    for (const burnt of [false, true]) { const q = fresh('mage'); q.level = 9; q.gear.weapon = { uid: 77, base: 'sundial', rarity: 1, plus: 0, affixes: [] }; const u = startRun(q, 5, 100, undefined, 'ruins'); u.depth = 1; const s = new Room(q, u, 'combat') as any; s.enemies = []; s.waves = [[]]; s.nextWave = 1; s.swept = true; if (burnt) { s.hero.inv = 0; s.hurt(5, undefined, 'sol'); } s.step(1 / 60, { x: 0, z: 0 }); expect(known(q, 'stillhour')).toBe(burnt ? 'hidden' : 'borrowed'); }
  });
  it('Bandada aún no se puede conseguir: nada en el juego la despierta', () => { const src = Object.values(import.meta.glob('../src/**/*.ts', { query: '?raw', import: 'default', eager: true })) as string[]; expect(src.some(s => /awaken\([^)]*'flock'/.test(s))).toBe(false); });
});

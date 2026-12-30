import { describe, expect, it } from 'vitest';
import { BASES, LEGENDS, baseOf } from '../src/core/data';
import { defaultHero, type ClassId } from '../src/core/hero';
import { BAG, equip, fits, makeItem, newProfile, readProfile, scrap, setHero, sortBag, spare, stats, store, value, type Item, type Profile } from '../src/core/profile';
import { Rng } from '../src/core/rng';
import { Room } from '../src/core/room';
import { DANGER, MAX_DANGER, danger, raise, startRun } from '../src/core/run';
import { better, sheet } from '../src/core/sheet';
import { fresh } from './bot';

const CLS: ClassId[] = ['warrior', 'mage', 'hunter'];
const item = (uid: number, base: string, rarity = 0, plus = 0): Item => ({ uid, base, rarity, plus, affixes: [] });
const wear = (p: Profile, base: string) => { p.gear[baseOf(base).slot] = item(900, base, 3); return p; };
function fight(p: Profile, level = 0) { const run = startRun(p, 9, 100, level); run.depth = 1; run.type = 'combat'; const r = new Room(p, run, 'combat'); r.enemies.length = 0; return { r, run }; }
/** Enemigo quieto delante del héroe, ya despierto. */
function dummy(r: Room, hp = 1000, d = 1.2) { const e = r.spawn('minion', r.hero.x, r.hero.z + d); e.state = 'move'; e.hp = e.max = hp; e.cd = 99; return e; }
const step = (r: Room, s: number, i = {}) => { for (let k = 0; k < s * 60; k++) r.step(1 / 60, { x: 0, z: 0, ...i }); };

describe('botín', () => {
  it('siguen existiendo todos los objetos de la 0.3.0', () => {
    for (const id of ['sword', 'greatsword', 'axe', 'mail', 'plate', 'leather', 'tooth', 'bell', 'ring', 'sack', 'frame', 'satchel', 'staff', 'wand', 'tome', 'handbow', 'arbalest', 'knives', 'collector', 'widow', 'comet', 'verdict', 'leadheart', 'nameless']) expect(baseOf(id)?.id).toBe(id);
    expect(new Set([...BASES, ...LEGENDS].map(b => b.id)).size).toBe(BASES.length + LEGENDS.length);
  });
  it('cada clase tiene cuatro armas y una más de cada zona, y tres armaduras propias, y solo encuentra lo que puede llevar', () => {
    for (const c of CLS) {
      const mine = (slot: string) => BASES.filter(b => b.cls === c && b.slot === slot).length; expect([mine('weapon'), mine('armor')]).toEqual([8, 3]);
      const p = fresh(c), r = new Rng(3), seen = new Set<string>(); for (let k = 0; k < 1500; k++) { const i = makeItem(p, r, 0.2); expect(fits(p, i)).toBe(true); seen.add(i.base); }
      const all = [...BASES, ...LEGENDS].filter(b => !b.cls || b.cls === c); expect(seen.size).toBe(all.filter(b => !b.zone).length);
      for (let k = 0; k < 1500; k++) { const i = makeItem(p, r, 0.2, 0, 'mines'); expect(fits(p, i)).toBe(true); seen.add(i.base); } for (const z of ['palace', 'forest', 'ruins'] as const) for (let k = 0; k < 1500; k++) seen.add(makeItem(p, r, 0.2, 0, z).base); expect(seen.size).toBe(all.length);
    }
  });
  it('al cambiar de clase la armadura propia se guarda, y vuelve al regresar', () => {
    const p = fresh('warrior'); p.gear.armor = item(50, 'wolf', 2, 3); setHero(p, defaultHero('mage')); expect(p.gear.armor.base).toBe('mail'); expect(p.bag.map(i => i.uid)).toContain(50);
    setHero(p, defaultHero('warrior')); expect(p.gear.armor.uid).toBe(50); expect(p.bag.map(i => i.uid)).not.toContain(50);
  });
});

describe('mochila', () => {
  it('lo bloqueado no se funde a mano, ni en lote, ni por falta de sitio', () => {
    const p = fresh('warrior'); p.bag = Array.from({ length: BAG }, (_, k) => item(100 + k, 'tooth')); p.bag[0].lock = true; scrap(p, 100); expect(p.bag).toHaveLength(BAG); expect(p.iron).toBe(0);
    expect(spare(p, () => false).map(i => i.uid)).not.toContain(100); store(p, [item(300, 'ring', 3)]); expect(p.bag).toHaveLength(BAG); expect(p.bag.map(i => i.uid)).toEqual(expect.arrayContaining([100, 300]));
    p.bag.forEach(i => { i.lock = true; }); store(p, [item(301, 'ring', 3)]); expect(p.bag).toHaveLength(BAG);  expect(p.bag.map(i => i.uid)).not.toContain(301);
  });
  it('lo que sobra excluye lo épico, lo mejorado, lo mejor y lo de otra clase', () => {
    const p = fresh('warrior'); p.bag = [item(1001, 'sack'), item(1002, 'tooth', 2), item(1003, 'sack', 0, 1), item(1004, 'staff', 1), item(1005, 'frame')]; expect(spare(p, i => i.uid === 1005).map(i => i.uid)).toEqual([1001]);
  });
  it('ordenar agrupa por hueco y valor sin perder nada', () => {
    const p = fresh('mage'), r = new Rng(6); for (let k = 0; k < 10; k++) p.bag.push(makeItem(p, r, 0.3)); const ids = p.bag.map(i => i.uid).sort(); sortBag(p); expect(p.bag.map(i => i.uid).sort()).toEqual(ids);
    for (let k = 1; k < p.bag.length; k++) { const [a, b] = [p.bag[k - 1], p.bag[k]]; if (baseOf(a.base).slot === baseOf(b.base).slot) expect(value(a)).toBeGreaterThanOrEqual(value(b)); }
  });
  it('señala como mejor lo mismo más mejorado, y no lo peor ni lo de otra clase', () => {
    for (const c of CLS) { const p = fresh(c), w = p.gear.weapon; expect(better(p, { ...w, uid: 70, plus: w.plus + 2 })).toBe(true); expect(better(p, { ...w, uid: 71 })).toBe(false); }
    expect(better(fresh('mage'), item(72, 'greataxe', 3, 6))).toBe(false);
  });
});

describe('legendarias nuevas', () => {
  it('Última palabra pega más a quien tiene menos de media vida', () => {
    const hit = (share: number) => { const p = wear(fresh('warrior'), 'headsman'), { r } = fight(p); r.st.crit = 0; const e = dummy(r, 100000); e.hp = e.max * share; const h = e.hp; let n = 0; for (let k = 0; k < 400 && !n; k++) { step(r, 1 / 60); n = h - e.hp; } return n; };
    expect(hit(0.4) / hit(1)).toBeGreaterThan(1.25);
  });
  it('Juramento cura al usar una habilidad', () => {
    const go = (base: string) => { const p = wear(fresh('warrior'), base), { r } = fight(p); dummy(r, 100000, 6); r.hero.hp = 40; step(r, 0.1, { skill: true }); return r.hero.hp; }; expect(go('oath') - go('gilded')).toBe(5);
  });
  it('Último invierno congela a los cercanos al recibir un golpe, con espera', () => {
    const p = wear(fresh('mage'), 'lastwinter'), { r } = fight(p), e = dummy(r, 1000, 2); const hurt = () => { r.hero.inv = 0; (r as any).hurt(5, e); };
    hurt(); expect(e.state).toBe('stagger'); e.state = 'move'; hurt(); expect(e.state).toBe('move');
  });
  it('Manto sin luna da un crítico tras esquivar', () => { const p = wear(fresh('hunter'), 'moonless'), { r } = fight(p); step(r, 0.05, { x: 1, dodge: true }); expect((r as any).grudge).toBe(true); });
  it('Zurrón sin fondo quita el freno de la carga media', () => {
    const run = (base: string) => { const p = wear(fresh('warrior'), base), f = fight(p); f.run.coins = Math.ceil(f.r.st.carry * 0.7); f.r.hero.x = -3; f.r.hero.z = 3; dummy(f.r, 1000, -9).slow = 99; const x = f.r.hero.x; expect(f.r.burden).toBe(1); step(f.r, 0.5, { x: 1 }); return f.r.hero.x - x; }; expect(run('bottomless')).toBeGreaterThan(run('satchel') * 1.05);
  });
  it('Campana partida da 15 de carga al entrar en una sala, no en la aldea', () => { const p = wear(fresh('mage'), 'splitbell'), { r } = fight(p); expect(r.hero.ult).toBe(15); expect(new Room(p, null, 'village').hero.ult).toBe(0); });
});

describe('peligro', () => {
  it('la primera expedición queda como estaba', () => { const p = newProfile(); expect(danger(p)).toBe(0); const { r } = fight(p); expect(r.danger).toBe(0); });
  it('sube solo al ganar en el nivel más alto, y tiene tope', () => {
    const p = newProfile(); raise(p, startRun(p, 1, 100)); expect(danger(p)).toBe(1); raise(p, startRun(p, 1, 100, 0)); expect(danger(p)).toBe(1); for (let k = 0; k < 20; k++) raise(p, startRun(p, 1, 100)); expect(danger(p)).toBe(MAX_DANGER);
  });
  it('cada nivel endurece al enemigo lo anunciado', () => { const hp = (d: number) => { const p = newProfile(), run = startRun(p, 9, 100, d), r = new Room(p, run, 'combat'); return r.spawn('minion', 0, 0).max; }; expect(hp(2) / hp(0)).toBeCloseTo(1 + 2 * DANGER.hp, 1); });
  it('una partida 0.3.0 no salta de golpe a un peligro alto', () => { for (const [won, d] of [[0, 0], [1, 1], [3, 1], [4, 2], [30, 2]]) { const p = newProfile(); p.flags.bossKills = won; expect(danger(p)).toBe(d); } });
  it('una expedición 0.3.0 a medias se puede terminar', () => { const p = newProfile(); p.flags.bossKills = 2; const run = startRun(p, 9, 100); delete run.danger; const r = new Room(p, run, 'combat'); expect(r.danger).toBe(1); expect(Number.isFinite(r.spawn('minion', 0, 0).max)).toBe(true); raise(p, run); expect(danger(p)).toBe(2); });
});

it('una partida 0.3.0 se abre igual, con los mismos números', () => {
  const p = fresh('hunter'); p.level = 14; p.gear.armor = item(9, 'leather', 2, 4); p.gear.amulet = item(10, 'nameless', 3); p.bag = [item(11, 'verdict', 3, 2), item(12, 'frame')]; const q = readProfile(JSON.stringify(p)); expect(q).toEqual(p); expect(sheet(q)).toEqual(sheet(p)); equip(q, 11); expect(q.gear.weapon.uid).toBe(11); expect(stats(q).dmg).toBeGreaterThan(0);
});

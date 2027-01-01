import { MAIN } from '../src/core/growth';
import { describe, expect, it } from 'vitest';
import { Room } from '../src/core/room';
import { doors, prologue, startRun, type RoomType } from '../src/core/run';
import { canRead, construct, equip, gainXp, makeItem, newProfile, readProfile, spend, stats, store, talentOpen, upgrade, xpNeed } from '../src/core/profile';
import { Rng } from '../src/core/rng';
import { pending, talk } from '../src/core/story';
import { fresh, playRun } from './bot';
import { LEGENDS, baseOf } from '../src/core/data';
import { CLASSES, SKILLS, cleanName, defaultHero, readHero, type ClassId, type SkillId } from '../src/core/hero';
import { BAG, fits, hasTalent, learn, respec, setHero, setSkill } from '../src/core/profile';
import { TALENTS, TIERS, talentsOf, type TalentId } from '../src/core/talents';
import { advance } from '../src/core/run';
import { taken } from '../src/core/profile';
import { confirm, sheet, withItem, withPoints, type Draft, type SheetId } from '../src/core/sheet';

function room(type: RoomType = 'combat', depth = 0) { const p = newProfile(), run = startRun(p, 9, 100); run.depth = depth; run.type = type; run.next = doors(p, run); const r = new Room(p, run, type); return { p, run, r }; }
const wait = (r: Room, s: number, i = { x: 0, z: 0 }) => { for (let k = 0; k < s * 60; k++) r.step(1 / 60, i); };

describe('progresión', () => {
  it('subir de nivel da puntos y mejora al héroe', () => {
    const p = newProfile(), a = stats(p); expect(gainXp(p, xpNeed(1) + xpNeed(2))).toBe(2);
    spend(p, 'str'); spend(p, 'end'); const b = stats(p);
    expect(p.points).toBe(0); expect(b.dmg).toBeGreaterThan(a.dmg); expect(b.maxHp).toBe(a.maxHp + 10); expect(b.carry).toBe(a.carry + 4);
  });
  it('elegir un talento cierra el otro de su escalón', () => { const p = newProfile(); p.level = 3; expect(talentOpen(p, 'ram')).toBe(true); learn(p, 'ram'); learn(p, 'vigil'); learn(p, 'grudge'); learn(p, 'frostwake'); expect(p.talents).toEqual(['ram']); });
  it('la forja cobra, mejora y respeta el tope', () => { const p = newProfile(); expect(upgrade(p, p.gear.weapon)).toBe(false); p.bank = 999; p.iron = 99; for (let k = 0; k < 9; k++) upgrade(p, p.gear.weapon); expect(p.gear.weapon.plus).toBe(3); construct(p, 'forge'); for (let k = 0; k < 9; k++) upgrade(p, p.gear.weapon); expect(p.gear.weapon.plus).toBe(6); });
  it('equipar intercambia sin perder objetos', () => { const p = newProfile(), i = makeItem(p, new Rng(1), 0); p.bag.push(i); const ids = [...Object.values(p.gear), ...p.bag].map(x => x.uid).sort(); equip(p, i.uid); expect([...Object.values(p.gear), ...p.bag].map(x => x.uid).sort()).toEqual(ids); expect(Object.values(p.gear)).toContain(i); });
  it('distingue una partida que puede abrir de una ajena o dañada', () => { const p = newProfile(); expect(canRead(JSON.stringify(p))).toBe(true); for (const raw of [null, '', '{', '{"v":2}']) expect(canRead(raw)).toBe(false); p.gear.weapon.base = 'arma-de-otra-version'; expect(canRead(JSON.stringify(p))).toBe(false); });
  it('una partida dañada no rompe el juego', () => { for (const raw of [null, '', '{', '{"v":1}', '{"v":1,"gear":{"weapon":{"base":"x"}}}']) expect(readProfile(raw).level).toBe(1); const p = newProfile(); p.bank = 7; expect(readProfile(JSON.stringify(p))).toEqual(p); });
});
describe('combate', () => {
  it('el héroe ataca solo y puede vencer', () => { const { r } = room(); r.enemies = []; const e = r.spawn('minion', r.hero.x, r.hero.z - 1.5); wait(r, 5); expect(e.state).toBe('dead'); });
  it('el guardia bloquea de frente y no por la espalda', () => {
    for (const [face, blocks] of [[0, true], [Math.PI, false]] as const) { const { r } = room(); r.enemies = []; const e = r.spawn('guard', r.hero.x, r.hero.z - 1.6); e.state = 'move'; e.cd = 99; for (let k = 0; k < 22; k++) { e.face = face; r.step(1 / 60, { x: 0, z: 0 }); } expect(r.events.some(v => v.t === 'block')).toBe(blocks); }
  });
  it('todo golpe avisa antes y la esquiva lo evita', () => {
    const { r } = room(); r.enemies = []; r.zones.push({ id: 99, shape: 'circle', x: r.hero.x, z: r.hero.z, r: 1, len: 0, ang: 0, t: 0, dur: 0.1, dmg: 30, from: -1 }); r.hero.inv = 0;
    r.step(1 / 60, { x: 0, z: -1, dodge: true }); wait(r, 0.2); expect(r.hero.hp).toBe(r.run!.hp);
  });
  it('sin vida se pierde una sola vez', () => { const { r } = room(); r.enemies = []; r.hero.hp = 1; r.hero.inv = 0; for (let k = 0; k < 3; k++) r.zones.push({ id: 90 + k, shape: 'circle', x: r.hero.x, z: r.hero.z, r: 1, len: 0, ang: 0, t: 0, dur: 0.01, dmg: 30, from: -1 }); wait(r, 1); expect(r.events.filter(e => e.t === 'dead')).toHaveLength(1); });
});
describe('botín', () => {
  it('el peso frena', () => { const dist = (coins: number) => { const { r, run } = room('shrine'); run.coins = coins; const z = r.hero.z; wait(r, 0.5, { x: 0, z: -1 }); return z - r.hero.z; }; expect(dist(100)).toBeLessThan(dist(0) * 0.85); });
  it('soltar monedas en plena sala conserva la cuenta', () => { const { r, run } = room('shrine'); r.cleared = false; run.coins = 60; r.step(1 / 60, { x: 0, z: 0, drop: true }); expect(run.coins).toBe(52); expect(run.coins + r.picks.length).toBe(60); wait(r, 6); expect(run.coins).toBe(60); });
  it('el cofre dorado exige llave', () => { const { r, run } = room('treasure'); r.uses = []; r.obstacles = []; r.addUse('gold', r.hero.x, r.hero.z); r.step(1 / 60, { x: 0, z: 0, use: true }); expect(r.uses[0].used).toBe(false); run.keys = 1; r.step(1 / 60, { x: 0, z: 0, use: true }); expect(r.uses[0].used).toBe(true); expect(run.keys).toBe(0); });
  it('cargar demasiado atrae al Cobrador, que quita parte', () => { const { r, run } = room('shrine'); r.obstacles = []; run.coins = 100; wait(r, 25); expect(run.coins).toBeLessThan(100); expect(run.coins).toBeGreaterThan(30); });
});
describe('pulido', () => {
  it('recuerda la esquiva pulsada un poco antes de tiempo, pero no mucho', () => {
    for (const [cd, works] of [[0.1, true], [0.4, false]] as const) { const { r } = room('shrine'); r.hero.dodgeCd = cd; r.step(1 / 60, { x: 0, z: -1, dodge: true }); let dodged = false; for (let k = 0; k < 40; k++) { r.step(1 / 60, { x: 0, z: -1 }); dodged ||= (r.hero.state as string) === 'dodge'; } expect(dodged).toBe(works); }
  });
  it('la esquiva corta un ataque', () => { const { r } = room(); r.enemies = []; r.spawn('guard', r.hero.x, r.hero.z - 1.6).state = 'move'; r.step(1 / 60, { x: 0, z: 0 }); expect(r.hero.state).toBe('attack'); r.step(1 / 60, { x: 1, z: 0, dodge: true }); expect(r.hero.state).toBe('dodge'); });
  it('ir cargado atrae una sola élite; ir ligero, ninguna', () => { for (const [coins, n] of [[0, 0], [20, 1]] as const) { const p = newProfile(), run = startRun(p, 9, 100); run.depth = 2; run.coins = coins; const r = new Room(p, run, 'combat'); for (let k = 0; k < 3; k++) { for (const e of r.enemies) if (e.state !== 'dead') r.damage(e, 9999, false); r.enemies.forEach(e => { e.t = 9; }); r.step(1 / 60, { x: 0, z: 0 }); } expect(r.events.filter(e => e.t === 'lured')).toHaveLength(n); } });
  it('equipar en la cripta no toca la mochila de casa y se puede deshacer', () => { const p = newProfile(), run = startRun(p, 1, 100), i = makeItem(p, new Rng(3), 0), before = structuredClone(p.gear); run.items.push(i); equip(p, i.uid, run.items); expect(Object.values(p.gear)).toContain(i); expect(p.bag).toHaveLength(0); expect(run.home).toEqual(before); });
  it('con la mochila llena se funde lo peor, nunca lo mejor', () => { const p = newProfile(), rng = new Rng(2); const good = makeItem(p, rng, 0, 3); store(p, [good, ...Array.from({ length: BAG + 2 }, () => ({ ...makeItem(p, rng, 0), rarity: 0, affixes: [] }))]); expect(p.bag).toHaveLength(BAG); expect(p.bag).toContain(good); expect(p.iron).toBeGreaterThan(0); });
  it('en el prólogo no se puede morir', () => { const p = newProfile(), r = new Room(p, prologue(p, 100), 'combat'); for (let k = 0; k < 40; k++) { r.hero.inv = 0; r.zones.push({ id: 900 + k, shape: 'circle', x: r.hero.x, z: r.hero.z, r: 1, len: 0, ang: 0, t: 0, dur: 0.01, dmg: 60, from: -1 }); r.step(1 / 30, { x: 0, z: 0 }); } expect(r.hero.hp).toBeGreaterThan(0); });
});
const CLS = Object.keys(CLASSES) as ClassId[];
const arena = (cls: ClassId) => { const p = fresh(cls), run = startRun(p, 9, 100), r = new Room(p, run, 'combat'); r.enemies = []; r.obstacles = []; r.hero.z = 0; return { p, r }; };
describe('clases', () => {
  it('cada clase vence con su arma, y las de distancia sin acercarse', () => { for (const cls of CLS) { const { r } = arena(cls), far = cls === 'warrior' ? 1.5 : 5, e = r.spawn('minion', 0, -far); e.cd = 99; e.slow = 99; let gap = 99; for (let k = 0; k < 600 && e.state !== 'dead'; k++) { if (cls !== 'warrior') { e.x = 0; e.z = -far; } e.cd = 99; r.step(1 / 60, { x: 0, z: 0 }); gap = Math.min(gap, Math.hypot(e.x - r.hero.x, e.z - r.hero.z)); } expect(e.state, cls).toBe('dead'); if (cls !== 'warrior') expect(gap).toBeGreaterThan(4); } });
  it('las nueve habilidades hacen algo y entran en recarga', () => {
    for (const cls of CLS) for (const s of CLASSES[cls].skills) { const { p, r } = arena(cls); p.level = 9; setSkill(p, 0, s as SkillId); const es = [-1, 1].map(x => { const e = r.spawn('minion', x * 0.8, -1.7); e.state = 'move'; e.hp = e.max = 5000; return e; }); r.hero.inv = 0; r.step(1 / 60, { x: 0, z: 0, skill: true }); expect(r.hero.cast).toBe(s); expect(r.hero.skillCd[0]).toBeGreaterThan(SKILLS[s].cd * 0.8);
      if (s === 'ward') { r.hero.inv = 0; const hp = r.hero.hp; r.zones.push({ id: 900, shape: 'circle', x: r.hero.x, z: r.hero.z, r: 2, len: 0, ang: 0, t: 0, dur: 0.01, dmg: 40, from: es[0].id }); r.step(1 / 60, { x: 0, z: 0 }); expect(hp - r.hero.hp).toBeLessThan(14); expect(es[0].hp).toBeLessThan(5000); continue; }
      r.hero.atkCd = 99; wait(r, 1.5); expect(es.some(e => e.hp < 5000), s).toBe(true); }
  });
  it('una columna para los disparos', () => { const { r } = arena('hunter'); r.obstacles = [{ x: 0, z: -2.5, r: 0.8 }]; const e = r.spawn('mage', 0, -5); for (let k = 0; k < 90; k++) { e.x = 0; e.z = -5; e.state = 'rest'; e.t = 0; r.step(1 / 60, { x: 0, z: 0 }); } expect(e.hp).toBe(e.max); });
  it('la tercera habilidad espera al nivel 4 y repetir intercambia', () => { const p = fresh('mage'); setSkill(p, 0, 'blink'); expect(p.skills).toEqual(['meteor', 'nova', 'blink']); p.level = 4; setSkill(p, 0, 'blink'); expect(p.skills).toEqual(['blink', 'nova', 'meteor']); setSkill(p, 0, 'nova'); expect(p.skills).toEqual(['nova', 'blink', 'meteor']); setSkill(p, 0, 'spin'); expect(p.skills).toEqual(['nova', 'blink', 'meteor']); });
  it('el botín sirve siempre a tu clase', () => { for (const cls of CLS) { const p = fresh(cls), rng = new Rng(4); for (let k = 0; k < 200; k++) expect(fits(p, makeItem(p, rng, 0, k % 4))).toBe(true); expect(LEGENDS.some(b => b.cls === cls)).toBe(true); } });
  it('cambiar de clase guarda el arma mejorada y la recupera', () => { const p = fresh('warrior'); p.gear.weapon.plus = 3; const uid = p.gear.weapon.uid; setHero(p, defaultHero('mage', 'f')); expect(baseOf(p.gear.weapon.base).cls).toBe('mage'); equip(p, uid); expect(p.gear.weapon.base).toBe('staff'); setHero(p, defaultHero('warrior')); expect(p.gear.weapon.uid).toBe(uid); });
  it('datos de personaje dañados o maliciosos no pasan', () => { expect(readHero({ cls: 'dios', sex: 'm' })).toBeNull(); expect(readHero({ cls: 'mage', sex: 'f', name: '<img src=x>', skin: 99, hair: 'x' })).toMatchObject({ name: 'img srcx', skin: 0, hair: 0 }); expect(cleanName('Ñandú O’Neil')).toBe('Ñandú O’Neil'); });
});
describe('definitiva y talentos', () => {
  it('se carga pegando, no esperando, y la carga pasa a la sala siguiente', () => {
    const { p, r } = arena('warrior'), e = r.spawn('minion', 0, -1.4); e.t = -9; wait(r, 5); expect(r.hero.ult).toBe(0); e.t = 9; e.hp = e.max = 9999; e.cd = 99; for (let k = 0; k < 300; k++) { e.x = 0; e.z = -1.4; e.cd = 99; r.step(1 / 60, { x: 0, z: 0 }); }
    expect(r.hero.ult).toBeGreaterThan(10); const kept = r.hero.ult; advance(p, r.run!, 'combat'); expect(new Room(p, r.run!, 'combat').hero.ult).toBe(kept);
  });
  it('las tres definitivas dañan en área, dejan moverse y no se recargan solas', () => { for (const cls of CLS) { const { r } = arena(cls), es = [-1.2, 1.2].map(x => { const e = r.spawn('guard', x, -2); e.state = 'move'; e.hp = e.max = 5000; return e; }); r.hero.ult = 99; r.step(1 / 60, { x: 0, z: 0, ult: true }); expect(r.events.some(v => v.t === 'ult')).toBe(false); r.hero.ult = 100; r.hero.atkCd = 99; const x = r.hero.x; r.step(1 / 60, { x: 1, z: 0, ult: true }); for (let k = 0; k < 40; k++) r.step(1 / 60, { x: 1, z: 0 }); expect(r.hero.x, cls).toBeGreaterThan(x + 1); r.hero.x = 0; wait(r, 3); expect(es.every(e => e.hp < 5000), cls).toBe(true); expect(r.hero.ult).toBeLessThan(40); } });
  it('no se gasta con la sala vacía', () => { const { r } = arena('mage'); r.cleared = true; r.hero.ult = 100; r.step(1 / 60, { x: 0, z: 0, ult: true }); expect(r.hero.ult).toBe(100); });
  it('esquivar por poco la carga', () => { const { r } = arena('hunter'), e = r.spawn('minion', 0, -3); e.cd = 99; r.hero.inv = 0; r.zones.push({ id: 901, shape: 'circle', x: 0, z: 0, r: 3, len: 0, ang: 0, t: 0, dur: 0.1, dmg: 30, from: e.id }); r.step(1 / 60, { x: 1, z: 0, dodge: true }); wait(r, 0.15); expect(r.events.some(v => v.t === 'close')).toBe(true); expect(r.hero.ult).toBeGreaterThanOrEqual(8); });
  it('cada clase tiene 12 talentos en 6 escalones de 2', () => { for (const cls of CLS) { const t = talentsOf(cls); expect(t).toHaveLength(12); for (const l of TIERS) expect(t.filter(x => TALENTS[x].level === l)).toHaveLength(2); } });
  it('los 36 talentos se juegan sin errores', () => { for (const cls of CLS) for (const t of talentsOf(cls)) { const p = fresh(cls); p.level = 18; p.talents = [t as TalentId]; const o = playRun(p, 11, 0.9); expect(o.path.at(-1), t).not.toBe('ATASCO'); } }, 30000);
  it('cada clase guarda sus talentos y reiniciar devuelve todos los puntos', () => {
    const p = fresh('warrior'); p.level = 7; p.points = 3; spend(p, 'str'); spend(p, 'end'); learn(p, 'vigil'); learn(p, 'aftershock'); setHero(p, defaultHero('mage')); expect(hasTalent(p, 'vigil')).toBe(false); learn(p, 'well'); respec(p); expect(p.points).toBe(3); expect(p.attrs).toEqual({ str: 0, int: 0, agi: 0, end: 0, cun: 0 }); setHero(p, defaultHero('warrior')); expect(hasTalent(p, 'vigil')).toBe(true); expect(p.talents).toEqual(['vigil', 'aftershock']);
  });
  it('talentos inválidos o repetidos de una partida antigua se limpian', () => { const p = fresh('warrior'); p.level = 6; p.talents = ['ram', 'vigil', 'lightfoot', 'truco' as TalentId]; expect(readProfile(JSON.stringify(p)).talents).toEqual(['ram']); });
  it('Fénix revive una sola vez por expedición', () => { const { p, r } = arena('mage'); p.talents = ['phoenix']; const e = r.spawn('minion', 0, -8); e.cd = 99; const blow = () => { r.hero.inv = 0; r.zones.push({ id: 902, shape: 'circle', x: r.hero.x, z: r.hero.z, r: 2, len: 0, ang: 0, t: 0, dur: 0.01, dmg: 999, from: e.id }); r.step(1 / 60, { x: 0, z: 0 }); }; blow(); expect(r.hero.state).not.toBe('dead'); blow(); expect(r.hero.state).toBe('dead'); });
});
describe('historia', () => {
  it('cada conversación sale una vez y luego hay frases sueltas', () => { const p = newProfile(); expect(pending(p, 'tomo')?.id).toBe('tomo1'); expect(talk(p, 'tomo', 0).length).toBeGreaterThan(2); expect(pending(p, 'tomo')).toBeUndefined(); expect(talk(p, 'tomo', 0)).toHaveLength(1); });
  it('morir abre conversaciones nuevas', () => { const p = newProfile(); talk(p, 'brasa', 0); expect(pending(p, 'brasa')).toBeUndefined(); p.deaths = 1; expect(pending(p, 'brasa')).toBeDefined(); expect(pending(p, 'debt')).toBeDefined(); });
});
it('expediciones completas sin estados imposibles ni atascos', () => {
  for (let s = 1; s <= 27; s++) {
    const o = playRun(fresh(CLS[s % 3]), s * 31, 0.85, r => { if (!(r.hero.hp <= r.st.maxHp) || r.run!.coins < 0 || Math.abs(r.hero.x) > r.hw || r.enemies.length > 24) throw new Error('estado imposible'); for (const e of r.enemies) if (!Number.isFinite(e.x + e.z)) throw new Error('enemigo sin posición'); });
    expect(o.path).not.toContain('ATASCO');
  }
}, 30000);

describe('hoja del héroe', () => {
  it('cada atributo mueve sus números y solo esos', () => {
    const p = fresh('warrior'), a = sheet(p), diff = (d: Draft) => { const b = sheet(withPoints(p, d)); return (Object.keys(a) as SheetId[]).filter(k => a[k] !== b[k]); };
    expect(diff({ str: 1 })).toEqual(['dmg', 'def', 'carry']); expect(diff({ end: 1 })).toEqual(['hp', 'carry']); expect(diff({ agi: 1 })).toEqual(['speed']); expect(diff({ cun: 1 })).toEqual(['crit']);
  });
  it('comparar no gasta; confirmar da justo lo anunciado y nunca más puntos de los que hay', () => {
    for (const cls of CLS) { const p = fresh(cls), before = JSON.stringify(p); p.points = 3; const d = { str: 1, agi: 2 }, promised = sheet(withPoints(p, d)); expect(JSON.stringify({ ...p, points: 0 })).toBe(before); confirm(p, d); expect(sheet(p)).toEqual(promised); expect(p.points).toBe(0); confirm(p, { end: 5 }); expect(p.attrs.end).toBe(0); expect(p.points).toBe(0); }
  });
  it('comparar un objeto anuncia lo mismo que ponérselo', () => {
    for (const cls of CLS) { const p = fresh(cls), rng = new Rng(8); p.level = 20; for (let k = 0; k < 40; k++) { const i = makeItem(p, rng, 0.2), q = structuredClone(p), promised = sheet(withItem(p, i)); q.bag.push(structuredClone(i)); equip(q, i.uid); expect(sheet(q)).toEqual(promised); } }
  });
  it('la defensa evita daño de verdad', () => { expect(taken(0)).toBe(1); expect(taken(20)).toBeLessThan(taken(10)); });
});

describe('partidas de versiones anteriores', () => {
  /** Como se guardaba antes de la 0.8.0: sin casco, botas, retales ni esencia, y con dos habilidades. */
  const old = (level: number, cls?: ClassId) => { const p = newProfile() as any; p.level = level; p.xp = 31; p.points = 2; p.attrs = { str: 3, end: 2, cun: 1 }; p.bank = 88; p.iron = 9; p.potions = 2; p.names = ['marta']; p.build.forge = 1; p.runs = 5; p.flags = { intro: 1, bossKills: 2 }; p.bag = [{ uid: 40, base: 'plate', rarity: 2, plus: 1, affixes: [['hp', 12]] }]; if (cls) { setHero(p, { ...defaultHero(cls, 'f'), name: 'Nadia', skin: 4 }); p.talents = talentsOf(cls).filter((_, k) => k % 2 === 0).filter(t => TALENTS[t].level <= level); } else { delete p.hero; delete p.skills; } delete p.gear.helm; delete p.gear.boots; delete p.cloth; delete p.essence; p.skills?.pop(); return p; };
  it('sin clase, de nivel 7 y de nivel 20 con todo: nada se pierde y los puntos de Fuerza pasan al atributo de la clase', () => {
    for (const p of [old(7), old(7, 'mage'), ...CLS.map(c => old(20, c))]) { const raw = JSON.stringify(p), q = readProfile(raw) as any; expect(canRead(raw)).toBe(true); for (const k of Object.keys(p)) if (!['attrs', 'gear', 'skills', 'nextUid'].includes(k)) expect(q[k]).toEqual(k === 'flags' ? { ...p.flags, world: 1 } : k === 'build' ? { ...newProfile().build, ...p.build } : p[k]); expect(q.gear).toMatchObject(p.gear); expect([q.gear.helm.base, q.gear.boots.base]).toEqual(['hood', 'wraps']); if (p.skills) expect(q.skills.slice(0, 2)).toEqual(p.skills); expect(q.skills).toHaveLength(3); const ids = [...Object.values(q.gear), ...q.bag].map((i: any) => i.uid); expect(new Set(ids).size).toBe(ids.length); const main = MAIN[(p.hero?.cls ?? 'warrior') as ClassId]; expect(q.attrs).toEqual({ str: 0, int: 0, agi: 0, end: 2, cun: 1, [main]: 3 }); expect(Object.values(sheet(q)).every(Number.isFinite)).toBe(true); }
  });
  it('ningún número baja al abrirla', () => { const q = sheet(readProfile(JSON.stringify(old(20, 'warrior')))), was = { hp: 130, dmg: 15.3, def: 14, speed: 100, crit: 13, carry: 36 }; for (const [k, v] of Object.entries(was)) expect(q[k as keyof typeof was]).toBeGreaterThanOrEqual(v); });
});

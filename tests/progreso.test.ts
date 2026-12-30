import { describe, expect, it } from 'vitest';
import { ATTRS, ENEMIES, type AttrId, type EnemyKind } from '../src/core/data';
import { defaultHero, type ClassId } from '../src/core/hero';
import { gainXp, itemStat, makeItem, newProfile, readProfile, respec, setHero, stats, upgradeCost, weaponDamage, type Profile } from '../src/core/profile';
import { FACTIONS, MAIN, NODES, PER_POINT, addRep, beastGain, beastNext, beastTier, count, eff, knee, lore, master, masteryPoints, renown, repTrack, soft, title, xpNeed, zoneTrack, type Faction, type NodeId } from '../src/core/growth';
import { MODS, dayOf, deepen, modsFor, nightTop, nightWeight, startNight, weekOf, weekZone } from '../src/core/night';
import { allWork, board, bossBeaten, claimWork, goalText, progress, seedZone, settleRun, weekSeed } from '../src/core/contracts';
import { ORDER, ZONES, startRun } from '../src/core/run';
import { Room } from '../src/core/room';
import { anatomy, sheet } from '../src/core/sheet';
import { Rng } from '../src/core/rng';
import { fresh, playRun } from './bot';

const CLS: ClassId[] = ['warrior', 'mage', 'hunter'], ALL = Object.keys(ATTRS) as AttrId[], DAY = 864e5, NOW = Date.UTC(2026, 11, 30, 12);
const past = (cls: ClassId = 'warrior') => { const p = fresh(cls); p.flags = { ...p.flags, intro: 1, bossKills: 1, forestKills: 1, ruinKills: 1, kingKills: 1 }; p.level = 20; p.runs = 30; return p; };

describe('curva sin techo', () => {
  it('cada nivel pide más que el anterior y sin saltos, del 1 al 2.000', () => { for (let l = 1; l < 2000; l++) { const a = xpNeed(l), b = xpNeed(l + 1); expect(b).toBeGreaterThan(a); expect(b / a).toBeLessThan(1.5); } });
  it('del 1 al 20 cuesta lo mismo que antes', () => { for (let l = 1; l <= 20; l++) expect(xpNeed(l)).toBe(40 + l * 26); });
  it('se pasa del 20 y cada nivel sigue dando un punto', () => { const p = fresh(); let ups = 0; while (p.level < 60) ups += gainXp(p, 500); expect(p.points).toBe(ups); expect(p.level).toBe(1 + ups); });
  it('ningún atributo se queda sin efecto, ni en el punto 500', () => {
    for (const cls of CLS) for (const a of ALL) for (const n of [0, 5, 19, 20, 60, 500]) { const p = fresh(cls); p.attrs[a] = n; const x = stats(p); p.attrs[a] = n + 5; const y = stats(p); expect(JSON.stringify(y), `${cls} ${a} ${n}`).not.toBe(JSON.stringify(x)); expect(y.dmg).toBeGreaterThanOrEqual(x.dmg); expect(y.maxHp).toBeGreaterThanOrEqual(x.maxHp); expect(y.skill).toBeLessThanOrEqual(x.skill); }
  });
  it('con números enormes todo sigue siendo finito y dentro de sus topes', () => {
    for (const cls of CLS) { const p = past(cls); p.level = 5000; for (const a of ALL) p.attrs[a] = 1e4; for (const k of Object.keys(NODES) as NodeId[]) p.mastery[k] = 1e5; for (const f of Object.keys(FACTIONS) as Faction[]) p.rep[f] = 1e7; p.records.deep = 1e4; const i = makeItem(p, new Rng(3), 1, 3); i.deep = 1e4; p.gear.weapon.deep = 1e4;
      const s = stats(p); for (const v of [s.maxHp, s.dmg, s.speed, s.skill, s.dodge, s.crit, s.critDmg, s.carry, s.coins, s.luck, s.ult, weaponDamage(p.gear.weapon), itemStat(i, 'hp')]) { expect(Number.isFinite(v)).toBe(true); expect(v).toBeGreaterThan(-1e-9); } expect(s.crit).toBeLessThanOrEqual(0.75); expect(s.skill).toBeGreaterThanOrEqual(0.35); expect(s.dodge).toBeGreaterThanOrEqual(0.35); expect(s.speed).toBeLessThan(12); expect(s.luck).toBeLessThan(0.3); }
  });
  it('las curvas que frenan no bajan nunca', () => { let a = -1, b = -1, c = -1; for (let n = 0; n < 5000; n += 7) { expect(eff(n)).toBeGreaterThan(a); a = eff(n); expect(soft(n, 30)).toBeGreaterThan(b); b = soft(n, 30); expect(knee(n, 40, 65)).toBeGreaterThan(c); c = knee(n, 40, 65); } expect(b).toBeLessThan(30); expect(c).toBeLessThan(65); });
});

describe('daño por clase', () => {
  it('Fuerza para Guerrero, Inteligencia para Mago, Agilidad para Cazador; las otras no lo tocan', () => { for (const cls of CLS) for (const a of ALL) { const p = fresh(cls), was = stats(p).dmg; p.attrs[a] = 10; const now = stats(p).dmg; if (a === MAIN[cls]) expect(now / was).toBeCloseTo(1 + 10 * PER_POINT); else expect(now).toBe(was); } expect(MAIN).toEqual({ warrior: 'str', mage: 'int', hunter: 'agi' }); });
  it('lo que se enseña suma: arma + atributo = total, y es lo que usa el combate', () => { for (const cls of CLS) { const p = fresh(cls); p.attrs[MAIN[cls]] = 7; p.gear.weapon.affixes = [['dmg', 12]]; const a = anatomy(p); expect(a.base + a.bonus).toBeCloseTo(a.sum, 0); expect(Math.abs(a.sum * (1 + a.pct / 100) - a.total)).toBeLessThan(0.3); expect(a.total).toBe(sheet(p).dmg); expect(a.bonus).toBeGreaterThan(0); } });
  it('al cambiar de clase los puntos del atributo principal van detrás, y volver lo deja igual', () => { const p = fresh('warrior'); p.attrs = { str: 9, int: 2, agi: 1, end: 3, cun: 0 }; setHero(p, defaultHero('mage')); expect(p.attrs).toEqual({ str: 2, int: 9, agi: 1, end: 3, cun: 0 }); setHero(p, defaultHero('warrior')); expect(p.attrs).toEqual({ str: 9, int: 2, agi: 1, end: 3, cun: 0 }); });
  it('reiniciar devuelve atributos y maestría', () => { const p = past(); p.mlevel = 6; p.points = 4; const free = masteryPoints(p); expect(master(p, 'edge')).toBe(true); expect(masteryPoints(p)).toBe(free - 1); respec(p); expect(masteryPoints(p)).toBe(free); });
  it('el equipo de la Pesadilla pega más y cuesta más mejorarlo', () => { const p = past(), i = structuredClone(p.gear.weapon), was = weaponDamage(i), cost = upgradeCost(i).coins; i.deep = 10; expect(weaponDamage(i)).toBeCloseTo(was * 1.5); expect(upgradeCost(i).coins).toBeGreaterThan(cost); });
});

describe('maestría y renombre', () => {
  it('no se abre hasta vencer al Rey, y luego no se acaba', () => { const p = fresh(); gainXp(p, 1e5); expect(p.mlevel).toBe(0); expect(masteryPoints(p)).toBe(0); expect(master(p, 'edge')).toBe(false); p.flags.kingKills = 1; gainXp(p, 1e6); expect(p.mlevel).toBeGreaterThan(20); let n = 0; while (master(p, 'edge')) n++; const d = stats(p).dmg; expect(n).toBeGreaterThan(20); p.mastery.edge!++; expect(stats(p).dmg).toBeGreaterThan(d); });
  it('zonas, mazmorras, facciones, bestiario, colección y Pesadilla suben el renombre', () => {
    const base = () => renown(fresh()); const with_ = (f: (p: Profile) => void) => { const p = fresh(); f(p); return renown(p); };
    expect(with_(p => { p.zones.crypt = { runs: 5, best: 6, wins: 3 }; })).toBeGreaterThan(base()); for (const f of Object.keys(FACTIONS) as Faction[]) expect(with_(p => addRep(p, f, 40))).toBeGreaterThan(base()); expect(with_(p => { p.slain.minion = 200; })).toBeGreaterThan(base()); expect(with_(p => { p.found = Array.from({ length: 20 }, (_, k) => 'x' + k); })).toBeGreaterThan(base()); expect(with_(p => { p.records.deep = 6; })).toBeGreaterThan(base());
  });
  it('los escalones del bestiario caen donde dice la ventana', () => { for (let n = 0; n < 5000; n++) { const next = beastNext(n); expect(next).toBeGreaterThan(n); expect(beastTier(next)).toBe(beastTier(n) + 1); expect(beastTier(next - 1)).toBe(beastTier(n)); } expect(beastGain(1e9)).toBeLessThan(30); });
  it('conocer a un enemigo y una zona da más daño de verdad', () => { const p = past(); p.gear.weapon.deep = 900; const hit = () => { const r = new Room(p, startRun(p, 5, 100, 0), 'combat'); r.enemies.length = 0; const e = r.spawn('guard', r.hero.x, r.hero.z - 1); e.hp = e.max = 1e6; for (let k = 0; k < 240 && e.hp === 1e6; k++) { e.state = 'rest'; e.t = 0; r.step(1 / 60, { x: 0, z: 0 }); } return 1e6 - e.hp; }; const was = hit(); p.slain.guard = 300; p.zones.crypt = { runs: 40, best: 6, wins: 20 }; expect(was).toBeGreaterThan(0); expect(hit() / was).toBeCloseTo(lore(p, 'guard', 'crypt')); expect(lore(p, 'guard', 'crypt')).toBeGreaterThan(1.15); });
  it('la reputación abarata la forja sin regalarla', () => { const p = past(), i = p.gear.weapon, full = upgradeCost(i).coins; addRep(p, 'hearth', 1e6); expect(upgradeCost(i, p).coins).toBeLessThan(full); expect(upgradeCost(i, p).coins).toBeGreaterThanOrEqual(Math.floor(full * 0.7)); });
  it('los títulos no se acaban', () => { let last = ''; for (const n of [0, 5, 12, 22, 35, 55, 80, 110, 140, 1000]) { const t = title(n).name[0]; expect(t).not.toBe(last); expect(title(n).next).toBeGreaterThan(n); last = t; } });
});

describe('Pesadilla', () => {
  it('dos reglas por piso, distintas y sin contradecirse', () => { for (let s = 0; s < 500; s++) { const [a, b] = modsFor(s * 7, s % 40 + 1); expect(a).not.toBe(b); expect([a, b].sort().join()).not.toBe('frail,stout'); expect([a, b].sort().join()).not.toBe('deluge,gloom'); expect(MODS[a] && MODS[b]).toBeTruthy(); } });
  it('cada piso pesa más que el anterior', () => { for (let n = 1; n < 500; n++) expect(nightWeight(n + 1)).toBeGreaterThan(nightWeight(n)); });
  it('el jefe rota: cinco semanas, cinco zonas', () => { const w = weekOf(dayOf(NOW)); expect(new Set([0, 1, 2, 3, 4].map(k => weekZone(w + k))).size).toBe(5); expect(weekOf(dayOf(Date.UTC(2026, 11, 28)))).toBe(weekOf(dayOf(Date.UTC(2027, 0, 3)))); expect(weekOf(dayOf(Date.UTC(2027, 0, 4)))).toBe(weekOf(dayOf(Date.UTC(2027, 0, 3))) + 1); });
  it('se empieza hondo, se mezclan enemigos de otras zonas y el botín guarda su piso', () => { const seen = new Set<EnemyKind>(), deep = new Set<number | undefined>(); const p = past(); for (let k = 0; k < 12; k++) playRun(p, k * 31, 0.9, r => { for (const e of r.enemies) seen.add(e.kind); for (const i of r.run!.items) deep.add(i.deep); }, 'crypt', q => startNight(q, k * 31, 1e9, 2, 'crypt')); expect(['wolf', 'spitter', 'scarab', 'discus', 'statue', 'halberdier', 'drowned'].some(k => seen.has(k as EnemyKind))).toBe(true); expect([...deep]).toEqual([2]); });
  it('ningún piso se atasca, en las cinco zonas', () => { for (const z of ORDER) for (let k = 0; k < 6; k++) { const o = playRun(past(CLS[k % 3]), k * 53 + 9, 0.9, undefined, 'crypt', q => startNight(q, k * 53 + 9, 1e9, 1 + k * 3, z)); expect(o.path.at(-1), `${z} ${k}`).not.toBe('ATASCO'); } });
  it('bajar otro piso cambia de zona, conserva lo cargado y no toca el peligro de la zona', () => { const p = past(), s = startNight(p, 9, 100, 1, 'crypt'); s.coins = 77; s.depth = 5; const was = { ...p.flags }; expect(bossBeaten(p, s)).toBe(true); expect(p.records.deep).toBe(1); expect(nightTop(p)).toBe(2); deepen(p, s); expect([s.night, s.zone, s.depth, s.coins, s.type]).toEqual([2, 'forest', 0, 77, 'combat']); expect(s.boss).toBe('matron'); expect(s.next.length).toBeGreaterThan(0); expect(p.flags).toEqual(was); expect(bossBeaten(p, startNight(p, 9, 100, 1, 'crypt'))).toBe(false); });
});

describe('contratos y marcas', () => {
  it('tres al día y dos a la semana; cambian de día y de lunes, y el reloj hacia atrás no los repite', () => {
    const p = past(), w = board(p, NOW)!, first = JSON.stringify(w.daily); expect(w.daily).toHaveLength(3); expect(w.weekly).toHaveLength(2); board(p, NOW + 3600e3); expect(JSON.stringify(p.work!.daily)).toBe(first); board(p, NOW + DAY); expect(p.work!.day).toBe(dayOf(NOW) + 1); const second = JSON.stringify(p.work!.daily); board(p, NOW - 5 * DAY); expect(JSON.stringify(p.work!.daily)).toBe(second); const week = p.work!.week; board(p, NOW + 7 * DAY); expect(p.work!.week).toBe(week + 1);
  });
  it('cuentan desde que se aceptan, se cobran una vez y dan reputación', () => { const p = past(); p.slain.minion = 50; board(p, NOW); const c = p.work!.daily[0]; expect(progress(p, c)).toBe(0); expect(claimWork(p)).toHaveLength(0); p.slain[c.of as EnemyKind] = (p.slain[c.of as EnemyKind] ?? 0) + c.need; const bank = p.bank, rep = p.rep[c.faction] ?? 0; expect(claimWork(p)).toEqual([c]); expect(p.bank).toBe(bank + c.coins); expect(p.rep[c.faction]).toBe(rep + c.rep); expect(claimWork(p)).toHaveLength(0); });
  it('un año entero de contratos se puede cumplir y se lee en los dos idiomas', () => { for (const full of [true, false]) { const p = past(); if (!full) { p.flags = { intro: 1, bossKills: 1 }; } for (let d = 0; d < 365; d++) { board(p, NOW + d * DAY); for (const c of allWork(p)) { expect(c.need).toBeGreaterThan(0); for (const t of goalText(c)) { expect(t.length).toBeGreaterThan(8); expect(t).not.toContain('undefined'); } if (c.goal === 'win') expect(ZONES[c.of as 'crypt'].open(p)).toBe(true); if (c.goal === 'kill') expect(ENEMIES[c.of as EnemyKind]).toBeTruthy(); } expect(ZONES[seedZone(p, p.work!.week)].open(p)).toBe(true); } } });
  it('no hay contratos antes del primer jefe', () => { expect(board(fresh(), NOW)).toBeNull(); });
  it('la semilla semanal cuenta solo si es la de esa semana', () => { const p = past(); board(p, NOW); const w = p.work!.week, z = seedZone(p, w), go = (seed: number) => startRun(p, 1, 100, 1, z, false, { zone: z, danger: 1, foes: 4, seed }); bossBeaten(p, go(5)); expect(progress(p, p.work!.weekly[0])).toBe(0); bossBeaten(p, go(weekSeed(w))); expect(progress(p, p.work!.weekly[0])).toBe(1); });
  it('las marcas solo suben; el tiempo no cuenta con atajo ni en la Pesadilla', () => { const p = past(), s = startRun(p, 5, 100, 0); s.coins = 40; s.kills = 9; s.time = 200; expect(settleRun(p, s, true, true).sort()).toEqual(['coins', 'kills', 'time']); expect(settleRun(p, s, true, true)).toEqual([]); s.time = 100; s.cut = true; expect(settleRun(p, s, true, true)).toEqual([]); expect(p.records.time!.crypt).toBe(200); s.coins = 999; expect(settleRun(p, s, false, false)).toEqual([]); });
});

describe('partidas anteriores a la 0.13.0', () => {
  const old = (cls: ClassId) => { const p = newProfile() as any; setHero(p, defaultHero(cls)); p.level = 20; p.xp = 0; p.points = 1; p.attrs = { str: 8, end: 7, agi: 2, cun: 3 }; p.flags = { intro: 1, bossKills: 4, forestKills: 2, ruinKills: 1, kingKills: 1, bounties: 5, world: 1 }; p.zones = { crypt: { runs: 9, best: 6, wins: 4 } }; p.slain = { minion: 120 }; p.names = ['marta']; for (const k of ['mlevel', 'mxp', 'mastery', 'rep', 'found', 'tally', 'records']) delete p[k]; return p; };
  it('conservan el daño, ningún punto se pierde y lo ya hecho cuenta', () => { for (const cls of CLS) { const p = old(cls), q = readProfile(JSON.stringify(p)); expect(Object.values(q.attrs).reduce((a, b) => a + b)).toBe(20); expect(q.attrs[MAIN[cls]]).toBe(8 + (cls === 'hunter' ? 2 : 0)); expect(stats(q).dmg).toBeGreaterThanOrEqual(weaponDamage(q.gear.weapon) * (1 + 8 * PER_POINT) - 1e-9); expect(repTrack(q, 'hearth').rank).toBeGreaterThan(0); expect(q.found.length).toBeGreaterThan(3); expect(zoneTrack(q, 'crypt').rank).toBeGreaterThan(0); expect(renown(q)).toBeGreaterThan(5); const again = readProfile(JSON.stringify(q)); expect(again).toEqual(q); } });
  it('contadores', () => { const p = fresh(); count(p, 'elite', 3); expect(p.tally.elite).toBe(3); });
});

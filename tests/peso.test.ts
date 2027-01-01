import { describe, expect, it } from 'vitest';
import { BAGS, FALLEN, WEIGHT, bagAt, behind, goBack, leave } from '../src/core/bags';
import { LOOKS, PLAIN, lookOpen } from '../src/core/looks';
import { CLOTHS } from '../src/core/hero';
import { TRIBUTE, WARES, echo, factor, hourOf, market, newDay, type Ware } from '../src/core/today';
import { PEOPLE, villageRules } from '../src/core/village';
import { PRICE, buyPrice, goodPrice, newProfile, readProfile, sellPrice, stats, stock } from '../src/core/profile';
import { ORDER, startRun, type RoomType } from '../src/core/run';
import { loadNote } from '../src/core/goal';
import { Rng } from '../src/core/rng';
import { Room } from '../src/core/room';
import { fresh } from './bot';

const enter = (type: RoomType = 'combat', depth = 1, coins = 0) => { const p = fresh(), run = startRun(p, 7, 400); run.type = type; run.depth = depth; run.coins = coins; const r = new Room(p, run, type); return { p, run, r }; };
const walk = (r: Room, s: number, x = 1) => { for (let t = 0; t < s; t += 1 / 60) { r.hero.hp = r.st.maxHp; r.hero.inv = 9; r.step(1 / 60, { x: Math.floor(t * 1.2) % 2 ? -x : x, z: 0 }); } };

describe('peso', () => {
  it('andar cargado hace ruido, atrae a dos como mucho y parar lo baja', () => {
    const { r } = enter('combat', 1, 200); expect(r.burden).toBe(2); const near = () => r.events.filter(e => e.t === 'noise').length; walk(r, 4); expect(r.noise).toBeGreaterThan(0.2); const was = r.noise; walk(r, 1, 0); expect(r.noise).toBeLessThan(was); walk(r, 45); expect(near()).toBe(WEIGHT.most);
  });
  it('sin carga, con la sala tranquila o ante un jefe no hay ruido', () => {
    const a = enter('combat', 1, 0).r; walk(a, 6); expect(a.noise).toBe(0); const b = enter('shrine', 1, 200).r; walk(b, 6); expect(b.noise).toBe(0); const c = enter('boss', 5, 200).r; walk(c, 6); expect(c.noise).toBe(0);
  });
  it('quien acude entra a la vista y lejos', () => { for (let k = 0; k < 12; k++) { const { r } = enter('combat', 1 + k % 4, 200); r.hero.x = k % 2 ? 3 : -3; r.noise = 0.999; walk(r, 0.4); const e = r.events.find(e => e.t === 'noise') as { x: number; z: number } | undefined; expect(e).toBeTruthy(); expect(Math.hypot(e!.x - r.hero.x, e!.z - r.hero.z)).toBeGreaterThan(4); expect(Math.abs(e!.x)).toBeLessThan(r.hw); expect(Math.abs(e!.z)).toBeLessThan(r.hd); } });
  it('la esquiva se acorta por tramos', () => { const roll = (coins: number) => { const { r } = enter('shrine', 1, coins); r.obstacles.length = 0; r.hero.x = -r.hw + 1; const x = r.hero.x; r.step(1 / 60, { x: 1, z: 0, dodge: true }); while (r.hero.state === 'dodge') r.step(1 / 60, { x: 1, z: 0 }); return r.hero.x - x; }; const c = stats(fresh()).carry, [a, b, d] = [roll(0), roll(Math.ceil(c * 0.6)), roll(c)]; expect(b).toBeLessThan(a * 0.92); expect(d).toBeLessThan(b * 0.85); });
  it('lo que dice el aviso es lo que pasa al andar', () => {
    const run = (coins: number) => { const { r } = enter('combat', 1, coins); r.obstacles.length = 0; r.enemies = []; r.hero.x = -r.hw + 1; const x = r.hero.x; for (let k = 0; k < 20; k++) r.step(1 / 60, { x: 1, z: 0 }); return [r.hero.x - x, loadNote(r)[0]] as const; }; const c = stats(fresh()).carry, [a, b, d] = [run(0), run(Math.ceil(c * 0.6)), run(c)];
    for (const [far, text] of [b, d]) expect(Math.abs((1 - far / a[0]) * 100 - Number(/(\d+) %/.exec(text)![1]))).toBeLessThan(2); expect(a[1]).toContain('Ligero');
  });
  it('cargado se pega más y se aprende más', () => { const go = (coins: number) => { const { r, p } = enter('combat', 1, coins); r.enemies = []; const e = r.spawn('minion', 1, 1); e.state = 'move'; e.max = e.hp = 500; r.st.crit = 0; (r as any).rng = new Rng(1); (r as any).land(e, 4, false, true, 0); const hit = 500 - e.hp; const xp = p.xp + p.level * 1e4; e.hp = 1; (r as any).damage(e, 100, true); return [hit, p.xp + p.level * 1e4 - xp]; }; const a = go(0), b = go(200); expect(b[0] / a[0]).toBeGreaterThan(1.04); expect(b[1]).toBeGreaterThan(a[1]); });
});

describe('bolsas', () => {
  it('con la sala tranquila se deja entera, se ve en el mapa y se recoge', () => {
    const { r, run, p } = enter('shrine', 2, 60); r.step(1 / 60, { x: 0, z: 0, drop: true }); expect(run.coins).toBe(0); expect(p.bags).toEqual([{ zone: 'crypt', depth: 2, coins: 60, run: p.runs }]); expect(r.uses.filter(u => u.kind === 'bag')).toHaveLength(1);
    const u = r.uses.find(u => u.kind === 'bag')!; r.hero.x = u.x; r.hero.z = u.z; r.step(1 / 60, { x: 0, z: 0, use: true }); expect(run.coins).toBe(60); expect(p.bags).toHaveLength(0);
  });
  it('en plena pelea soltar sigue siendo tirar un puñado', () => { const { r, run, p } = enter('combat', 1, 60); r.step(1 / 60, { x: 0, z: 0, drop: true }); expect(run.coins).toBe(52); expect(p.bags).toHaveLength(0); });
  it('solo se suelta si sirve: ligero o sin monedas, la tecla no hace nada, en pelea ni en calma', () => {
    for (const type of ['combat', 'shrine'] as RoomType[]) for (const coins of [0, 10]) { const { r, run, p } = enter(type, 2, coins); expect(r.burden).toBe(0); expect(r.canDrop).toBe(false); r.step(1 / 60, { x: 0, z: 0, drop: true }); expect(run.coins).toBe(coins); expect(p.bags).toHaveLength(0); expect(r.events.some(e => e.t === 'spill' || e.t === 'stash')).toBe(false); }
    const { r } = enter('combat', 1, 60); expect(r.canDrop).toBe(true);
  });
  it('hay sitio para tres: se pierde la más pequeña; en la misma sala se juntan', () => { const p = fresh(); leave(p, { zone: 'crypt', depth: 1, coins: 30, run: 1 }); leave(p, { zone: 'mines', depth: 1, coins: 9, run: 1 }); leave(p, { zone: 'crypt', depth: 1, coins: 5, run: 2 }); expect(p.bags).toHaveLength(2); expect(p.bags[0].coins).toBe(35); leave(p, { zone: 'ruins', depth: 2, coins: 50, run: 2 }); const lost = leave(p, { zone: 'palace', depth: 2, coins: 50, run: 2 }); expect(lost!.coins).toBe(9); expect(p.bags).toHaveLength(BAGS); });
  it('la bolsa espera en su sala, en sitio libre, en las cinco zonas', () => { for (const z of ORDER) for (let d = 1; d < 5; d++) for (const type of ['combat', 'treasure', 'dark', 'hoard'] as RoomType[]) { const p = fresh(), run = startRun(p, d * 31 + 5, 100, 0, z); run.depth = d; run.type = type; leave(p, { zone: z, depth: d, coins: 10, run: -1 }); const r = new Room(p, run, type), u = r.uses.find(u => u.kind === 'bag')!; expect(u, `${z} ${d} ${type}`).toBeTruthy(); expect((r as any).blocked(u.x, u.z, 0.45), `${z} ${d} ${type}`).toBeFalsy(); } });
  it('volver atrás: una pelea, sin puertas adelante y con salida a casa', () => {
    const { p, run } = enter('shrine', 4, 0); leave(p, { zone: 'crypt', depth: 2, coins: 44, run: p.runs }); expect(behind(p, run)).toHaveLength(1); goBack(run, p.bags[0], true); const r = new Room(p, run, 'combat'); expect(bagAt(p, run)).toBeTruthy(); for (let k = 0; k < 400 && !r.cleared; k++) { for (const e of r.enemies) if (e.state !== 'dead') (r as any).damage(e, 9999, true); walk(r, 0.1, 0); }
    expect(r.cleared).toBe(true); expect(r.uses.some(u => u.kind === 'exit')).toBe(true); expect(r.uses.some(u => u.kind === 'door')).toBe(false); expect(run.won).toBe(true);
  });
  it('al caer se salva más de la mitad', () => expect(FALLEN).toBeGreaterThan(0.5));
});

describe('aldea viva', () => {
  it('cada día algo sale mejor y algo peor, y en un año sale todo', () => { const seen = new Set<Ware>(); for (let d = 20000; d < 20365; d++) { const m = market(d); expect(m.cheap).not.toBe(m.dear); expect(market(d)).toEqual(m); seen.add(m.cheap); } expect(seen.size).toBe(Object.keys(WARES).length); });
  it('nunca se gana dinero comprando y vendiendo, ni con todo a favor', () => { for (let d = 20000; d < 20120; d++) for (const end of [0, 1, 2]) { const p = fresh(); p.day = d; p.flags.ending = end; p.rep = { hearth: 9e6, road: 9e6, names: 9e6 }; for (const i of stock(p).items) expect(sellPrice(i, p), `${d}`).toBeLessThan(buyPrice(i, p)); } });
  it('los precios del día se aplican al material', () => { const p = fresh(); let k = 20000; while (market(k).cheap !== 'iron') k++; p.day = k; expect(goodPrice(p, 'iron')).toBeLessThan(PRICE.iron); expect(factor(p, 'iron')).toBe(0.75); });
  it('el día no se repite atrasando el reloj, y la corona da tributo una vez', () => { const p = fresh(); p.flags.ending = 2; expect(newDay(p, 100)).toBe(0); expect(newDay(p, 101)).toBe(TRIBUTE); expect(newDay(p, 101)).toBe(0); expect(newDay(p, 90)).toBe(0); expect(p.day).toBe(101); });
  it('cada vecino comenta la última bajada una sola vez', () => { const p = fresh(); p.runs = 3; expect(echo(p, 'tomo')).toBeUndefined(); p.last = { zone: 'mines', won: true, died: false, coins: 80, heavy: true, deep: false }; for (const who of ['tomo', 'brasa', 'agata', 'lope', 'iria', 'teo']) { const t = echo(p, who)!; expect(t.join()).not.toMatch(/[{}]/); expect(echo(p, who)).toBeUndefined(); } });
  it('a cualquier hora y tras ganar o caer nadie queda dentro de una pared', () => {
    for (const h of [3, 8, 13, 20]) for (const mood of [undefined, true, false]) { const p = newProfile(); p.names = ['a', 'b', 'c', 'd', 'e']; p.deaths = 1; p.flags = { metLope: 1, metIria: 1, metTeo: 1, ending: 1 }; for (const b of Object.keys(p.build)) p.build[b as 'forge'] = 1; if (mood !== undefined) p.last = { zone: 'crypt', won: mood, died: !mood, coins: 1, heavy: false, deep: false }; const r = new Room(p, null, 'village'); villageRules(r, p, hourOf(h), true); expect(r.uses.filter(u => u.kind === 'npc').length).toBe(Object.keys(PEOPLE).length + 6);
      for (let t = 0; t < 60; t += 0.1) { r.step(0.1, { x: 0, z: 0 }); for (const u of r.uses) if (u.ref?.startsWith('lost:')) { const hit = r.obstacles.find(o => 'hw' in o ? Math.abs(u.x - o.x) < o.hw && Math.abs(u.z - o.z) < o.hd : Math.hypot(u.x - o.x, u.z - o.z) < o.r); expect(hit, `${h} ${mood} ${u.ref} ${u.x.toFixed(1)},${u.z.toFixed(1)}`).toBeUndefined(); } } }
  });
});

describe('colección', () => {
  it('cada aspecto tiene su color y empieza cerrado', () => { expect(CLOTHS).toHaveLength(PLAIN + LOOKS.length); const p = newProfile(); LOOKS.forEach((l, k) => { expect(CLOTHS[PLAIN + k]).toBe(l.color); expect(lookOpen(p, PLAIN + k)).toBe(false); }); for (let k = 0; k < PLAIN; k++) expect(lookOpen(p, k)).toBe(true); expect(lookOpen(p, 99)).toBe(false); });
  it('se abren al cumplir', () => { const p = newProfile(); p.deaths = 10; p.flags.kingKills = 1; p.records.coins = 150; p.records.deep = 10; expect(LOOKS.filter((_, k) => lookOpen(p, PLAIN + k)).length).toBe(4); });
});

describe('partida', () => {
  it('una de la 0.13.0 abre sin perder nada', () => { const p = fresh(); p.bank = 321; p.level = 9; const raw = JSON.parse(JSON.stringify(p)); delete raw.bags; delete raw.day; delete raw.last; const q = readProfile(JSON.stringify(raw))!; expect(q.bank).toBe(321); expect(q.level).toBe(9); expect(q.bags).toEqual([]); });
  it('las bolsas se guardan', () => { const p = fresh(); leave(p, { zone: 'ruins', depth: 3, coins: 40, run: 2, fell: true }); expect(readProfile(JSON.stringify(p))!.bags).toEqual(p.bags); });
});

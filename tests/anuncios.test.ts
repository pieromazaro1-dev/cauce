import { describe, expect, it } from 'vitest';
import { AD, activeBoost, boostAt, clock, giveBoost, nextBoost, readAds, spendBoost, waitFor, watched } from '../src/core/ads';
import { BASES } from '../src/core/data';
import { settleRun } from '../src/core/contracts';
import { buy, buyPrice, forgeItem, newProfile, readProfile, stats, stock, swapCommon, type Profile } from '../src/core/profile';
import { Rng } from '../src/core/rng';
import { Room } from '../src/core/room';
import { startRun, type RoomType } from '../src/core/run';

const T = 1_800_000_000_000, MIN = 60_000;
const room = (type: RoomType, p: Profile = newProfile()) => { p.hero = { cls: 'warrior', sex: 'm', name: '', style: 0, skin: 0, hair: 0, cloth: 0, hat: false }; p.deaths = 1; const run = { ...startRun(p, 77, stats(p).maxHp), type, ...(type === 'boss' ? { boss: 'boss' as const, depth: 5 } : {}) }; return new Room(p, run, type); };
describe('experiencia por anuncio', () => {
  it('sube como se pidió y nunca pasa de +25 % ni de 15 minutos', () => { expect([1, 2, 3, 4, 5, 6, 50].map(n => [boostAt(n).pct, boostAt(n).secs / 60])).toEqual([[10, 5], [15, 7], [20, 9], [25, 11], [25, 13], [25, 15], [25, 15]]); });
  it('acumula de verdad y no quita tiempo ganado', () => { const p = newProfile(); for (let n = 1; n <= 12; n++) { const at = T + n * 10 * MIN; giveBoost(p, at); expect(activeBoost(p)).toBe(boostAt(n).pct); expect(p.ads!.left).toBe(boostAt(n).secs); } expect(p.ads!.left).toBe(AD.longest); });
  it('al día siguiente empieza otra vez, salvo que quede algo activo', () => { const p = newProfile(); giveBoost(p, T); giveBoost(p, T); spendBoost(p, 9999); expect(activeBoost(p)).toBe(0); expect(nextBoost(p, T).pct).toBe(20); expect(nextBoost(p, T + 864e5).pct).toBe(10); giveBoost(p, T); expect(nextBoost(p, T + 864e5).pct).toBe(25); });
  it('vale con enemigos de sala y no con jefes ni en su sala', () => {
    const gain = (type: RoomType, on: boolean, kind: 'minion' | 'boss' = 'minion') => { const p = newProfile(); p.level = 20; if (on) for (let k = 0; k < 4; k++) giveBoost(p, T); const r = room(type, p); r.enemies = []; const e = r.spawn(kind, 0, 0), was = p.xp; (r as unknown as { damage(e: unknown, n: number, c: boolean): void }).damage(e, 1e6, false); (r as unknown as { damage(e: unknown, n: number, c: boolean): void }).damage(e, 1e6, false); return p.xp - was; };
    const a = gain('combat', false), b = gain('combat', true); expect(a).toBeGreaterThan(0); expect(b / a).toBeGreaterThan(1.15); expect(b / a).toBeLessThan(1.35); expect(gain('boss', true)).toBe(gain('boss', false)); expect(gain('boss', true, 'boss')).toBe(gain('boss', false, 'boss'));
  });
  it('el tiempo corre en las salas y se para ante el jefe', () => { for (const [type, spent] of [['combat', true], ['boss', false]] as const) { const p = newProfile(); giveBoost(p, T); const r = room(type, p); for (let k = 0; k < 60; k++) r.step(1 / 60, { x: 0, z: 0 }); expect(p.ads!.left < 300, type).toBe(spent); } });
});
describe('espera', () => {
  it('diez minutos justos, y atrasar el reloj no la alarga', () => { const p = newProfile(); expect(waitFor(p, T)).toBe(0); watched(p, T); expect(waitFor(p, T)).toBe(10 * MIN); expect(waitFor(p, T + 10 * MIN)).toBe(0); expect(waitFor(p, T - 9e9)).toBe(10 * MIN); expect(clock(waitFor(p, T + MIN) / 1000)).toBe('9:00'); });
  it('se guarda, y lo manipulado no pasa del tope', () => { const p = newProfile(); watched(p, T); giveBoost(p, T); expect(readProfile(JSON.stringify(p)).ads).toEqual(p.ads); expect(readAds({ next: 'x', pct: 900, left: 1e9, step: -4, seen: NaN })).toEqual({ next: 0, step: 0, day: 0, pct: 25, left: 900, seen: 0 }); expect(readProfile(JSON.stringify(newProfile())).ads).toBeUndefined(); });
});
describe('alternativas', () => {
  it('levantarse: una vez, con media bolsa y sin récords', () => {
    const r = room('combat'), run = r.run!; run.coins = 21; expect(r.canRise).toBe(false); r.hero.hp = 0; r.hero.state = 'dead'; expect(r.rise()).toBe(true); expect(run.coins).toBe(10); expect(r.hero.hp).toBe(Math.round(r.st.maxHp * 0.4)); expect(r.hero.state).toBe('free'); r.hero.state = 'dead'; expect(r.rise()).toBe(false);
    run.kills = 99; expect(settleRun(r['p' as never] as Profile, run, true, true)).toEqual([]);
  });
  it('levantarse no existe ante un jefe, en la Pesadilla, en semilla compartida ni si la caída es gratis', () => { const dead = (t: RoomType, f: (r: Room, p: Profile) => void) => { const p = newProfile(), r = room(t, p); r.hero.state = 'dead'; f(r, p); return r.canRise; }; expect(dead('combat', () => {})).toBe(true); expect(dead('boss', () => {})).toBe(false); expect(dead('combat', r => { r.run!.night = 2; })).toBe(false); expect(dead('combat', r => { r.run!.shared = true; })).toBe(false); expect(dead('combat', (_, p) => { p.deaths = 0; })).toBe(false); });
  it('cambiar una común: otra pieza, nunca más que rara, y respeta lo bloqueado', () => { const p = newProfile(), rng = new Rng(3); let rare = 0; for (let k = 0; k < 600; k++) { const old = forgeItem(p, rng, BASES[0], 0, 1); p.bag = [old]; const i = swapCommon(p, old.uid, rng)!; expect(i.base).not.toBe(old.base); expect(i.rarity).toBeLessThanOrEqual(1); rare += i.rarity; } expect(rare / 600).toBeGreaterThan(0.27); expect(rare / 600).toBeLessThan(0.4); const lock = { ...forgeItem(p, rng, BASES[0], 0, 1), lock: true }; p.bag = [lock]; expect(swapCommon(p, lock.uid, rng)).toBeUndefined(); });
  it('el descuento es del 10 %, vale una vez y no permite revender con ganancia', () => { const p = newProfile(); p.bank = 500; const i = stock(p).items[0], full = buyPrice(i, p); watched(p, T).sale = true; const less = buyPrice(i, p); expect(less).toBeLessThan(full); expect(less).toBeGreaterThanOrEqual(Math.floor(full * 0.88)); expect(buy(p, i.uid)).toBe(true); expect(p.bank).toBe(500 - less); expect(p.ads!.sale).toBeUndefined(); });
});

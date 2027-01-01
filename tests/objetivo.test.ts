import { describe, expect, it } from 'vitest';
import { seen } from '../src/core/news';
import { goal, leaveGear, wanted, warning } from '../src/core/goal';
import { COACH, type Step } from '../src/core/lesson';
import { ENEMIES } from '../src/core/data';
import { QUESTS } from '../src/core/quests';
import { equip, newProfile, type Profile } from '../src/core/profile';
import { Room, type Usable } from '../src/core/room';
import { prologue, startRun, type BossKind, type ZoneId } from '../src/core/run';
import { stats } from '../src/core/profile';
import { villageRules } from '../src/core/village';

const words = (t: string) => t.split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length;
const said: string[] = [], es = (p: Profile, r: Room, s?: Step) => { const g = goal(p, r, s); for (const t of g.text) { said.push(t); expect(words(t), t).toBeLessThanOrEqual(6); expect(words(t), t).toBeGreaterThan(0); } return g.text[0]; };
const home = (flags: Record<string, number> = {}, more: Partial<Profile> = {}) => { const p = Object.assign(newProfile(), more); Object.assign(p.flags, flags); const r = new Room(p, null, 'village'); villageRules(r, p); return [p, r] as const; };
const room = (zone: ZoneId = 'crypt', depth = 1, over = {}) => { const p = newProfile(), run = Object.assign(startRun(p, 7, stats(p).maxHp, 0, zone), { depth, type: 'combat', next: ['combat', 'elite'] }, over); return [p, new Room(p, run, run.type)] as const; };
const open = (r: Room) => { for (let k = 0; k < 400 && !r.cleared; k++) { r.hero.hp = 999; for (const e of r.enemies) if (e.state !== 'dead' && e.state !== 'spawn') (r as any).damage(e, 9999, true); r.step(0.05, { x: 0, z: 0 }); } expect(r.cleared).toBe(true); return r; };

describe('un objetivo, siempre', () => {
  it('en la aldea: la misión, y antes la pieza mejor que se trajo', () => {
    const [p, r] = home(); expect(es(p, r)).toBe('Entra en la Cripta'); expect(r.uses.filter(goal(p, r).to!)).toHaveLength(1);
    p.bag.push({ uid: p.nextUid++, base: 'greatsword', rarity: 2, plus: 5, affixes: [], need: 1 }); expect(es(p, r)).toBe('Equipa lo que trajiste'); expect(goal(p, r).to).toBeUndefined();
  });
  it('«Equipa lo que trajiste» lleva al menú y a la mejor pieza; mirarla no lo quita, ponérsela sí', () => {
    const [p, r] = home({ learn: 2 }), add = (plus: number) => { p.bag.push({ uid: p.nextUid++, base: 'greatsword', rarity: 2, plus, affixes: [], need: 1 }); return p.bag.at(-1)!; }; expect(wanted(p)).toBeUndefined(); const best = add(5); add(2);
    expect(goal(p, r).menu).toBe('gear'); expect(wanted(p)).toBe(best); seen(p, 'gear'); expect(es(p, r)).toBe('Equipa lo que trajiste'); equip(p, best.uid); expect(es(p, r)).toBe('Entra en la Cripta');
    add(9); expect(es(p, r)).toBe('Equipa lo que trajiste'); leaveGear(p); expect(es(p, r)).toBe('Entra en la Cripta'); add(9); expect(wanted(p)).toBe(p.bag.at(-1)); p.bag.pop(); expect(es(p, r)).toBe('Entra en la Cripta');
  });
  it('una partida anterior no recibe avisos por lo que ya había mirado', () => { const [p, r] = home({ learn: 2 }); p.bag.push({ uid: p.nextUid++, base: 'greatsword', rarity: 2, plus: 5, affixes: [], need: 1 }); seen(p, 'gear'); expect(es(p, r)).toBe('Entra en la Cripta'); });
  it('cada misión tiene su frase y, salvo las páginas, un único destino', () => {
    const on = { bossKills: 1, forestKills: 1, ruinKills: 1, metIria: 1, metTeo: 1, metClerk: 1, metFerran: 1, mineKills: 1 }, done = Object.fromEntries(QUESTS.map(q => ['q_' + q.id, 1]));
    for (const q of QUESTS) { const [p, r] = home({ ...on, ...done, ['q_' + q.id]: 0 }, { track: q.id }), g = goal(p, r); es(p, r); if (q.id === 'pages') expect(g.to).toBeUndefined(); else expect(r.uses.filter(g.to!).length, q.id).toBe(1); }
    const [p, r] = home({ ...on, ...done }); expect(es(p, r)).toBe('Cumple el encargo de Tomo'); p.flags.bossKills = 0; expect(es(p, r)).toBe('Elige tu próxima expedición');
  });
  it('en la sala: sobrevivir, decidir y salir', () => {
    const [p, r] = room(); expect(es(p, r)).toBe('Sala 2 de 6 · Sobrevive'); open(r); expect(es(p, r)).toBe('¿Sigues o vuelves?'); expect(goal(p, r).to).toBeUndefined();
    const [a, b] = room('crypt', 1, { next: [], }); open(b); expect(es(a, b)).toBe('Vuelve a casa'); expect(b.uses.filter(goal(a, b).to!)).toHaveLength(1);
    const [c, d] = room('crypt', 2, { night: 12 }); expect(es(c, d)).toBe('Pesadilla 12 · Sobrevive');
  });
  it('el peligro avisa aparte, solo si el golpe daría, y el objetivo no cambia', () => {
    const [p, r] = room(), h = r.hero; r.zones = []; r.zone(h.x + 9, h.z, 1, 2, 5, -1); expect(es(p, r)).toMatch(/^Sala/); r.zone(h.x, h.z, 1.5, 2, 5, -1); expect(es(p, r)).toMatch(/^Sala/); expect(warning(r)?.[0]).toBe('¡Esquiva!'); expect(warning(r, 'fight')?.[0]).toBe('¡Esquiva!'); expect(warning(r, 'dodge')).toBeUndefined(); r.hero.state = 'dead'; expect(warning(r)).toBeUndefined(); r.hero.state = 'free';
    r.zones = []; r.zone(h.x, h.z, 1.5, 2, 5, -1, { friendly: true }); expect(es(p, r)).toMatch(/^Sala/); r.zones = []; r.zone(0, 0, 0, 4, 5, -1, { shape: 'flood' }); expect(warning(r)?.[0]).toBe('¡Sube a una tarima!');
    h.state = 'dead'; expect(es(p, r)).toMatch(/^Sala/);
  });
  it('los seis jefes y los seis pasos del prólogo', () => {
    for (const k of ['boss', 'bell', 'matron', 'archivist', 'foreman', 'king'] as BossKind[]) { const [p, r] = room(); r.zones = []; r.spawn(k, 0, -4); if (r.boss!.gold) { expect(es(p, r)).toBe('Rompe su armadura de monedas'); r.boss!.gold = 0; } expect(es(p, r)).toMatch(/^Vence (al|a la) /); expect(ENEMIES[k].name[0]).toBeTruthy(); }
    const p = newProfile(), r = new Room(p, prologue(p, 100), 'combat'); r.zones = []; for (const s of Object.keys(COACH) as Step[]) expect(es(p, r, s)).toBe(COACH[s as 'move'].t[0]); expect(es(p, r)).toBe('Sal de la Cripta');
    open(r); expect(r.uses.filter(goal(p, r, 'chest').to! as (u: Usable) => boolean)).toHaveLength(1); expect(r.uses.filter(goal(p, r, 'home').to!)).toHaveLength(1); expect(es(p, r)).toBe('Vuelve a casa');
  });
});

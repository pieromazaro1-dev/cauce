import { describe, expect, it } from 'vitest';
import { LEGENDS, SETS } from '../src/core/data';
import { CHAPTERS, FILM, LEGEND_LORE, MYSTERIES, NOTES, SET_LORE, SHOUTS, chapter, known, CLUES } from '../src/core/lore';
import { COACH, Lesson } from '../src/core/lesson';
import { newProfile } from '../src/core/profile';
import { openQuests } from '../src/core/quests';
import { Room } from '../src/core/room';
import { prologue, startRun, type ZoneId } from '../src/core/run';
import { recall, talk, talks, type Line } from '../src/core/story';

const still = { x: 0, z: 0 };
const both = (t: readonly [string, string]) => { expect(t[0].length).toBeGreaterThan(0); expect(t[1].length).toBeGreaterThan(0); };
describe('historia', () => {
  it('cada capítulo tiene misión principal a la vista, y el orden no se salta', () => {
    const p = newProfile(); p.flags.intro = 1; const goals: string[] = [];
    for (const [k, flags] of [[0, {}], [1, { bossKills: 1 }], [2, { forestKills: 1 }], [3, { ruinKills: 1 }], [4, { kingKills: 1 }]] as const) { Object.assign(p.flags, flags); for (const id of ['boss', 'matron', 'archivist', 'king'].slice(0, k)) p.flags['q_' + id] = 1; expect(chapter(p)).toBe(k); if (k < 4) goals.push(openQuests(p).find(q => q.main)!.id); }
    expect(goals).toEqual(['boss', 'matron', 'archivist', 'king']); for (const c of CHAPTERS) both(c.name);
  });
  it('una partida con el Palacio abierto de antes no retrocede de capítulo', () => { const p = newProfile(); Object.assign(p.flags, { bossKills: 3, mineKills: 1, palaceKept: 1 }); expect(chapter(p)).toBe(3); });
  it('todas las pistas se pueden aprender: leyendo todo y llegando al final no queda ninguna oculta', () => {
    const p = newProfile(); expect(known(p)).toBe(0); Object.assign(p.flags, { intro: 1, bossKills: 1, forestKills: 1, ruinKills: 1, kingKills: 1, ending: 1, endBreak: 1, endCrown: 1 }); p.seen.push('brasa1', ...Object.values(NOTES).flat().map(n => 'note:' + n.id)); expect(known(p)).toBe(CLUES);
    for (const m of MYSTERIES) { both(m.q); expect(m.clues.length).toBeGreaterThan(2); }
  });
  it('cada legendario y cada conjunto cuenta de dónde viene, en los dos idiomas', () => { for (const l of LEGENDS) both(LEGEND_LORE[l.id]); for (const s of Object.keys(SETS)) both(SET_LORE[s as 'siege']); expect(Object.keys(SHOUTS)).toHaveLength(6); for (const s of Object.values(SHOUTS)) Object.values(s).forEach(both); });
  it('las conversaciones no apuntan a memorias que nadie escribe ni se quedan vacías', () => {
    const wrote = new Set<string>(), asked = new Set<string>(), walk = (ls: Line[]) => ls.forEach(l => { both(l.t); for (const x of [l, ...(l.opts ?? [])]) { x.fx?.split(' ').filter(f => f.startsWith('mem:')).forEach(f => wrote.add('m_' + f.slice(4))); if (x.if) asked.add(x.if.replace('!', '')); } l.opts?.forEach(o => { both(o.t); walk(o.then ?? []); }); });
    talks.forEach(t => walk(t.lines)); expect(new Set(talks.map(t => t.id)).size).toBe(talks.length); for (const a of asked) if (!['m_ferranNamed', 'm_clerkAsked', 'm_clerkInvited'].includes(a)) expect(wrote, a).toContain(a);
    for (const t of talks) expect(recall(newProfile(), t.lines).length, t.id).toBeGreaterThan(0);
  });
  it('Tomo recuerda lo que se le contestó el primer día', () => {
    for (const [m, word] of [['m_tomoProud', 'importa'], ['m_tomoLost', 'pozo']] as const) { const p = newProfile(); p.flags.bossKills = 1; p.flags[m] = 1; p.seen = ['tomo1', 'tomoBoss', 'tomoSecret']; const l = talk(p, 'tomo', 0); expect(l[0].t[0]).toContain(word); }
  });
});
describe('prólogo', () => {
  it('sin tocar nada no se bloquea: espera a que se ande', () => { const p = newProfile(), r = new Room(p, prologue(p, 100), 'combat'), l = new Lesson(r); for (let k = 0; k < 600; k++) { r.step(1 / 60, still); l.update(1 / 60); } expect(l.step).toBe('move'); expect(r.cleared).toBe(false); });
  it('enseña andar, esquivar, pelear, cargar, soltar y salir, en ese orden y en menos de un minuto', () => {
    const p = newProfile(), r = new Room(p, prologue(p, 100), 'combat'), l = new Lesson(r), seen = [l.step as string], dt = 1 / 60; let t = 0;
    for (; t < 60 && l.step !== 'home'; t += dt) {
      const h = r.hero, e = r.enemies.find(e => e.state !== 'dead'), u = r.uses.find(u => u.kind === 'chest' && !u.used), to = l.step === 'move' ? { x: 0, z: -9 } : l.step === 'dodge' ? { x: 6, z: h.z } : e ?? (l.step === 'chest' ? u : undefined), dx = to ? to.x - h.x : 0, dz = to ? to.z - h.z : 0, d = Math.hypot(dx, dz);
      r.step(dt, { x: d > 1.2 ? dx / d : 0, z: d > 1.2 ? dz / d : 0, use: l.step === 'chest' && d < 1.9, drop: l.step === 'load' && r.burden === 2 && l.t > 1.6 }); if (l.update(dt)) seen.push(l.step);
    }
    expect(seen).toEqual(['move', 'dodge', 'fight', 'chest', 'load', 'home']); expect(t).toBeLessThan(45); expect(r.uses.some(u => u.kind === 'exit')).toBe(true);
  });
  it('en el prólogo el peso no trae al Cobrador', () => { const p = newProfile(), run = prologue(p, 100), r = new Room(p, run, 'combat'); new Lesson(r); run.coins = 40; for (let k = 0; k < 1200; k++) r.step(1 / 60, still); expect(r.enemies.some(e => e.kind === 'debt')).toBe(false); });
  it('la cinemática y los consejos son cortos', () => { expect(FILM.reduce((n, f) => n + f.s, 0)).toBeLessThan(25); for (const f of FILM) expect(f.t[0].split(' ').length).toBeLessThan(15); for (const c of Object.values(COACH)) expect(c.t[0].split(' ').length).toBeLessThan(9); });
});
describe('hojas sueltas', () => {
  it('aparece como mucho una por expedición, alcanzable, y nunca la misma dos veces', () => {
    for (const zone of ['crypt', 'forest', 'mines', 'ruins', 'palace'] as ZoneId[]) { const p = newProfile(); p.runs = 4; let got = 0; for (let seed = 1; seed < 24; seed++) { const s = startRun(p, seed, 100, 0, zone); for (const d of [1, 2, 4]) { s.depth = d; s.type = 'treasure'; const r = new Room(p, s, 'treasure'), n = r.uses.filter(u => u.kind === 'note'); expect(n.length).toBeLessThan(2); if (n[0]) { expect(r.blocked(n[0].x, n[0].z, 0.5)).toBe(false); expect(p.seen).not.toContain('note:' + n[0].ref); p.seen.push('note:' + n[0].ref); got++; } } } expect(got).toBe(NOTES[zone].length); }
  });
});

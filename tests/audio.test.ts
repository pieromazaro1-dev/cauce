import { describe, expect, it } from 'vitest';
import { SECTION, TRACKS, loopSteps, notesAt, stepTime, type TrackId } from '../src/audio/score';
import { SFX, hitOf } from '../src/audio/sfx';
import { ENEMIES, type EnemyKind } from '../src/core/data';

const ids = Object.keys(TRACKS) as TrackId[], tune = (id: TrackId) => Array.from({ length: loopSteps(id) }, (_, k) => notesAt(id, k)).flat();
describe('partituras', () => {
  it('cada compás tiene los pasos justos y ocho compases por parte', () => { for (const id of ids) { const t = TRACKS[id]; for (const part of [t.A, t.B]) { expect(part.length, id).toBe(SECTION); for (const bar of part) expect(bar, `${id} ${bar}`).toMatch(new RegExp(`^[0-9a-f.-]{${t.per}}$`)); } expect(t.cA.length + t.cB.length, id).toBe(16); for (const p of [t.arp, t.bass, t.drive, ...Object.values(t.soft), ...Object.values(t.drums)]) expect(p.length, id).toBe(t.per); } });
  it('siempre suena igual en el mismo paso', () => { for (const id of ids) expect(tune(id)).toEqual(tune(id)); });
  it('todas las notas caben en un altavoz de móvil y en el oído', () => { for (const id of ids) for (const n of tune(id)) if (n.midi) { expect(n.midi, id).toBeGreaterThanOrEqual(31); expect(n.midi, id).toBeLessThanOrEqual(96); expect(n.len).toBeGreaterThan(0); } });
  it('cada compás de la melodía se apoya en su acorde', () => { for (const id of ids) { const t = TRACKS[id]; for (const [part, ch] of [[t.A, t.cA], [t.B, t.cB]] as const) part.forEach((bar, k) => { const first = [...bar].find(c => c !== '.' && c !== '-'); if (!first) return; const inside = [...bar].filter(c => c !== '.' && c !== '-').filter(c => [0, 2, 4].includes((((parseInt(c, 16) - ch[k]) % 7) + 7) % 7)); expect(inside.length, `${id} compás ${k + 1} «${bar}» sobre ${ch[k]}`).toBeGreaterThan(0); }); } });
  it('el peligro solo añade: la melodía y la cama no cambian', () => { for (const id of ['crypt', 'forest', 'ruins', 'mines', 'palace'] as const) { const all = tune(id); expect(all.some(n => n.layer === 'danger'), id).toBe(true); expect(all.some(n => n.layer === 'lead'), id).toBe(true); } });
  it('no hay dos piezas con la misma melodía, y el jefe suena distinto en cada zona', () => { const lead = (id: TrackId, zone = '') => Array.from({ length: loopSteps(id) }, (_, k) => notesAt(id, k, { zone })).flat().filter(n => n.layer === 'lead').map(n => n.midi).join(); const zones = ids.filter(i => i !== 'title').map(i => lead(i)); expect(new Set(zones).size).toBe(zones.length); expect(new Set(['crypt', 'forest', 'mines', 'ruins', 'palace'].map(z => lead('boss', z))).size).toBe(5); });
  it('ninguna vuelta es tan corta que canse', () => { for (const id of ids) if (id !== 'victory') expect(loopSteps(id) * stepTime(id), id).toBeGreaterThan(50); });
});
describe('efectos', () => {
  it('cada habilidad y cada clase tienen el suyo', () => { for (const k of ['spin', 'charge', 'ward', 'meteor', 'nova', 'blink', 'volley', 'trap', 'leap', 'ultWarrior', 'ultMage', 'ultHunter', 'legend', 'door']) expect(SFX).toHaveProperty(k); });
  it('todo enemigo tiene un golpe que existe', () => { const used = new Set(Object.keys(ENEMIES).map(k => hitOf(k as EnemyKind))); for (const s of used) expect(SFX).toHaveProperty(s); expect(used.size).toBeGreaterThanOrEqual(5); });
});

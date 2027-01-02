import { describe, expect, it } from 'vitest';
import { goal, warning } from '../src/core/goal';
import { newProfile, setHero, type Profile } from '../src/core/profile';
import { defaultHero, type ClassId } from '../src/core/hero';
import { Room } from '../src/core/room';
import { startRun } from '../src/core/run';
import { Tutor, again, knowAll, knows, learning, lessons, shown, type Tip } from '../src/core/tutor';
import { playRun } from './bot';

const fresh = (cls: ClassId = 'warrior') => { const p = newProfile(); setHero(p, { ...defaultHero(), cls }); p.flags.intro = 1; p.potions = 2; return p; };
const room = (p: Profile, type = 'combat', depth = 1) => { const r = new Room(p, Object.assign(startRun(p, 9, 100), { type, depth, next: ['combat', 'elite'] }) as any, type as any); r.enemies.length = 0; r.zones = []; return r; };
const foes = (r: Room, n: number, d: number) => { for (let k = 0; k < n; k++) { const e = r.spawn('minion', r.hero.x + Math.sin(k) * d, r.hero.z + Math.cos(k) * d); e.state = 'move'; } };
const tip = (t: Tutor) => { t.update(0.1); return t.say?.text[0]; };

describe('aprender jugando', () => {
  it('habilidad 1: con tres enemigos a alcance, y se aprende acertando dos veces', () => {
    const p = fresh(), r = room(p), t = new Tutor(r, p); expect(shown(p, 'skill')).toBe(false); foes(r, 2, 2); expect(tip(t)).toBeUndefined(); foes(r, 1, 1.5); expect(tip(t)).toBe('Usa Giro'); expect(shown(p, 'skill')).toBe(true);
    expect(goal(p, r, undefined, false, t)).toMatchObject({ kind: 'lesson', press: 'skill', text: ['Usa Giro', 'Use Spin'] }); r.zone(r.hero.x, r.hero.z, 2, 2, 5, -1); expect(goal(p, r, undefined, false, t).text[0]).toBe('Usa Giro'); expect(warning(r)?.[0]).toBe('¡Esquiva!'); r.zones = [];
    t.saw({ t: 'cast', id: 'spin' }); expect(knows(p, 'skill')).toBe(false); t.saw({ t: 'cast', id: 'spin' }); expect(knows(p, 'skill')).toBe(true); expect(tip(t)).toBeUndefined();
  });
  it('un fallo no cuenta: sin nadie a alcance no se ha aprendido nada', () => { const p = fresh(), r = room(p), t = new Tutor(r, p); foes(r, 3, 7); t.saw({ t: 'cast', id: 'spin' }); t.saw({ t: 'cast', id: 'spin' }); expect(knows(p, 'skill')).toBe(false); });
  it('una sola cosa nueva por sala', () => { const p = fresh(), r = room(p), t = new Tutor(r, p); r.hero.hp = 20; expect(tip(t)).toBe('Bebe una poción'); t.saw({ t: 'potion' }); foes(r, 4, 2); r.hero.ult = 100; expect(tip(t)).toBeUndefined(); const r2 = room(p), t2 = new Tutor(r2, p); foes(r2, 4, 2); expect(tip(t2)).toBe('Usa Giro'); });
  it('monedas: solo con carga pesada, en plena sala y sin nadie encima', () => { const p = fresh(), r = room(p), t = new Tutor(r, p); r.run!.coins = 99; foes(r, 1, 2); expect(tip(t)).toBeUndefined(); r.enemies[0].x += 6; expect(tip(t)).toBe('Suelta monedas para correr'); r.cleared = true; expect(tip(t)).toBeUndefined(); r.cleared = false; r.run!.coins = 2; t.saw({ t: 'spill', n: 8 }); expect(knows(p, 'drop')).toBe(true); });
  it('definitiva, segunda y tercera, cada una en su momento', () => {
    const p = fresh(), go = () => { const r = room(p), t = new Tutor(r, p); foes(r, 3, 2); return [r, t] as const; }; p.flags.ya_skill = 2; let [r, t] = go(); r.hero.ult = 100; expect(tip(t)).toBe('¡Lanza Terremoto!'); t.saw({ t: 'ult', id: 'quake' });
    [r, t] = go(); expect(tip(t)).toBe('Prueba Embestida'); t.saw({ t: 'cast', id: 'charge' }); t.saw({ t: 'cast', id: 'charge' }); [r, t] = go(); expect(tip(t)).toBeUndefined(); p.level = 4; [r, t] = go(); expect(tip(t)).toBe('Prueba Muro');
  });
  it('el botón nace cuando hace falta, aunque la frase de la sala ya se haya gastado; con un golpe encima, espera', () => {
    const p = fresh(), r = room(p), t = new Tutor(r, p); foes(r, 3, 2); tip(t); expect(t.born).toEqual(['skill']); t.born = []; r.hero.ult = 100; r.zone(r.hero.x, r.hero.z, 2, 2, 5, -1); for (let k = 0; k < 20; k++) t.update(0.1); expect(shown(p, 'ult')).toBe(false); r.zones = []; t.update(0.1); expect(t.born).toEqual(['ult']); expect(t.say?.text[0]).toBe('Usa Giro');
  });
  it('dos no nacen a la vez', () => { const p = fresh(), r = room(p), t = new Tutor(r, p); foes(r, 3, 2); r.hero.ult = 100; r.hero.hp = 20; t.update(0.1); expect(t.born).toHaveLength(1); t.update(0.5); expect(t.born).toHaveLength(1); t.update(0.8); t.update(0.1); expect(t.born).toHaveLength(2); });
  it('si no se le hace caso, la frase se va y el botón se queda', () => { const p = fresh(), r = room(p), t = new Tutor(r, p); foes(r, 3, 2); tip(t); for (let k = 0; k < 130; k++) t.update(0.1); expect(t.say).toBeUndefined(); expect(shown(p, 'skill')).toBe(true); });
  it('espera su turno si hay otro aviso en pantalla', () => { const p = fresh(), r = room(p), t = new Tutor(r, p); foes(r, 3, 2); t.wait = 1; expect(tip(t)).toBeUndefined(); t.update(0.95); expect(tip(t)).toBe('Usa Giro'); });
  it('ante el jefe se ve todo lo disponible, sin lecciones', () => { const p = fresh(), r = room(p, 'boss', 5), t = new Tutor(r, p); foes(r, 4, 2); expect(tip(t)).toBeUndefined(); for (const k of ['skill', 'skill2', 'potion', 'drop', 'ult'] as Tip[]) expect(shown(p, k)).toBe(true); expect(shown(p, 'skill3')).toBe(false); });
  it('las partidas con expediciones hechas, y quien ya sabe, lo ven todo; se puede repetir', () => {
    const old = newProfile(); old.runs = 1; expect(learning(old)).toBe(false); expect(shown(old, 'skill3')).toBe(true); const p = fresh(); expect(learning(p)).toBe(true); p.runs = 3; expect(learning(p)).toBe(true); knowAll(p); expect(shown(p, 'ult')).toBe(true); again(p); expect(shown(p, 'ult')).toBe(false); expect(learning(p)).toBe(true); expect(Object.keys(lessons(p)).sort()).toEqual(['learn']);
  });
  it('en casa: «Equipa lo que trajiste» hasta que se la pone', () => { const p = fresh(); p.runs = 1; learning(p); p.flags.learn = 1; p.bag.push({ uid: p.nextUid++, base: 'greatsword', rarity: 2, plus: 5, affixes: [], need: 1 }); p.flags.newGear = 999; p.flags.newGearAt = 99; const v = new Room(p, null, 'village'); expect(goal(p, v).text[0]).toBe('Equipa lo que trajiste'); p.flags.ya_equip = 1; expect(goal(p, v).text[0]).toBe('Entra en la Cripta'); });
  it('en expediciones de verdad las lecciones llegan pronto', () => {
    for (const cls of ['warrior', 'mage', 'hunter'] as ClassId[]) { let early = 0; const N = 12; for (let s = 1; s <= N; s++) { const p = fresh(cls), q = structuredClone(p); let t: Tutor | undefined, at = 0, n = 0; playRun(p, s * 31, 0.5, r => { if (r !== t?.room) { t = new Tutor(r, q); n++; } const cd = r.hero.skillCd; r.hero.skillCd = [0, 0, 0]; t.update(1 / 30); r.hero.skillCd = cd; if (t.tip) { q.flags['ya_' + t.tip] = 2; if (t.tip === 'skill') at ||= n; } }); early += +(at > 0 && at <= 3); } expect(early, cls).toBeGreaterThanOrEqual(N * 0.75); }
  });
});

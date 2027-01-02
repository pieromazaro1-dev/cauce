import { describe, expect, it } from 'vitest';
import { CLASSES, SKILLS, type ClassId, type SkillId } from '../src/core/hero';
import { readProfile, skillOpen } from '../src/core/profile';
import { Room } from '../src/core/room';
import { REACH } from '../src/core/tutor';
import { fresh } from './bot';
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

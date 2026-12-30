import { describe, expect, it } from 'vitest';
import { defaultHero } from '../src/core/hero';
import { newProfile, openProfile, played, readProfile, setHero } from '../src/core/profile';
import { pack, unpack } from '../src/core/transfer';
const some = () => { const p = newProfile(); setHero(p, { ...defaultHero('hunter'), name: 'Fran' }); p.level = 11; p.bank = 143; p.runs = 7; p.flags.intro = 1; return p; };
describe('guardado', () => {
  it('una partida que no se abre da null, no una vacía a escondidas', () => { for (const raw of [null, '', '{', '{"v":9}', JSON.stringify({ ...some(), bag: 5 })]) expect(openProfile(raw)).toBeNull(); expect(readProfile('{').level).toBe(1); expect(played(newProfile())).toBe(false); expect(played(some())).toBe(true); });
  it('el código lleva la partida entera, también con espacios y saltos por medio', async () => { const raw = JSON.stringify(some()), code = await pack(raw); expect(code.length).toBeLessThan(raw.length); expect(await unpack(code)).toBe(raw); expect(await unpack(` ${code.slice(0, 40)}\n${code.slice(40)} `)).toBe(raw); expect(openProfile(await unpack(code))!.hero!.name).toBe('Fran'); });
  it('un código cortado, cambiado o con etiquetas no entra', async () => { const raw = JSON.stringify(some()), code = await pack(raw); for (const bad of ['', 'hola', code.slice(0, -9), code.replace(/.(.{5})$/, (_, t) => (code.at(-6) === 'A' ? 'B' : 'A') + t), await pack('{"v":1}'), await pack(JSON.stringify({ ...some(), names: ['<img src=x onerror=1>'] })), await pack(JSON.stringify({ ...some(), level: 'x' })), 'VH1z.1.' + 'A'.repeat(400000)]) expect(await unpack(bad)).toBeNull(); });
});

import { describe, expect, it } from 'vitest';
import { decide, sum, type Base, type CloudSave } from '../src/core/sync';
const cloud = (rev: number, raw: string, level = 5): CloudSave => ({ rev, id: 'x', raw, level }), base = (rev: number, raw: string, uid = 'yo'): Base => ({ uid, rev, sum: sum(raw) });
describe('partida en la cuenta', () => {
  it('si solo hay una, esa vale', () => { expect(decide('A', null, null, 'yo')).toBe('up'); expect(decide(null, cloud(3, 'B'), null, 'yo')).toBe('down'); expect(decide(null, null, null, 'yo')).toBe('none'); });
  it('si solo cambió una, gana la que cambió', () => { expect(decide('A2', cloud(3, 'A'), base(3, 'A'), 'yo')).toBe('up'); expect(decide('A', cloud(4, 'B'), base(3, 'A'), 'yo')).toBe('down'); expect(decide('A', cloud(3, 'A'), base(3, 'A'), 'yo')).toBe('same'); });
  it('si cambiaron las dos, o es otra cuenta, o la primera vez, se pregunta', () => { expect(decide('A2', cloud(4, 'B'), base(3, 'A'), 'yo')).toBe('ask'); expect(decide('A2', cloud(3, 'A'), base(3, 'A', 'otra'), 'yo')).toBe('ask'); expect(decide('A', cloud(1, 'B'), null, 'yo')).toBe('ask'); });
  it('empezar de cero aquí no pisa sin preguntar la partida avanzada', () => { expect(decide('nueva', cloud(3, 'A', 30), base(3, 'A'), 'yo', 1)).toBe('ask'); expect(decide('A2', cloud(3, 'A', 30), base(3, 'A'), 'yo', 30)).toBe('up'); });
});

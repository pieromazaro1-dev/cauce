import { describe, expect, it } from 'vitest';
import { baseOf } from '../src/core/data';
import type { ClassId } from '../src/core/hero';
import { canWear } from '../src/core/profile';
import { claim } from '../src/core/quests';
import { fresh } from './bot';

const CLS: ClassId[] = ['warrior', 'mage', 'hunter'];

describe('encargo del hierro', () => {
  it('da un arma épica de su clase a las tres clases, sin congelar el juego', () => {
    for (const c of CLS) { const p = fresh(c); p.flags.iron = 6; const i = claim(p).find(x => x.q.id === 'iron')!.item!; expect([baseOf(i.base).slot, i.rarity, canWear(p, i)]).toEqual(['weapon', 2, true]); }
  });
});

import { expect, it } from 'vitest';
import { play } from './bot';

it('rondas completas mantienen las reglas del mundo', () => {
  for (let seed = 1; seed <= 6; seed++) {
    play(seed, { size: 7, care: 3 }, 240, s => {
      if (s.lives < 0 || s.lives > 3) throw new Error('gotas fuera de rango');
      if (s.enemies.length > 40) throw new Error('demasiados enemigos');
      for (const e of s.enemies) if (!Number.isFinite(e.x + e.y)) throw new Error('enemigo sin posición');
      if (s.world.isSolid(Math.round(s.player.y) * 97 + Math.round(s.player.x))) throw new Error('jugador dentro de roca');
    });
  }
  expect(true).toBe(true);
}, 30000);

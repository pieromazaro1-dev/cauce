/** Ruido de valor con semilla: el mismo punto y la misma semilla dan siempre la misma altura, en cualquier aparato. */
export class Noise {
  constructor(private seed: number) {}
  private at(x: number, z: number) { let h = Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ Math.imul(this.seed | 0, 1274126177); h = Math.imul(h ^ h >>> 13, 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
  /** De 0 a 1, continuo. */
  one(x: number, z: number) { const i = Math.floor(x), k = Math.floor(z), a = x - i, b = z - k, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (this.at(i, k) * (1 - u) + this.at(i + 1, k) * u) * (1 - v) + (this.at(i, k + 1) * (1 - u) + this.at(i + 1, k + 1) * u) * v; }
  /** Suma de octavas, repartida entre 0 y 1. Cada octava se desplaza para que no coincidan sus rejillas. */
  sum(x: number, z: number, octaves = 4) { let s = 0, amp = 1, all = 0; for (let o = 0; o < octaves; o++) { s += amp * this.one(x + o * 17.3, z - o * 9.7); all += amp; amp *= 0.5; x *= 2.03; z *= 2.03; } return s / all; }
}

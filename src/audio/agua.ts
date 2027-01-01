import url from './agua.mp3';
/** Pasos grabados de alguien que anda por agua poco profunda, uno detrás de otro y separados por silencio. Origen y licencia en LICENCIAS.md. */
let steps: AudioBuffer[] = [], job: Promise<void> | undefined;
/** Cada tramo con sonido, como [inicio, fin] en muestras. El hueco entre pasos pasa de 0,1 s; dentro de un paso nunca hay tanto silencio. */
export function split(d: Float32Array, rate: number, floor = 0.0015): [number, number][] {
  const out: [number, number][] = [], gap = rate * 0.08; let a = -1, last = 0;
  for (let i = 0; i < d.length; i++) { if (Math.abs(d[i]) > floor) { if (a < 0) a = i; last = i; } else if (a >= 0 && i - last > gap) { if (last - a > rate * 0.1) out.push([a, last]); a = -1; } }
  if (a >= 0 && last - a > rate * 0.1) out.push([a, last]); return out;
}
/** Se baja con el primer toque, no antes del título. Si falla, el agua calla y se vuelve a intentar en la siguiente visita. */
export const loadWater = () => job ??= (async () => {
  const c = new OfflineAudioContext(1, 1, 44100), b = await c.decodeAudioData(await (await fetch(url)).arrayBuffer()), d = b.getChannelData(0);
  steps = split(d, b.sampleRate).map(([a, z]) => { const s = c.createBuffer(1, z - a, b.sampleRate); s.copyToChannel(d.slice(a, z), 0); return s; });
})().catch(() => { job = undefined; });
export const waterSteps = () => steps;
let side = 1, old = -1;
/** Qué paso toca: nunca el mismo dos veces seguidas, un pie algo más agudo que el otro, y más lento, grave y fuerte con la carga (`v`, de 0 a 1). */
export function nextStep(n: number, v: number, vary: (k: number) => number, pick: (n: number) => number) {
  side = -side; let i = pick(n - (old >= 0 && old < n ? 1 : 0)); if (old >= 0 && old < n && i >= old) i++; old = i;
  return { i, rate: (1 + side * 0.045) * vary(0.03) * (1 - v * 0.2), vol: (0.2 + v * 0.07) * (1 - side * 0.05) * vary(0.06) };
}

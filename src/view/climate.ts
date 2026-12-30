import * as T from 'three';
import type { Climate } from '../core/sky';
import type { Hour } from '../core/today';
import { Motes, ripple } from './alive';
import type { Grade } from './lens';
import type { Place } from './places';
import { AIR, soak } from './surface';

type V3 = [number, number, number];
/** Sol, cielo y tono de cada hora. El día es el aspecto de siempre; las demás se mezclan sobre el color de la zona. */
const HOURS: Record<Exclude<Hour, 'day'>, { sun: number; power: number; at: V3; sky: number; low: number; hemi: number; bg: number; mix: number; tint: [V3, V3]; mist: number; rays: number; hero: [number, number]; rayTint: V3 }> = {
  morning: { sun: 0xffc890, power: 0.98, at: [-13, 10, 7], sky: 0xffe6dc, low: 0x8a8a70, hemi: 0.92, bg: 0xf6cdb4, mix: 0.6, tint: [[1.02, 0.97, 1.05], [1.05, 1, 0.94]], mist: 1.7, rays: 1.35, hero: [0xffffff, 0], rayTint: [1.1, 0.95, 0.8] },
  evening: { sun: 0xff9250, power: 1, at: [-15, 7.5, 3], sky: 0xf2b8b4, low: 0x6a5060, hemi: 0.78, bg: 0xe48a6a, mix: 0.75, tint: [[1.04, 0.9, 1.12], [1.1, 0.96, 0.84]], mist: 1.2, rays: 1.5, hero: [0xffc080, 5], rayTint: [1.25, 0.75, 0.5] },
  night: { sun: 0x9cb8ff, power: 0.62, at: [8, 14, 7], sky: 0x8ea6ee, low: 0x2c3050, hemi: 0.62, bg: 0x1c2750, mix: 0.92, tint: [[0.86, 0.95, 1.26], [0.95, 1, 1.1]], mist: 1.3, rays: 0.45, hero: [0xffcf90, 13], rayTint: [0.55, 0.75, 1.25] },
};
const SKIES: Record<Climate['weather'], { sun: number; hemi: number; grey: number; fog: number; mist: number; wet: number; gust: number; cloud: number; rays: number }> = {
  clear: { sun: 1, hemi: 1, grey: 0, fog: 1, mist: 1, wet: 0, gust: 1, cloud: 0, rays: 1 }, cloudy: { sun: 0.72, hemi: 1.06, grey: 0.35, fog: 0.95, mist: 1, wet: 0, gust: 1.2, cloud: 0.18, rays: 0.45 },
  rain: { sun: 0.5, hemi: 1.02, grey: 0.7, fog: 0.78, mist: 1.3, wet: 1, gust: 1.5, cloud: 0.1, rays: 0.12 }, mist: { sun: 0.7, hemi: 1.05, grey: 0.45, fog: 0.62, mist: 2.3, wet: 0.3, gust: 0.5, cloud: 0, rays: 0.9 },
  gale: { sun: 0.86, hemi: 1, grey: 0.2, fog: 0.85, mist: 0.8, wet: 0, gust: 2.4, cloud: 0.22, rays: 0.6 },
};
const mixed = (a: number, b: number, k: number) => new T.Color(a).lerp(new T.Color(b), k).getHex(), times = (a: V3, b: V3): V3 => [a[0] * b[0], a[1] * b[1], a[2] * b[2]];

/** Pone hora y tiempo a un sitio ya construido. Bajo techo la hora solo cambia la luz que entra por ventanas y puertas. */
export function dress(pl: Place, c: Climate, zone: 'village' | 'crypt' | 'mines' | 'palace' | 'forest' | 'ruins', grade: Grade, box: [hw: number, hd: number]): Grade {
  const h = c.hour === 'day' ? undefined : HOURS[c.hour], open = zone === 'village' || zone === 'forest' || zone === 'ruins'; AIR.rayTint.value.set(...(h?.rayTint ?? [1, 1, 1])).multiplyScalar((h?.rays ?? 1) * (open ? SKIES[c.weather].rays : 1));
  if (!open) return grade;
  const w = SKIES[c.weather], forest = zone === 'forest', grey = zone === 'ruins' ? 0xe0c49a : c.hour === 'night' ? 0x232a44 : forest ? 0x3c5450 : 0x9aa6b4;
  // Donde se pelea, la niebla nunca se cierra tanto como para esconder a un enemigo.
  const fight = zone !== 'village', fog = fight ? Math.max(0.88, w.fog) : w.fog, veil = fight ? 1 + (w.mist * (h?.mist ?? 1) - 1) * 0.35 : w.mist * (h?.mist ?? 1);
  if (h) { const k = forest ? 0.75 : 1; pl.bg = mixed(pl.bg, forest ? new T.Color(h.bg).multiplyScalar(0.3).getHex() : h.bg, h.mix * k); pl.hemi = [mixed(pl.hemi[0], h.sky, 0.8), mixed(pl.hemi[1], h.low, 0.6), pl.hemi[2] * h.hemi]; pl.sun = [mixed(pl.sun[0], h.sun, zone === 'ruins' ? 0.5 : 0.85), pl.sun[1] * h.power, new T.Vector3(...h.at)]; if (h.hero[1] > pl.hero[1]) pl.hero = [...h.hero]; }
  pl.bg = mixed(pl.bg, grey, w.grey); pl.hemi = [mixed(pl.hemi[0], grey, w.grey * 0.4), pl.hemi[1], pl.hemi[2] * w.hemi]; pl.sun = [mixed(pl.sun[0], grey, w.grey * 0.5), pl.sun[1] * w.sun, pl.sun[2]]; pl.fog = [pl.fog[0] * fog, pl.fog[1] * fog]; if (pl.sky) pl.sky = [Math.min(0.6, pl.sky[0] + w.cloud), pl.sky[1] * w.gust];
  soak(w.wet, veil, c.hour === 'night' ? 0.42 : c.weather === 'rain' ? 0.75 : 1);
  const [hw, hd] = box, air = new Motes(9), all: [number, number] = [-hw - 3, hw + 3]; let some = true;
  if (c.weather === 'rain') air.put('rain', zone === 'village' ? 420 : 260, [...all, 7, 9.5, -hd - 5, hd + 3], { life: 0.62, size: 1.5, color: [0xa8c4e0, 0xc8dcf0], vel: [-1.6, -14, 0.4] }).put('splash', zone === 'village' ? 170 : 110, [...all, 0.05, 0.07, -hd, hd + 2], { life: 0.5, size: 0.42, color: [0xc8dcf0] });
  else if (c.weather === 'gale') { if (zone === 'ruins') air.put('sand', 84, [-hw - 8, hw, 0.1, 3, -hd - 2, hd + 2], { life: 1.8, size: 1.15, color: [0xd8b888, 0xc09a68], vel: [6.5, 0.2, 1.4], wander: 0.4 }); else air.put('leaf', 60, [-hw - 6, hw, 1, 6, -hd, hd], { life: 4, size: 0.22, color: [0xc8b050, 0xd88a3a, 0x9ac050], vel: [3.4, -0.7, 0.8], wander: 0.9 }); }
  else if (c.hour === 'night') air.put('fly', 34, [...all, 0.4, 2.6, -hd, hd], { life: 7, size: 0.22, color: [0xf4ff90, 0xffe07a], vel: [0.1, 0.05, 0.05], wander: 0.8 });
  else some = false;
  if (some) pl.group.add(air.build());
  // La lluvia también cae en el agua que haya.
  if (c.weather === 'rain' && zone === 'village') { const was = pl.tick; let next = 0; pl.tick = (t, dt) => { was?.(t, dt); if (t < next) return; next = t + 0.16; const z = Math.random() * 24 - 12; ripple(11.5 + Math.sin(z * 0.22) * 1.6 + Math.random() * 1.6 - 0.8, z, 0.35); }; }
  const l: V3 = c.weather === 'rain' ? [0.93, 1, 1.08] : c.weather === 'gale' && zone === 'ruins' ? [1.06, 1, 0.88] : [1, 1, 1], tint = h?.tint ?? [[1, 1, 1], [1, 1, 1]] as [V3, V3];
  return { low: times(times(grade.low, tint[0]), l), high: times(times(grade.high, tint[1]), l), tune: [grade.tune[0] * (1 - w.grey * 0.16), grade.tune[1], grade.tune[2] + (c.hour === 'night' ? 0.1 : 0)] };
}

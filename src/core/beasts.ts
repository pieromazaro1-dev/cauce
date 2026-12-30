import { ENEMIES } from './data';
import type { Enemy, Room } from './room';

/** Cómo se mueven y atacan las criaturas del Bosque y las piedras de las Ruinas. Ninguna reutiliza el cerebro de un esqueleto. */
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const at = (e: Enemy, a: number, k: number) => [e.x + Math.sin(a) * k, e.z + Math.cos(a) * k] as const;
/** Sitio libre a cierta distancia del héroe. */
function spot(r: Room, near: number, far: number): [number, number] {
  const h = r.hero; let x = 0, z = 0;
  for (let k = 0; k < 24; k++) { const a = r.rng.range(0, 6.283), d = r.rng.range(near, far); x = h.x + Math.sin(a) * d; z = h.z + Math.cos(a) * d; if (Math.abs(x) < r.hw - 1 && Math.abs(z) < r.hd - 1 && !r.blocked(x, z, 0.7)) return [x, z]; }
  return [clamp(x, 1 - r.hw, r.hw - 1), clamp(z, 1 - r.hd, r.hd - 1)];
}
/** Criaturas que piensan por su cuenta, en este archivo. */
export const WILD: ReadonlySet<string> = new Set(['wolf', 'sprout', 'spitter', 'stag', 'matron', 'scarab', 'statue', 'seer', 'discus', 'archivist']);
/** El héroe lo está mirando. */
export const watched = (r: Room, e: Enemy) => { const h = r.hero, d = Math.hypot(e.x - h.x, e.z - h.z); return d < 9 && Math.abs(wrap(Math.atan2(e.x - h.x, e.z - h.z) - h.face)) < 0.8; };
/** Coraza cerrada: solo lo que rompe escudos la atraviesa. */
export const shelled = (e: Enemy) => e.kind === 'scarab' && e.state === 'wind' && e.t > ENEMIES.scarab.wind;

/** Movimiento propio. Devuelve verdadero si ya ha decidido qué hace este paso. */
export function prowl(r: Room, e: Enemy, dt: number, a: number, dist: number, fast: number): boolean {
  const d = ENEMIES[e.kind], go = (ang: number, v: number) => {
    let mx = Math.sin(ang), mz = Math.cos(ang); for (const o of r.enemies) if (o !== e && o.state !== 'dead') { const ox = e.x - o.x, oz = e.z - o.z, od = Math.hypot(ox, oz); if (od < 1.3 && od > 0.01) { mx += ox / od * 0.7; mz += oz / od * 0.7; } }
    r.slide(e, mx * v * fast * dt, mz * v * fast * dt, d.r);
  };
  if (e.kind === 'wolf') {
    // Rodea al héroe y solo salta uno cada vez: se turnan.
    e.dir ??= e.id % 2 ? 1 : -1; const busy = r.enemies.some(o => o !== e && o.kind === 'wolf' && o.state === 'wind');
    if (e.cd <= 0 && !busy && dist < d.reach) return false;
    if (Math.abs(e.x) > r.hw - 1 || Math.abs(e.z) > r.hd - 1) { if (e.cd > 0.2) e.dir = -e.dir; e.cd = Math.min(e.cd, 0.2); }
    go(a + e.dir * (dist > 5 ? 0.45 : dist < 3.4 ? 2.1 : 1.45), dist > 6 ? d.speed : d.speed * 0.8); return true;
  }
  if (e.kind === 'spitter') { e.dir = Math.max(0, (e.dir ?? 0) - dt); if (dist < 2.8 && !e.dir) { e.dir = 4; e.state = 'wind'; e.t = 0; e.move = 'burrow'; return true; } return e.cd > 0; }
  if (e.kind === 'stag') { if (e.cd <= 0 && r.sees(e)) return false; if (dist < 4.5) go(a + Math.PI, d.speed); else go(a + 1.3, d.speed * 0.7); return true; }
  if (e.kind === 'scarab') { if (e.cd <= 0) return false; go(a + (dist < 3 ? Math.PI : 1.2), d.speed); return true; }
  if (e.kind === 'statue') {
    // Mientras lo miras es piedra. Si lo miras demasiado, pierde la paciencia un momento.
    e.calls += watched(r, e) ? dt : -dt * 2; e.calls = clamp(e.calls, 0, 4.4); if (e.calls >= 4.4) { e.calls = 0; e.dir = 1.3; } e.dir = Math.max(0, (e.dir ?? 0) - dt);
    e.stone = watched(r, e) && !e.dir; if (e.stone) return true; if (dist < d.reach + 0.45 && e.cd <= 0) return false; if (dist > d.reach * 0.7) go(a, d.speed); return true;
  }
  if (e.kind === 'seer') { e.dir = Math.max(0, (e.dir ?? 0) - dt); if (e.cd <= 0) return false; go(dist < 5 ? a + Math.PI : a + 1.571, d.speed * (dist < 5 ? 1 : 0.6)); return true; }
  if (e.kind === 'discus') { if (e.cd <= 0 && r.sees(e) && dist < d.reach) return false; go(!r.sees(e) ? a + 0.7 : dist < 4 ? a + Math.PI : a - 1.571, d.speed * (dist < 4 ? 1 : 0.6)); return true; }
  if (e.kind === 'matron') { if (e.cd <= 0) return false; if (e.phase === 2 && dist > 3) go(a, d.speed); return true; }
  if (e.kind === 'archivist') { if (e.cd <= 0) return false; if (dist > 4.5) go(a, d.speed); else if (dist < 3) go(a + Math.PI, d.speed * 0.6); return true; }
  return false;
}

/** Ataques que duran más que su aviso: embestidas, rodadas y madrigueras. Devuelve verdadero si lo lleva él. */
export function lunge(r: Room, e: Enemy, dt: number, wind: number): boolean {
  const d = ENEMIES[e.kind], run = (v: number) => { const x = e.x, z = e.z, wx = Math.sin(e.face) * v * dt, wz = Math.cos(e.face) * v * dt; r.slide(e, wx, wz, d.r); return Math.hypot(e.x - x, e.z - z) < Math.abs(v * dt) * 0.6; };
  const rest = () => { e.state = 'rest'; e.t = 0; };
  if (e.move === 'pounce') { if (e.t > wind - 0.1) run(15); if (e.t > wind + 0.3) rest(); return true; }
  if (e.move === 'gore') {
    if (e.t < wind) return true; const stuck = run(15); r.touch(e);
    if (stuck) { const edge = Math.abs(e.x) > r.hw - d.r - 0.2 || Math.abs(e.z) > r.hd - d.r - 0.2; if (edge) { rest(); return true; } r.stagger(e, 2.4); e.weak = 2.4; r.p.flags.crash = (r.p.flags.crash ?? 0) + 1; r.events.push({ t: 'crash', x: e.x, z: e.z }); return true; }
    if (e.t > wind + 1.3) rest(); return true;
  }
  if (e.move === 'roll') {
    if (e.t < wind) return true; const x = e.x, z = e.z;
    if (run(8.5)) { // Rebota: invierte solo el eje en el que ha chocado.
      const sx = Math.sin(e.face), sz = Math.cos(e.face), step = 8.5 * dt, bx = Math.abs(e.x - x) < Math.abs(sx) * step * 0.6 && Math.abs(sx) > 0.15, bz = Math.abs(e.z - z) < Math.abs(sz) * step * 0.6 && Math.abs(sz) > 0.15;
      e.face = Math.atan2(bx || !bz ? -sx : sx, bz ? -sz : sz) + r.rng.range(-0.15, 0.15); r.events.push({ t: 'bounce', x: e.x, z: e.z });
    }
    r.touch(e); if (e.t > wind + 2.3) { r.stagger(e, 1.8); e.weak = 1.8; } return true;
  }
  if (e.move === 'burrow') {
    if (e.t > 0.45 && !e.hide) { e.hide = true; [e.aim.x, e.aim.z] = spot(r, 5, 7.5); } if (e.t > 1 && e.hide) { e.x = e.aim.x; e.z = e.aim.z; }
    if (e.t > 1.3) { e.hide = false; e.cd = 0.5; rest(); r.events.push({ t: 'raised', x: e.x, z: e.z }); } return true;
  }
  return false;
}

/** Al recibir un golpe, la Vidente se desvanece y deja un estallido donde estaba. */
export function flinch(r: Room, e: Enemy) {
  if (e.kind !== 'seer' || (e.dir ?? 0) > 0 || e.state === 'spawn') return; e.dir = 4; const x = e.x, z = e.z;
  r.zones = r.zones.filter(z => z.from !== e.id || z.friendly); [e.x, e.z] = spot(r, 5, 7); e.state = 'move'; e.t = 0; e.cd = 0.7; r.zone(x, z, 1.7, 0.8, r.blow(e) * 0.8, -1); r.events.push({ t: 'vanish', x, z, tx: e.x, tz: e.z });
}

/** Elige y anuncia el ataque. Devuelve falso si la criatura no es de estas zonas. */
export function assault(r: Room, e: Enemy, a: number, dist: number, wind: number, dmg: number): boolean {
  const h = r.hero;
  if (e.kind === 'sprout') r.zone(...at(e, a, 0.8), 0.95, wind, dmg, e.id);
  else if (e.kind === 'wolf') { e.move = 'pounce'; e.cd = r.rng.range(1.4, 2.4); r.zone(e.x, e.z, 0.7, wind, dmg, e.id, { shape: 'line', ang: a, len: 6 }); }
  else if (e.kind === 'spitter') { e.move = 'cast'; e.cd = 1.2; r.zone(h.x, h.z, 1.5, wind, dmg, e.id, { seed: true }); if (e.elite) r.zone(h.x + h.dx * 2.4, h.z + h.dz * 2.4, 1.5, wind + 0.3, dmg, e.id, { seed: true }); }
  else if (e.kind === 'stag') { e.move = 'gore'; e.cd = 1.4; r.zone(e.x, e.z, 0.85, wind, 0, e.id, { shape: 'line', ang: a, len: 14, ram: true }); }
  else if (e.kind === 'scarab') { e.move = 'roll'; e.cd = 1.6; r.zone(e.x, e.z, 0.65, wind, 0, e.id, { shape: 'line', ang: a, len: 9, ram: true }); }
  else if (e.kind === 'statue') r.zone(...at(e, a, 1.2), 1.35, wind, dmg, e.id);
  else if (e.kind === 'seer') { e.move = 'cast'; e.cd = 1; const m = Math.min(1, h.moving), s = Math.sin(h.face) * m, c = Math.cos(h.face) * m; for (let k = 0; k < 3; k++) r.zone(clamp(h.x + s * k * 1.9, -r.hw + 1, r.hw - 1), clamp(h.z + c * k * 1.9, -r.hd + 1, r.hd - 1), 1.25, wind + k * 0.24, dmg, k ? -1 : e.id); }
  else if (e.kind === 'discus') { e.move = 'throw'; e.cd = 1; const len = r.reach(e.x, e.z, a, 12); r.zone(e.x, e.z, 0.6, wind, dmg, e.id, { shape: 'line', ang: a, len, disc: true }); r.zone(e.x, e.z, 0.6, wind + 0.8, dmg, -1, { shape: 'line', ang: a, len, disc: true }); }
  else if (e.kind === 'matron') bloom(r, e, a, dist, wind, dmg);
  else if (e.kind === 'archivist') file(r, e, a, wind, dmg);
  else return false;
  return true;
}
const near = (r: Room, k: number, s: number): [number, number] => { const h = r.hero; return [clamp(h.x + (k ? r.rng.range(-s, s) : 0), -r.hw + 1, r.hw - 1), clamp(h.z + (k ? r.rng.range(-s, s) : 0), -r.hd + 1, r.hd - 1)]; };
/** La Madre Zarza: enraizada siembra; al final se arranca del suelo y anda. */
function bloom(r: Room, e: Enemy, a: number, dist: number, wind: number, dmg: number) {
  const n = r.rng.next(), ph = e.phase; e.cd = r.rng.range(0.3, 0.8);
  if (e.calls < ph) { e.calls++; e.move = 'call'; for (const s of [-1, 0, 1]) r.spawn('sprout', s * 4, -2 + Math.abs(s)); r.spawn(ph === 2 ? 'spitter' : 'wolf', 5, -6); }
  else if (dist < 4.4 && n < 0.55) { e.move = 'slam'; r.zone(e.x, e.z, 4, wind, dmg, e.id); if (ph) r.zone(e.x, e.z, 6.6, wind + 0.6, dmg * 0.85, -1, { shape: 'ring', inr: 4 }); }
  else if (n < 0.45) { e.move = 'fan'; const c = 1 + ph; for (let k = -c; k <= c; k++) r.zone(e.x, e.z, 0.7, wind, dmg * 0.8, e.id, { shape: 'line', ang: a + k * 0.42, len: 15 }); for (let k = 1; k < 4; k++) r.thorns?.grow(...at(e, a, 2 + k * 2.3), 1.1, 7, wind + 0.3); }
  else if (n < 0.78) { e.move = 'rain'; for (let k = 0; k < 4 + ph * 2; k++) r.zone(...near(r, k, 4), 1.4, wind + k * 0.18, dmg * 0.75, -1, { seed: k < 2 + ph }); }
  else { e.move = 'slam'; r.zone(e.x, e.z, 9, wind + 0.15, dmg, e.id, { shape: 'arc', ang: a, half: 0.75, inr: 2.4 }); if (ph) r.zone(e.x, e.z, 9, wind + 0.75, dmg * 0.85, -1, { shape: 'arc', ang: a + 1.5, half: 0.75, inr: 2.4 }); }
}
/** El Archivista: manos de piedra, estanterías que caen en filas y el sol del obelisco. */
function file(r: Room, e: Enemy, a: number, wind: number, dmg: number) {
  const n = r.rng.next(), ph = e.phase, h = r.hero; e.cd = r.rng.range(0.3, 0.7);
  if (e.calls < ph) { e.calls++; e.move = 'call'; r.spawn(ph === 2 ? 'seer' : 'statue', 5, -6); r.spawn('scarab', -5, -6); }
  else if (ph && r.sun?.phase === 'rest' && r.sunReady()) { r.sun.rays = ph; r.sun.open(); e.move = 'call'; }
  else if (n < 0.34) { e.move = 'hands'; const s = Math.sin(h.face) * h.moving * 1.6, c = Math.cos(h.face) * h.moving * 1.6; r.zone(h.x, h.z, 1.9, wind, dmg, e.id); r.zone(clamp(h.x + s, -r.hw + 1, r.hw - 1), clamp(h.z + c, -r.hd + 1, r.hd - 1), 1.9, wind + 0.45, dmg, -1); if (ph === 2) r.zone(h.x, h.z, 4.6, wind + 0.95, dmg * 0.8, -1, { shape: 'ring', inr: 2.2 }); }
  else if (n < 0.62) { e.move = 'rain'; const w = r.hw * 2 / 5; for (let k = 0; k < 5; k++) r.zone(-r.hw + w * (k + 0.5), -r.hd, w / 2 - 0.12, wind + (k % 2) * 0.95 + 0.15, dmg * 0.85, -1, { shape: 'line', ang: 0, len: r.hd * 2, row: true }); }
  else if (n < 0.82) { e.move = 'fan'; for (let k = 0; k < 3 + ph; k++) r.zone(e.x, e.z, 0.5, wind + k * 0.22, dmg * 0.75, k ? -1 : e.id, { shape: 'line', ang: a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.32, len: 14, disc: true }); }
  else { e.move = 'slam'; [[0, 3], [3, 6], ...(ph ? [[6, 9]] : [])].forEach(([inr, q], k) => r.zone(e.x, e.z, q, wind + k * 0.55, dmg, k ? -1 : e.id, inr ? { shape: 'ring', inr } : {})); }
}

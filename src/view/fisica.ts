import * as T from 'three';
import { AIR } from './surface';

/** Física ligera por puntos (Verlet): telas, tiras y caídas. Nada de esto decide el combate ni mueve al jugador. */
export interface Ground { /** Altura del suelo en un punto. */ y: (x: number, z: number) => number; hw: number; hd: number; /** Columnas, muebles y muros. */ solid: () => Iterable<{ x: number; z: number } & ({ r: number } | { hw: number; hd: number })> }
const V = new T.Vector3(), W = new T.Vector3(), M = new T.Matrix4(), I = new T.Matrix4(), Q = new T.Quaternion();
/** Bola que la tela no atraviesa: centro en el mundo y radio. */
export type Ball = [T.Vector3, number];

// ---------- Telas ----------
/** `sheet` cuelga plana, `tube` rodea el cuerpo. */
export type Weave = { kind: 'sheet' | 'tube'; nu: number; nv: number; /** Cuánto recuerda su forma, de 0 a 1. */ memory: number; /** Aire entre la tela y el cuerpo, para no morder la ropa de debajo. */ room?: number };
export class Cloth {
  readonly mesh: T.Mesh; private n: number; private rest: Float32Array; private p: Float32Array; private o: Float32Array; private links: [number, number, number][] = []; private la: Uint16Array; private lb: Uint16Array; private ll: Float32Array; private lk: Float32Array; private fa: Float32Array; private fb: Float32Array; private nor: Float32Array; private world: Float32Array; private cell: Uint16Array; private mix: Float32Array; private off: Float32Array; private ready = false; private at = new T.Vector3(); private frame: Float32Array;
  constructor(src: T.BufferGeometry, mat: T.Material, private w: Weave) {
    const g = src.clone(), pos = g.getAttribute('position'), { nu, nv, kind } = w, tube = kind === 'tube', cols = tube ? nu : nu + 1; for (const a of ['skinIndex', 'skinWeight']) g.deleteAttribute(a);
    // La tela ya se mueve con la física: el vaivén del material se quita para no moverla dos veces.
    const life = g.getAttribute('life'); if (life) for (let i = 0; i < life.count; i++) life.setY(i, 0);
    g.computeBoundingBox(); const b = g.boundingBox!, h = Math.max(0.01, b.max.y - b.min.y), wide = Math.max(0.01, b.max.x - b.min.x); this.n = cols * (nv + 1);
    const uv = (i: number): [number, number] => [tube ? (Math.atan2(pos.getX(i), pos.getZ(i)) / 6.28319 + 1) % 1 : (pos.getX(i) - b.min.x) / wide, (b.max.y - pos.getY(i)) / h];
    this.rest = new Float32Array(this.n * 3); this.p = new Float32Array(this.n * 3); this.o = new Float32Array(this.n * 3); this.frame = new Float32Array(this.n * 9);
    for (let c = 0; c < cols; c++) for (let r = 0; r <= nv; r++) { const u = c / nu, v = r / nv, k = (r * cols + c) * 3; let s = 0, d = 0; for (let i = 0; i < pos.count; i++) { const [a, q] = uv(i); let du = Math.abs(a - u); if (tube) du = Math.min(du, 1 - du); const m = 1 / (0.002 + du * du + (q - v) * (q - v)) ** 2; s += m; d += m * (tube ? Math.hypot(pos.getX(i), pos.getZ(i)) : pos.getZ(i)); } d /= s; this.rest[k] = tube ? Math.sin(u * 6.28319) * d : b.min.x + u * wide; this.rest[k + 1] = b.max.y - v * h; this.rest[k + 2] = tube ? Math.cos(u * 6.28319) * d : d; }
    const id = (c: number, r: number) => r * cols + c % cols, link = (a: number, c: number, s: number) => this.links.push([a, c, s]);
    for (let r = 0; r <= nv; r++) for (let c = 0; c < cols; c++) { const right = tube || c < nu; if (right && r) link(id(c, r), id(c + 1, r), 0.9); if (r < nv) link(id(c, r), id(c, r + 1), 1); if (right && r < nv) { link(id(c, r), id(c + 1, r + 1), 0.4); link(id(c + 1, r), id(c, r + 1), 0.4); } if (r < nv - 1) link(id(c, r), id(c, r + 2), 0.25); }
    const L = this.links, pin = (i: number) => i < cols; this.la = Uint16Array.from(L, l => l[0] * 3); this.lb = Uint16Array.from(L, l => l[1] * 3); this.lk = Float32Array.from(L, l => l[2]); this.fa = Float32Array.from(L, l => pin(l[0]) ? 0 : pin(l[1]) ? 1 : 0.5); this.fb = Float32Array.from(L, l => pin(l[1]) ? 0 : pin(l[0]) ? 1 : 0.5); this.ll = Float32Array.from(L, l => Math.hypot(...[0, 1, 2].map(k => this.rest[l[0] * 3 + k] - this.rest[l[1] * 3 + k])));
    // Cada vértice recuerda su casilla y cuánto se separa de ella: así la tela conserva grosor y dobladillo.
    this.goals = new Float32Array(this.n * 3); this.world = new Float32Array(this.n * 3); this.cell = new Uint16Array(pos.count * 4); this.mix = new Float32Array(pos.count * 4); this.off = new Float32Array(pos.count * 3); this.nor = new Float32Array(pos.count * 3); this.p.set(this.rest); this.frames(); const nrm = g.getAttribute('normal');
    for (let i = 0; i < pos.count; i++) { const [u, v] = uv(i), a = Math.min(u * nu, nu - 1e-4), q = Math.min(v * nv, nv - 1e-4), c = Math.floor(a), r = Math.floor(q), x = a - c, y = q - r; this.cell.set([id(c, r), id(c + 1, r), id(c, r + 1), id(c + 1, r + 1)], i * 4); this.mix.set([(1 - x) * (1 - y), x * (1 - y), (1 - x) * y, x * y], i * 4); const f = this.point(i), d = [pos.getX(i) - f[0], pos.getY(i) - f[1], pos.getZ(i) - f[2]], m = [nrm.getX(i), nrm.getY(i), nrm.getZ(i)]; for (let k = 0; k < 3; k++) { const e = 3 + k * 3; this.off[i * 3 + k] = d[0] * f[e] + d[1] * f[e + 1] + d[2] * f[e + 2]; this.nor[i * 3 + k] = m[0] * f[e] + m[1] * f[e + 1] + m[2] * f[e + 2]; } }
    this.mesh = new T.Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.mesh.userData.own = true;
  }
  /** Ejes de cada nudo: a lo ancho, hacia abajo y hacia fuera. */
  private frames() {
    const { nu, nv, kind } = this.w, tube = kind === 'tube', cols = tube ? nu : nu + 1, p = this.p, f = this.frame;
    for (let r = 0; r <= nv; r++) for (let c = 0; c < cols; c++) { const k = r * cols + c, a = r * cols + (tube ? (c + cols - 1) % cols : Math.max(0, c - 1)), b = r * cols + (tube ? (c + 1) % cols : Math.min(cols - 1, c + 1)), d = Math.max(0, r - 1) * cols + c, e = Math.min(nv, r + 1) * cols + c;
      let ux = p[b * 3] - p[a * 3], uy = p[b * 3 + 1] - p[a * 3 + 1], uz = p[b * 3 + 2] - p[a * 3 + 2], l = Math.hypot(ux, uy, uz) || 1; ux /= l; uy /= l; uz /= l; let vx = p[e * 3] - p[d * 3], vy = p[e * 3 + 1] - p[d * 3 + 1], vz = p[e * 3 + 2] - p[d * 3 + 2]; const s = vx * ux + vy * uy + vz * uz; vx -= ux * s; vy -= uy * s; vz -= uz * s; l = Math.hypot(vx, vy, vz) || 1; vx /= l; vy /= l; vz /= l; const j = k * 9; f[j] = ux; f[j + 1] = uy; f[j + 2] = uz; f[j + 3] = vx; f[j + 4] = vy; f[j + 5] = vz; f[j + 6] = uy * vz - uz * vy; f[j + 7] = uz * vx - ux * vz; f[j + 8] = ux * vy - uy * vx; }
  }
  /** Un vértice según los nudos: `at` lleva su punto y sus ejes. */
  private at9 = new Float32Array(12);
  private point(i: number) {
    const c = this.cell, m = this.mix, p = this.p, f = this.frame, t = this.at9.fill(0);
    for (let k = i * 4, e = k + 4; k < e; k++) { const j = c[k] * 3, w = m[k], q = j * 3; t[0] += p[j] * w; t[1] += p[j + 1] * w; t[2] += p[j + 2] * w; for (let r = 0; r < 9; r++) t[3 + r] += f[q + r] * w; } return t;
  }
  private goals: Float32Array; private round = new Float32Array(32);
  /** `hold` lleva la pose de reposo al mundo; `local` es el espacio donde vive la malla. */
  step(dt: number, hold: T.Matrix4, local: T.Matrix4, balls: Ball[], floor: number, windy = 1) {
    const { n, p, o, rest, goals: g } = this, cols = this.w.kind === 'tube' ? this.w.nu : this.w.nu + 1, s = hold.getMaxScaleOnAxis(), e = hold.elements, pins = cols * 3;
    for (let j = 0; j < n * 3; j += 3) { const x = rest[j], y = rest[j + 1], z = rest[j + 2]; g[j] = e[0] * x + e[4] * y + e[8] * z + e[12]; g[j + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; g[j + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
    W.setFromMatrixPosition(hold); if (!this.ready || W.distanceTo(this.at) > 2 || dt > 0.25) { p.set(g); o.set(g); this.ready = true; dt = Math.min(dt, 0.016); } this.at.copy(W);
    const turns = dt > 0.018 ? 2 : 1, h = Math.min(dt, 0.04) / turns, keep = Math.exp(-2.6 * h), t = AIR.time.value, gust = AIR.gust.value * windy * h * h * 2, bx = (Math.sin(t * 1.7) * 0.9 + 0.7) * gust, bz = (Math.cos(t * 1.1) * 0.6 + 0.3) * gust, recall = 1 - Math.exp(-this.w.memory * 60 * h), fall = 9.8 * h * h, B = this.round, nb = Math.min(8, balls.length) * 4, room = this.w.room ?? 1, { la, lb, ll, lk, fa, fb } = this, links = la.length;
    for (let k = 0; k * 4 < nb; k++) { const c = balls[k][0]; B[k * 4] = c.x; B[k * 4 + 1] = c.y; B[k * 4 + 2] = c.z; B[k * 4 + 3] = balls[k][1] * room; }
    for (let turn = 0; turn < turns; turn++) {
      for (let j = pins; j < n * 3; j += 3) { const x = p[j], y = p[j + 1], z = p[j + 2], flap = 0.6 + 0.4 * Math.sin(t * 5 + j * 0.57), nx = x + (x - o[j]) * keep + bx * flap, ny = y + (y - o[j + 1]) * keep - fall, nz = z + (z - o[j + 2]) * keep + bz * flap; o[j] = x; o[j + 1] = y; o[j + 2] = z; p[j] = nx + (g[j] - nx) * recall; p[j + 1] = ny + (g[j + 1] - ny) * recall; p[j + 2] = nz + (g[j + 2] - nz) * recall; }
      for (let j = 0; j < pins; j++) p[j] = g[j];
      for (let pass = 0; pass < 3; pass++) {
        for (let i = 0; i < links; i++) { const a = la[i], b = lb[i], x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], d = Math.sqrt(x * x + y * y + z * z) || 1e-5, k = (d - ll[i] * s) / d * lk[i], u = k * fa[i], v = k * fb[i]; p[a] += x * u; p[a + 1] += y * u; p[a + 2] += z * u; p[b] -= x * v; p[b + 1] -= y * v; p[b + 2] -= z * v; }
        for (let j = pins; j < n * 3; j += 3) { for (let k = 0; k < nb; k += 4) { const x = p[j] - B[k], y = p[j + 1] - B[k + 1], z = p[j + 2] - B[k + 2], r = B[k + 3], d = x * x + y * y + z * z; if (d < r * r) { const q = r / Math.sqrt(d || 1e-6); p[j] = B[k] + x * q; p[j + 1] = B[k + 1] + y * q; p[j + 2] = B[k + 2] + z * q; } } if (p[j + 1] < floor + 0.02) p[j + 1] = floor + 0.02; }
      }
    }
    // Al espacio de la malla, y de los nudos a los vértices.
    const world = this.world; world.set(p); const m = I.copy(local).invert().elements; for (let j = 0; j < n * 3; j += 3) { const x = p[j], y = p[j + 1], z = p[j + 2]; p[j] = m[0] * x + m[4] * y + m[8] * z + m[12]; p[j + 1] = m[1] * x + m[5] * y + m[9] * z + m[13]; p[j + 2] = m[2] * x + m[6] * y + m[10] * z + m[14]; } this.frames();
    const geo = this.mesh.geometry, A = geo.getAttribute('position') as T.BufferAttribute, N = geo.getAttribute('normal') as T.BufferAttribute, P = A.array as Float32Array, Z = N.array as Float32Array, off = this.off, nor = this.nor;
    for (let i = 0, j = 0; i < A.count; i++, j += 3) { const f = this.point(i), u = off[j], v = off[j + 1], w = off[j + 2], a = nor[j], b = nor[j + 1], c = nor[j + 2]; P[j] = f[0] + f[3] * u + f[6] * v + f[9] * w; P[j + 1] = f[1] + f[4] * u + f[7] * v + f[10] * w; P[j + 2] = f[2] + f[5] * u + f[8] * v + f[11] * w; Z[j] = f[3] * a + f[6] * b + f[9] * c; Z[j + 1] = f[4] * a + f[7] * b + f[10] * c; Z[j + 2] = f[5] * a + f[8] * b + f[11] * c; }
    A.needsUpdate = N.needsUpdate = true; p.set(world);
  }
  /** El punto más bajo y el estirón mayor: para comprobar que nada se rompe. */
  probe() { let low = 9, stretch = 0; for (let k = 0; k < this.n; k++) low = Math.min(low, this.p[k * 3 + 1]); for (const [a, b] of this.links) { const d = Math.hypot(this.p[a * 3] - this.p[b * 3], this.p[a * 3 + 1] - this.p[b * 3 + 1], this.p[a * 3 + 2] - this.p[b * 3 + 2]), r = Math.hypot(this.rest[a * 3] - this.rest[b * 3], this.rest[a * 3 + 1] - this.rest[b * 3 + 1], this.rest[a * 3 + 2] - this.rest[b * 3 + 2]); if (r > 0.02) stretch = Math.max(stretch, d / r); } return { low, stretch }; }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); }
}

// ---------- Caída con peso ----------
/** Nudo: hueso, radio de choque y cuánto le llega del golpe. */
const KNOTS: [string, number, number][] = [['hips', 0.24, 0.8], ['chest', 0.27, 1.1], ['head', 0.14, 1.2], ['~crown', 0.42, 1.3], ['upperarml', 0.12, 1.1], ['lowerarml', 0.1, 1], ['handl', 0.1, 1], ['upperarmr', 0.12, 1.1], ['lowerarmr', 0.1, 1], ['handr', 0.1, 1], ['upperlegl', 0.14, 0.6], ['lowerlegl', 0.11, 0.4], ['footl', 0.1, 0.25], ['upperlegr', 0.14, 0.6], ['lowerlegr', 0.11, 0.4], ['footr', 0.1, 0.25]];
const K = Object.fromEntries(KNOTS.map(([n], i) => [n, i])) as Record<string, number>, TORSO = ['hips', 'chest', 'upperarml', 'upperarmr', 'upperlegl', 'upperlegr', 'head'];
/** Hueso y hacia qué nudo apunta. El tronco se resuelve aparte. */
const LIMBS: [string, string][] = [['upperarml', 'lowerarml'], ['lowerarml', 'handl'], ['upperarmr', 'lowerarmr'], ['lowerarmr', 'handr'], ['upperlegl', 'lowerlegl'], ['lowerlegl', 'footl'], ['upperlegr', 'lowerlegr'], ['lowerlegr', 'footr']];
export class Doll {
  private p: T.Vector3[]; private o: T.Vector3[]; private links: [number, number, number, number][] = []; private apart = [['upperarml', 'handl', 0.3], ['upperarmr', 'handr', 0.3], ['upperlegl', 'footl', 0.26], ['upperlegr', 'footr', 0.26], ['lowerlegl', 'lowerlegr', 0.2], ['footl', 'footr', 0.2], ['handl', 'chest', 0.32], ['handr', 'chest', 0.32]].map(([a, b, m]) => [K[a], K[b], m as number]); private q0 = new Map<string, T.Quaternion>(); private d0 = new Map<string, T.Vector3>(); private b0 = new T.Matrix4(); private sleep = 0; private age = 0; private s: number; private inv = new T.Matrix4(); private rootQ = new T.Quaternion(); private r: number[];
  constructor(private bones: Map<string, T.Bone>, root: T.Object3D, dir: number, force: number, private ground: Ground) {
    root.updateWorldMatrix(true, true); this.s = root.scale.x; const at = (n: string) => new T.Vector3().setFromMatrixPosition(bones.get(n)!.matrixWorld); this.r = KNOTS.map(k => k[1] * this.s);
    this.p = KNOTS.map(([n]) => n === '~crown' ? new T.Vector3(0, 0.46, 0).applyMatrix4(bones.get('head')!.matrixWorld) : at(n));
    const h = 1 / 60, turn = (Math.random() - 0.5) * 1.6; this.o = this.p.map((v, k) => { const f = force * KNOTS[k][2], side = turn * (v.x * Math.cos(dir) - v.z * Math.sin(dir) - (this.p[0].x * Math.cos(dir) - this.p[0].z * Math.sin(dir))); return v.clone().sub(new T.Vector3(Math.sin(dir) * f + Math.sin(dir) * side, 1.1 + force * 0.32 * KNOTS[k][2], Math.cos(dir) * f + Math.cos(dir) * side).multiplyScalar(h)); });
    const link = (a: string, b: string, k = 1) => this.links.push([K[a], K[b], this.p[K[a]].distanceTo(this.p[K[b]]), k]);
    TORSO.forEach((a, i) => TORSO.slice(i + 1).forEach(b => link(a, b))); for (const a of ['chest', 'upperarml', 'upperarmr', 'head', 'hips']) link('~crown', a, a === 'head' ? 1 : 0.5); for (const [a, b] of LIMBS) link(a, b);
    for (const n of [...TORSO, 'spine', ...LIMBS.map(l => l[0])]) this.q0.set(n, bones.get(n)!.getWorldQuaternion(new T.Quaternion())); for (const [a, b] of LIMBS) this.d0.set(a, this.p[K[b]].clone().sub(this.p[K[a]]).normalize()); this.d0.set('head', this.p[K['~crown']].clone().sub(this.p[K.head]).normalize());
    this.b0.copy(this.basis()); const parent = bones.get('hips')!.parent!; this.inv.copy(parent.matrixWorld).invert(); parent.getWorldQuaternion(this.rootQ);
  }
  private basis() { const p = this.p, y = V.copy(p[K.chest]).sub(p[K.hips]).normalize(), x = W.copy(p[K.upperarml]).sub(p[K.upperarmr]).add(new T.Vector3().copy(p[K.upperlegl]).sub(p[K.upperlegr])); x.addScaledVector(y, -x.dot(y)).normalize(); const z = new T.Vector3().crossVectors(x, y); return M.makeBasis(x, y, z); }
  get still() { return this.sleep > 0.35 || this.age > 2.4; }
  step(dt: number) {
    if (this.still) return; const turns = Math.max(1, Math.min(4, Math.ceil(dt / 0.017))), h = Math.min(dt, 0.05) / turns, keep = Math.exp(-0.7 * h); this.age += dt; let most = 0; { const c = this.p[0]; this.near = [...this.ground.solid()].filter(s => Math.hypot(s.x - c.x, s.z - c.z) < 3 * this.s + ('r' in s ? s.r : s.hw + s.hd)); }
    for (let turn = 0; turn < turns; turn++) {
      this.p.forEach((v, k) => { const o = this.o[k], x = (v.x - o.x) * keep, y = (v.y - o.y) * keep, z = (v.z - o.z) * keep, cap = 0.12; o.copy(v); v.x += Math.max(-cap, Math.min(cap, x)); v.y += Math.max(-cap, Math.min(cap, y)) - 15 * h * h; v.z += Math.max(-cap, Math.min(cap, z)); });
      for (let pass = 0; pass < 6; pass++) {
        for (let i = 0; i < this.links.length; i++) { const q = this.links[i], a = this.p[q[0]], b = this.p[q[1]], x = b.x - a.x, y = b.y - a.y, z = b.z - a.z, l = Math.sqrt(x * x + y * y + z * z) || 1e-5, k = (l - q[2]) / l * 0.5 * q[3]; a.x += x * k; a.y += y * k; a.z += z * k; b.x -= x * k; b.y -= y * k; b.z -= z * k; }
        // Codos y rodillas no se cierran del todo, y las piernas no se cruzan.
        for (const l of this.apart) { const d = V.copy(this.p[l[1]]).sub(this.p[l[0]]), q = d.length() || 1e-5, m = l[2] * this.s; if (q < m) { d.multiplyScalar((q - m) / q * 0.5); this.p[l[0]].add(d); this.p[l[1]].sub(d); } }
        this.collide();
      }
    }
    this.p.forEach((v, k) => { most = Math.max(most, v.distanceTo(this.o[k]) / h); }); this.sleep = most < 0.35 ? this.sleep + dt : 0; this.pose();
  }
  private near: ReturnType<Ground['solid']> extends Iterable<infer U> ? U[] : never = [];
  /** Suelo, muros y columnas: ningún nudo queda dentro. Al rozar el suelo frena. */
  private collide() {
    const g = this.ground, near = this.near; this.p.forEach((v, k) => { const r = this.r[k], o = this.o[k], y = g.y(v.x, v.z) + r; if (v.y < y) { v.y = y; o.x += (v.x - o.x) * 0.22; o.z += (v.z - o.z) * 0.22; if (o.y > v.y) o.y = v.y; }
      for (const s of near) { const x = v.x - s.x, z = v.z - s.z; if ('r' in s) { const m = s.r + r, d = Math.hypot(x, z); if (d < m) { const q = m / (d || 1e-4); v.x = s.x + (d ? x : 1e-4) * q; v.z = s.z + z * q; } } else { const px = s.hw + r - Math.abs(x), pz = s.hd + r - Math.abs(z); if (px > 0 && pz > 0) { if (px < pz) v.x += x < 0 ? -px : px; else v.z += z < 0 ? -pz : pz; } } }
      v.x = Math.max(-g.hw + r, Math.min(g.hw - r, v.x)); v.z = Math.max(-g.hd + r, Math.min(g.hd - r, v.z)); });
  }
  /** De los nudos a los huesos. */
  private pose() {
    const world = new Map<string, T.Quaternion>(), turn = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().multiplyMatrices(this.basis(), I.copy(this.b0).transpose())), set = (n: string, q: T.Quaternion) => { const b = this.bones.get(n)!, up = world.get(b.parent!.name) ?? this.rootQ; world.set(n, q); b.quaternion.copy(Q.copy(up).invert().multiply(q)); };
    this.bones.get('hips')!.position.copy(V.copy(this.p[K.hips]).applyMatrix4(this.inv)); for (const n of ['hips', 'spine', 'chest']) set(n, turn.clone().multiply(this.q0.get(n)!));
    const aim = (n: string, to: string) => { const d = W.copy(this.p[K[to]]).sub(this.p[K[n]]).normalize(); set(n, new T.Quaternion().setFromUnitVectors(V.copy(this.d0.get(n)!).applyQuaternion(turn), d).multiply(turn).multiply(this.q0.get(n)!)); };
    aim('head', '~crown'); for (const [a, b] of LIMBS) aim(a, b);
  }
  /** Para las pruebas: cuánto se hunde como mucho y si algo se sale de la sala. */
  probe() { const g = this.ground; let deep = 0, out = 0, inside = 0; this.p.forEach((v, k) => { deep = Math.max(deep, g.y(v.x, v.z) - v.y + this.r[k] * 0.5); out = Math.max(out, Math.abs(v.x) - g.hw, Math.abs(v.z) - g.hd); for (const s of g.solid()) if ('r' in s) inside = Math.max(inside, s.r - Math.hypot(v.x - s.x, v.z - s.z)); }); return { deep, out, inside, still: this.still, age: this.age }; }
}

// Sala oscura: cuánto la supera cada jugador por su camino natural y cuánto vale su premio. npm run equilibrio:penumbra [salas] [partidas]
import { fresh, playRun } from './bot';
import { construct, equip, learn, newProfile, sellPrice, upgrade } from '../src/core/profile';
import { Room } from '../src/core/room';
import { better } from '../src/core/sheet';
import { raise, startRun, ORDER, ZONES, type RoomType, type ZoneId } from '../src/core/run';
import { talentsOf } from '../src/core/talents';
declare const process: { argv: string[] };
const rooms = +(process.argv[2] ?? 1000), games = +(process.argv[3] ?? 12);
/** Juega hasta la zona como lo haría cualquiera y cuenta qué pasa en cada tipo de sala. */
export function trips(zone: ZoneId, skill: number, games: number, tally: Partial<Record<RoomType, [number, number]>> = {}) {
  for (let g = 0; g < games; g++) {
    const p = fresh('warrior'); let k = 0;
    const go = (z: ZoneId, count = false, first?: RoomType) => {
      p.potions = 2; p.runs++; const last: { r?: Room } = {}, seed = g * 1000 + k++ * 17 + 3;
      const o = playRun(p, seed, skill, r => { if (!count || r.type === 'boss') return; if (last.r !== r) { last.r = r; (tally[r.type] ??= [0, 0])[1]++; } if (r.cleared && !r.dark && !(r as { paid?: boolean }).paid) { (r as { paid?: boolean }).paid = true; tally[r.type]![0]++; } }, z, first && (q => { const s = startRun(q, seed, 999, undefined, z); s.depth = 1; s.type = first; return s; }));
      if (o.won) { raise(p, o.run); const f = ZONES[z].kills; p.flags[f] = (p.flags[f] ?? 0) + 1; } else { p.deaths++; p.bank += 15; p.iron += 3; }
      for (const t of talentsOf('warrior')) learn(p, t); construct(p, 'tavern'); if (p.build.tavern) p.meal = true; if (zone !== 'crypt') construct(p, 'forge'); upgrade(p, p.gear.weapon); upgrade(p, p.gear.armor); for (const i of [...p.bag]) if (better(p, i)) equip(p, i.uid);
    };
    if (zone === 'crypt') go('crypt'); else while (k < 2 || !p.flags.bossKills && k < 14) go('crypt');
    for (const z of ORDER.slice(1, ORDER.indexOf(zone))) { if (z === 'mines') continue; p.flags.bossKills ??= 1; for (let m = 0; !p.flags[ZONES[z].kills] && m < 6; m++) go(z); p.flags[ZONES[z].kills] ??= 1; }
    for (const t of ['dark', 'elite', 'combat'] as RoomType[]) go(zone, true, t);
  }
  return tally;
}
/** Todo lo que suelta una sala entera al limpiarla, cofre incluido. Una llave vale lo que abre, así que se apunta aparte. */
function prize(zone: ZoneId, type: RoomType, seed: number, only = '') {
  const p = newProfile(); p.runs = 5; p.level = 8; Object.assign(p.flags, { news: 3, grove: 3, deep: 2, stone: 3, court: 2 }); const s = startRun(p, seed, 100, 0, zone); s.depth = 2; s.type = type; s.keys = 1; const r = new Room(p, s, type), out = { coins: 0, sell: 0, ess: 0, mat: 0, keys: 0, rare: [0, 0, 0, 0] }, step = (i = { x: 0, z: 0 }) => r.step(1 / 30, i);
  const take = () => { for (const q of r.picks.splice(0)) { if (q.kind === 'coin') out.coins++; else if (q.kind === 'essence') out.ess++; else if (q.kind === 'cloth' || q.kind === 'silver' || q.kind === 'iron') out.mat++; else if (q.kind === 'key') out.keys++; else if (q.item) { out.rare[q.item.rarity]++; out.sell += sellPrice(q.item, p); } } };
  for (let k = 0; k < 900 && !r.cleared; k++) { r.hero.hp = 1e4; r.hero.inv = 9; step(); for (const e of [...r.enemies]) if (e.state !== 'dead' && e.state !== 'spawn' && e.kind !== 'debt') (r as unknown as { damage(e: unknown, n: number, h: boolean): void }).damage(e, 1e6, false); if (!only) take(); else r.picks.length = 0; }
  for (const l of r.lamps) for (let k = 0; k < 40 && !l.lit; k++) { r.hero.x = l.x; r.hero.z = l.z + 0.8; r.hero.inv = 9; step(); } if (only) r.picks.length = 0; else take();
  for (const u of r.uses) if (u.kind === 'chest' || u.kind === 'gold') if (!only || u.kind === only) { (r as unknown as { activate(u: unknown): void }).activate(u); take(); }
  return out;
}
if (process.argv[1]?.includes('penumbra')) {
  for (const [name, type, only] of [['Sala oscura entera', 'dark', ''], ['Sala de élite entera', 'elite', ''], ['Combate entero', 'combat', ''], ['Solo Cofre de la Penumbra', 'dark', 'chest'], ['Solo cofre dorado', 'treasure', 'gold']] as const) {
    const t = { coins: 0, sell: 0, ess: 0, mat: 0, keys: 0, rare: [0, 0, 0, 0] }; let n = 0; for (let k = 0; k < rooms; k++) { const o = prize(ORDER[k % 5], type, k * 13 + 5, only); if (only === 'gold' && !(o.coins > 7)) continue; n++; t.coins += o.coins; t.sell += o.sell; t.ess += o.ess; t.mat += o.mat; t.keys += o.keys; o.rare.forEach((x, i) => t.rare[i] += x); }
    const a = (x: number) => (x / n).toFixed(2); console.log(`${name} (${n}): monedas ${a(t.coins)} · venta ${a(t.sell)} · esencia ${a(t.ess)} · material ${a(t.mat)} · llaves ${a(t.keys)} · común ${a(t.rare[0])} rara ${a(t.rare[1])} épica ${a(t.rare[2])} legendaria ${a(t.rare[3])}`);
  }
  for (const [name, skill] of [['novato', 0.45], ['normal', 0.7]] as const) for (const z of ORDER) { const t = trips(z, skill, games); console.log(name, z, Object.entries(t).map(([k, [w, n]]) => `${k} ${w}/${n}`).join(' · ')); }
}

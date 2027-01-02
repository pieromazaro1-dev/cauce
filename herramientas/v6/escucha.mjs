// Graba del propio juego, sin altavoz, pasos y esquivas sueltos y corriendo 10 s con música. node escucha.mjs <dirección> <carpeta> actual | final. Las propuestas a, b y c se grabaron con el guardado 1954a40; el dueño eligió la A
import { chromium } from '@playwright/test'; import fs from 'fs'; import { execFileSync } from 'child_process';
const [url, out, names] = process.argv.slice(2), b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage(); p.on('pageerror', e => console.log('ERROR', e.message)); await p.goto(url); await p.waitForFunction(() => window.__vhSound && window.__vh);
for (const name of names.split(',')) {
const fin = name === 'actual' ? [] : [0.3];
const beat = name === 'actual' ? 0.3 : 0.37, plans = { paso: { len: 8 * 0.55 + 0.5, ev: Array.from({ length: 8 }, (_, k) => [0.1 + k * 0.55, 'slab', 0]) }, pesado: { len: 8 * 0.55 + 0.5, ev: Array.from({ length: 8 }, (_, k) => [0.1 + k * 0.55, 'slab', 1]) }, esquiva: { len: 4 * 1.1 + 0.4, ev: Array.from({ length: 4 }, (_, k) => [0.1 + k * 1.1, 'dodge', 0]).flatMap(e => [e, ...fin.map(d => [e[0] + d, 'land', e[2]])]) }, 'esquiva-pesada': { len: 4 * 1.1 + 0.4, ev: Array.from({ length: 4 }, (_, k) => [0.1 + k * 1.1, 'dodge', 1]).flatMap(e => [e, ...fin.map(d => [e[0] + d, 'land', e[2]])]) } };
// Corriendo diez segundos con la música de la Cripta: pasos seguidos y una esquiva cada tres segundos.
const run = []; let t = 0.3, next = 2.6; while (t < 9.7) { if (t > next) { run.push([t, 'dodge', 0.3], ...fin.map(d => [t + d, 'land', 0.3])); t += 0.45; next += 3; } else { run.push([t, 'slab', 0.3]); t += beat; } } plans.corriendo = { len: 10.2, ev: run, music: true };
// Solo para la elegida: los seis suelos, cuatro pasos de cada uno, y la esquiva de metal, tela y cuero.
if (name === 'final') { plans.suelos = { len: 13, dry: true, ev: ['slab', 'marble', 'earth', 'grass', 'sand', 'plank'].flatMap((f, k) => [0, 1, 2, 3].map(j => [0.1 + k * 2.1 + j * 0.37, f, 0, 'cloth'])) }; plans.clases = { len: 6.8, ev: ['mail', 'cloth', 'leather'].flatMap((w, k) => [0, 1].flatMap(j => { const t = 0.1 + k * 2.2 + j * 0.95; return [[t, 'dodge', 0, w], [t + 0.3, 'land', 0, w]]; })) }; }
for (const [k, plan] of Object.entries(plans)) {
  const raw = await p.evaluate(async ({ plan }) => { const how = window.__vhSound.how; if (how) how.hall = !plan.dry;
    const d = await window.__vhSound.record(plan.len, (q, at) => { if (!at) { if (plan.music) q.band.play('crypt', {}); for (const [t, s, v, wear] of plan.ev) { if (how) { how.foot = -how.foot; how.wear = wear ?? 'mail'; how.side = 0; how.floor = ['dodge', 'land'].includes(s) ? 'slab' : s; } Object.defineProperty(q.synth, 'now', { get: () => t, configurable: true }); q.play(s, v); } delete q.synth.now; } if (plan.music) q.band.run(); });
    const i = new Int16Array(d.length); let top = 0; for (let k = 0; k < d.length; k++) { top = Math.max(top, Math.abs(d[k])); i[k] = Math.max(-1, Math.min(1, d[k])) * 32767; } let s = ''; const u = new Uint8Array(i.buffer); for (let k = 0; k < u.length; k += 8192) s += String.fromCharCode(...u.subarray(k, k + 8192)); return { s: btoa(s), top };
  }, { plan });
  const f = `${out}/${name}-${k}`; fs.writeFileSync(f + '.raw', Buffer.from(raw.s, 'base64')); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 's16le', '-ar', '44100', '-ac', '1', '-i', f + '.raw', '-b:a', '96k', f + '.mp3']); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 's16le', '-ar', '44100', '-ac', '1', '-i', f + '.raw', f + '.wav']); fs.unlinkSync(f + '.raw'); console.log(name, k, 'pico', raw.top.toFixed(2));
}
}
await b.close();

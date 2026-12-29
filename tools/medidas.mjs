// Medidas y huesos de los paquetes finales: node tools/medidas.mjs
import { NodeIO, getBounds } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
for (const f of ['Knight', 'Skeleton_Warrior', 'Mage']) {
  const r = (await io.read(`public/modelos/${f}.glb`)).getRoot(), skins = r.listSkins();
  const all = {}; let same = true;
  for (const s of skins) { const m = s.getInverseBindMatrices().getArray(); s.listJoints().forEach((j, i) => { const v = Array.from(m.slice(i * 16, i * 16 + 16)); const k = j.getName(); if (all[k] && all[k].some((x, q) => Math.abs(x - v[q]) > 1e-3)) same = false; all[k] ??= v; }); }
  console.log(f, 'skins', skins.length, 'joints', skins.map(s => s.listJoints().length).join(), 'mismo bind', same, 'raíz', r.listScenes()[0].listChildren().map(n => n.getName() + n.getScale()).join());
  for (const n of r.listNodes()) if (n.getMesh()) console.log('  ', n.getName(), 'padre', n.getParentNode()?.getName(), !!n.getSkin(), n.getMesh().listPrimitives().map(p => p.getMaterial()?.getName() + ':' + p.getAttribute('POSITION').getCount()).join());
}
for (const f of ['mazmorra', 'aldea', 'armas']) {
  const r = (await io.read(`public/modelos/${f}.glb`)).getRoot();
  console.log(f, r.listScenes()[0].listChildren().map(n => { const b = getBounds(n); return n.getName().slice(1) + ' ' + b.max.map((v, i) => (v - b.min[i]).toFixed(1)).join('x') + '@' + b.min.map(v => v.toFixed(1)).join(','); }).join(' | '));
}

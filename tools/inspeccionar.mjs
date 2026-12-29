import { NodeIO, getBounds } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
for (const f of process.argv.slice(2)) {
  const d = await io.read(f), r = d.getRoot(), b = getBounds(r.listScenes()[0]);
  console.log(f.split('/').pop(), 'anim', r.listAnimations().length, 'tam', b.max.map((v, i) => +(v - b.min[i]).toFixed(2)).join('x'), 'min', b.min.map(v => +v.toFixed(2)).join(','), 'mat', r.listMaterials().length, 'skins', r.listSkins().length);
  if (r.listSkins().length) console.log('  mallas', r.listNodes().filter(n => n.getMesh()).map(n => n.getName() + (n.getSkin() ? '*' : '@' + n.getParentNode()?.getName())).join(' '), '\n  huesos', r.listSkins()[0].listJoints().map(j => j.getName()).join(','));
}

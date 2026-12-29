// Reúne las figuras 3D CC0 de KayKit en pocos archivos ligeros: node tools/empaquetar.mjs
// Con un nombre detrás rehace solo ese archivo: node tools/empaquetar.mjs minas
import { Document, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import { dedup, mergeDocuments, prune, quantize, reorder, resample, unpartition } from '@gltf-transform/functions';
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const SRC = process.env.ORIGINALES ?? 'modelos-originales', ONLY = process.argv[2], OUT = 'public/modelos';
mkdirSync(OUT, { recursive: true });
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
/** Compresión final: misma forma, mucho menos que descargar. */
const squeeze = async (file, doc) => { if (doc.getRoot().listMeshes().length) await doc.transform(reorder({ encoder: MeshoptEncoder, target: 'size' })); doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE }); await io.write(join(OUT, file), doc); };
const files = new Map();
(function walk(d) { for (const f of readdirSync(d)) { if (f === '.git') continue; const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(glb|gltf)$/.test(f)) { const k = f.replace(/\.(gltf|glb)/g, ''); if (!files.has(k)) files.set(k, p); } } })(SRC);
// Al borrar una animación hay que borrar también sus canales y muestras, o sus datos quedan dentro.
const drop = a => { a.listChannels().forEach(c => c.dispose()); a.listSamplers().forEach(x => { const i = x.getInput(), o = x.getOutput(); x.dispose(); for (const k of [i, o]) if (k && k.listParents().length <= 1) k.dispose(); }); a.dispose(); };
const size = f => (statSync(join(OUT, f)).size / 1024).toFixed(0) + ' KB';

const CLIPS = ['Idle', 'Unarmed_Idle', '2H_Melee_Idle', 'Running_A', 'Running_B', 'Walking_A', 'Walking_C', '1H_Melee_Attack_Chop', '1H_Melee_Attack_Slice_Diagonal', '1H_Melee_Attack_Slice_Horizontal', '1H_Melee_Attack_Stab',
  '2H_Melee_Attack_Chop', '2H_Melee_Attack_Slice', '2H_Melee_Attack_Spin', 'Block', 'Blocking', 'Dodge_Forward', 'Hit_A', 'Death_A', 'Death_B', 'Jump_Full_Short', 'Spellcast_Shoot', 'Spellcasting', 'Spellcast_Raise', 'Interact', 'PickUp', 'Cheer', 'Sit_Chair_Idle', 'Lie_Idle', 'Lie_StandUp', 'Use_Item', '1H_Ranged_Shoot', '2H_Ranged_Shoot', 'Throw', 'Dodge_Backward'];
const CHARS = ['Knight', 'Barbarian', 'Mage', 'Rogue', 'Rogue_Hooded', 'Skeleton_Minion', 'Skeleton_Warrior', 'Skeleton_Rogue', 'Skeleton_Mage'];

// Animaciones: una sola copia para todos, porque comparten esqueleto.
if (!ONLY) {
  const doc = await io.read(files.get('Knight')), r = doc.getRoot();
  const keep = new Set(CLIPS);
  for (const a of r.listAnimations()) {
    if (!keep.delete(a.getName())) { drop(a); continue; }
    for (const c of a.listChannels()) {
      const bone = c.getTargetNode()?.getName() ?? '', path = c.getTargetPath();
      if (/IK|control|heel/i.test(bone) || path === 'scale' || (path === 'translation' && !/^(hips|root)$/.test(bone))) { const m = c.getSampler(); c.dispose(); if (m && m.listParents().length <= 1) m.dispose(); }
    }
  }
  if (keep.size) console.log('FALTAN clips:', [...keep]);
  for (const n of r.listNodes()) if (n.getMesh()) n.setMesh(null).setSkin(null);
  await doc.transform(resample(), prune({ keepLeaves: true }), dedup(), quantize(), unpartition());
  await squeeze('animaciones.glb', doc); console.log('animaciones', size('animaciones.glb'));
}
if (!ONLY) for (const c of CHARS) {
  const doc = await io.read(files.get(c));
  doc.getRoot().listAnimations().forEach(drop);
  // Sin comprimir posiciones: así todas las partes comparten esqueleto y se dibujan de una vez.
  await doc.transform(prune({ keepLeaves: true }), dedup(), quantize({ pattern: /^(NORMAL|TEXCOORD|JOINTS|WEIGHTS)/ }), unpartition());
  await squeeze(`${c}.glb`, doc); console.log(c, size(`${c}.glb`));
}

async function bundle(out, names) {
  if (ONLY && out !== ONLY + '.glb') return;
  const target = new Document(); target.createBuffer(); const scene = target.createScene();
  for (const n of names) {
    if (!files.has(n)) { console.log('NO EXISTE', n); continue; }
    const doc = await io.read(files.get(n));
    const root = doc.createNode('#' + n), s = doc.getRoot().listScenes()[0];
    for (const k of s.listChildren()) { s.removeChild(k); root.addChild(k); } s.addChild(root);
    mergeDocuments(target, doc);
  }
  const r = target.getRoot();
  for (const s of r.listScenes()) if (s !== scene) { for (const k of s.listChildren()) scene.addChild(k); s.dispose(); }
  r.setDefaultScene(scene);
  await target.transform(dedup(), prune({ keepLeaves: true }), quantize({ quantizePosition: 14 }), unpartition());
  await squeeze(out, target); console.log(out, size(out), 'materiales', r.listMaterials().length, 'texturas', r.listTextures().length);
}
await bundle('mazmorra.glb', ['wall', 'wall_cracked', 'wall_broken', 'wall_corner', 'wall_doorway', 'wall_gated', 'wall_half', 'wall_arched', 'wall_pillar', 'wall_shelves', 'wall_window_closed', 'floor_tile_large', 'floor_tile_large_rocks', 'floor_dirt_large', 'floor_dirt_large_rocky', 'floor_tile_big_grate', 'pillar', 'pillar_decorated', 'column', 'chest', 'chest_gold', 'coin', 'coin_stack_large', 'coin_stack_medium', 'coin_stack_small', 'barrel_large', 'barrel_small_stack', 'box_large', 'box_small', 'crates_stacked', 'torch_mounted', 'torch_lit', 'candle_triple', 'banner_patternA_red', 'banner_patternB_yellow', 'banner_red', 'banner_yellow', 'rubble_large', 'rubble_half', 'table_medium', 'table_long_broken', 'key', 'keg', 'shelf_large', 'sword_shield_gold', 'stairs', 'bed_floor', 'stool', 'plate_food_A', 'bottle_A_green', 'bottle_B_brown', 'trunk_large_A']);
await bundle('aldea.glb', ['building_blacksmith_red', 'building_tavern_yellow', 'building_church_blue', 'building_market_green', 'building_home_A_red', 'building_home_B_blue', 'building_home_A_yellow', 'building_home_B_green', 'building_mine_red', 'building_castle_red', 'building_well_blue', 'building_windmill_yellow', 'building_watermill_green', 'building_scaffolding', 'building_destroyed', 'building_stage_A', 'building_stage_B', 'building_stage_C', 'building_bridge_A', 'building_tower_A_red', 'mountain_A', 'mountain_B', 'mountain_C', 'mountain_A_grass', 'mountain_B_grass_trees', 'mountain_C_grass_trees', 'hill_single_A', 'hills_A_trees', 'rock_single_A', 'rock_single_B', 'rock_single_C', 'rock_single_D', 'tree_single_A', 'tree_single_B', 'trees_A_large', 'trees_A_medium', 'trees_B_large', 'trees_B_medium', 'waterlily_A', 'waterplant_A', 'fence_wood_straight', 'fence_stone_straight', 'fence_wood_straight_gate', 'barrel', 'crate_A_big', 'sack', 'wheelbarrow', 'resource_lumber', 'resource_stone', 'target', 'weaponrack', 'flag_red', 'tent', 'cloud_big']);
await bundle('armas.glb', ['axe_1handed', 'axe_2handed', 'sword_1handed', 'sword_2handed', 'sword_2handed_color', 'dagger', 'shield_round_color', 'shield_square_color', 'shield_spikes_color', 'staff', 'wand', 'spellbook_open', 'mug_full', 'crossbow_1handed', 'crossbow_2handed', 'arrow', 'quiver', 'Skeleton_Blade', 'Skeleton_Axe', 'Skeleton_Staff', 'Skeleton_Shield_Large_A', 'Skeleton_Shield_Small_A']);
await bundle('minas.glb', ['wall_scaffold', 'wall_doorway_scaffold', 'wall_archedwindow_gated_scaffold', 'wall_window_closed_scaffold', 'floor_wood_large_dark', 'floor_wood_small_dark']);
const lic = `Modelos de Kay Lousberg (www.kaylousberg.com), licencia CC0 1.0 (dominio público, uso comercial permitido):
- KayKit Adventurers 1.0 (672074b)
- KayKit Skeletons 1.0 (15b62b9)
- KayKit Dungeon Remastered 1.0 (b0ca9bd)
- KayKit Medieval Hexagon Pack 1.0 (84fa4e9)
Origen: https://github.com/KayKit-Game-Assets
`;
writeFileSync(join(OUT, 'LICENCIAS.txt'), lic);

import type Phaser from 'phaser';
import { Rng } from '../core/rng';

export const TILE = 16;
export const TILES = { dry: 0, bloom: 12, river: 18, rock: 20, gate: 23, sea: 24, spring: 26, count: 27 };
/** Arte provisional del prototipo, dibujado por código. El definitivo llega en la Fase 2. */
const DRY = [['#c9a46a', '#b98f56', '#dcbd86'], ['#8d7f78', '#7a6c67', '#a3958c'], ['#d9cdb8', '#c4b69f', '#efe6d4']];
const ROCK = ['#6d5844', '#4d4550', '#6d5844'];

export function makeTextures(scene: Phaser.Scene) {
  const rng = new Rng(11), pad = TILE + 2;
  // Cada pieza lleva 1 px repetido alrededor para que no asomen costuras al escalar.
  const src = document.createElement('canvas'); src.width = TILES.count * TILE; src.height = TILE;
  const g = src.getContext('2d')!;
  const px = (t: number, x: number, y: number, c: string, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(t * TILE + x, y, w, h); };
  const specks = (t: number, n: number, colors: string[]) => { for (let k = 0; k < n; k++) px(t, 1 + rng.int(14), 1 + rng.int(14), colors[rng.int(colors.length)]); };
  for (let r = 0; r < 3; r++) for (let v = 0; v < 4; v++) {
    const t = TILES.dry + r * 4 + v; px(t, 0, 0, DRY[r][0], 16, 16); specks(t, 7, [DRY[r][1], DRY[r][2]]);
    if (v === 1) { px(t, 4, 6, DRY[r][1], 4, 1); px(t, 7, 7, DRY[r][1], 1, 4); px(t, 8, 10, DRY[r][1], 4, 1); }
    if (v === 2) { px(t, 9, 8, DRY[r][1], 3, 2); px(t, 9, 7, DRY[r][2], 2, 1); }
  }
  for (let v = 0; v < 6; v++) {
    const t = TILES.bloom + v; px(t, 0, 0, '#58a84a', 16, 16); specks(t, 10, ['#6cbd55', '#469141', '#7fcf62']);
    if (v > 2) { const c = ['#ffd45e', '#ff8fb0', '#f6f1de'][v - 3], x = 4 + rng.int(7), y = 4 + rng.int(7); px(t, x - 1, y, c, 3, 1); px(t, x, y - 1, c, 1, 3); px(t, x, y, '#e08a2c'); }
  }
  for (let v = 0; v < 2; v++) {
    px(TILES.river + v, 0, 0, '#2f9fd0', 16, 16); px(TILES.river + v, 2 + v * 5, 4 + v * 5, '#8fe3f5', 5, 1); px(TILES.river + v, 9 - v * 6, 11 - v * 7, '#5cc3e6', 4, 1);
    px(TILES.sea + v, 0, 0, '#1d5f86', 16, 16); px(TILES.sea + v, 1 + v * 6, 5 + v * 4, '#3984a8', 7, 1);
  }
  for (let v = 0; v < 3; v++) { const t = TILES.rock + v; px(t, 0, 0, ROCK[v], 16, 16); px(t, 0, 12, '#33291f', 16, 4); px(t, 2, 2, '#94795d', 6, 3); px(t, 9, 6, '#83694f', 5, 3); }
  px(TILES.gate, 0, 0, '#7a4a2a', 16, 16); for (let k = 0; k < 4; k++) { px(TILES.gate, k * 4, 0, '#a86c3c', 3, 16); } px(TILES.gate, 0, 6, '#ffd45e', 16, 2);
  px(TILES.spring, 0, 0, '#8fe3f5', 16, 16); specks(TILES.spring, 12, ['#ffffff', '#c9f4fb']);

  const out = document.createElement('canvas'); out.width = TILES.count * pad; out.height = pad;
  const o = out.getContext('2d')!; o.imageSmoothingEnabled = false;
  for (let t = 0; t < TILES.count; t++) {
    for (const [dx, dy] of [[0, 1], [2, 1], [1, 0], [1, 2], [1, 1]]) o.drawImage(src, t * TILE, 0, TILE, TILE, t * pad + dx, dy, TILE, TILE);
  }
  scene.textures.addCanvas('tiles', out);

  const sprite = (key: string, rows: string[], pal: Record<string, string>) => {
    const c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length;
    const q = c.getContext('2d')!;
    rows.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) { q.fillStyle = pal[ch]; q.fillRect(x, y, 1, 1); } }));
    scene.textures.addCanvas(key, c);
  };
  sprite('hero', ['......oo......', '.....owbo.....', '.....obbo.....', '....owbbbo....', '...owbbbbbo...', '..owbbbbbbbo..', '..obbbbbbbbo..', '.obbkbbbbkbbo.', '.obbkbbbbkbbo.', '.obbbbbbbbbbo.', '.obpbbkkbbpbo.', '..obbbbbbbbo..', '...odddddddo..', '....oooooo....'], { o: '#0c2530', b: '#5fd4ee', w: '#ffffff', d: '#2f9fd0', k: '#0c2530', p: '#ff9fb8' });
  sprite('wanderer', ['....oooooo....', '...osssssso...', '..osslssssso..', '.ossssssslsso.', '.oswwsssswwso.', '.oswksssswkso.', '.osssssssssso.', '.ossskkkkssso.', '.osssssssssso.', '..osdsssdsso..', '..odo.oo.odo..', '...o......o...'], { o: '#3b2413', s: '#d9853b', l: '#f2b266', d: '#a85c22', w: '#fff3d6', k: '#3b2413' });
  sprite('hunter', ['.o..........o.', '.ro........or.', '.oro.oooo.oro.', '..orrrrrrrro..', '..orrrrrrrro..', '.oryyrrrryyro.', '.orrykrrkyrro.', '.orrrrrrrrrro.', '..orwkwwkwro..', '..orrkwwkrro..', '...orrrrrro...', '....oo..oo....'], { o: '#2b0f1c', r: '#d1344f', y: '#ffe07a', k: '#2b0f1c', w: '#ffffff' });
  sprite('drier', ['.....oooo.....', '...oovvvvoo...', '..ovvvvvvvvo..', '.ovvwwvvwwvvo.', '.ovvwkvvwkvvo.', '.ovvvvvvvvvvo.', '.ovvvokkovvvo.', '.ovvokkkkovvo.', '.ovvvokkovvvo.', '..ovvvvvvvvo..', '..ov.ovvo.vo..', '..o...oo...o..'], { o: '#1f1233', v: '#8b5bd1', w: '#ffffff', k: '#1f1233' });
  sprite('petal', ['.x.', 'xxx', '.x.'], { x: '#ffffff' });
}

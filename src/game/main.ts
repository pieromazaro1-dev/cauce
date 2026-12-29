import Phaser from 'phaser';
import { GameScene } from './scene';
import { bindInput } from './input';
import { unlock } from './sfx';
import { chooseByKey } from './ui';

const box = document.getElementById('game')!;
// Más de 2 píxeles por punto no se nota en pixel art y cuesta fluidez en móviles modestos.
const dpr = () => Math.min(2, window.devicePixelRatio || 1);
const size = () => ({ width: Math.ceil(innerWidth * dpr()), height: Math.ceil(innerHeight * dpr()) });

const scene = new GameScene();
const game = new Phaser.Game({
  type: Phaser.AUTO, parent: box, backgroundColor: '#1d5f86', pixelArt: true, banner: false,
  audio: { noAudio: true }, input: { mouse: false, touch: false, keyboard: false },
  scale: { mode: Phaser.Scale.NONE, zoom: 1 / dpr(), ...size() }, scene,
});
addEventListener('resize', () => { const s = size(); game.scale.setZoom(1 / dpr()); game.scale.resize(s.width, s.height); });
bindInput(box, unlock);
document.getElementById('pause')!.onclick = () => { unlock(); scene.togglePause(); };
addEventListener('keydown', e => {
  if (e.code === 'Escape' || e.code === 'KeyP') scene.togglePause();
  if (/^Digit[123]$/.test(e.code)) chooseByKey(Number(e.code[5]) - 1);
});
document.addEventListener('visibilitychange', () => { if (document.hidden) scene.togglePause(true); });
if (new URLSearchParams(location.search).has('test')) Object.assign(window, { cauce: { game, scene } });

// Prueba el APK en el teléfono conectado: abre, juega, botón Atrás, segundo plano y guardado.
// Uso: node herramientas/probar-apk.mjs   (necesita adb y el APK instalado)
import { execFileSync } from 'node:child_process'; import fs from 'node:fs';
const ID = 'com.valdehondo.juego', OUT = 'prueba-apk/'; fs.mkdirSync(OUT, { recursive: true });
const adb = (...a) => execFileSync('adb', a, { maxBuffer: 1 << 27 }), sh = (...a) => adb('shell', ...a).toString().trim(), wait = ms => new Promise(r => setTimeout(r, ms));
let n = 0; const shot = name => fs.writeFileSync(`${OUT}${++n}-${name}.png`, adb('exec-out', 'screencap', '-p')), errors = [];
let ws, id = 0; const calls = new Map();
async function attach() {
  const pid = sh('pidof', ID); adb('forward', 'tcp:9333', `localabstract:webview_devtools_remote_${pid}`);
  const page = (await (await fetch('http://localhost:9333/json')).json()).find(p => p.type === 'page'); ws?.close(); ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('sin conexión')); setTimeout(() => no(new Error('sin conexión')), 8000); });
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { calls.get(d.id)?.(d); calls.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text); else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(d.params.args.map(a => a.value ?? a.description).join(' ')); };
  await cdp('Runtime.enable');
}
const cdp = (method, params = {}) => new Promise((ok, no) => { const k = ++id, t = setTimeout(() => { calls.delete(k); no(new Error('Sin respuesta: ' + method)); }, 40000); calls.set(k, d => { clearTimeout(t); ok(d); }); ws.send(JSON.stringify({ id: k, method, params })); });
const js = async e => { const r = (await cdp('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result; if (r.exceptionDetails) throw new Error(e + ' → ' + (r.exceptionDetails.exception?.description ?? '')); return r.result.value; };
async function until(what, e, ms = 60000) { for (const t = Date.now(); Date.now() - t < ms; await wait(500)) { try { if (await js(e)) return console.log('bien ·', what); } catch { /* aún cargando, o la página cambió: se vuelve a conectar */ if (ws.readyState !== 1) await attach().catch(() => {}); } } throw new Error('No llegó: ' + what); }
// La página empieza por debajo de la cámara: lo que falta de alto está arriba.
const high = +/(\d+)\s*$/.exec(sh('wm', 'size'))[1];
/** Toca de verdad la pantalla, no el botón por código. */
async function touch(sel) { const [x, y] = await js(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(),d=devicePixelRatio;return[(r.x+r.width/2)*d,(r.y+r.height/2)*d+(${high}-innerHeight*d)]})()`); sh('input', 'tap', String(Math.round(x)), String(Math.round(y))); }
/** Toca hasta que pase lo esperado. Sin tarjeta gráfica, un fotograma puede tardar segundos y Android cancela el toque: se cuenta y se dice. */
async function tap(sel, done) {
  await js(`(()=>{if(window.__dedo)return;window.__dedo=[];let q=performance.now();window.__cuadro=0;(function f(){const n=performance.now();__cuadro=Math.max(__cuadro,n-q);q=n;requestAnimationFrame(f)})();for(const t of['pointerdown','pointerup','pointercancel','contextmenu','click'])addEventListener(t,e=>__dedo.push(t+'@'+(e.target.dataset?.e??e.target.id??e.target.tagName)+':'+Math.round(e.timeStamp)+'/'+Math.round(performance.now())),true)})()`);
  for (let k = 1; k <= 6; k++) { await touch(sel); for (let j = 0; j < 12; j++) { await wait(500); try { if (await js(done)) { console.log(`(${k} toques: ${await js('__dedo.join(" ")')} · peor fotograma ${await js('Math.round(__cuadro)')} ms)`); return; } } catch { /* cargando */ } } }
  throw new Error(`Tocar ${sel} no hace nada: ${await js('__dedo.join(" ")')} · peor fotograma ${await js('Math.round(__cuadro)')} ms`);
}
const back = () => sh('input', 'keyevent', '4'), front = () => sh('dumpsys', 'window').includes(`mCurrentFocus=Window{`) && /mCurrentFocus=.*com\.valdehondo\.juego/.test(sh('dumpsys', 'window'));
async function open() { sh('am', 'start', '-W', '-n', `${ID}/.MainActivity`); for (let k = 0; k < 40; k++) { try { await attach(); return; } catch { await wait(1000); } } throw new Error('La app no abre'); }

process.on('uncaughtException', e => { console.error('FALLO ·', e.message); if (errors.length) console.error(errors.join('\n')); try { shot('fallo'); fs.writeFileSync(OUT + 'registro.txt', adb('logcat', '-d', '-t', '4000')); } catch { /* sin teléfono */ } process.exit(1); });
console.log('abriendo'); await open(); console.log('conectado'); await until('portada', `!!document.querySelector('[data-e=play]')`, 120000); await until('fin de la carga', `!document.querySelector('#boot')`); await wait(500); shot('portada');
console.log(await js(`JSON.stringify({app:Capacitor.isNativePlatform(),ancho:innerWidth,alto:innerHeight,dpr:devicePixelRatio,navegador:navigator.userAgent.match(/Chrome.[0-9]+/)[0],graficos:document.createElement('canvas').getContext('webgl2')?'webgl2':'no'})`));
const gone = `!document.querySelector('[data-e=play]')`; await tap('[data-e=play]', gone); console.log('bien · tocar Jugar'); await until('sonido en marcha tras tocar', `__vhSound.nowPlaying().state==='running'`); await wait(2500); shot('empezar');
// Partida ya empezada, para llegar a la aldea sin repetir el prólogo.
await js(`(()=>{const p=__vh.p;p.hero={cls:'warrior',sex:'f',name:'',style:0,skin:1,hair:3,cloth:0,hat:false};p.level=10;p.runs=4;p.bank=321;Object.assign(p.flags,{intro:1,world:1,bossKills:2,bossSeen:1,tipDodge:1,metFerran:1,gate:1,gateForest:1,gateRuins:1,gate2:1,news:99});localStorage.setItem('valdehondo.partida',JSON.stringify(p));location.reload()})()`).catch(() => {});
await wait(3000); await attach(); await until('portada otra vez', `!!document.querySelector('[data-e=play]')&&!!window.__vh`, 90000); await until('fin de la carga', `!document.querySelector('#boot')`); await tap('[data-e=play]', gone); await until('aldea', `!!document.querySelector('.vil')`); await wait(2500);
for (let k = 0; k < 6 && await js(`!!document.querySelector('[data-skip]')`); k++) { back(); await wait(700); } await until('Atrás cierra los diálogos', `!document.querySelector('#modal').children.length`, 8000); shot('aldea');
back(); await until('Atrás abre Pausa', `!!document.querySelector('[data-vol=music]')`, 8000); shot('pausa'); back(); await until('Atrás cierra Pausa', `!document.querySelector('[data-vol=music]')`, 8000);
await js(`void __vh.go({seed:5,depth:1,type:'combat',hp:100,coins:0,iron:0,items:[],boons:[],keys:0,names:[],secretAt:9,secretDone:true,spared:false,kills:0,next:['elite','shrine'],danger:0,foes:4,zone:'crypt'})`); await until('sala de combate', `__vh.room.type==='combat'&&!__vh.busy&&!document.querySelector('#veil.on')`); await wait(4000); shot('combate');
sh('input', 'keyevent', '3'); await until('al salir, el juego se calla', `__vhSound.nowPlaying().state==='suspended'`, 45000); if (front()) throw new Error('No pasó a segundo plano'); sh('am', 'start', '-n', `${ID}/.MainActivity`); await wait(2500); await until('al volver, la partida está en pausa', `!!document.querySelector('[data-vol=music]')`, 20000); await until('y el sonido regresa', `__vhSound.nowPlaying().state==='running'`, 20000);
sh('am', 'force-stop', ID); await wait(1500); await open(); await until('portada tras cerrar', `!!document.querySelector('[data-e=play]')&&!!window.__vh`, 90000); if (await js('__vh.p.bank') !== 321) throw new Error('No guardó la partida'); console.log('bien · la partida sigue tras cerrar la app');
await until('fin de la carga', `!document.querySelector('#boot')`); await wait(1000); back(); for (let k = 0; k < 60 && front(); k++) await wait(1000); if (front()) throw new Error('Atrás en la portada no deja la app'); console.log('bien · Atrás en la portada deja la app'); if (!sh('pidof', ID)) throw new Error('La app se cerró');
const crash = sh('logcat', '-d', '-b', 'crash'); fs.writeFileSync(OUT + 'registro.txt', sh('logcat', '-d', '-t', '3000')); if (crash.includes(ID)) throw new Error('Cierre inesperado:\n' + crash.slice(0, 2000)); if (errors.length) throw new Error('Errores en la página:\n' + errors.join('\n')); console.log('Todo bien, sin errores.'); process.exit(0);

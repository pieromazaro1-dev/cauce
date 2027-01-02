# Página para escuchar y elegir pasos y esquiva: python pagina-sonido.py <carpeta de escucha.mjs> <salida.html>. Lleva el audio dentro.
import sys, wave, array, base64, json, os
src, out = sys.argv[1:3]
def clip(n):
    w = wave.open(f'{src}/{n}.wav'); a = array.array('h', w.readframes(w.getnframes())); N = 150; k = len(a) // N
    return dict(p=[round(max(abs(x) for x in a[i * k:(i + 1) * k]) / 32768, 2) for i in range(N)], s=round(len(a) / 44100, 1), d=base64.b64encode(open(f'{src}/{n}.mp3', 'rb').read()).decode())
clips = {f[:-4]: clip(f[:-4]) for f in sorted(os.listdir(src)) if f.endswith('.wav')}
html = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pagina-sonido.html'), encoding='utf-8').read()
open(out, 'w', encoding='utf-8', newline='\n').write(html.replace('/*CLIPS*/{}', json.dumps(clips, separators=(',', ':'))))
print(len(clips), 'grabaciones', os.path.getsize(out) // 1024, 'KB')

# Monta src/audio/pasos.mp3 con pisadas y roces CC0 ya descargados: python pasos.py <carpeta fantozzi/ogg> <carpeta kenney/OGG> <salida.mp3>
# Cada toma se recorta al golpe, se iguala de fuerza y se separa de la siguiente con silencio. El orden es el de BANK en src/audio/pasos.ts.
import subprocess, sys, array, math
fan, ken, out = sys.argv[1:4]; R = 44100
BANK = [('body', 0.17, [f'{ken}/footstep{n}.ogg' for n in ('00', '01', '05', '06', '07', '08')]), ('stone', 0.24, [f'{fan}/Fantozzi-Stone{n}.ogg' for n in ('L1', 'R1', 'L2', 'R2', 'L3', 'R3')]), ('sand', 0.25, [f'{fan}/Fantozzi-Sand{n}.ogg' for n in ('L1', 'R1', 'L2', 'R2', 'L3', 'R3')]),
        ('cloth', 0.26, [f'{ken}/cloth{n}.ogg' for n in (2, 3)]), ('leather', 0.2, [f'{ken}/dropLeather.ogg', f'{ken}/handleSmallLeather.ogg']), ('mail', 0.18, [f'{ken}/metalLatch.ogg', f'{ken}/beltHandle1.ogg'])]
def load(f):
    a = array.array('h'); a.frombytes(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(R), '-f', 's16le', '-'], capture_output=True, check=True).stdout); return [x / 32768 for x in a]
def cut(a, length):
    top = max(map(abs, a)); i = next(k for k, x in enumerate(a) if abs(x) > top * 0.1); i = max(0, i - 60); n = min(int(length * R), len(a) - i); s = a[i:i + n]; w = int(0.04 * R)
    loud = max(math.sqrt(sum(x * x for x in s[k:k + w]) / w) for k in range(0, max(1, len(s) - w), w // 4)); g = min(0.26 / loud, 0.95 / max(map(abs, s))); up = 44; down = int(0.06 * R)
    return [x * g * min(1, k / up) * min(1, (len(s) - k) / down) ** 1.5 for k, x in enumerate(s)]
all_ = [0.0] * int(0.1 * R)
for name, length, files in BANK:
    for f in files: all_ += cut(load(f), length) + [0.0] * int(0.13 * R)
raw = array.array('h', [int(max(-1, min(1, x)) * 32767) for x in all_]).tobytes()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(R), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-q:a', '4', '-map_metadata', '-1', out], input=raw, check=True); print(len(all_) / R, 's')

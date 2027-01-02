"""Recorta Alegreya (licencia OFL) a lo que escribe el juego: src/ui/fuente/alegreya.woff.
Uso: pip install fonttools==4.60.1 && python herramientas/letras.py <Alegreya[wght].ttf de github.com/google/fonts>
"""
import sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
LETTERS = ''.join(map(chr, range(32, 127))) + 'áéíóúüñÁÉÍÓÚÜÑ¿¡«»·–—…’‘“”ºª×€'
f = instantiateVariableFont(TTFont(sys.argv[1]), {'wght': (500, 700)})
o = subset.Options(); o.layout_features = ['kern', 'liga', 'lnum', 'mark', 'ccmp', 'locl']; o.hinting = False; o.flavor = 'woff'; o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
s = subset.Subsetter(o); s.populate(text=LETTERS); s.subset(f); f.flavor = 'woff'; f.save('src/ui/fuente/alegreya.woff')

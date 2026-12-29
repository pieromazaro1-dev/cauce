# Licencias y recursos

**Licencia del proyecto: pendiente de mi decisión.** No hay archivo `LICENSE`. Mientras no se elija, nadie tiene permiso para reutilizar el código.

## Lo que va dentro del juego
| Recurso | Versión | Fuente oficial | Licencia | Uso comercial |
|---|---|---|---|---|
| Three.js | 0.188.0 | https://github.com/mrdoob/three.js | MIT | Sí, conservando su aviso |
| KayKit Adventurers | 1.0 (672074b) | https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0 | CC0 1.0 | Sí |
| KayKit Skeletons | 1.0 (15b62b9) | https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0 | CC0 1.0 | Sí |
| KayKit Dungeon Remastered | 1.0 (b0ca9bd) | https://github.com/KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0 | CC0 1.0 | Sí |
| KayKit Medieval Hexagon | 1.0 (84fa4e9) | https://github.com/KayKit-Game-Assets/KayKit-Medieval-Hexagon-Pack-1.0 | CC0 1.0 | Sí |
| Fuentes | Las del dispositivo (Georgia, system-ui) | — | No se distribuye ninguna | Sí |
| Emojis | Los del dispositivo | — | No se distribuye ninguno | Sí en el juego; ver dudas |
| Sonido y música | Propios | `src/ui/audio.ts` | Del proyecto | Sí |
| Iconos de botones, texturas de agua y brillo | Propios, por código | `src/ui/ui.ts`, `src/view/` | Del proyecto | Sí |

El texto de licencia de los cuatro paquetes KayKit se leyó en su repositorio el 2026-12-29: CC0, uso comercial permitido.

## Solo para desarrollar (no van en el juego)
| Herramienta | Versión | Fuente oficial | Licencia | Uso comercial |
|---|---|---|---|---|
| TypeScript | 7.1.2 | https://github.com/microsoft/TypeScript | Apache-2.0 | Sí |
| Vite | 8.4.6 | https://github.com/vitejs/vite | MIT | Sí |
| Vitest | 5.1.2 | https://github.com/vitest-dev/vitest | MIT | Sí |
| Playwright Test | 1.66.1 | https://github.com/microsoft/playwright | Apache-2.0 | Sí |
| glTF Transform (core, extensions, functions) | 4.5.1 | https://github.com/donmccurdy/glTF-Transform | MIT | Sí |
| @types/three | 0.188.0 | https://github.com/DefinitelyTyped/DefinitelyTyped | MIT | Sí |
| actions/checkout | v7 | https://github.com/actions/checkout | MIT | Sí |
| actions/setup-node | v7 | https://github.com/actions/setup-node | MIT | Sí |

Dependencias indirectas (`package-lock.json`): MIT, Apache-2.0, ISC, BSD-3-Clause, 0BSD, MPL-2.0 (lightningcss) y LGPL-3.0 (libvips, dentro de sharp). Las dos últimas obligan solo si se distribuyen, y aquí no se distribuyen.

## Dudoso o pendiente
| Asunto | Qué falta |
|---|---|
| **Aviso de Three.js** | El juego publicado no lo muestra. MIT exige incluirlo. El texto está abajo; falta llevarlo al juego |
| Nombre «Valdehondo» | No se ha buscado en registros de marcas |
| Emojis en capturas o material de tienda | El dibujo pertenece a cada fabricante. Conviene usar iconos propios antes de publicar en tiendas |
| Licencia del proyecto | Pendiente de mi decisión |

## Inventario de assets
| Ruta | Tipo | Tamaño | Origen |
|---|---|---|---|
| `public/modelos/aldea.glb` | Figura 3D | 1.667 kB | KayKit Medieval Hexagon |
| `public/modelos/animaciones.glb` | Animaciones | 502 kB | KayKit Adventurers |
| `public/modelos/armas.glb` | Figura 3D | 342 kB | KayKit Adventurers (y Skeletons) |
| `public/modelos/Barbarian.glb` | Figura 3D | 242 kB | KayKit Adventurers |
| `public/modelos/Knight.glb` | Figura 3D | 271 kB | KayKit Adventurers |
| `public/modelos/Mage.glb` | Figura 3D | 224 kB | KayKit Adventurers |
| `public/modelos/mazmorra.glb` | Figura 3D | 1.091 kB | KayKit Dungeon Remastered |
| `public/modelos/Rogue.glb` | Figura 3D | 241 kB | KayKit Adventurers |
| `public/modelos/Rogue_Hooded.glb` | Figura 3D | 229 kB | KayKit Adventurers |
| `public/modelos/Skeleton_Mage.glb` | Figura 3D | 188 kB | KayKit Skeletons |
| `public/modelos/Skeleton_Minion.glb` | Figura 3D | 222 kB | KayKit Skeletons |
| `public/modelos/Skeleton_Rogue.glb` | Figura 3D | 228 kB | KayKit Skeletons |
| `public/modelos/Skeleton_Warrior.glb` | Figura 3D | 257 kB | KayKit Skeletons |
| `public/modelos/LICENCIAS.txt` | Texto | 0,3 kB | Propio |
| `docs/modelos/` | Copia idéntica de la carpeta anterior | 5.704 kB | KayKit |
| `docs/capturas/02-guerrero-masculino.png` | Imagen | 61 kB | Captura propia |
| `docs/capturas/08-habilidades.png` | Imagen | 474 kB | Captura propia |
| `docs/capturas/09-equipo.png` | Imagen | 216 kB | Captura propia |
| `docs/capturas/10-mapa.png` | Imagen | 1.143 kB | Captura propia |
| `docs/capturas/11-combate.png` | Imagen | 487 kB | Captura propia |
| `docs/capturas/12-zona-o-nivel.png` | Imagen | 599 kB | Captura propia |
| `docs/capturas/13-movil-vertical.png` | Imagen | 610 kB | Captura propia |
| `docs/capturas/14-movil-horizontal.png` | Imagen | 873 kB | Captura propia |
| `docs/capturas/15-jefe-atajo-de-prueba.png` | Imagen | 535 kB | Captura propia |
| `docs/capturas/16-regreso.png` | Imagen | 270 kB | Captura propia |
| `docs/capturas/17-guardado.png` | Imagen | 575 kB | Captura propia |
| `docs/capturas/18-ajustes.png` | Imagen | 444 kB | Captura propia |
| `docs/capturas/19-ingles.png` | Imagen | 445 kB | Captura propia |
| `docs/capturas/20-rio-y-montanas.png` | Imagen | 502 kB | Captura propia |
| `docs/capturas/21-rio-y-playa.png` | Imagen | 509 kB | Captura propia |
| `muestra/1-titulo.png` | Imagen | 210 kB | Captura propia |
| `muestra/2-aldea.png` | Imagen | 222 kB | Captura propia |
| `muestra/3-conversacion.png` | Imagen | 217 kB | Captura propia |
| `muestra/4-heroe.png` | Imagen | 80 kB | Captura propia |
| `muestra/5-equipo.png` | Imagen | 90 kB | Captura propia |
| `muestra/6-combate.png` | Imagen | 205 kB | Captura propia |
| `muestra/7-favores.png` | Imagen | 95 kB | Captura propia |
| `muestra/gameplay.mp4` | Vídeo | 3.701 kB | Captura propia |

Sonidos: ningún archivo. Fuentes: ningún archivo.

## Herramientas y plugins
Calificación = estrellas en GitHub el 2026-12-29. No hay un repositorio oficial de Claude con calificación para estas herramientas.

### Ya instalados
| Herramienta | Link | Calificación |
|---|---|---|
| Three.js | https://github.com/mrdoob/three.js | 123.346 |
| TypeScript | https://github.com/microsoft/TypeScript | 112.267 |
| Playwright | https://github.com/microsoft/playwright | 103.815 |
| Vite | https://github.com/vitejs/vite | 85.124 |
| @types/three (DefinitelyTyped) | https://github.com/DefinitelyTyped/DefinitelyTyped | 51.546 |
| Vitest | https://github.com/vitest-dev/vitest | 17.702 |
| glTF Transform | https://github.com/donmccurdy/glTF-Transform | 2.254 |

### Necesito tu aprobación
Ninguno por ahora.

### Debes instalarlo tú
| Herramienta | Cuándo | Link | Calificación |
|---|---|---|---|
| Android Studio | Más adelante, para la versión Android; ahora no | https://developer.android.com/studio | No está en GitHub |

## Aviso de Three.js
```text
The MIT License

Copyright © 2010-2026 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

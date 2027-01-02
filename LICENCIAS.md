# Licencias y recursos

**Licencia del proyecto: todos los derechos reservados**, por decisión del dueño (2026-12-30). Texto en [LICENSE](LICENSE). No afecta a los componentes de terceros de esta página, que conservan la suya.

## Lo que va dentro del juego
| Recurso | Versión | Fuente oficial | Licencia | Uso comercial |
|---|---|---|---|---|
| Three.js | 0.188.0 | https://github.com/mrdoob/three.js | MIT | Sí, conservando su aviso |
| meshoptimizer (descompresor incluido en Three.js) | El de Three.js 0.188.0 | https://github.com/zeux/meshoptimizer | MIT | Sí, conservando su aviso |
| Capacitor (core, android, app, filesystem, share) | 9.2.1 / 9.0.x | https://github.com/ionic-team/capacitor | MIT | Sí, conservando su aviso. Solo va en la app |
| Firebase JS SDK (con idb, ISC) | 13.5.1 | https://github.com/firebase/firebase-js-sdk | Apache-2.0 | Sí, conservando su aviso |
| Iconos del juego (`src/ui/fuente/iconos.woff`) | — | Hechos para este juego con `herramientas/iconos.py` | Propios | Sí |
| Letra de los títulos (`src/ui/fuente/alegreya.woff`), recortada con `herramientas/letras.py` | La de Google Fonts a 2027-01-01 | https://github.com/google/fonts/tree/main/ofl/alegreya | SIL Open Font License 1.1 | Sí, con su licencia dentro |
| KayKit Adventurers | 1.0 (672074b) | https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0 | CC0 1.0 | Sí |
| KayKit Skeletons | 1.0 (15b62b9) | https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0 | CC0 1.0 | Sí |
| KayKit Dungeon Remastered | 1.0 (b0ca9bd) | https://github.com/KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0 | CC0 1.0 | Sí |
| KayKit Medieval Hexagon | 1.0 (84fa4e9) | https://github.com/KayKit-Game-Assets/KayKit-Medieval-Hexagon-Pack-1.0 | CC0 1.0 | Sí |
| Fuentes | Las del dispositivo (Georgia, system-ui) | — | No se distribuye ninguna | Sí |
| Emojis | Los del dispositivo | — | No se distribuye ninguno | Sí en el juego; ver dudas |
| Pasos en el agua (`src/audio/agua.mp3`), recortados | «Wading in Shallow Water», de ryansitz | https://freesound.org/people/ryansitz/sounds/342932/ | CC0 1.0, leída en su página el 2027-01-01 | Sí |
| Pisadas de piedra y de arena (`src/audio/pasos.mp3`), recortadas e igualadas de volumen | «Fantozzi's Footsteps (Grass/Sand & Stone)», de Fantozzi | https://opengameart.org/content/fantozzis-footsteps-grasssand-stone | CC0 1.0, leída en su página el 2027-01-01 | Sí |
| Golpe de la bota, tela, cuero y metal (`src/audio/pasos.mp3`), recortados e igualados de volumen | «50 RPG sound effects», de Kenney | https://opengameart.org/content/50-rpg-sound-effects | CC0 1.0, leída en su página y en su `license.txt` el 2027-01-01 | Sí |
| Resto del sonido y la música | Propios, por código | `src/audio/` | Del proyecto | Sí |
| Icono y portada | Propios | `tienda/`, `public/icono.svg` | Del proyecto | Sí |
| Capturas de tienda | Del propio juego; enseñan figuras de KayKit y emojis del sistema | `tienda/capturas/` | Del proyecto; figuras CC0 | Sí; para los emojis, ver dudas |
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
| meshoptimizer | 1.3.0 | https://github.com/zeux/meshoptimizer | MIT | Sí |
| @types/three | 0.188.0 | https://github.com/DefinitelyTyped/DefinitelyTyped | MIT | Sí |
| actions/checkout | v7 | https://github.com/actions/checkout | MIT | Sí |
| actions/setup-node | v7 | https://github.com/actions/setup-node | MIT | Sí |

Dependencias indirectas (`package-lock.json`): MIT, Apache-2.0, ISC, BSD-3-Clause, 0BSD, MPL-2.0 (lightningcss) y LGPL-3.0 (libvips, dentro de sharp). Los avisos MIT de lo que va dentro se publican con el juego: Pausa → Licencias, archivo `public/LICENCIAS-TERCEROS.txt`.

MPL y LGPL obligan solo si se distribuyen, y aquí no se distribuyen.

Revisado el 2026-12-29: las versiones de las tablas coinciden con `package.json`. Las criaturas, los decorados del Bosque y las Ruinas, los materiales y la luz están hechos por código.

## Dudoso o pendiente
| Asunto | Qué falta |
|---|---|
| Nombre «Valdehondo» | Ninguna coincidencia exacta en Steam, App Store, itch.io ni en los primeros resultados de Google Play (2026-12-30). Falta consultar los registros de marcas: [TMview](https://www.tmdn.org/tmview/) y [OMPI](https://branddb.wipo.int/). No es un consejo legal |

## Inventario de assets
| Ruta | Tipo | Tamaño | Origen |
|---|---|---|---|
| `public/modelos/aldea.glb` | Figura 3D | 872 kB | KayKit Medieval Hexagon |
| `public/modelos/animaciones.glb` | Animaciones | 494 kB | KayKit Adventurers |
| `public/modelos/armas.glb` | Figura 3D | 289 kB | KayKit Adventurers (y Skeletons) |
| `public/modelos/Barbarian.glb` | Figura 3D | 176 kB | KayKit Adventurers |
| `public/modelos/Knight.glb` | Figura 3D | 199 kB | KayKit Adventurers |
| `public/modelos/Mage.glb` | Figura 3D | 158 kB | KayKit Adventurers |
| `public/modelos/mazmorra.glb` | Figura 3D | 702 kB | KayKit Dungeon Remastered |
| `public/modelos/minas.glb` | Figura 3D | 106 kB | KayKit Dungeon Remastered |
| `public/modelos/Rogue.glb` | Figura 3D | 172 kB | KayKit Adventurers |
| `public/modelos/Rogue_Hooded.glb` | Figura 3D | 166 kB | KayKit Adventurers |
| `public/modelos/Skeleton_Mage.glb` | Figura 3D | 132 kB | KayKit Skeletons |
| `public/modelos/Skeleton_Minion.glb` | Figura 3D | 150 kB | KayKit Skeletons |
| `public/modelos/Skeleton_Rogue.glb` | Figura 3D | 159 kB | KayKit Skeletons |
| `public/modelos/Skeleton_Warrior.glb` | Figura 3D | 176 kB | KayKit Skeletons |
| `public/modelos/LICENCIAS.txt` | Texto | 0,3 kB | Propio |
| `docs/modelos/` | Copia idéntica de la carpeta anterior | 3.960 kB | KayKit |
| `docs/v1/modelos/` | Figuras de la primera muestra, menos comprimidas | 5.704 kB | KayKit |
| `docs/capturas/01-creacion-personaje.png` | Imagen | 478 kB | Captura propia |
| `docs/capturas/02-guerrero-masculino.png` | Imagen | 503 kB | Captura propia |
| `docs/capturas/03-guerrero-femenino.png` | Imagen | 494 kB | Captura propia |
| `docs/capturas/04-mago-masculino.png` | Imagen | 493 kB | Captura propia |
| `docs/capturas/05-mago-femenino.png` | Imagen | 482 kB | Captura propia |
| `docs/capturas/06-cazador-masculino.png` | Imagen | 496 kB | Captura propia |
| `docs/capturas/07-cazador-femenino.png` | Imagen | 482 kB | Captura propia |
| `docs/capturas/08-habilidades.png` | Imagen | 267 kB | Captura propia |
| `docs/capturas/09-equipo.png` | Imagen | 210 kB | Captura propia |
| `docs/capturas/10-mapa.png` | Imagen | 1.140 kB | Captura propia |
| `docs/capturas/11-combate.png` | Imagen | 632 kB | Captura propia |
| `docs/capturas/12-zona-o-nivel.png` | Imagen | 663 kB | Captura propia |
| `docs/capturas/13-movil-vertical.png` | Imagen | 608 kB | Captura propia |
| `docs/capturas/14-movil-horizontal.png` | Imagen | 766 kB | Captura propia |
| `docs/capturas/15-jefe-atajo-de-prueba.png` | Imagen | 592 kB | Captura propia |
| `docs/capturas/16-regreso.png` | Imagen | 270 kB | Captura propia |
| `docs/capturas/17-guardado.png` | Imagen | 573 kB | Captura propia |
| `docs/capturas/18-ajustes.png` | Imagen | 341 kB | Captura propia |
| `docs/capturas/19-ingles.png` | Imagen | 346 kB | Captura propia |
| `docs/capturas/21-rio-y-playa.png` | Imagen | 952 kB | Captura propia |
| `docs/capturas/22-heroe-antes-despues.png` | Imagen | 224 kB | Captura propia |
| `docs/capturas/23-siluetas.png` | Imagen | 780 kB | Captura propia |
| `docs/capturas/24-forja-apaisado.png` | Imagen | 373 kB | Captura propia |
| `docs/capturas/24-forja-movil.png` | Imagen | 424 kB | Captura propia |
| `docs/capturas/25-legendaria-apaisado.png` | Imagen | 356 kB | Captura propia |
| `docs/capturas/25-legendaria-movil.png` | Imagen | 318 kB | Captura propia |
| `docs/capturas/26-peligro-apaisado.png` | Imagen | 405 kB | Captura propia |
| `docs/capturas/26-peligro-movil.png` | Imagen | 276 kB | Captura propia |
| `docs/capturas/27-cripta-apaisado.png` | Imagen | 529 kB | Captura propia |
| `docs/capturas/27-cripta-movil.png` | Imagen | 556 kB | Captura propia |
| `docs/capturas/28-armaduras.png` | Imagen | 685 kB | Captura propia |
| `docs/capturas/29-enemigos-nuevos.png` | Imagen | 678 kB | Captura propia |
| `docs/capturas/30-campanera-movil.png` | Imagen | 553 kB | Captura propia |
| `docs/capturas/31-jefe-apaisado.png` | Imagen | 603 kB | Captura propia |
| `docs/capturas/32-bestiario-movil.png` | Imagen | 207 kB | Captura propia |
| `docs/capturas/33-peligro-reglas-movil.png` | Imagen | 284 kB | Captura propia |
| `docs/capturas/34-mapa-movil.png` | Imagen | 178 kB | Captura propia |
| `docs/capturas/35-minas-agua-movil.png` | Imagen | 245 kB | Captura propia |
| `docs/capturas/36-enemigos-minas-apaisado.png` | Imagen | 317 kB | Captura propia |
| `docs/capturas/37-capataz-apaisado.png` | Imagen | 357 kB | Captura propia |
| `docs/capturas/38-verja-apaisado.png` | Imagen | 512 kB | Captura propia |
| `docs/capturas/39-losas-movil.png` | Imagen | 316 kB | Captura propia |
| `docs/capturas/40-palacio-enemigos-movil.png` | Imagen | 348 kB | Captura propia |
| `docs/capturas/41-rey-movil.png` | Imagen | 373 kB | Captura propia |
| `docs/capturas/42-eleccion-final-movil.png` | Imagen | 208 kB | Captura propia |
| `docs/capturas/43-aldea-tras-final.png` | Imagen | 834 kB | Captura propia |
| `docs/capturas/44-encargos-movil.png` | Imagen | 134 kB | Captura propia |
| `docs/capturas/45-mapa-tres-zonas-movil.png` | Imagen | 163 kB | Captura propia |
| `docs/capturas/46-puesto-olmo-movil.png` | Imagen | 93 kB | Captura propia |
| `docs/capturas/47-tienda-comprar-movil.png` | Imagen | 56 kB | Captura propia |
| `docs/capturas/48-crear-equipo-movil.png` | Imagen | 60 kB | Captura propia |
| `docs/capturas/49-equipo-conjunto-movil.png` | Imagen | 73 kB | Captura propia |
| `docs/capturas/50-habilidades-movil.png` | Imagen | 63 kB | Captura propia |
| `docs/capturas/51-rutas-talentos-movil.png` | Imagen | 69 kB | Captura propia |
| `docs/capturas/52-tres-habilidades-apaisado.png` | Imagen | 109 kB | Captura propia |
| `docs/capturas/53-tres-habilidades-320.png` | Imagen | 81 kB | Captura propia |
| `docs/capturas/54-seis-conjuntos.png` | Imagen | 92 kB | Captura propia |
| `docs/capturas/55-aldea-por-reconstruir-movil.png` | Imagen | 235 kB | Captura propia |
| `docs/capturas/56-aldea-reconstruida-movil.png` | Imagen | 237 kB | Captura propia |
| `docs/capturas/57-mapa-cinco-zonas-movil.png` | Imagen | 98 kB | Captura propia |
| `docs/capturas/58-misiones-movil.png` | Imagen | 62 kB | Captura propia |
| `docs/capturas/59-botica-agata-movil.png` | Imagen | 117 kB | Captura propia |
| `docs/capturas/60-cripta-pinchos-movil.png` | Imagen | 204 kB | Captura propia |
| `docs/capturas/61-bosque-movil.png` | Imagen | 161 kB | Captura propia |
| `docs/capturas/62-madre-zarza-apaisado.png` | Imagen | 280 kB | Captura propia |
| `docs/capturas/63-ruinas-obelisco-movil.png` | Imagen | 161 kB | Captura propia |
| `docs/capturas/64-archivista-apaisado.png` | Imagen | 222 kB | Captura propia |
| `docs/capturas/65-iria-piedra-de-camino-movil.png` | Imagen | 168 kB | Captura propia |
| `docs/capturas/66-criaturas-nuevas.png` | Imagen | 254 kB | Captura propia |
| `docs/capturas/67-palacio-movil.png` | Imagen | 207 kB | Captura propia |
| `docs/capturas/68-auditoria-1-movimiento.jpg` | Imagen | 206 kB | Captura propia |
| `docs/capturas/69-auditoria-2-materiales.jpg` | Imagen | 118 kB | Captura propia |
| `docs/capturas/70-auditoria-3-reflejos.jpg` | Imagen | 123 kB | Captura propia |
| `docs/capturas/71-auditoria-4-luces.jpg` | Imagen | 145 kB | Captura propia |
| `docs/capturas/72-auditoria-5-aire.jpg` | Imagen | 104 kB | Captura propia |
| `docs/capturas/73-auditoria-6-color.jpg` | Imagen | 212 kB | Captura propia |
| `docs/capturas/74-capa1-movimiento.jpg` | Imagen | 387 kB | Captura propia |
| `docs/capturas/75-capa1-mapa-de-movimiento.jpg` | Imagen | 192 kB | Captura propia |
| `docs/capturas/76-capa2-materiales.jpg` | Imagen | 427 kB | Captura propia |
| `docs/capturas/77-capa3-reflejos.jpg` | Imagen | 432 kB | Captura propia |
| `docs/capturas/78-capa4-luces.jpg` | Imagen | 475 kB | Captura propia |
| `docs/capturas/79-capa5-volumen.jpg` | Imagen | 516 kB | Captura propia |
| `docs/capturas/80-capa6-color.jpg` | Imagen | 510 kB | Captura propia |
| `docs/capturas/81-las-seis-zonas-10s.mp4` | Vídeo | 853 kB | Captura propia |
| `docs/capturas/82-final-titulo.jpg` | Imagen | 92 kB | Captura propia |
| `docs/capturas/83-final-creacion.jpg` | Imagen | 152 kB | Captura propia |
| `docs/capturas/84-final-aldea.jpg` | Imagen | 209 kB | Captura propia |
| `docs/capturas/85-final-rio.jpg` | Imagen | 196 kB | Captura propia |
| `docs/capturas/86-final-cripta.jpg` | Imagen | 155 kB | Captura propia |
| `docs/capturas/87-final-bosque.jpg` | Imagen | 143 kB | Captura propia |
| `docs/capturas/88-final-ruinas.jpg` | Imagen | 181 kB | Captura propia |
| `docs/capturas/89-final-minas.jpg` | Imagen | 164 kB | Captura propia |
| `docs/capturas/90-final-palacio-jefe.jpg` | Imagen | 164 kB | Captura propia |
| `docs/capturas/91-final-apaisado-jefa.jpg` | Imagen | 181 kB | Captura propia |
| `docs/capturas/92-final-equipo.jpg` | Imagen | 123 kB | Captura propia |
| `docs/capturas/93-final-mapa.jpg` | Imagen | 64 kB | Captura propia |
| `muestra/1-titulo.png` | Imagen | 210 kB | Captura propia |
| `muestra/2-aldea.png` | Imagen | 222 kB | Captura propia |
| `muestra/3-conversacion.png` | Imagen | 217 kB | Captura propia |
| `muestra/4-heroe.png` | Imagen | 80 kB | Captura propia |
| `muestra/5-equipo.png` | Imagen | 90 kB | Captura propia |
| `muestra/6-combate.png` | Imagen | 205 kB | Captura propia |
| `muestra/7-favores.png` | Imagen | 95 kB | Captura propia |
| `muestra/clases.mp4` | Vídeo | 2.906 kB | Captura propia |
| `muestra/combate-a.png` | Imagen | 212 kB | Captura propia |
| `muestra/combate-b.png` | Imagen | 212 kB | Captura propia |
| `muestra/combate-c.png` | Imagen | 210 kB | Captura propia |
| `muestra/comparacion-modelos.png` | Imagen | 1.017 kB | Captura propia |
| `muestra/definitivas-y-talentos.png` | Imagen | 705 kB | Captura propia |
| `muestra/gameplay.mp4` | Vídeo | 3.701 kB | Captura propia |
| `muestra/personaje-a.png` | Imagen | 115 kB | Captura propia |
| `muestra/personaje-b.png` | Imagen | 119 kB | Captura propia |
| `muestra/personaje-c.png` | Imagen | 116 kB | Captura propia |

Sonidos dentro del juego: ningún archivo. Fuentes: ningún archivo.

## Audio: lista y origen
Sin muestras, grabaciones, bancos de sonido ni música generada por servicios externos. Las notas y los sonidos los escribió Claude como código para este proyecto.

| Pista | Tipo y lugar | Origen | Licencia |
|---|---|---|---|
| «El camino de vuelta» | Música, Aldea | Compuesta para este juego; `src/audio/score.ts` | Del proyecto |
| «Umbría» | Música, Bosque | Compuesta para este juego; `src/audio/score.ts` | Del proyecto |
| «Archivo de arena» | Música, Ruinas | Compuesta para este juego; `src/audio/score.ts` | Del proyecto |
| «Los sin nombre» | Música, Cripta | Compuesta para este juego; `src/audio/score.ts` | Del proyecto |
| «Quien golpea la roca» | Música, Minas | Compuesta para este juego; `src/audio/score.ts` | Del proyecto |
| «Vals de la deuda» | Música, Palacio | Compuesta para este juego; `src/audio/score.ts` | Del proyecto |
| «Lo que pesa» | Música, Jefes | Compuesta para este juego; `src/audio/score.ts` | Del proyecto |
| «Nombre recuperado» | Música, Victoria | Compuesta para este juego; `src/audio/score.ts` | Del proyecto |
| «Cada moneda fue una persona» | Música, Cinemática | Compuesta para este juego; `src/audio/score.ts` | Del proyecto |
| 58 efectos: armas, golpes, habilidades, pasos, botín, puertas, avisos | Efectos | Síntesis propia; `src/audio/sfx.ts` | Del proyecto |
| Río, viento, lluvia, fuego, aves, grillos, búho, gotas | Ambiente | Síntesis propia; `src/audio/ambience.ts` | Del proyecto |
| `docs/audio/*.mp3` | Grabaciones de lo anterior para escuchar fuera del juego | Propias | Del proyecto |

No se ha buscado si alguna melodía se parece por casualidad a una obra existente.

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

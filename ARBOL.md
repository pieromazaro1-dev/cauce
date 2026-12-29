# Árbol del repositorio

| Rama | Commit de partida | Fecha |
|---|---|---|
| `muestra-v1` | `19c1a70` | 2026-12-29 |

Un archivo no puede contener el código de su propio commit: se anota el inmediatamente anterior.

## Punto de entrada
| Para | Archivo |
|---|---|
| El juego (código) | `index.html` → **`src/main.ts`** (última línea: `game.boot()`) |
| El juego compilado | `docs/index.html` |

## Dónde está cada sistema
| Sistema | Ruta |
|---|---|
| Personaje (héroe único) | `src/view/stage.ts`; números en `src/core/profile.ts` |
| Clases | **NO IMPLEMENTADO** |
| Género | **NO IMPLEMENTADO** |
| Personalización | **NO IMPLEMENTADO** |
| Habilidades | `src/core/room.ts`: solo el giro. Las otras 2, definitiva y pasiva de clase: **NO IMPLEMENTADO** |
| Talentos y favores | `src/core/data.ts` |
| Equipo | `src/core/data.ts`, `src/core/profile.ts` |
| Inventario | `src/core/profile.ts` (`bag`), pantalla en `src/ui/ui.ts` |
| Mapa | `src/view/places.ts`: solo la aldea. Anillos y pantalla de mapa: **NO IMPLEMENTADO** |
| Niveles | `src/core/run.ts`, `src/core/room.ts`: zona 1. Zonas 2 y 3: **NO IMPLEMENTADO** |
| Enemigos | `src/core/data.ts`, `src/core/room.ts` |
| Jefes | `src/core/room.ts`: El Tesorero. Los demás: **NO IMPLEMENTADO** |
| Guardado | `src/ui/store.ts`; esquema en `src/core/profile.ts` |
| Sonido y música | `src/ui/audio.ts` |
| UI | `src/ui/ui.ts`, `src/ui/ui.css` |
| Monetización | **NO IMPLEMENTADO** |
| Localización ES/EN | `src/ui/store.ts` (`tx`); textos junto a cada dato, en `story.ts`, `ui.ts` y `main.ts` |
| Analítica | **NO IMPLEMENTADO** |

## Qué contiene cada carpeta
| Carpeta | Contiene |
|---|---|
| `.github/workflows/` | Comprobación automática |
| `src/` | Código del juego |
| `src/core/` | Reglas y datos, sin gráficos |
| `src/view/` | Todo lo que se dibuja en 3D |
| `src/ui/` | Menús, controles, sonido y guardado |
| `public/` | Archivos que se copian tal cual al juego |
| `public/modelos/` | Figuras 3D y animaciones (KayKit, CC0) |
| `docs/` | Juego compilado y documentos |
| `docs/assets/` | Código y estilos compilados |
| `docs/modelos/` | Copia de `public/modelos/` |
| `docs/capturas/` | Capturas de la auditoría |
| `muestra/` | Capturas y vídeo de la primera entrega |
| `tests/` | Pruebas de reglas y jugador artificial |
| `e2e/` | Pruebas en navegador |
| `tools/` | Utilidades de desarrollo |

## Árbol completo (106 archivos)
```text
cauce/
├── .github/
│   └── workflows/
│       └── ci.yml                           Build y tests en cada subida
├── docs/
│   ├── assets/
│   │   ├── index-C2gviVd8.css
│   │   └── index-Lfub5a0h.js
│   ├── capturas/
│   │   ├── 02-guerrero-masculino.png
│   │   ├── 08-habilidades.png
│   │   ├── 09-equipo.png
│   │   ├── 10-mapa.png
│   │   ├── 11-combate.png
│   │   ├── 12-zona-o-nivel.png
│   │   ├── 13-movil-vertical.png
│   │   ├── 14-movil-horizontal.png
│   │   ├── 15-jefe-atajo-de-prueba.png
│   │   ├── 16-regreso.png
│   │   ├── 17-guardado.png
│   │   ├── 18-ajustes.png
│   │   ├── 19-ingles.png
│   │   ├── 20-rio-y-montanas.png
│   │   └── 21-rio-y-playa.png
│   ├── docs/modelos/
│   │   ├── aldea.glb
│   │   ├── animaciones.glb
│   │   ├── armas.glb
│   │   ├── Barbarian.glb
│   │   ├── Knight.glb
│   │   ├── LICENCIAS.txt
│   │   ├── Mage.glb
│   │   ├── mazmorra.glb
│   │   ├── Rogue_Hooded.glb
│   │   ├── Rogue.glb
│   │   ├── Skeleton_Mage.glb
│   │   ├── Skeleton_Minion.glb
│   │   ├── Skeleton_Rogue.glb
│   │   └── Skeleton_Warrior.glb
│   ├── .nojekyll                            GitHub sirve los archivos tal cual
│   ├── ARQUITECTURA.md                      Cómo funciona y qué tocar
│   ├── DATOS.md                             Números del juego
│   └── index.html                           ★ ENTRADA del juego compilado
├── e2e/
│   ├── juego.spec.ts                        Recorridos en navegador
│   └── rendimiento.perf.ts                  Fluidez con 12 enemigos
├── muestra/
│   ├── 1-titulo.png
│   ├── 2-aldea.png
│   ├── 3-conversacion.png
│   ├── 4-heroe.png
│   ├── 5-equipo.png
│   ├── 6-combate.png
│   ├── 7-favores.png
│   └── gameplay.mp4                         Vídeo de 44 s
├── public/
│   └── public/modelos/
│       ├── aldea.glb                        Piezas de la aldea
│       ├── animaciones.glb                  Animaciones
│       ├── armas.glb                        Armas
│       ├── Barbarian.glb                    Tomo, vecino
│       ├── Knight.glb                       Héroe
│       ├── LICENCIAS.txt                    Licencia CC0
│       ├── Mage.glb                         Ágata, vecina
│       ├── mazmorra.glb                     Piezas de la cripta
│       ├── Rogue_Hooded.glb                 El Cobrador
│       ├── Rogue.glb                        Brasa, vecina
│       ├── Skeleton_Mage.glb                Hechicero
│       ├── Skeleton_Minion.glb              Peón
│       ├── Skeleton_Rogue.glb               Acechador
│       └── Skeleton_Warrior.glb             Guardia y jefe
├── src/
│   ├── core/
│   │   ├── data.ts                          Equipo, enemigos, favores, talentos
│   │   ├── profile.ts                       Partida, nivel, botín, forja
│   │   ├── quests.ts                        Encargos
│   │   ├── rng.ts                           Azar repetible
│   │   ├── room.ts                          Combate y reglas de sala
│   │   ├── run.ts                           Expedición y puertas
│   │   └── story.ts                         Diálogos
│   ├── ui/
│   │   ├── audio.ts                         Sonido y música
│   │   ├── input.ts                         Joystick y teclado
│   │   ├── store.ts                         Guardado y ajustes
│   │   ├── ui.css                           Estilos
│   │   └── ui.ts                            Menús y marcador
│   ├── view/
│   │   ├── assets.ts                        Carga de figuras
│   │   ├── fx.ts                            Partículas, brillos, avisos
│   │   ├── places.ts                        Aldea y salas
│   │   └── stage.ts                         Cámara, luces, personajes
│   └── main.ts                              ★ ENTRADA del código
├── tests/
│   ├── bot.ts                               Jugador artificial
│   ├── equilibrio.ts                        Mide la dificultad
│   └── reglas.test.ts                       16 pruebas de reglas
├── tools/
│   ├── capturas.mjs                         Capturas de cada escena
│   ├── empaquetar.mjs                       Genera las figuras ligeras
│   ├── inspeccionar.mjs                     Datos de una figura
│   ├── medidas.mjs                          Medidas y huesos
│   └── mosaico.sh                           Une capturas
├── .gitattributes                           Reglas de Git para finales de línea
├── .gitignore                               Lo que no se sube
├── ARBOL.md                                 Este documento
├── AUDITORIA.md                             Estado real, pruebas, bugs y privacidad
├── CHANGELOG.md                             Cambios por versión
├── DISENO_RPG.md                            Diseño previsto
├── HERRAMIENTAS.md                          Herramientas instaladas
├── IDEAS_FUTURAS.md                         Ideas guardadas
├── index.html                               ★ ENTRADA
├── INVESTIGACION_V2.md                      Segunda investigación
├── INVESTIGACION.md                         Primera investigación
├── LICENCIAS.md                             Licencias e inventario de assets
├── manifiesto.json                          Resumen para máquinas
├── MUESTRA.md                               Guía de la muestra
├── package-lock.json                        Versiones exactas
├── package.json                             Comandos y dependencias
├── playwright.config.ts                     Ajustes de las e2e
├── README.md                                Portada
├── RESUMEN_FASE.md                          Resumen de la entrega 1
├── tsconfig.json                            Ajustes de TypeScript
└── vite.config.ts                           Ajustes de compilación
```

No se suben: `node_modules/`, `dist/`, `/capturas/` ni `modelos-originales/`.

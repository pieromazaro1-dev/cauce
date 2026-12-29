# Árbol del repositorio · rama `muestra-v1`

## Punto de entrada
| Para | Archivo |
|---|---|
| **El juego (código)** | `index.html`, que carga **`src/main.ts`** |
| **El juego publicado** | `docs/index.html`, ya compilado |

Recorrido: `index.html` → `src/main.ts` → reglas (`src/core/`), imagen 3D (`src/view/`) e interfaz (`src/ui/`). Las figuras 3D se piden a `./modelos/`, que sale de `public/modelos/`.

## Carpetas
| Carpeta | Contiene |
|---|---|
| `src/` | Código del juego. Entrada: `main.ts` |
| `src/core/` | Reglas puras, sin gráficos: combate, equipo, historia |
| `src/view/` | Todo lo que se dibuja en 3D |
| `src/ui/` | Menús, controles, sonido y guardado |
| `public/` | Archivos que se copian tal cual al juego |
| `public/modelos/` | Figuras 3D y animaciones (KayKit, CC0) |
| `docs/` | Juego compilado que sirve la web. Se genera, no se edita |
| `docs/assets/` | Código y estilos compilados |
| `docs/modelos/` | Copia de `public/modelos/` |
| `muestra/` | Capturas y vídeo |
| `tests/` | Pruebas de reglas y jugador artificial |
| `e2e/` | Pruebas en navegador con tamaño móvil |
| `tools/` | Utilidades de desarrollo; no van en el juego |

## Archivo por archivo
```text
cauce/
├── .gitattributes               Reglas de Git para finales de línea
├── .gitignore                   Lo que no se sube
├── ARBOL.md                     Este documento
├── DISENO_RPG.md                Diseño del juego
├── HERRAMIENTAS.md              Herramientas, versiones y licencias
├── IDEAS_FUTURAS.md             Ideas guardadas: Cauce, Represa y Caravana
├── INVESTIGACION.md             Primera investigación
├── INVESTIGACION_V2.md          Segunda investigación, ya con 3D
├── MUESTRA.md                   Qué incluye la muestra y cómo probarla
├── RESUMEN_FASE.md              Resumen de la entrega 1
├── index.html                   ★ ENTRADA: página que carga src/main.ts
├── package.json                 Comandos y dependencias
├── package-lock.json            Versiones exactas de dependencias
├── playwright.config.ts         Ajustes de pruebas en navegador
├── tsconfig.json                Ajustes de TypeScript
├── vite.config.ts               Ajustes de compilación (rutas relativas)
├── docs/
│   ├── .nojekyll                Pide a GitHub servir los archivos tal cual
│   ├── index.html               ★ ENTRADA de la versión publicada
│   ├── assets/
│   │   ├── index-C2gviVd8.css   Estilos compilados
│   │   └── index-Lfub5a0h.js    Juego compilado
│   └── docs/modelos/            Copia idéntica de public/modelos/
│       ├── Barbarian.glb
│       ├── Knight.glb
│       ├── LICENCIAS.txt
│       ├── Mage.glb
│       ├── Rogue.glb
│       ├── Rogue_Hooded.glb
│       ├── Skeleton_Mage.glb
│       ├── Skeleton_Minion.glb
│       ├── Skeleton_Rogue.glb
│       ├── Skeleton_Warrior.glb
│       ├── aldea.glb
│       ├── animaciones.glb
│       ├── armas.glb
│       └── mazmorra.glb
├── e2e/
│   ├── juego.spec.ts            Recorridos: aldea, expedición, guardado
│   └── rendimiento.perf.ts      Fluidez con 12 enemigos
├── muestra/
│   ├── 1-titulo.png             Pantalla de título
│   ├── 2-aldea.png              Aldea
│   ├── 3-conversacion.png       Conversación
│   ├── 4-heroe.png              Atributos y talentos
│   ├── 5-equipo.png             Equipo
│   ├── 6-combate.png            Combate
│   ├── 7-favores.png            Elección de favores
│   └── gameplay.mp4             Vídeo de 44 segundos
├── public/
│   └── public/modelos/
│       ├── Barbarian.glb        Tomo, tabernero
│       ├── Knight.glb           Héroe jugable
│       ├── LICENCIAS.txt        Licencia de los figuras 3D
│       ├── Mage.glb             Ágata, vecina (no jugable)
│       ├── Rogue.glb            Brasa, herrera (no jugable)
│       ├── Rogue_Hooded.glb     El Cobrador
│       ├── Skeleton_Mage.glb    Enemigo mago
│       ├── Skeleton_Minion.glb  Enemigo básico
│       ├── Skeleton_Rogue.glb   Enemigo acechador
│       ├── Skeleton_Warrior.glb Guardia y jefe
│       ├── aldea.glb            Piezas de la aldea
│       ├── animaciones.glb      Animaciones compartidas
│       ├── armas.glb            Armas y escudos
│       └── mazmorra.glb         Piezas de la cripta
├── src/
│   ├── main.ts                  ★ ENTRADA del código: arranque y bucle del juego
│   ├── core/
│   │   ├── data.ts              Enemigos, equipo, favores y talentos
│   │   ├── profile.ts           Partida: nivel, equipo, mochila y forja
│   │   ├── quests.ts            Encargos
│   │   ├── rng.ts               Azar repetible
│   │   ├── room.ts              Combate y reglas de cada sala
│   │   ├── run.ts               Expedición y elección de puertas
│   │   └── story.ts             Diálogos e historia
│   ├── ui/
│   │   ├── audio.ts             Sonido y música generados por código
│   │   ├── input.ts             Joystick táctil y teclado
│   │   ├── store.ts             Guardado y ajustes
│   │   ├── ui.css               Estilos
│   │   └── ui.ts                Menús, paneles e indicadores
│   └── view/
│       ├── assets.ts            Carga de figuras 3D y animaciones
│       ├── fx.ts                Efectos visuales
│       ├── places.ts            Construye aldea y salas
│       └── stage.ts             Cámara, luces y personajes
├── tests/
│   ├── bot.ts                   Jugador artificial
│   ├── equilibrio.ts            Mide la dificultad con el bot
│   └── reglas.test.ts           Pruebas de reglas
└── tools/
    ├── capturas.mjs             Hace capturas de cada escena
    ├── empaquetar.mjs           Genera public/modelos/ desde los originales
    ├── inspeccionar.mjs         Muestra datos de un modelo
    ├── medidas.mjs              Medidas y huesos de los figuras 3D
    └── mosaico.sh               Une capturas en una imagen
```

No se suben (ver `.gitignore`): `node_modules/`, `dist/`, `capturas/` ni `modelos-originales/`.

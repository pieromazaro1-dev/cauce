# Herramientas y recursos

Todo vive dentro del proyecto (`node_modules`), con versión exacta. Nada es global ni pide claves.

| Herramienta | Versión | Licencia | Para qué | Instalada |
|---|---|---|---|---|
| three | 0.188.0 | MIT | Motor 3D (única que va dentro del juego) | 2026-12-29 |
| @types/three | 0.188.0 | MIT | Ayuda de tipos para three; no va en el juego | 2026-12-29 |
| @gltf-transform/core, functions, extensions | 4.5.1 | MIT | Aligerar las figuras 3D | 2026-12-29 |
| meshoptimizer | 1.3.0 | MIT | Comprimir la geometría de las figuras; su descompresor, incluido en Three.js, sí va en el juego | 2026-12-29 |
| typescript | 7.1.2 | Apache-2.0 | Comprobar tipos | 2026-12-29 |
| vite | 8.4.6 | MIT | Servidor y empaquetado | 2026-12-29 |
| vitest | 5.1.2 | MIT | Pruebas de reglas | 2026-12-29 |
| @playwright/test | 1.66.1 | Apache-2.0 | Pruebas en el Chrome ya instalado, sin sonido | 2026-12-29 |
| actions/checkout, actions/setup-node | v7 (fijadas por código exacto) | MIT | Oficiales de GitHub: build y tests en cada subida; no se instalan en el PC | 2026-12-29 |

`sharp` 0.35.6 se instaló y se quitó el mismo día: las texturas ya pesaban unos 15 KB cada una y no aportaba nada.

Phaser se quitó de esta rama; sigue en `fase-1-prototipo`. `@types/three` no estaba en la tabla aprobada: se instaló por la regla de librerías muy conocidas del gestor oficial.

**Quitar una:** `npm uninstall nombre`. **Quitar todas:** borrar `node_modules`.

**Firebase** 13.5.1 (`firebase`, npm, Apache-2.0, 2026-12-30): cuentas y partida en la nube. Aprobada por el dueño. Npm bloqueó los scripts de instalación de `@firebase/util` y `protobufjs`; no hacen falta y no se ejecutaron. Quitar: `npm uninstall firebase` y borrar `src/cloud/`.

**fonttools** 4.60.1 (`pip`, MIT, 2026-12-30): fabrica la fuente de iconos. Solo se usa en el PC; el juego no lo lleva. Quitar: `pip uninstall fonttools`.

## Figuras 3D

De Kay Lousberg (KayKit), licencia **CC0 1.0**: uso comercial permitido, sin obligación de citar.

| Paquete | Origen | Versión exacta |
|---|---|---|
| Adventurers 1.0 | github.com/KayKit-Game-Assets | 672074b |
| Skeletons 1.0 | github.com/KayKit-Game-Assets | 15b62b9 |
| Dungeon Remastered 1.0 | github.com/KayKit-Game-Assets | b0ca9bd |
| Medieval Hexagon Pack 1.0 | github.com/KayKit-Game-Assets | 84fa4e9 |

Los originales (~440 MB) están en `modelos-originales/`, fuera del repositorio. `node tools/empaquetar.mjs` genera los ~3,7 MB de `public/modelos/`. Sonido y música se generan por código, salvo los pasos en el agua (CC0; ver `LICENCIAS.md`).

**Descartado:** personajes de Quaternius (CC0). Se compararon solo sus imágenes; no se descargó ni instaló nada. En el paso 2 no se añadió ninguna herramienta.

**WebKit 27.2** (compilación 2413 de Playwright, descarga oficial, 2026-12-29): motor de Safari solo para pruebas; no va en el juego ni en el repositorio. Quitar: borrar `%LOCALAPPDATA%\ms-playwright\webkit-2413`.

**Capacitor** (`npm`, MIT, 2026-12-30): `@capacitor/core`, `android` y `cli` 9.2.1, `app` y `share` 9.0.3, `filesystem` 9.0.0. Mete el juego en una app de Android; la web no lo descarga. Quitar: `npm uninstall` de los seis, y borrar `android/`, `capacitor.config.json`, `src/ui/native.ts` y `.github/workflows/android.yml`. No hizo falta Android Studio: el APK se fabrica en GitHub.

**Paquete de guías `gamedev`** (`awesome-gamedev-agent-skills`, commit 07bce98, Apache-2.0, 2026-12-29): lo instaló el dueño del proyecto en Claude Code. Son textos con consejos para Godot, Three.js y otros motores; no va en el juego ni en el repositorio y no hace falta para compilar. De él se usaron las guías de sensación de juego, roguelike y pruebas web. El juego sigue en Three.js: el motor Godot no está instalado. Quitar: `/plugin uninstall gamedev@awesome-gamedev-agent-skills`.

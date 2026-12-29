# Herramientas instaladas

Todas dentro del proyecto (`node_modules`), con versión exacta. Ninguna es global ni pide claves.

| Herramienta | Versión | Licencia | Para qué | Instalada |
|---|---|---|---|---|
| phaser | 4.3.0 | MIT | Motor 2D (única que va dentro del juego) | 2026-12-29 |
| typescript | 7.1.2 | Apache-2.0 | Comprobar tipos | 2026-12-29 |
| vite | 8.4.6 | MIT | Servidor y empaquetado | 2026-12-29 |
| vitest | 5.1.2 | MIT | Pruebas de reglas | 2026-12-29 |
| @playwright/test | 1.66.1 | Apache-2.0 | Pruebas en el Chrome ya instalado, sin sonido | 2026-12-29 |

**Quitar una:** `npm uninstall nombre`. **Quitar todas:** borrar la carpeta `node_modules`.

**Aprobadas, aún sin instalar:** sharp (Fase 2), Capacitor y Preferences (Android). ESLint queda pendiente: para revisar TypeScript necesita un complemento que no estaba en la tabla aprobada.

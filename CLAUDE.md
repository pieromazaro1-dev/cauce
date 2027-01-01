# Valdehondo

Proyecto independiente: RPG roguelite 3D para navegador y Android, hecho con Three.js y TypeScript.

**Este archivo manda.** Si una memoria o una regla de otro proyecto del dueño lo contradice, gana este archivo. Las reglas, ramas, mapas, arte y permisos de otros proyectos no se aplican aquí, salvo que el dueño lo diga en la sesión.

## Autonomía
- Trabaja sin preguntar entre tandas y sube cada una a GitHub.
- Publica y pasa a `main` sin pedir aprobación, salvo que el dueño diga **PAUSA** en esa sesión.
- Si hay un error, busca la causa, corrige y repite la revisión hasta que funcione.
- No des nada por hecho sin haberlo probado. Si algo queda sin probar, dilo.

Necesitan un sí explícito del dueño: pagos, instalar herramientas de terceros, añadir anuncios y borrar ramas. Nunca subas contraseñas, claves ni archivos de firma: el repositorio es público.

## El juego
- Es 3D: personajes, enemigos, armas y escenario son mallas. Las imágenes planas quedan para interfaz, iconos y partículas.
- Entrega con aspecto real, sin arte provisional.
- Lo que el jugador debe ver (enemigos, trampas, botín e interfaz) manda sobre cualquier efecto.
- Cada capa gráfica tiene su interruptor en Pausa → Gráficos. Objetivo: 60 FPS.

## Ramas y publicación
- Rama oficial: `fase-rpg-9`. GitHub Pages sirve su carpeta `docs/`: subir cambios ahí cambia el juego en línea.
- `main` se iguala a la oficial al publicar. No fuerces la subida.
- Con cada versión, pon al día `CHANGELOG.md`, `AUDITORIA.md`, `RAMAS.md` y `manifiesto.json`.

## Comprobar
- `npm run build`: tipos y compilación.
- `npm test`: reglas.
- `npm run e2e`: navegador (Chrome, Safari y rendimiento). Usa lo compilado: antes, `npm run build`. La de rendimiento falla si otros programas usan la gráfica.

## Cómo responder
Claro y legible, en español. En los informes, primero un resumen corto y después el detalle.

# Fase 9 · Qué mundo construir

**Decisión: B, regiones conectadas.** Piero delegó la elección; aquí queda el porqué.

Hoy hay una aldea y salas. Entre medias no hay nada que andar.

| | A · Red de rutas | **B · Regiones conectadas** | C · Mundo continuo |
|---|---|---|---|
| Qué se juega | Se elige camino en un mapa | Se anda un exterior corto hasta cada mazmorra | Se anda todo sin cortes |
| Coste | Bajo: mapa y textos | Medio: un trazado de datos por región, mismas piezas | Alto: cargar y soltar trozos, y rehacer cámara, sombras y choques |
| Riesgo | Poco, pero no se siente como un mundo | Medio, y se puede entregar región a región | Alto: toca casi todo a la vez |
| Fluidez en móvil | Igual que hoy | **Igual o mejor que la aldea** (medido) | Sin medir; habría dos zonas en memoria a la vez |
| Partidas guardadas | No cambian | No cambian de formato: solo marcas nuevas | Habría que guardar la posición en el mundo |

## Prototipo

Un exterior entre la aldea y el Bosque, con dos caminos, un atajo y tres sitios donde parar. Captura: `prototipo-bosque.jpg`.

Móvil simulado de 390×844 con el procesador cuatro veces más lento, tres vueltas alternando el orden:

| | Aldea | Exterior del Bosque |
|---|---|---|
| Fotograma mediano | 16,7 ms | 16,7 ms |
| Fotogramas lentos | 20,8 · 1,3 · 23,3 % | 0 · 9,6 · 0 % |
| Memoria del programa | 88 · 79 · 89 MB | 71 · 61 · 71 MB |
| Entrar | 0,6 s, sin fundido | 2,0 s, con fundido |

Entrar era lento porque se medía el terreno miles de veces. Al medirlo una sola vez, en PC pasa a 0,6–0,8 s con el fundido incluido.

Sin probar: un móvil de verdad. Las cifras son de un móvil simulado en un PC.

## Por qué no las otras

- **A** resuelve el mapa, pero no el vacío entre la aldea y la mazmorra.
- **C** cuesta mucho más y no da nada que B no dé: la mazmorra sigue siendo el centro del juego.

# Progreso · Inicio guiado

Rama `inicio-guiado`, desde `fase-rpg-9` (`9f5636b`, versión 0.25.0). Instrucciones: [PROMPT_VALDEHONDO_v4.md](PROMPT_VALDEHONDO_v4.md).
**No se publica** ni se tocan `main`, `fase-rpg-9` ni `docs/` hasta que el dueño escriba «PUBLICA».

**Fase actual:** 0 terminada. **Siguiente paso:** Fase 1, cuando el dueño escriba «SIGUE».

## Fase 0 · Línea base (2026-12-31)

Medido en un PC con GTX 750 Ti. El móvil es simulado: **no es un teléfono real**.

| Medida | 0.25.0 |
|---|---|
| Compilación | Bien. Lo compilado coincide con la portada publicada |
| Reglas | 363 de 363 |
| Chrome / motor de Safari | 110 de 110 / 5 de 5 |
| Fluidez, tres pasadas | 3 de 3. Mediana 16,7 ms en los seis sitios |
| 5 % peor | Aldea 33,5 ms; combate en la Cripta 33,4–33,5; el resto, 16,8–16,9 |
| Descarga hasta el título | 5,30 MB (unos 2,94 MB comprimida). Límite con +5 %: 5,57 MB |
| Errores de consola | 0 en los recorridos y en los cinco tamaños |

**Fotogramas de más de 20 ms**, doce enemigos, tres pasadas (`herramientas/inicio-guiado/fluidez.mjs`):

| Aldea | Cripta | Minas | Bosque | Ruinas | Palacio |
|---|---|---|---|---|---|
| 15 / 3 / 2 % | 9 / 24 / 21 % | 1 / 0 / 8 % | 1 / 0 / 1 % | 0 / 0 / 0 % | 2 / 1 / 1 % |

El 5 % peor salta entre 16,7 y 33,3 ms por la cadencia de la pantalla, así que no puede detectar un empeoramiento de 0,5 ms. El porcentaje de fotogramas lentos sí se mueve, pero con mucho ruido: se compara alternando la 0.25.0 y la versión nueva en la misma sesión.

**Interfaz**

| Pantalla | Rótulos en la aldea | Letra más pequeña | Botones del marcador de menos de 48 px |
|---|---|---|---|
| 360×640 | 7 | 10,8 px | 0 |
| 390×844 | 6 | 10,8 px | 0 |
| 844×390 | 7 | 10,8 px | 0 |
| 1280×720 | 8 | 10,8 px | 0 |
| 1920×1080 | 10 | 10,8 px | 0 |

Capturas y datos: `evidencias/fase-0/`.

## Correcciones a la tabla del apartado 3

| Tema | Corrección |
|---|---|
| Puertas | También se cruza la entrada del Bosque, cerrada o abierta (x = −18,05; marco en −17,9), y en las Ruinas se entra en los matorrales que la cierran (z = −10,75). En el Palacio el muro frena antes |
| Agua | En el río solo suena el chapoteo: ni tintineo ni pasos. En las Minas con carga, 17 chapoteos por 1 paso con tintineo. El chapoteo tiene su centro en 2.750 Hz, con el 45 % de la energía por encima de 2.500 y casi nada grave. Sospechoso principal: su propio timbre. Falta confirmarlo de oído |
| Tutorial | En PC también dice «Arrastra el dedo» y «Toca…» (`lesson.ts`, `main.ts`) |
| Puertas de las salas | En PC a 1280×720 los rótulos no se ven al acabar la sala 1: se ocultan a menos de 90 px del borde superior (`drawLabels()`). En móvil los tapan la caja de misión y los botones |
| Victoria | En 844×390 el botón «A la aldea» queda cortado |
| `referencias-ui/` | Ya está en el repositorio |

El resto de la tabla se confirma.

## Riesgos

| Riesgo | Qué se hará |
|---|---|
| 75 líneas en 16 archivos de pruebas usan la fila fija de botones (`.vil`) | Antes de la Fase 3, una sola ayuda de pruebas para «estoy en la aldea» y «abre tal pantalla» |
| La Cripta llena no tiene margen de fluidez | Medir alternando versiones. Nada nuevo por fotograma si puede ser por evento |
| La interfaz tiene letra de 10,8 a 13 px y el límite es 16 | Cada fase sube la letra de lo que toca; la Fase 5 revisa el resto |
| Cerrar las puertas puede dejar sin alcance la acción de entrar | `tests/aldea.test.ts` y una prueba que entra por cada una |
| Quitar botones a quien ya juega | Partidas con expediciones: todo visible |

## Plan

| Fase | Archivos principales |
|---|---|
| 1 Cuatro fallos | `core/village.ts`, `core/room.ts`, `audio/sfx.ts`, `ui/ui.ts`, `view/stage.ts` |
| 2 Rótulos | `main.ts` (`drawLabels`), `ui/ui.css`, regla nueva en `core/` |
| 3 Menú | `ui/ui.ts` (`Hud`), `main.ts` (`key`), `ui/device.ts`, pruebas de navegador |
| 4 Objetivo | archivo nuevo en `core/` que decide el objetivo; `main.ts` (`guide`), `ui/ui.ts` |
| 5 PC y móvil | `ui/input.ts`, `ui/ui.ts`, `ui/ui.css`, `core/lesson.ts` |
| 6 Aprender | `core/lesson.ts`, `core/profile.ts`, `main.ts`, `ui/ui.ts` |
| 7 Victoria | `ui/` (pantalla nueva), `main.ts` (`bringHome`, `fall`) |
| 8 Objetos | `view/relics.ts`, `view/wear.ts`, `tests/` |
| 9 Decidir mundo | prototipo aparte, desechable |
| 10–11 Mundo y zonas | según la elección; `core/village.ts`, `core/run.ts`, `ui/map.ts`, `view/` |
| 12 Gráficos | `view/surface.ts` y la capa que toque |
| 13 Validación | pruebas y documentos |

## Decisiones
- Las herramientas de medida quedan en `herramientas/inicio-guiado/` para repetir lo mismo en cada fase.

## Fallos abiertos
Los del apartado «Correcciones» y los ya señalados en el prompt. Ninguno arreglado todavía: la Fase 0 no toca código del juego.

## Sin probar
- Teléfono real: fluidez, calor, batería y sonido.
- Timbre del agua de oído.
- Sombra en la orilla y en las cinco zonas: se captura en la Fase 1.

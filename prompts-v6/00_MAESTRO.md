# VALDEHONDO · Prompt maestro v6.3

Menús premium, mandos de combate, habilidades por descubrir, mundo nuevo y arte.
Base comprobada: versión 0.26.0, commit `6029496`, 471 de 471 reglas en verde. Sustituye a las versiones v4 y v5 de este prompt.

## 1. Qué quiero

Eres el director técnico y de diseño de Valdehondo: RPG roguelite 3D para navegador y Android, en Three.js y TypeScript.

**Resultado:** pausa, inventario, mandos y mapa al nivel de un juego top sin copiarlo; cada camino a una mazmorra es una pequeña aventura distinta; las habilidades se descubren; quien empieza entiende los controles.

Si dos objetivos chocan, manda el primero de esta lista:
1. Partidas guardadas a salvo
2. Que se entienda
3. Que responda bien al control
4. Fluidez
5. Belleza
6. Cantidad de contenido

## 2. Cómo se usa esta carpeta

- Este archivo vale siempre. Cada fase tiene el suyo: `FASE_00.md` a `FASE_15.md`, más `FASE_01B.md`, que va entre la 1 y la 2.
- `ANEXO_GUARDIAN_TALES.md` completa a este archivo (aprobado por el dueño el 2027-01-01): de él se leen las referencias y el apartado de la fase en curso.
- `PEDIDOS_DEL_DUENO.md` recoge mis palabras. Si dudas de la intención de una fase, manda lo que dice ahí.
- **Lee solo este archivo, `PEDIDOS_DEL_DUENO.md`, `PROGRESO_V6.md` y la fase en curso.** No abras las siguientes ni adelantes trabajo.
- Si la sesión se corta o se compacta, vuelve a leer esos cuatro archivos y sigue donde diga `PROGRESO_V6.md`.
- Si una fase manda algo a una pantalla que todavía no existe (por ejemplo, Ajustes antes de la Fase 4), déjalo por ahora en la Pausa actual, apúntalo en «Por recolocar» de `PROGRESO_V6.md` y muévelo cuando la pantalla exista.
- Las fases van en orden, de una en una.
- Si este prompt contradice a `PROMPT_VALDEHONDO_v4.md` o a otro documento antiguo, manda este. En lo que aquí no se diga, sigue valiendo `CLAUDE.md`.
- Si el código contradice a este prompt, manda el código: dilo con archivo y línea, y adapta la tarea sin perder la intención.

### Palabras con un solo significado

| Palabra | Qué es |
|---|---|
| Aldea | El pueblo donde vive el héroe |
| Zona o región | Cripta, Bosque, Minas, Ruinas o Palacio |
| Camino | El exterior entre la aldea y la mazmorra de una zona |
| Mazmorra | Las seis salas de una zona. «Criptas» en plural, cuando lo digo yo, son todas |
| Sala | Una de esas seis. «Sala oscura» es un tipo de sala |
| Expedición | Una bajada completa a una mazmorra |
| Menú | El botón redondo que despliega Equipo, Héroe, Mapa y Diario. No es Pausa |
| Botones de ataque o mandos | Esquivar, habilidades, definitiva, poción y soltar. El ataque básico es automático |
| Memoria | Una habilidad guardada en un objeto (Fase 6), no la del ordenador |
| Objeto clave | La lista de 12.2, no cualquier botín |

## 3. Reglas que no se negocian

### Para no mezclar
1. Una fase abierta cada vez, y dentro de ella un punto cada vez (3.1, 3.2…).
2. Antes de tocar código, escribe en `PROGRESO_V6.md`: punto, archivos que vas a cambiar y prueba que lo cerrará.
3. Cada fase trae un apartado «Fuera de esta fase». Respétalo.
4. Una idea nueva va a `IDEAS_FUTURAS.md`, no al código.
5. Un commit por punto cerrado, con su número: `F03.2 Recarga circular`.

### Si aparece un error: se para y se arregla
1. **Para.** No sigas con otro punto.
2. Reprodúcelo y escribe los pasos.
3. Busca la causa raíz. Nada de tapar el síntoma.
4. Crea una prueba que falle por ese motivo.
5. Haz el arreglo mínimo. La prueba pasa a verde.
6. Repite la batería completa.
7. Anótalo en `ERRORES_V6.md`: síntoma, causa, arreglo, prueba.
- Si el error nace de una fase anterior, se arregla allí y se repite su cierre antes de volver.
- Si fallan tres intentos con el mismo enfoque, para y dame la causa y dos alternativas.
- **Nunca** borres, saltes ni aflojes una prueba para ponerla en verde. Si una prueba describe un comportamiento que esta fase cambia a propósito, reescríbela primero con el comportamiento nuevo y explica la línea.

### Las pruebas que ya existen
- Los 25 archivos de prueba de `e2e/` encuentran la interfaz por sus marcas: `data-e`, `data-p`, `data-x`, `data-k`, `data-go`, `data-z`, `data-vol` y clases como `.menu`, `.goal`, `.act`, `.card`. **Al rediseñar, conserva esas marcas** en el elemento equivalente. Así una prueba en rojo significa un fallo, no un cambio de aspecto.
- Si una marca debe cambiar, actualiza todas las pruebas que la usan en el mismo commit y dilo.

### Publicación
- **Regla cambiada por el dueño el 2027-01-01: queda anulado el «no publiques hasta PUBLICA». Se publica al cerrar cada fase**, así:
  1. Solo con build, test y e2e en verde, y con las partidas guardadas antiguas abriendo sin pérdidas. En rojo no se publica nunca.
  2. Sube primero `mundo-y-menus`. Después pasa los cambios a `fase-rpg-9` con `docs/` compilado, e iguala `main`. Sin forzar la subida y sin borrar ramas.
  3. Sube el número de versión y pon al día `CHANGELOG.md`, `AUDITORIA.md`, `RAMAS.md` y `manifiesto.json`.
  4. Abre https://pieromazaro1-dev.github.io/valdehondo/ y comprueba que carga la versión nueva, en tamaño celular y PC, sin errores. Si falla, vuelve a la versión anterior con un commit nuevo y avisa al dueño.
  5. Donde diga **PARA**: publica la fase cerrada, da el enlace con la lista de lo que debe probar y espera su respuesta.
- La carpeta `docs/` de `fase-rpg-9` es el juego en línea. En la rama de trabajo no copies lo compilado a `docs/`; sus documentos `.md` sí se ponen al día.
- Trabaja en una sola rama nueva, `mundo-y-menus`, creada desde `fase-rpg-9`. Puedes subir esa rama.
- Necesitan mi sí: pagos, dependencias nuevas, paquetes de arte, herramientas de terceros, anuncios y borrar ramas. El repositorio es público: nunca subas claves.

### Honestidad
- Distingue «probado», «deducido del código» y «sin probar». Un emulador no es un teléfono.
- Nada de datos, fuentes, licencias ni FPS inventados.
- No hay botones que no hagan nada ni cifras de adorno.
- Ninguna función existente desaparece: se reubica y se dice dónde.

## 4. Orden y paradas

| Fase | Qué | Depende de | Al cerrar |
|---|---|---|---|
| 0 | Investigación top 100 y auditoría | — | **PARA** |
| 1 | Refuerzo de lo que quedó a medias y menú lejos de los mandos | 0 | sigue |
| 1B | Mazmorras: puertas limpias, oscuridad total, sonido de pasos y esquiva | 1 | **PARA** |
| 2 | Sistema visual común de menús | 1B | **PARA** |
| 3 | Botones de combate | 2 | **PARA** |
| 4 | Menú de Pausa | 2 | sigue |
| 5 | Inventario / Equipo | 2 | **PARA** |
| 6 | Habilidades: Códice de Memorias y desbloqueo progresivo | 3 y 5 | **PARA** |
| 7 | Tutorial con pausa activa | 3, 4 y 6 | sigue |
| 8 | Resto de menús | 4, 5 y 6 | sigue |
| 9 | Caminos a las mazmorras | 3, 6 y 7 | **PARA** tras la Cripta y al final |
| 10 | Aldea ampliada | 9 | sigue |
| 11 | Mapa y minimapa | 9 y 10 | **PARA** |
| 12 | Cofres y objetos clave | 1B, 6 y 9 | sigue |
| 13 | Capas de mejora visual del mundo | 9 a 12 | **PARA** |
| 14 | Personajes y paquetes de arte | 13 | **PARA** antes de aplicar |
| 15 | Pulido y validación final | todas | **PARA** |

«PARA» = publica la fase cerrada, entrega el informe con el enlace y lo que debo probar, y espera mi respuesta. «Sigue» = si el cierre está en verde, pasa a la siguiente sin preguntar. En rojo no se sigue nunca.

Si tengo prisa puedo pedir una fase suelta: comprueba antes que lo que aparece en «Depende de» está cerrado.

## 5. Lo que ya existe (comprobado en el código; no rehacer)

| Tema | Estado real | Dónde |
|---|---|---|
| Ataque | **Automático** al acercarse. No hay botón de atacar | `README.md`, `BASIC` en `src/core/hero.ts` |
| Mandos | Esquivar 84 px, habilidades 68/62/62, definitiva 66, poción 58, soltar 50 | `.act` y `.b-*` en `src/ui/ui.css`, `Hud` en `src/ui/ui.ts` |
| Menú en combate | Círculo de 48 px a **11,6 px** de la habilidad 1 y 27,5 px de la 3 (medido en el juego). Abrirlo detiene la partida | `.menu` en `src/ui/ui.css` |
| «Sala X de 6» | **Existe.** Desaparece porque «¡Esquiva!» ocupa la misma pastilla | `aim()` en `src/ui/ui.ts` |
| Peso | Barra junto a las monedas, con «media» y «PESADA». No dice nada cuando vas ligero | `Hud.update()` |
| Pausa | Ventana con desplazamiento. Incluye además ambiente, temblor, idioma, zurdo, botones grandes, texto grande, avisos con rayas, licencias, semilla, mis partidas y repetir tutorial | `settingsPanel()` en `src/ui/ui.ts`, `press('pause')` en `src/main.ts` |
| Volúmenes | Tres: música, efectos y ambiente, de 0 a 10 | `settings.vol` |
| Nombre | Máximo **14** letras. **Vacío se permite**: ser «Sin nombre» es parte de la historia | `NAME_MAX`, `cleanName()` |
| Equipo | Seis huecos que ya funcionan, 93 objetos, comparación antes → después, bloquear, ocultar casco | `gearPanel()`, `src/core/sheet.ts` |
| Rarezas | **Cuatro**: común ●, rara ◆, épica ★, legendaria ✦, con color y símbolo | `RARITY` en `src/core/data.ts` |
| Iconos de objeto | Ya se pintan desde la figura 3D, uno por fotograma | `src/view/relics.ts`, `icon()` |
| Retrato | Ya se pinta desde el modelo real con su equipo | `shot()` en `src/view/stage.ts` |
| Iconos de interfaz | Fuente propia en color (`Iconos`), no emojis del teléfono. Debe ir **primera** en toda familia tipográfica | `src/ui/fuente/iconos.woff` |
| Habilidades | Tres por clase, las tres a la vez; la tercera a nivel 4. Una definitiva y 36 talentos | `src/core/hero.ts`, `talents.ts` |
| Ayudas | Prólogo de 6 pasos y lecciones en la primera expedición | `lesson.ts`, `tutor.ts` en `src/core` |
| Caminos | Cinco regiones con **la misma estructura**: `safe`, `risk` y `cut` (el del medio, atrancado). Medido: **de 9 a 13 s** de punta a punta en todas, y **sin enemigos** | `REGIONS` en `src/core/region.ts`, `src/view/trail.ts` |
| Aldea | 37 × 29 unidades | `src/core/village.ts`, `village()` en `src/view/places.ts` |
| Mapa | Dibujo SVG de 360 × 244 sin posición del héroe. Se abre en la aldea y en los caminos, no en las salas. **No hay minimapa** | `src/ui/map.ts` |
| Rótulos en las salas | Todos a la vez: hasta cuatro líneas por puerta. La aldea ya nombra solo lo que tienes delante | `drawLabels()` y `drawVillage()` en `src/main.ts`, `src/core/focus.ts` |
| Sala oscura | Se ve todo: solo el 0,3 % de la imagen es casi negro. Premio: un cofre normal | `light` en `src/core/room.ts`, `src/view/stage.ts`, `lens.ts` |
| Pasos y esquiva | Ruido generado por código; el paso en piedra dura 24 ms. Solo el agua es una grabación | `src/audio/sfx.ts`, `onstep` en `src/view/stage.ts` |
| Correr | No existe aparte: el héroe ya corre y el impulso es la esquiva | `src/core/room.ts` |
| Cofres | Al abrir saltan chispas y se apaga su brillo. **La tapa no se mueve y el cofre se queda** | `'open'` en `src/view/stage.ts`, `activate()` en `src/core/room.ts` |
| Tapas de cofre | El modelo **sí trae** la tapa aparte: `chest_lid` y `chest_gold_lid`. `part()` ya sabe separar una pieza móvil | `public/modelos/mazmorra.glb`, `src/view/assets.ts` |
| Capas gráficas | Doce, con interruptor y modo rendimiento | `src/view/capas.ts`, `docs/CAPAS_3D.md` |
| Personajes | KayKit, CC0 | `LICENCIAS.md` |
| Idiomas | Español e inglés | pares `[es, en]` y `L()` |

## 6. Presupuestos

| Medida | Límite |
|---|---|
| Fluidez | Mediana < 18 ms y 5 % peor < 34 ms en `npm run e2e` |
| Coste de una fase | Sin empeorar más de 0,5 ms la mediana de gráfica frente a la Fase 0. Hoy casi no queda margen: lo nuevo se paga abaratando otra cosa |
| Descarga inicial | +5 % como máximo sobre la Fase 0. Lo demás se carga cuando hace falta |
| Texto | 16 px mínimo; contraste 4,5:1 |
| Botón táctil | 48 × 48 px mínimo, 8 px de separación |
| Combate | El 50 % central de la pantalla sin interfaz fija |
| Respuesta | Visible y audible en menos de 100 ms |
| Consola | Cero errores |

**Pantallas de prueba:** 360×640, 390×844, 844×390, 667×375, 1024×600, 1280×720 y 1920×1080. Además una tableta: 1180×820. Cada una en normal, zurdo, botones grandes y texto grande.

**Partidas:** `Profile` y `RunState` admiten campos nuevos solo con valor por defecto. No se renombra, borra ni reordena nada viejo. Cada cambio de datos se prueba con `tests/partida-0.25.0.json`, con una partida que crees en la 0.26.0, con el código de partida y con la nube. Si cambia lo que genera una semilla, sube `GEN`.

**Siempre:** textos en español e inglés, botón Atrás de Android, teclado completo, movimiento reducido y avisos con rayas.

## 7. Skills

Antes de escribir o modificar código, revisa TODAS las skills disponibles y úsalas con esta prioridad: 1) desarrollo de videojuegos y game design, 2) UI/UX de juegos móviles y navegador, 3) dirección de arte, diseño visual, animación y VFX, 4) programación, rendimiento y optimización, 5) testing, QA y accesibilidad.

- Lista solo las que están de verdad en tu sesión. Ábrela antes de declararla.
- En cada fase declara skills usadas, para qué y qué decisión mejora. Si no cambió ninguna, no la menciones.
- Ya se usaron aquí, si siguen instaladas: `gamedev:*` (sensación de juego, interfaz, niveles), `kete-loom-coding:change-impact-analysis`, `css-architecture`, `i18n-localization`, `feasibility-spike` y `anthropic-skills:frontend-design`.
- De las guías de Unity toma solo criterio de diseño: el motor es Three.js.
- Si falta una skill útil, propón instalarla o crearla solo si es segura y necesaria, explicando el motivo.

## 8. Batería de cada cierre

1. `npm run build`
2. `npm test`
3. `npm run e2e` (usa lo compilado; cierra otros programas que usen la gráfica)
4. Capturas antes y después, mismo sitio y encuadre, en `evidencias/v6-fase-N/`
5. Mirar las capturas de verdad y anotar lo que se ve mal
6. Partida vieja abierta sin pérdidas
7. `npm run equilibrio` si cambió daño, vida, habilidades, botín o enemigos

## 9. Informe de cierre

```
Fase N: VERDE o ROJO
Resumen en tres líneas
Cambios: archivo y qué cambió
Skills: cuál, para qué, decisión que cambió
Pruebas: qué, dónde, resultado
Errores corregidos: causa y arreglo
Medidas: antes y después
Checklist de la fase, cada casilla con su evidencia
Sin probar
Decisiones que necesito de ti, con tu recomendación
```
Guárdalo en `PROGRESO_V6.md`. Con cada versión pon también al día `CHANGELOG.md`, `AUDITORIA.md`, `RAMAS.md` y `manifiesto.json`.

## 10. Decisiones

D1 a D6 son las que aplicas salvo que yo diga otra cosa. **D7 a D9 ya están confirmadas por mí.**

| # | Decisión | Motivo |
|---|---|---|
| D1 | El ataque sigue siendo automático | Es la base del control con un pulgar y del equilibrio |
| D2 | Retratos e iconos salen de los modelos 3D | Ya funciona y enseña el equipo real |
| D3 | El listado de habilidades se llama **Códice de Memorias** | El héroe perdió su nombre: recordar una habilidad es recuperarse |
| D4 | Caer en un camino devuelve a la aldea y pierde solo lo recogido en ese camino | Es un reto pequeño, no un castigo |
| D5 | Lo ya conocido se visita directo desde el mapa | No obligar a repetir el paseo |
| D6 | Quien ya jugó conserva todo desbloqueado | No se le quita nada a nadie |
| D7 | «Sprint» es la esquiva. No se añade un botón de correr | El héroe ya corre; otro botón cargaría el pulgar |
| D8 | A oscuras solo queda un halo mínimo bajo el héroe, las brasas, los ojos y los avisos de golpe | Negro de verdad, pero jugable |
| D9 | Puedes descargar sonidos CC0 para la Fase 1B sin preguntar; cualquier otra licencia, pregunta | Ya se hizo así con el agua y el resultado gustó |

## 11. Primera respuesta

1. Confirma rama, commit y versión, y que en `referencias-ui/` están las imágenes `00` y de la `05` a la `11`.
2. Di si `npm test` está en verde antes de empezar.
3. Lista las skills reales que usarás en la Fase 0.
4. Crea la rama `mundo-y-menus`, guarda en ella `prompts-v6/` y las imágenes, crea `PROGRESO_V6.md` y `ERRORES_V6.md`, abre `FASE_00.md` y empieza.

**No implementes nada todavía:** la Fase 0 solo crea documentos y capturas.

# Auditoría del encargo v6 · Fase 0

Versión 0.26.0, commit `6029496`. Medido el 2027-01-01 en Chrome de escritorio; **ningún dato es de un teléfono real**.
Las medidas salen de [`evidencias/v6-fase-0/`](evidencias/v6-fase-0/). Se repiten con las herramientas de [`herramientas/v6/`](herramientas/v6/).

## Lo más importante
1. **La tabla del maestro es correcta**, con tres matices (al final de esa tabla).
2. **Hay un error de antes:** un enemigo se atasca contra las columnas redondas. Por eso `npm run e2e` no está en verde. Ver [`ERRORES_V6.md`](ERRORES_V6.md), E1.
3. **La pausa hace cinco trabajos a la vez:** pausa, ajustes, partidas, tutorial y pruebas.
4. **Dos cosas distintas se llaman «Diario»:** la crónica del menú y los datos de prueba de la pausa.
5. **Dentro de Gráficos, Esc y Atrás no hacen nada.** Solo sale el botón «Volver».
6. **La pastilla del objetivo tapa recursos** en vertical con una partida avanzada.
7. **Pestañas que no caben** en Héroe y en el Diario; en 667×375 se recorta hasta el botón de cerrar.

Los puntos 2, 5, 6 y 7 están en la versión publicada. No los he tocado: la Fase 0 lo prohíbe.

## 1. Tabla del apartado 5 del maestro

| Tema | Resultado |
|---|---|
| Ataque automático | Confirmado |
| Mandos: 84, 68/62/62, 66, 58 y 50 px | Confirmado en `ui.css:17-19` |
| Menú pegado a la habilidad 1 | Confirmado. Distancia medida en el punto 4 |
| «Sala X de 6» desaparece con «¡Esquiva!» | Confirmado: `Hud.aim()` escribe las dos en la misma pastilla |
| Peso | Confirmado. Añade «media» o «PESADA»; ligero, nada |
| Pausa | Confirmado. Además tiene anuncios opcionales, opinión y datos de prueba |
| Tres volúmenes de 0 a 10 | Confirmado |
| Nombre de 14 letras, vacío permitido | Confirmado, `hero.ts:44` |
| Seis huecos, 93 objetos, 4 rarezas | Confirmado contando los datos |
| Iconos y retrato desde la figura 3D | Confirmado |
| Fuente `Iconos` primero | Confirmado |
| 3 habilidades, 36 talentos, 12 capas | Confirmado contando los datos |
| Caminos iguales, de 9 a 13 s y sin enemigos | Confirmado: de 9,0 a 12,7 s. Longitud entre velocidad base, sin pararse |
| Aldea de 37 × 29 | Confirmado, `village.ts:81` |
| Mapa de 360 × 244 sin posición | Confirmado, `map.ts:23` |
| Rótulos en salas, todos a la vez | Confirmado |
| Sala oscura: 0,3 % casi negro | Ver el punto 4: en mi captura, 0,0 % de la sala por debajo del 3 % de luz. Misma conclusión: se ve todo |
| Pasos generados por código | Confirmado en el código. Los 24 ms son del encargo; no los he vuelto a medir |
| La tapa del cofre no se mueve | Confirmado, `stage.ts:248` |
| `part()` separa la tapa | Confirmado, `assets.ts:267`. Nadie lo usa todavía con cofres |

**Matices**
- **Recursos (1.6).** La Fase 1 dice que el ratón ve el nombre por `title`. Eso solo pasa en tienda, forja y botica (`purse()`, `ui.ts:89`). En el marcador no lo ve nadie.
- **Antorchas (1B.2).** El código y los textos las llaman faroles, y «farol» también nombra a un enemigo, el Farolero.
- **Tecla F (1.4).** Hoy suelta monedas siempre, aunque el botón no se vea.

## 2. Pantallas

Cada una tiene captura en ocho tamaños. «Letra menor» incluye adornos y cantidades sobre iconos.

| Pantalla | Dónde | Cómo se abre | Cómo se cierra | Letra menor a 360 px | Botones de menos de 48 px | Alto del contenido a 360×640, en ventanas | Nota |
|---|---|---|---|---|---|---|---|
| Título | `title()` `ui.ts:254` | Al cargar | Al elegir | 16 px | 0 de 4 | 1 | Sin salida con Esc, es lo correcto |
| Crear personaje | `createPanel()` `ui.ts:182` | Primera partida, o «Editar» en Héroe | Botón de confirmar; con partida, también cancelar | 16 px | 25 de 35 | 1,85 | — |
| Aldea, marcador | `Hud.build()` `ui.ts:307` | Al entrar | No aplica | 16 px | 0 de 5 | 1 | Recursos con icono y número, sin nombre |
| Menú redondo | `menu()` `ui.ts:297` | Botón redondo | Tocar fuera, Esc, Atrás o elegir | 16 px | 0 de 13 | 1 | En salas, pegado a los mandos (1.1) |
| Equipo | `gearPanel()` `ui.ts:136` | Menú, tecla I | ✕, Esc, Atrás | 12 px | 0 de 24 | 2,15 | — |
| Héroe y renombrar al héroe | `heroPanel()` `ui.ts:111` | Menú, tecla C o su retrato | ✕, Esc, Atrás | 12 px | 3 de 8 | 1,98 | — |
| Diario (crónica) | `questPanel()` `ui.ts:207`, pestaña `d` | Menú, tecla J en la aldea o la pastilla del objetivo | ✕, Esc, Atrás | 13,3 px | 4 de 6 | 32 | «Diario» nombra también a los datos de prueba en Pausa |
| Misiones | El mismo, `q` | Pestaña; Tomo | ✕, Esc, Atrás | 13,3 px | 6 de 7 | 3,8 | — |
| Colección | El mismo, `b` | Pestaña | ✕, Esc, Atrás | 16 px | 7 de 9 | 8,35 | — |
| Renombre | El mismo, `r` | Pestaña | ✕, Esc, Atrás | 13,3 px | 4 de 5 | 3,16 | — |
| Mapa | `mapPanel()` `map.ts:52` | Menú, tecla M | ✕ o Volver, Esc, Atrás | 16 px | 6 de 12 | 1,55 | Sin posición del héroe; no se abre en salas |
| Pausa | `settingsPanel()` `ui.ts:240` | ❚❚, Esc, Atrás | «Seguir jugando», Esc, Atrás | 16 px | 4 de 18 | 1,63 | Mezcla pausa, ajustes, partidas y pruebas |
| Gráficos | Dentro de la pausa | Pausa → Gráficos | «Volver» | 13,3 px | 0 de 14 | 2,31 | Esc no vuelve a Pausa: ver choques |
| Mis partidas | `savesPanel()` `saves.ts` | Título o Pausa | «Volver», Esc | 16 px | 0 de 5 | 1,12 | — |
| Datos de prueba | `diary()` `ui.ts:258` | Pausa | Cerrar, Esc | 16 px | 0 de 4 | 1 | Herramienta de pruebas a la vista de todos |
| Encuesta | `survey()` `ui.ts:260` | Pausa → «Dar mi opinión» | Enviar o salir | 16 px | 1 de 21 | 12 | — |
| Anuncio opcional | `adPanel()` `ads.ts:24` | Pausa, aldea | «Volver» | 16 px | 1 de 6 | 1,33 | Simulado. No sale en la web publicada |
| Puesto de Olmo | `shopPanel()` `ui.ts:156` | Usar el puesto | ✕, Esc, Atrás | 12 px | 2 de 13 | 1,72 | — |
| Pozo | `choose()` `ui.ts:72` | Usar el pozo | «Irse», Esc | 16 px | 0 de 6 | 1,2 | — |
| Diálogos | `converse()` `ui.ts:54` | Hablar | Tocar, «Saltar», Esc | 16 px | 1 de 1 | 1 | — |
| Botica | `carePanel()` `ui.ts:170` | Hablar con Ágata | ✕, Esc, Atrás | 16 px | 0 de 5 | 1,15 | Antes hay que pasar la charla |
| Forja | `gearPanel(forja)` `ui.ts:136` | Hablar con Brasa | ✕, Esc, Atrás | 12 px | 2 de 30 | 2,29 | Misma ventana que Equipo |
| Camino, marcador | `Hud.build(land)` | Ir a una zona | No aplica | 16 px | 0 de 6 | 1 | — |
| Sala, marcador | `Hud.build()` | Bajar | No aplica | 16 px | 0 de 11 | 1 | — |
| Puertas | `drawLabels()` `main.ts:430` | Limpiar la sala | No aplica | 16 px | 0 de 12 | 1 | Todos los rótulos a la vez (1B.1) |
| Sala oscura | `stage.ts:319` | Puerta oscura | No aplica | 16 px | 0 de 11 | 1 | Se ve todo (1B.2) |
| Jefe | `Hud.build()` | Última sala | No aplica | 16 px | 0 de 11 | 1 | — |
| Elegir favor | `pickBoon()` `ui.ts` | Fin de sala, altar | Elegir | 16 px | 0 de 3 | 1 | Sin salida: hay que elegir |
| Hoja suelta | `leaf()` `ui.ts:344` | Usar la hoja | «Guardar», Esc | 13,3 px | 0 de 1 | 1 | — |
| Final de expedición | `outcome()` `ui.ts:272` | Vencer o volver | Botón | 16 px | 0 de 1 | 1,44 | — |
| Caída | El mismo, tono `fall` | Morir | Botón | 16 px | 0 de 1 | 12 | — |

- **Mis partidas, código y cuenta** se abren desde la misma lista. «Cuenta» no se fotografió: abrirla contacta con el servicio de Google. Código: `account.ts:33` para entrar y `account.ts:53` para la cuenta abierta.
- **Confirmaciones:** empezar de nuevo, fundir, cambiar de partida y volver a casa usan `choose()` (`ui.ts:72`).
- **Avisos:** `toast()` (`ui.ts:288`), 2,9 s y dos a la vez; `banner()` (`ui.ts:289`) para capítulos y obras.
- **Tarjeta de héroe** (`card.ts:30`) y **película** (`ui.ts:346`): sin captura propia en esta tanda.
- **Cómo funcionan todas:** `dialog()` (`ui.ts:49`) enseña una cada vez y pone las demás en cola. No hay pila: una ventana no puede abrir otra y volver. Es lo primero que necesita la Fase 2.

## 3. Teclas y gestos

| Tecla | Hace | Dónde |
|---|---|---|
| W A S D, flechas | Andar | Siempre |
| Espacio | Esquivar; seguir en diálogos | Salas y caminos |
| 1, Q, J | Habilidad 1 | Salas |
| 2, X, K | Habilidad 2 | Salas |
| 3, Z | Habilidad 3 | Salas |
| V, L | Definitiva | Salas |
| E, Intro | Usar | Siempre |
| R | Poción | Salas |
| F | Soltar | Salas |
| I, C | Equipo, Héroe | Siempre |
| M | Mapa | Aldea y caminos |
| J | Diario | Aldea |
| N | Silencio | Siempre |
| Esc | Cierra lo abierto; si no hay nada, Pausa | Siempre |

| Gesto | Hace |
|---|---|
| Apoyar y arrastrar | Palanca flotante, en cualquier sitio libre |
| Tocar un botón | Combate: al apoyar. Menús: al levantar |
| Tocar fuera del menú redondo | Lo cierra |
| Atrás de Android | Igual que Esc; en el título, sale |
| Ratón | Solo menús: no mueve al héroe |

**Choques**
1. **J** es habilidad 1 en las salas y Diario en la aldea. El menú de la sala no ofrece Diario, así que nada lo explica.
2. **M** no hace nada en las salas, y nada avisa.
3. **Esc en Gráficos:** probado en todas las ventanas fotografiadas: no hace nada en Gráficos ni en la ventana del anuncio (error E3). Tampoco al elegir favor, pero ahí hay que elegir.
4. **Espacio e Intro** sobre un botón enfocado lo pulsan en vez de esquivar o usar. Es a propósito, para el teclado.
5. Quedan libres B, G, H, O, P, T, U, Y y Tab.

## 4. Medidas de partida

**Fluidez.** Tres vueltas, en milisegundos por imagen. Pantalla 390×844 a triple densidad, procesador frenado 4 veces y **calidad fija al máximo**. En el juego normal la calidad baja sola cuando falta fluidez, así que estas cifras son el peor caso.

| Escena | Mediana | 5 % peor | Gráfica | Dibujos | Miles de triángulos | Memoria, MB |
|---|---|---|---|---|---|---|
| Aldea, atardecer con lluvia | 16,7 / 16,7 / 16,7 | 33,5 / 16,9 / 33,4 | 15,32 / 13,55 / 14,47 | 60 / 60 / 62 | 133 | 109 / 58 / 121 |
| Camino, Cripta | 16,7 / 16,7 / 16,7 | 16,8 / 16,8 / 16,8 | 10,04 / 10,08 / 10,91 | 22 / 22 / 22 | 75 | 51 / 91 / 55 |
| Camino, Bosque | 16,7 / 16,7 / 16,7 | 16,8 / 16,8 / 16,8 | 14,17 / 12,05 / 13,4 | 22 / 22 / 22 | 178 | 65 / 111 / 67 |
| Camino, Minas | 16,7 / 16,7 / 16,7 | 16,8 / 16,8 / 33,5 | 10,8 / 10,91 / 11,59 | 23 / 23 / 23 | 95 | 90 / 104 / 77 |
| Camino, Ruinas | 16,7 / 16,7 / 16,7 | 16,8 / 16,8 / 16,8 | 12,49 / 11,47 / 12,74 | 20 / 20 / 20 | 125 | 82 / 166 / 97 |
| Camino, Palacio | 16,7 / 16,7 / 16,7 | 16,8 / 16,8 / 16,8 | 15,53 / 15 / 14,91 | 25 / 25 / 25 | 113 | 102 / 95 / 127 |
| Mazmorra, Cripta, 12 enemigos | 16,8 / 33,4 / 33,4 | 33,6 / 50,2 / 50,2 | 20,65 / 24,04 / 23,31 | 94 / 85 / 87 | 67 | 114 / 109 / 137 |
| Mazmorra, Bosque, 12 enemigos | 16,7 / 16,7 / 16,7 | 33,5 / 33,5 / 16,9 | 8,01 / 8,25 / 12,9 | 90 / 84 / 96 | 45 | 100 / 107 / 152 |
| Mazmorra, Minas, 12 enemigos | 33,4 / 33,4 / 33,4 | 50,2 / 33,6 / 50,1 | 22,17 / 22,18 / 20,67 | 85 / 79 / 82 | 70 | 125 / 116 / 121 |
| Mazmorra, Ruinas, 12 enemigos | 16,7 / 16,7 / 16,7 | 16,8 / 50,1 / 16,9 | 10,3 / 4,98 / 4,94 | 155 / 156 / 167 | 48 | 131 / 115 / 126 |
| Mazmorra, Palacio, 12 enemigos | 33,4 / 33,5 / 33,4 | 50,2 / 50,3 / 33,6 | 25,48 / 26,49 / 23,32 | 80 / 87 / 89 | 73 | 136 / 117 / 117 |
| Jefe Tesorero | 16,7 / 16,7 / 16,7 | 17 / 16,8 / 16,8 | 11,15 / 11,58 / 11,96 | 30 / 28 / 28 | 46 | 110 / 118 / 122 |

- **Ya hoy pasan del límite** (18 ms de mediana) Cripta, Minas y Palacio con 12 enemigos en este peor caso.
- La vara de las demás fases es la columna «Gráfica»: no puede empeorar más de 0,5 ms. Entre vueltas varía más que eso en casi todas las escenas: habrá que comparar varias vueltas seguidas de antes y después, no una cifra suelta.

**Descarga inicial:** 4,12 MB en 17 archivos hasta el título. Límite para el encargo (+5 %): 4,33 MB. Lo mayor son los modelos de la aldea (852 KB) y de la mazmorra (686 KB); el código, 452 KB comprimido.

**Menú y mandos:** de borde a borde, 11,6 px hasta la habilidad 1 en los cinco tamaños táctiles, en normal, zurdo y texto grande; 13,9 px con botones grandes. El encargo pide 48.


## 5. Causa de cada punto de las Fases 1 y 1B

| Punto | Causa, en el código |
|---|---|
| 1.1 Menú junto a los mandos | `.menu` se coloca con la misma medida que `.act` (`ui.css:19`). Abrirlo detiene la sala |
| 1.2 «Sala X de 6» | Un solo elemento, `data-v="goal"`, para objetivo y peligro |
| 1.3 Objetivo sin destino | `Goal` solo sabe señalar un sitio (`to`) o un botón de acción (`press`) |
| 1.4 Soltar sin motivo | `show('bdrop', taught(p, 'drop'))`: solo mira si ya se enseñó |
| 1.5 Peso mudo al ir ligero | `Hud.update()` escribe el estado solo si `r.burden` no es cero |
| 1.6 Recursos sin nombre | `Hud.build()` y `update()` pintan icono y número, sin texto |
| 1.7 Pausa y Silencio | `.sq` de 48 px con opacidad .85 |
| 1B.1 Rótulos de puerta | `drawLabels()` recorre todo `room.uses`; `facing` solo se calcula si la sala es `village` (`room.ts:356`) |
| 1B.2 Oscuridad | `stage.ts:319` baja solo luz general y sol. Siguen los tres focos, la niebla, el brillo y la exposición |
| 1B.3 Pasos | Ruido filtrado en `sfx.ts:41-66`, lanzado por reloj en `stage.ts:327`, con tintineo en cada paso (`main.ts:88`) |
| 1B.3 Esquiva | Un soplido y unos tintineos (`sfx.ts:22`) |

## 6. Pruebas que fijan lo que va a cambiar

Encontradas buscando marcas y textos en `e2e/` y `tests/`. Se reescriben **antes** de cambiar el juego, en su fase.

| Cambio | Pruebas |
|---|---|
| Silencio sale de las salas (1.1) | `e2e/audio.spec.ts:22,28,36`, `e2e/app.spec.ts:21`, `e2e/mandos.spec.ts:7` |
| Menú arriba (1.1) | `e2e/mandos.spec.ts`, `e2e/objetivo.spec.ts:13`, `e2e/inicio.spec.ts` |
| Objetivo y peligro separados (1.2) | `tests/objetivo.test.ts:34`, `tests/tutor.test.ts:18`, `e2e/objetivo.spec.ts`, `e2e/region.spec.ts:28` |
| Soltar con condición (1.4) | `tests/tutor.test.ts:23`, `e2e/tutor.spec.ts:11,15` (exigen el botón con pocas monedas) |
| Rótulos de puerta (1B.1) | `e2e/tutor.spec.ts:31-33` («puertas honestas»), `e2e/peso.spec.ts:20`, `e2e/inicio.spec.ts` («las dos puertas siguen con su rótulo»), `e2e/zonas.spec.ts`, `tests/rotulos.test.ts`, `tests/puertas.test.ts` |
| Oscuridad y premio (1B.2) | `tests/semillas.test.ts:58`, `e2e/semillas.spec.ts` (faroles), `tests/minas.test.ts:55` (Farolero), `tests/bot.ts` |
| Pasos y esquiva (1B.3) | `tests/audio.test.ts:22-29`, `e2e/audio.spec.ts` |
| Pausa nueva (4) | `e2e/semillas.spec.ts` (semilla en pausa), `e2e/tutor.spec.ts` (repetir y saltar), `e2e/audio.spec.ts` (volúmenes), `e2e/capas.spec.ts`, `e2e/guardado.spec.ts`, `e2e/nube.spec.ts`, `e2e/anuncios.spec.ts` |
| Equipo nuevo (5) | `e2e/objetos.spec.ts`, `e2e/objetivo.spec.ts`, `e2e/juego.spec.ts` |
| Habilidades por descubrir (6) | `tests/reglas.test.ts:63-84`, `tests/clases.test.ts:29-46`, `tests/tutor.test.ts:24-31`, `e2e/tutor.spec.ts` |
| Tutorial (7) | `tests/tutor.test.ts`, `tests/historia.test.ts:36`, `e2e/tutor.spec.ts`, `e2e/mandos.spec.ts` |
| Caminos (9) | `tests/region.test.ts:14-36`, `e2e/region.spec.ts` |
| Aldea (10) | `tests/aldea.test.ts:16-17`, `tests/rotulos.test.ts:18`, `tests/zonas.test.ts:122`, `e2e/recorridos.spec.ts` |
| Mapa (11) | `e2e/region.spec.ts` (rótulos del mapa), `tests/region.test.ts:33`, `e2e/peso.spec.ts` (bolsa en el mapa) |
| Cofres (12) | `tests/reglas.test.ts:46`, `tests/enemigos.test.ts:35`, `e2e/historia.spec.ts:19`, `e2e/final.spec.ts` |

**Casi todas** usan el prólogo y la entrada a la aldea para prepararse. Si cambia ese arranque, caen juntas: conviene tocar `e2e/ayuda.ts` y no cada prueba.

## 7. Archivos por fase

Previsión hecha con el maestro y el código. No he abierto las fases 2 a 15, como pide el maestro.

| Fase | Archivos principales | Riesgo |
|---|---|---|
| 1 | `ui.css`, `ui.ts`, `goal.ts`, `main.ts`, `room.ts` (E1) | Medio: arreglar E1 hace a los enemigos más eficaces |
| 1B | `main.ts`, `focus.ts`, `places.ts`, `stage.ts`, `surface.ts`, `lens.ts`, `room.ts`, `sfx.ts` | **Alto:** la oscuridad cuesta gráfica y hay tres focos |
| 2 | `ui.css`, `ui.ts` (`dialog`) | **Alto:** lo usan todas las ventanas |
| 3 | `ui.css`, `ui.ts` | Medio |
| 4, 5 y 8 | `ui.ts`, `map.ts`, `saves.ts`, `account.ts`, `ads.ts` | Medio |
| 6 | `profile.ts`, `hero.ts`, `talents.ts`, `data.ts`, `room.ts`, `run.ts` | **Alto:** partidas guardadas y equilibrio |
| 7 | `lesson.ts`, `tutor.ts`, `main.ts`, `ui.ts` | Medio |
| 9 y 10 | `region.ts`, `village.ts`, `trail.ts`, `places.ts` | **Alto:** más mundo con la gráfica justa |
| 11 | `map.ts`, `main.ts` | Medio |
| 12 | `stage.ts`, `places.ts`, `assets.ts`, `room.ts` | Medio |
| 13 y 14 | `capas.ts`, `surface.ts`, `lens.ts`, `assets.ts`, `public/modelos/` | **Alto:** coste y peso de descarga |

## 8. Riesgos
1. **Gráfica sin margen.** Hay escenas que ya pasan el límite en la línea base con el procesador frenado. Cada mejora visual hay que pagarla.
2. **La ventana común.** Cambiar `dialog()` afecta a unas 30 pantallas. Conservar las marcas `data-*` es la red de seguridad.
3. **Partidas.** La Fase 6 añade datos. Hay tres partidas guardadas para probar: la de la 0.25.0, la avanzada y la recién empezada de la 0.26.0.
4. **Prueba de Safari lenta aquí.** En este PC va a unas 10 imágenes por segundo: un fallo ahí puede ser del juego o de la lentitud. Hay que mirar cada caso.
5. **Sin teléfono real.** Fluidez, tacto y sonido en móvil siguen sin probar.

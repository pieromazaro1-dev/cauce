# Auditoría · `fase-rpg-9`

Fecha: 2027-01-02, versión 0.31.0. `fase-rpg-9` es la rama oficial y de ella sale la web; el resto, en [`RAMAS.md`](RAMAS.md). Es el juego principal: https://pieromazaro1-dev.github.io/valdehondo/.

## Cola de 8 mejoras
| Mejora | Versión | Rama | Estado |
|---|---|---|---|
| 1. Historia e intro | 0.11.0 | `mejora-1-historia` | Publicada |
| 2. Procedural y agua | 0.12.0 | `mejora-2-procedural` | Publicada |
| 3. Progresión y atributos | 0.13.0 | `mejora-3-progresion` | Publicada |
| 4. Peso, aldea y colección | 0.14.0 | `mejora-4-peso-aldea` | Publicada |
| 5. Visual | 0.15.0 | `mejora-5-visual` | Publicada |
| 6. Audio | 0.16.0 | `mejora-6-audio` | Publicada |
| 7. Anuncios | 0.17.0 | `mejora-7-anuncios` | Publicada |
| 8. Cierre | 0.18.0 | `mejora-8-cierre` | Publicada |

### Mejora 1: historia e intro (0.11.0)
Commit del juego: [`071d377`](https://github.com/pieromazaro1-dev/valdehondo/commit/071d377). Jugar: https://pieromazaro1-dev.github.io/valdehondo/

| Pedido | Estado | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| Intro con cinemática que se salta | Hecho: cinco planos, 22 s; tocar avanza, «Saltar» termina | `src/view/film.ts` | Diario → Ver la intro otra vez | [94](docs/capturas/94-intro-cinematica.jpg) |
| Crear personaje dentro de la historia | Hecho: el agua te devuelve una cara sin nombre | `createPanel()` en `src/ui/ui.ts` | Partida nueva | [94](docs/capturas/94-intro-cinematica.jpg) |
| Prólogo sin texto largo | Hecho: seis pasos, ocho palabras como mucho por paso. No bloquea: si algo se falla, sigue | `src/core/lesson.ts` | Partida nueva | [95](docs/capturas/95-prologo.jpg) |
| En 1 minuto se sabe quién eres y qué buscas | La cinemática lo dice entre los segundos 14 y 22. Un recorrido automático sale de la Cripta en 36 a 49 s, con los enemigos vencidos por atajo; una persona tardará más. **Sin medir con personas** | — | Partida nueva | — |
| Objetivo siempre visible | Hecho en aldea, salas, prólogo y jefe; probado en 4 tamaños sin tapar nada | `src/ui/ui.ts` | Mira arriba a la izquierda | [96](docs/capturas/96-diario.jpg), [97](docs/capturas/97-jefe-habla-y-aldea.jpg) |
| Diario de misión | Hecho: 5 capítulos y 16 respuestas a 5 preguntas | `src/core/lore.ts` | Toca el objetivo en la aldea | [96](docs/capturas/96-diario.jpg) |
| Vecinos con memoria | Hecho: Tomo, Brasa, Ágata, Lope y el Cobrador recuerdan respuestas; ocho charlas nuevas | `src/core/story.ts` | Contesta a Tomo y vuelve tras el primer jefe | Sin captura propia |
| Historia en objetos | Hecho: 24 legendarias, 6 conjuntos y 15 hojas sueltas | `src/core/lore.ts` | Toca una legendaria | Sin captura propia |
| Jefes que hablan | Hecho: los seis, en cada fase, al herirte y si vas con peso | `SHOUTS` en `src/core/lore.ts` | Baja a un jefe a dos tercios | [97](docs/capturas/97-jefe-habla-y-aldea.jpg) |
| Aldea que cambia | Hecho: cielo, luz, flores y banderines por capítulo | `src/view/places.ts` | Vence al primer jefe | [97](docs/capturas/97-jefe-habla-y-aldea.jpg) |

**La historia, entera (destripa el final):** el Rey no quiso morir. La muerte llama por el nombre, así que borró el suyo y fundió en monedas los de su pueblo. Cada moneda guarda los años que a esa persona le quedaban; por eso pesa, y él se los gasta. Tú llevabas sus cuentas y diste tu nombre a cambio del de Ágata. Romper el trato devuelve los nombres a todos, también al Rey, y nadie vuelve a tener poder sobre ellos. Heredarlo deja de cobrar, pero alguien tiene que quedarse de guardia: tú.

**Pruebas:** tipos y compilación, bien; 224 reglas y 65 de navegador, todas bien, tres de ellas en una segunda pasada tras corregir un solape del objetivo y adaptar una prueba al diario. 60 fps y 95 % por debajo de 16,8 ms en las seis escenas, en un PC. Carga simulada: 4,7 s con 4G normal y 13 s con 4G lenta.

**Skills usadas:** `gamedev:dialogue-systems` (memoria, condiciones y que ninguna charla quede vacía), `gamedev:rpg` (capítulos y misiones), `gamedev:level-design` (enseñar sin riesgo antes de exigir), `gamedev:game-ui-ux` (tamaños, solapes, objetivo visible).

**Sin comprobar:** móvil real y personas. Las capturas 94 a 97 son de tamaños simulados, con salas y partidas preparadas.

### Mejora 2: procedural y agua (0.12.0)
Commit del juego: [`fbd2fb6`](https://github.com/pieromazaro1-dev/valdehondo/commit/fbd2fb6). Jugar: https://pieromazaro1-dev.github.io/valdehondo/

| Pedido | Estado | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| Mazmorras por semilla | Hecho: salas, enemigos, trampas, cofres, sucesos y camino. Las salas de historia, la secreta y la del jefe siguen siendo fijas, a propósito | `src/core/dungeon.ts` | Baja dos veces a la misma zona | [99](docs/capturas/99-tres-semillas.jpg) |
| Semilla compartible | Hecho: código de 9 letras y enlace. Los objetos no son iguales: salen para la clase y el nivel de quien juega. La sala de la mitad depende de a quién hayas encontrado ya | `encode()` y `decode()` en `src/core/dungeon.ts` | Pausa → Compartir semilla | [100](docs/capturas/100-sucesos-y-semilla.jpg) |
| Jefe y mecánica de zona se mantienen | Hecho: mareas, zarzas, obelisco, losas y pinchos, colocados por la semilla | `src/core/room.ts` | Baja a las Minas | [99](docs/capturas/99-tres-semillas.jpg) |
| Mercader y altar | Hecho: una bajada siempre ofrece los dos | `route()` en `src/core/dungeon.ts` | Mira las puertas | — |
| Élite dormido, sala oscura, sala inundada y tesoro pesado | Hecho. Cada uno sale en al menos una de cada cuatro bajadas | `src/core/room.ts` | Elige su puerta: lleva el nombre | [100](docs/capturas/100-sucesos-y-semilla.jpg) |
| Río continuo, con corriente, espuma, ondas y reflejo | Hecho. Antes el dibujo volvía a parecerse a los 3,3 s; ahora la diferencia crece sin volver atrás | `src/view/alive.ts` | Métete por la orilla del río | [98](docs/capturas/98-rio-antes-despues.jpg) |
| Sonido por cercanía | Hecho: sube al acercarte y se oye del lado del río. **Falta que lo escuche una persona** | `river()` en `src/ui/audio.ts` | Acércate al río | — |
| Animaciones a saltos | Hecho: sombras y reflejos iban cada dos fotogramas; ahora en todos. No queda otra, salvo el modo de movimiento reducido | `src/view/stage.ts` | Anda por la aldea | — |

**Tres semillas para probar** (escríbelas en el mapa o abre el enlace):

| Semilla | Zona | Camino capturado |
|---|---|---|
| [`DSW-SJK-DYS`](https://pieromazaro1-dev.github.io/valdehondo/?semilla=DSW-SJK-DYS) | Cripta | Combate, combate, tesoro pesado, mercader, sala oscura, jefe |
| [`DTD-K9T-YMD`](https://pieromazaro1-dev.github.io/valdehondo/?semilla=DTD-K9T-YMD) | Bosque | Combate, élite dormido, sala inundada, altar, élite, jefe |
| [`AJB-Z9R-GHC`](https://pieromazaro1-dev.github.io/valdehondo/?semilla=AJB-Z9R-GHC) | Palacio | Combate, sala inundada, tesoro, mercader, sala oscura, jefe |

El Bosque y el Palacio solo se abren con su zona ya desbloqueada.

**Pruebas:** 241 reglas, todas bien. Generador: 13 500 salas (300 semillas por zona y tipo), todas transitables y todas distintas; 40 bajadas enteras sin atascos. Navegador: 72 pruebas; 71 bien a la primera y la de la intro falló por esperar 5 s donde la lección puede tardar 6. Ese fallo ya aparecía a veces con la 0.11.0; se alargó la espera. Rendimiento: 60 fps en las seis escenas, en un PC. Coste de dibujo por fotograma, antes y ahora: aldea 3,73 y 3,76 ms; Cripta 3,92 y 3,70; Bosque 2,55 y 2,60.

**Equilibrio, jugador normal simulado, primera vez en cada zona (gana, antes → ahora):**

| Clase | Cripta | Bosque | Minas | Ruinas | Palacio |
|---|---|---|---|---|---|
| Guerrero | 52 → 40 % | 75 → 77 % | 88 → 90 % | 64 → 66 % | 66 → 55 % |
| Mago | 25 → 32 % | 44 → 40 % | 64 → 67 % | 31 → 23 % | 32 → 38 % |
| Cazador | 67 → 69 % | 70 → 67 % | 90 → 83 % | 51 → 47 % | 61 → 45 % |

Con 100 partidas por casilla, cada cifra baila unos 10 puntos arriba o abajo. Las mayores bajadas, Cazador y Guerrero en el Palacio y Guerrero en la Cripta, se revisan en la mejora 3, que rehace los números. El jugador simulado también aprendió a usar altar y mercader, y a elegir puerta según su vida.

**Skills usadas:** `gamedev:procedural-gen` (azar propio por sistema, barrido de semillas, salas siempre transitables), `gamedev:roguelike` (lo que cada bajada garantiza), `gamedev:shader-programming` (agua), `gamedev:performance-optimization` (coste antes y después), `gamedev:router` (elegirlas).

**Sin comprobar:** móvil real, oído humano y si los sucesos divierten.

### Mejora 3: progresión y atributos (0.13.0)
Commit del juego: [`134b227`](https://github.com/pieromazaro1-dev/valdehondo/commit/134b227). Jugar: https://pieromazaro1-dev.github.io/valdehondo/

| Pedido | Estado | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| Sin techo en el 20 | Hecho. Probado hasta el nivel 5.000 sin romper números | `xpNeed()` en `src/core/growth.ts` | Héroe: ya no pone «/ 20» | [101](docs/capturas/101-dano-y-maestria.jpg) |
| Fuerza, Inteligencia y Agilidad | Hecho. Al cambiar de clase, los puntos principales van detrás | `MAIN` en `src/core/growth.ts` | Héroe → Stats | [101](docs/capturas/101-dano-y-maestria.jpg) |
| Daño base + bono = total | Hecho, con los números del combate | `anatomy()` en `src/core/sheet.ts` | Héroe → «Tu daño» | [101](docs/capturas/101-dano-y-maestria.jpg) |
| Sin stats muertas | Hecho: una prueba comprueba que cada atributo cambia algo en cada clase, del punto 0 al 500 | `stats()` en `src/core/profile.ts` | Suma un punto y mira | — |
| Maestría tras la historia | Hecho: cinco nodos sin final | `NODES` en `src/core/growth.ts` | Vence al Rey; Héroe → Maestría | [101](docs/capturas/101-dano-y-maestria.jpg) |
| Zonas, mazmorras, facciones, bestiario, colección y reputación | Hecho. Las mazmorras cuentan dentro de su zona | `renown()` en `src/core/growth.ts` | Diario → Renombre | [102](docs/capturas/102-contratos-y-renombre.jpg) |
| Pesadilla con mezcla y profundidad | Hecho. La mezcla son reglas, enemigos de otras zonas y orden de zonas; **no hay enemigos ni jefes nuevos** | `src/core/night.ts` | Mapa → Pesadilla | [103](docs/capturas/103-pesadilla.jpg) |
| Contratos diarios y semanales | Hecho | `src/core/contracts.ts` | Diario → Misiones | [102](docs/capturas/102-contratos-y-renombre.jpg) |
| Marcas | Hecho, solo personales: no hay servidor ni tabla mundial | `settleRun()` en `src/core/contracts.ts` | Diario → Renombre | [102](docs/capturas/102-contratos-y-renombre.jpg) |
| Jefe rotativo | Hecho: cambia cada lunes entre las cinco zonas | `weekZone()` en `src/core/night.ts` | Mapa → Pesadilla | [103](docs/capturas/103-pesadilla.jpg) |

Tablas de curva y daño: [`docs/DATOS.md`](docs/DATOS.md#progresión).

**Equilibrio, jugador normal simulado, primera vez en cada zona (0.12.0 → 0.13.0):**

| Clase | Cripta | Bosque | Minas | Ruinas | Palacio |
|---|---|---|---|---|---|
| Guerrero | 40 → 48 % | 77 → 72 % | 90 → 92 % | 66 → 65 % | 55 → 63 % |
| Mago | 32 → 53 % | 40 → 60 % | 67 → 90 % | 23 → 62 % | 38 → 63 % |
| Cazador | 69 → 58 % | 67 → 72 % | 83 → 93 % | 47 → 68 % | 45 → 70 % |

Con 60 partidas por casilla, cada cifra baila unos 12 puntos. Las Minas siguen siendo fáciles: se miran en la mejora 8. Tras la historia, el jugador simulado gana entre el 56 y el 70 % de los pisos de Pesadilla y sigue subiendo a las 40 expediciones.

**Pruebas:** 272 reglas (31 nuevas), todas bien. Navegador: 76 pruebas en Chrome y en el motor de Safari, todas bien, consola limpia. Rendimiento en este PC: dentro del límite de 60 fps. Partidas con el formato anterior a la 0.8.0 y con el de la 0.12.0: abren y conservan todos los puntos. Un año entero de contratos simulado: todos se pueden cumplir.

**Skills usadas:** `gamedev:rpg` (curva por objetivos, daño en capas y prueba de que nada se queda sin efecto), `gamedev:roguelike` (semilla por semana, dificultad que se apila tras ganar y marcas), `gamedev:router` (elegirlas). **De economía no hay ninguna general:** la única, `gamedev:roblox-simulator-economy`, es solo para Roblox y no se usó.

**Sin comprobar:** móvil real, y si la subida larga engancha a una persona.

### Mejora 4: peso, aldea y colección (0.14.0)
Commit del juego: [`33e244f`](https://github.com/pieromazaro1-dev/valdehondo/commit/33e244f). Jugar: https://pieromazaro1-dev.github.io/valdehondo/

| Pedido | Estado | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| Ruido que atrae enemigos | Hecho: dos por sala como mucho, y no dan experiencia ni botín, para que no salga a cuenta provocarlo | `loud()` en `src/core/room.ts` | Anda cargado en plena pelea y mira 👂 | [105](docs/capturas/105-peso-y-bolsas.jpg) |
| Esquiva más corta, más golpe y experiencia | Hecho, por tramos | `WEIGHT` en `src/core/bags.ts` | Junta monedas hasta «PESADA» | [105](docs/capturas/105-peso-y-bolsas.jpg) |
| Soltar bolsa marcada y volver por ella | Hecho. Hasta tres a la vez | `leave()` y `goBack()` en `src/core/bags.ts` | Sala tranquila → botón de soltar; luego, Mapa | [105](docs/capturas/105-peso-y-bolsas.jpg) |
| Aldea que reacciona a la última bajada | Hecho: seis vecinos con frases propias y dos recibimientos | `echo()` en `src/core/today.ts` | Vuelve de una expedición y habla con Tomo | [104](docs/capturas/104-aldea-y-coleccion.jpg) |
| Precios por día | Hecho. Una prueba comprueba en 120 días que nunca se gana comprando y vendiendo | `market()` en `src/core/today.ts` | Puesto de Olmo | — |
| Edificios que desbloquean sistemas | Hecho: taberna, torre y mercado abren algo nuevo; forja, botica y capilla ya lo hacían | `BUILD` en `src/core/profile.ts` | Reconstruye la taberna; Diario → Colección | [104](docs/capturas/104-aldea-y-coleccion.jpg) |
| Rutinas | Hecho: cuatro momentos del día según el reloj del móvil. La luz cambia con la hora desde la 0.15.0 | `HOURS` en `src/core/village.ts` | Entra por la mañana y por la noche | — |
| Cambios por historia y finales | Hecho: precios más bajos con un final, tributo diario con el otro | `factor()` y `newDay()` en `src/core/today.ts` | Termina la historia | — |
| Bestiario y vitrina | Hecho. El bestiario ya existía; la vitrina es nueva | `questPanel` en `src/ui/ui.ts` | Diario → Colección | [104](docs/capturas/104-aldea-y-coleccion.jpg) |
| Aspectos por logros | Hecho: nueve, solo cambian colores de ropa y adornos | `src/core/looks.ts` | Diario → Colección → Aspectos | [104](docs/capturas/104-aldea-y-coleccion.jpg) |
| Tarjeta de héroe | Hecho: se dibuja en el móvil y solo sale si la compartes | `src/ui/card.ts` | Diario → Colección → Tarjeta | [104](docs/capturas/104-aldea-y-coleccion.jpg) |
| Primera victoria enseñada | Hecho; quien ya había ganado no la ve | `spoils()` en `src/main.ts` | Vence al primer jefe con partida nueva | — |
| Primera muerte sin castigo duro | Hecho: equipo y materiales a casa, monedas en la bolsa | `fall()` en `src/main.ts` | Cae por primera vez | [105](docs/capturas/105-peso-y-bolsas.jpg) |

**Equilibrio, jugador normal simulado, primera vez en cada zona (0.13.0 → 0.14.0):**

| Clase | Cripta | Bosque | Minas | Ruinas | Palacio |
|---|---|---|---|---|---|
| Guerrero | 48 → 74 % | 72 → 86 % | 92 → 97 % | 65 → 75 % | 63 → 62 % |
| Mago | 53 → 56 % | 60 → 63 % | 90 → 92 % | 62 → 54 % | 63 → 69 % |
| Cazador | 58 → 72 % | 72 → 74 % | 93 → 90 % | 68 → 71 % | 70 → 59 % |

Cien partidas por casilla en la 0.14.0. **El Guerrero queda fuerte en Cripta y Bosque:** el jugador simulado va siempre cargado y es quien más partido le saca. Se ajusta en la mejora 8, junto con las Minas.

**Pruebas:** 293 reglas (21 nuevas), todas bien. Navegador: 79 pruebas en Chrome y en el motor de Safari, todas bien, consola limpia. Rendimiento en este PC: 60 fps en las cinco zonas. Una partida con el formato de la 0.13.0 abre sin perder nada.

**Skills usadas:** `gamedev:game-ai` (el ruido como sentido del enemigo, con tope y aviso; rutinas por estados), `gamedev:survival-crafting` (carga por tramos y alivio en la aldea), `gamedev:save-systems` (bolsas y día como datos, con valor inicial para partidas viejas), `gamedev:game-ui-ux` (medidor, colección y mapa). No hay una skill general de economía: los precios se comprobaron con pruebas propias.

**Sin comprobar:** móvil real, y compartir la tarjeta desde un móvil: en este PC se comprobó que se dibuja.

### Mejora 5: visual (0.15.0)
Commit del juego: [`d6e315b`](https://github.com/pieromazaro1-dev/valdehondo/commit/d6e315b). Jugar: https://pieromazaro1-dev.github.io/valdehondo/

Las capas 2, 4, 5 y 6 ya se hicieron a fondo en la 0.10.0 (abajo). Aquí se completa lo que faltaba. En cada captura, izquierda = 0.14.0 y derecha = 0.15.0, misma escena; donde hay cuatro imágenes se indica.

| Capa | Estado | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| 1. Movimiento sin tics | Hecho: capa, falda y pelo largo con muelle; el resto ya se movía desde la 0.10.0 | `trail()` en `src/view/assets.ts` | Corre con la Maga y frena | [106](docs/capturas/106-m5-movimiento.jpg) |
| 2. Materiales por zona | Ya estaban; nuevo: tierra y piedra mojadas | `soak()` en `src/view/surface.ts` | Entra cuando llueva | [107](docs/capturas/107-m5-suelo-mojado.jpg) |
| 3. Reflejos | Ya estaban; nuevo: charcos. En el Bosque reflejan la sala; en la aldea solo el color del cielo, porque reflejarla entera costaría demasiado | `src/view/climate.ts` | Bosque con lluvia | [108](docs/capturas/108-m5-reflejos.jpg) |
| 4. Luces y sombras | Hecho: sol, cielo y sombras de cuatro horas | `HOURS` en `src/view/climate.ts` | Entra de día y de noche | [109](docs/capturas/109-m5-luces-por-hora.jpg): 0.14.0, mañana, atardecer, noche |
| 5. Volumen y niebla | Hecho: bancos y rayos según hora y tiempo. Donde se pelea, con tope, para no esconder enemigos | `dress()` en `src/view/climate.ts` | Bosque con bruma | [110](docs/capturas/110-m5-niebla.jpg) |
| 6. Color por zona | Ya estaba; nuevo: la hora se mezcla encima | `src/view/climate.ts` | Bosque a horas distintas | [111](docs/capturas/111-m5-color.jpg): 0.14.0, mañana, atardecer, noche |
| 7. Postproceso | Resplandor, viñeta y bordes suaves ya estaban; nuevo: profundidad leve arriba y abajo | `focus` en `src/view/lens.ts` | Mira la puerta del fondo | [112](docs/capturas/112-m5-profundidad.jpg) |
| 8. Efectos legibles | Hecho: ruido, bolsa, zancadas, salpicaduras | `src/view/stage.ts` | Suelta una bolsa | [113](docs/capturas/113-m5-efectos.jpg) |
| 9. Clima y hora | Hecho: cinco tiempos. En la aldea cambia cada tres horas; en una expedición lo fija su semilla. Solo visual | `src/core/sky.ts` | Juega a otra hora | [114](docs/capturas/114-m5-clima.jpg) |
| 10. Vida | Hecho: respiración, jadeo, mirada y cinco clases de animales. No salen ante un jefe | `src/view/fauna.ts` | Acércate a una gallina | [115](docs/capturas/115-m5-diez-segundos.mp4) |

**Nada congelado en 10 segundos, medido en vídeo.** Parte de la imagen que cambia, y el segundo más quieto:

| Escena | 0.14.0 | 0.15.0 | Segundo más quieto, 0.15.0 |
|---|---|---|---|
| Aldea | 83 % | 82 % (95 % con lluvia) | 20 % |
| Cripta | 57 % | 59 % | 11 % |
| Bosque | 87 % | 86 % (93 % con lluvia) | 20 % |
| Ruinas | 80 % | 79 % | 14 % |
| Minas inundadas | 95 % | 95 % | 58 % |
| Palacio | 51 % | 52 % | 11 % |

Con cielo despejado el total no sube: eso ya estaba resuelto. Lo quieto en Cripta y Palacio es piedra. No es la misma medida que la tabla de la 0.10.0, así que las cifras no se comparan entre sí.

**Coste en la tarjeta gráfica de este PC, 412×915 (0.14.0 → 0.15.0):** aldea 4,16 → 4,27 ms, 4,65 con lluvia; Cripta 3,69 → 3,75; Bosque 2,62 → 2,69, 2,75 con lluvia; Ruinas 2,25 → 2,29, 2,39 con viento; Minas 3,91 → 4,00; Palacio 4,28 → 4,29. **La aldea con lluvia pasa un poco del presupuesto de 4,5 ms** que nos pusimos.

**Fluidez, procesador 4 veces más lento:** 60 fps de mediana en las seis escenas. En el combate de la Cripta con doce enemigos, uno de cada veinte fotogramas tarda el doble (33 ms); se repitió con la 0.14.0 y sale igual, no viene de esta mejora. El juego bajó solo la nitidez de 1,6 a 1,4 en las dos versiones.

**Pruebas:** 298 reglas (5 nuevas) y 81 de navegador en Chrome y en el motor de Safari, todas bien, consola limpia.

**Skills usadas:** `gamedev:game-visuals` (elegir qué cambia y comparar la misma escena), `gamedev:threejs-materials-lighting` (sol, cielo y rugosidad del suelo mojado), `gamedev:performance-optimization` (medir antes y después y repetir contra la versión vieja), `gamedev:shader-programming` (profundidad y lluvia).

**Sin comprobar:** 60 fps en un móvil de gama media. Solo hay medidas de este PC.

### Mejora 6: audio (0.16.0)
Commit del juego: [`cd2dbee`](https://github.com/pieromazaro1-dev/valdehondo/commit/cd2dbee). Jugar: https://pieromazaro1-dev.github.io/valdehondo/

**Todo es propio.** Las melodías están escritas como datos y las toca el navegador con ondas y ruido calculados: el juego no descarga ni un archivo de sonido. Los MP3 de abajo son grabaciones del propio juego, solo para escucharlas aquí.

| Pieza | Dónde | Tono | Instrumentos | Volumen (LUFS) | Pico (dB) |
|---|---|---|---|---|---|
| [El camino de vuelta](docs/audio/village.mp3) | Aldea | Re mayor, compás de tres | Flauta y arpa | -21,5 | -6,5 |
| [Umbría](docs/audio/forest.mp3) | Bosque | Mi dórico | Flauta y lengüeta | -21,6 | -2,4 |
| [Archivo de arena](docs/audio/ruins.mp3) | Ruinas | La frigio dominante | Lengüeta y clave | -23,5 | -2,4 |
| [Los sin nombre](docs/audio/crypt.mp3) | Cripta | Do menor, compás de tres | Campana y órgano | -22,9 | -4,0 |
| [Quien golpea la roca](docs/audio/mines.mp3) | Minas | Si menor | Láminas y yunque | -23,6 | -3,9 |
| [Vals de la deuda](docs/audio/palace.mp3) | Palacio | Sol menor armónico, vals | Clave y flauta | -22,8 | -3,6 |
| [Lo que pesa](docs/audio/boss.mp3) | Jefes | Do frigio; tono, escala y timbre propios en cada zona | Metales | -22,2 | -3,5 |
| [Nombre recuperado](docs/audio/victory.mp3) | Victoria | Re mayor, suena una vez | Metales y arpa | -23,0 | -6,3 |
| [Cada moneda fue una persona](docs/audio/title.mp3) | Cinemática | El tema de la aldea, lento | Campana | -24,5 | -7,0 |

De la mitad en adelante, las de zona y la de jefe llevan la capa de peligro. [Todos los efectos seguidos](docs/audio/efectos.mp3) · [Ambiente](docs/audio/ambiente.mp3) · [Mezcla de un combate](docs/audio/mezcla-combate.mp3): -19,6 LUFS y pico de -1,6 dB, dentro del objetivo para móvil (−18 ± 2, pico bajo −1).

| Pedido | Estado | Archivo | Cómo probarlo en 1 paso |
|---|---|---|---|
| Música por zona, jefe y victoria | Hecho | `TRACKS` en `src/audio/score.ts` | Entra en dos zonas distintas |
| Capa de peligro en combate | Hecho: crece con los enemigos vivos, con poca vida y según cae el jefe | `threat()` en `src/audio/band.ts` | Entra en una sala con enemigos y acaba con ellos |
| Monedas y pasos según peso y suelo | Hecho: seis suelos y tres pesos | `earth`…`marble`, `coin` y `jingle` en `src/audio/sfx.ts` | Cruza el puente de la aldea |
| Habilidades por clase | Hecho: nueve habilidades, tres definitivas, cuatro tipos de arma | `src/audio/sfx.ts` | Usa cada habilidad |
| Impactos, esquiva, legendario, puertas | Hecho: cinco materiales de golpe | `hitOf()` en `src/audio/sfx.ts` | Golpea a un guardia y a un lobo |
| Río y fuego por cercanía, viento, aves | Hecho, y además lluvia, grillos y gotas | `src/audio/ambience.ts` | Acércate al río y a un farol |
| Volúmenes y silencio rápido | Hecho | Pausa, y 🔊 bajo Pausa | [116](docs/capturas/116-m6-volumen-y-espectro.jpg) |
| Mezcla ligera para móvil | Hecho: la música se aparta en los golpes fuertes, se quita lo más grave y un tope evita la saturación. Un minuto de música se calcula aquí en menos de un segundo | `Desk` en `src/ui/audio.ts` | — |

**Pruebas:** 307 reglas (9 nuevas) y 85 de navegador en Chrome y en el motor de Safari, todas bien, consola limpia. Rendimiento: 60 fps de mediana en las seis escenas, igual que antes. Una prueba comprueba que cada compás de melodía se apoya en su acorde; otra, que el silencio es silencio.

**Skills usadas:** `gamedev:audio-design` (grupos de volumen, capas, objetivo de volumen, apartar la música), `javascript-animation-skills:soundtrack` (escribir la música para este juego en el navegador y meter las capas sin sobresaltos). No se usó ElevenLabs ni ningún generador de pago.

**Sin comprobar:** **nadie ha escuchado esto todavía.** Yo mido volumen, picos, notas y timbre, pero no oigo: si gusta, lo dices tú. Tampoco se ha probado en el altavoz de un móvil.

### Mejora 7: anuncios opcionales (0.17.0)
Commit del juego: [`1ff143f`](https://github.com/pieromazaro1-dev/valdehondo/commit/1ff143f). Jugar: https://pieromazaro1-dev.github.io/valdehondo/

Flujo completo: [117](docs/capturas/117-m7-flujo-anuncio.jpg) (aldea, elegir, ver, espera y tabla, efecto en la sala, caída) · [118](docs/capturas/118-m7-apaisado.jpg) apaisado.

| Vez de hoy | 1 | 2 | 3 | 4 | 5 | 6 o más |
|---|---|---|---|---|---|---|
| Extra | +10 % | +15 % | +20 % | +25 % | +25 % | +25 % |
| Minutos | 5 | 7 | 9 | 11 | 13 | 15 |

| Pedido | Estado | Archivo | Cómo probarlo en 1 paso |
|---|---|---|---|
| Uno cada 10 minutos, nunca obligatorio | Hecho; se puede quitar en Pausa | `waitFor()` en `src/core/ads.ts` | Toca 🎬 en la aldea |
| Experiencia incremental con tope | Hecho, tabla de arriba | `boostAt()` en `src/core/ads.ts` | 🎬, primera opción |
| No aplica a jefes ni contratos | Hecho | `src/core/room.ts` | Entra ante un jefe: el tiempo se para (⏸) |
| Levantarse, cambiar común, poción, descuento | Hecho | `support()` y `rise()` en `src/main.ts` | 🎬, o cae en una sala |
| Simulado, listo para uno real | Hecho: un solo archivo por el que pasa todo | `src/ads/provider.ts`, [guía](docs/ANUNCIOS.md) | 🎬 |
| Sin SDK ni claves | Hecho: una prueba falla si hay alguna petición fuera | `e2e/anuncios.spec.ts` | — |
| Interfaz honesta | Hecho: premio, duración, lo que queda y cuándo vuelve, antes de ver nada. Los dos botones al caer son iguales y no hay cuenta atrás | `src/ui/ads.ts` | [117](docs/capturas/117-m7-flujo-anuncio.jpg) |

**Tres cosas que el encargo no decía y decidí:** el tiempo del extra solo corre en salas donde sirve; la cuenta de veces vuelve a empezar cada día; y al levantarse, la expedición deja de contar para récords. Se cambian en `src/core/ads.ts`.

**Pruebas:** 318 reglas (11 nuevas) y 89 de navegador en Chrome y en el motor de Safari, todas bien, consola limpia. Rendimiento: 60 fps de mediana en las seis escenas, igual que antes.

**Skills usadas:** `gamedev:game-ui-ux` (tamaños, foco, textos que caben a 320 px, estado visible). **No hay ninguna skill de monetización de juegos ni de LiveOps** entre las instaladas; las de anuncios que existen son para hacer vídeos publicitarios y no aplican.

**Sin comprobar:** ningún proveedor real. Todo se guarda en el aparato, así que quien edite su partida puede saltarse la espera.

### Mejora 8: cierre (0.18.0)
Commit del juego: [`ada2126`](https://github.com/pieromazaro1-dev/valdehondo/commit/ada2126). Jugar: https://pieromazaro1-dev.github.io/valdehondo/. Sin contenido nuevo: equilibrio, arreglos y documentos.

Capturas: [119](docs/capturas/119-m8-tienda.jpg) el juego hoy · [120](docs/capturas/120-m8-arreglos.jpg) dos arreglos: el cofre del prólogo y el mapa apaisado.

**Todas las cifras de equilibrio son de un jugador artificial.** Sirven para comparar, no dicen si a una persona le divierte.

#### Primera entrada a cada zona, jugador normal
Victorias, antes → ahora. 200 partidas por casilla antes y 400 ahora; una casilla puede bailar unos 5 puntos.

| Clase | Cripta | Bosque | Minas | Ruinas | Palacio |
|---|---|---|---|---|---|
| Guerrero | 73 → 61 % | 85 → 75 % | 95 → 75 % | 70 → 64 % | 59 → 64 % |
| Mago | 54 → 56 % | 60 → 65 % | 92 → 68 % | 57 → 65 % | 69 → 66 % |
| Cazador | 71 → 72 % | 75 → 76 % | 88 → 74 % | 70 → 67 % | 64 → 64 % |

La diferencia entre la zona más fácil y la más difícil baja de 41 puntos a 20.

#### Atributos
| Puntos puestos | Cuentan como | Daño que suman |
|---|---|---|
| 10 | 10 | +60 % |
| 20 | 20 | +120 % |
| 40 | 32,5 | +195 % |
| 100 | 61,7 | +370 % |
| 200 | 100,2 | +601 % |

Fuerza da daño al Guerrero, Inteligencia al Mago y Agilidad al Cazador. Las tres dan además algo a todas las clases. Tabla completa en [docs/DATOS.md](docs/DATOS.md#atributos).

#### Curva infinita
| Nivel | Experiencia para el siguiente | Expediciones de Pesadilla | Piso | Nivel alcanzado | Horas de combate |
|---|---|---|---|---|---|
| 1 | 66 | 5 | 3 | 28 | 0,3 |
| 20 | 560 | 10 | 7 | 33 | 0,6 |
| 50 | 4.640 | 20 | 14 | 42 | 1,2 |
| 100 | 23.440 | 40 | 19 | 53 | 2,8 |
| 200 | 106.040 | 80 | 33 | 70 | 5,6 |

Las dos primeras columnas son la fórmula; las otras cuatro, una partida simulada de Guerrero tras la historia. Son cosas distintas puestas juntas para compararlas.

#### Economía
180 partidas simuladas, 60 por clase, 24 expediciones cada una (`tests/economia.ts`).

| Expediciones | Monedas que trae cada una (mediana) | Ahorradas después de gastar (mediana) |
|---|---|---|
| 1 a 3 | 91 | 5 |
| 4 a 6 | 77 | 77 |
| 7 a 12 | 158 | 291 |
| 13 a 18 | 185 | 1.084 |
| 19 a 24 | 181 | 1.995 |

| Obra | Monedas | Cuándo alcanza |
|---|---|---|
| Forja y taberna | 40 y 30 | 1.ª expedición |
| Botica | 35 | 2.ª |
| Mercado | 50 | 3.ª |
| Torre y capilla | 60 y 80 | Sin medir: piden conocer a Iria y a Teo, y el simulador no habla con nadie |

**Lo que enseña:** al principio cada moneda cuenta; desde la expedición 13 sobran. El simulador no compra en el puesto, no crea piezas y no usa remedios, así que a una persona le sobrarán menos, pero seguramente le sobren. No lo toqué: arreglarlo pide un gasto nuevo, y esta mejora no añade contenido.

#### Anuncios
Cuarenta expediciones de Pesadilla, doce partidas, con y sin experiencia extra **siempre al tope**, algo que las reglas ni permiten:

| | Piso | Nivel | Daño |
|---|---|---|---|
| Sin anuncios | 21,5 | 53,2 | 93 |
| Con el máximo permanente | 20,8 | 55,7 | 90 |

Dos niveles y medio más y ninguna ventaja: no se paga por ganar.

#### Procedural
| Comprobación | Resultado |
|---|---|
| 20.000 salas: 5 zonas × 8 tipos × 500 semillas | 0 errores y ninguna sala de repuesto |
| Tiempo por sala | Unos 0,3 ms |
| Salas distintas | 3.000 de 4.000 por zona: algunos tipos comparten planta con la misma semilla |
| 5.000 códigos para compartir, ida y vuelta | Todos correctos |

#### Jugado con teclado, sin atajos
Un programa jugó la versión compilada pulsando teclas y botones reales, sin tocar el estado: crear personaje, prólogo, aldea, Cripta, caer ante el jefe, volver y vencerlo. Seis minutos, consola limpia. Así salieron dos fallos que las pruebas no veían.

| Gravedad | Fallo | Arreglo |
|---|---|---|
| Medio | El cofre del prólogo no se dibujaba: había que chocar con él. Lo mismo podía pasar con cualquier cofre que apareciera a mitad de sala | `src/view/stage.ts`, con prueba |
| Medio | La mochila tapaba el botón de silencio. Lo rompí yo en la 0.16.0 | `src/ui/ui.ts`, con prueba en 4 tamaños |
| Leve | En apaisado, los rótulos del mapa se descolocaban | `src/ui/ui.css`, con prueba en 4 tamaños |
| Leve | La flecha guía pisaba el texto de la misión | `guide()` en `src/main.ts` |

#### Pruebas
| Comprobación | Resultado |
|---|---|
| Build y tipos | Pasó |
| Reglas | 318 de 318 |
| Navegador | 91 de 91, en Chrome y en el motor de Safari |
| Fluidez, procesador frenado 4 veces | 60 fps de mediana en las seis escenas. 95 % de los fotogramas por debajo de 16,8 ms en cinco; en combate lleno, 33 ms |
| Carga, 4G normal / lenta | 4,9 s / 13,3 s. En la 0.10.1 eran 4,6 y 13,0 |
| Consola | Limpia en todo lo anterior |

**Cuatro pruebas cambiaron de valor a propósito,** porque el equilibrio cambió: vida del Guerrero (122 → 115 y 132 → 125), orden de dificultad (las Minas van aparte del camino) y victorias mínimas contra el Capataz (14 → 10 de 40).

#### Qué creció desde la 0.10.1
| | 0.10.1 | 0.18.0 |
|---|---|---|
| Archivos de código | 39 | 61 |
| Pruebas de reglas | 213 | 318 |
| Pruebas de navegador | 60 | 91 |
| Nivel máximo | 20 | No hay |
| Salas | Fijas | Por semilla, compartibles |
| Después del final | Nada | Pesadilla, maestría, renombre y contratos |
| Historia | Diálogos | Además intro, prólogo guiado y diario |
| Aldea | Quieta | Rutinas, hora, lluvia y niebla |
| Sonido | Básico | Nueve piezas propias, efectos por clase, tres volúmenes |
| Anuncios | No | Opcionales y simulados |

#### Qué falta
1. **Probar en teléfonos reales y con personas.** Todo lo medido es un PC.
2. Decidir la licencia del proyecto.
3. Buscar «Valdehondo» en registros de marcas y tiendas.
4. Que alguien escuche la música y confirme que no recuerda a otra conocida: yo la mido, pero no la oigo.
5. Decidir los anuncios: quitarlos o conectar un proveedor real.
6. Dar salida a las monedas que sobran tarde.
7. Versión Android, cuenta de Google Play y política de privacidad.

**Skills usadas:** `gamedev:web-game-playtest` (jugar con teclado real y revisar capturas; de ahí salieron los fallos), `gamedev:rpg` (metas y tablas de equilibrio), `verify-and-stop` (qué comprobar y cuándo parar), `gamedev:itch-publish` (límites y declaración de IA en la guía de tienda), `gamedev:router` (elegir las anteriores). **No hay ninguna skill de ASO para juegos;** `expo:eas-app-stores` es para subir aplicaciones compiladas y no aplica.

### Partidas a salvo (0.18.1)
Commit del juego: [`cd64d6e`](https://github.com/pieromazaro1-dev/valdehondo/commit/cd64d6e). Jugar: https://pieromazaro1-dev.github.io/valdehondo/. Captura: [121](docs/capturas/121-mis-partidas.jpg).

**Por qué:** una persona que juega en Safari avisó de que había perdido su progreso. La causa **no se ha confirmado**. En el motor de Safari se probó una partida guardada por cada versión, de la 0.10.0 a la 0.17.0, y la 0.18.0 abrió las nueve sin cambios. Sí había huecos en el código, y se cerraron:

| Hueco | Arreglo | Archivo |
|---|---|---|
| Una partida que fallaba después de validarse se cambiaba por una vacía, sin aviso ni copia | Se aparta y se avisa | `openProfile()` en `src/core/profile.ts` |
| «Empezar de nuevo» borraba la anterior | Se aparta | `wipe()` en `src/ui/store.ts` |
| Una pestaña vieja podía pisar lo jugado en otra | Deja de guardar y ofrece abrir lo último | `saveProfile()` en `src/ui/store.ts` |
| Si el navegador no dejaba guardar, no se decía | Se avisa | `trouble()` en `src/main.ts` |
| Los enlaces de prueba guardan aparte y nadie lo sabía | Se buscan y se ofrecen | `findSaves()` en `src/ui/store.ts` |
| No había forma de sacar la partida del navegador | Código copiable o en archivo | `src/core/transfer.ts`, `src/ui/saves.ts` |

**Pruebas:** 321 reglas (3 nuevas) y 96 de navegador (5 nuevas), todas bien. Fluidez: con el PC ocupado por otros programas, 4 de 5 mediciones de la 0.18.1 se salieron del límite (95 % por debajo de 34 ms). Alternada con la 0.18.0 con el PC tranquilo, las dos dieron lo mismo y pasaron. **Límite:** si se borran los datos del navegador y no hay código guardado, no se puede recuperar. Eso solo lo resuelven las cuentas.

**Skill usada:** `gamedev:save-systems` (copia de la última buena, no sustituir en silencio, ranura aparte).

### Iconos propios, texto grande y rayas (0.23.0)
Commit del juego: [`73e8203`](https://github.com/pieromazaro1-dev/valdehondo/commit/73e8203).

| Qué | Estado | Dónde | Captura |
|---|---|---|---|
| 99 iconos propios; ningún emoji del sistema | Hecho; una regla lo vigila | `herramientas/iconos.py`, `tests/iconos.test.ts` | [128](docs/capturas/128-iconos-propios.jpg) |
| Texto grande | Hecho; ventanas principales sin cortes en 4 tamaños y 2 idiomas | `src/ui/ui.css`, `e2e/accesible.spec.ts` | [127](docs/capturas/127-texto-y-rayas.jpg) |
| Avisos con rayas | Hecho en las zonas de ataque del suelo. Las losas, rayos y zarzas propios de cada zona conservan su aspecto | `stripes()` en `src/view/fx.ts` | [127](docs/capturas/127-texto-y-rayas.jpg) |

La prueba encontró dos cortes con texto grande, corregidos: las pestañas del diario y el mapa en horizontal.

**Pruebas:** 337 reglas y 113 de 113 en navegador.

**Skill usada:** `gamedev:game-ui-ux` (el color nunca como única señal, texto ampliable, contraste).

### Preparada para Google Play (0.22.2)
Commit del juego: [`31e0d5b`](https://github.com/pieromazaro1-dev/valdehondo/commit/31e0d5b).

| Qué | Estado | Dónde |
|---|---|---|
| Paquete `.aab` de tienda | Se fabrica solo, sin firmar | `.github/workflows/android.yml` |
| La misma versión, probada | Android 15 emulado, firmada con una clave que se tira al acabar | Trabajo `telefono`, `tienda` |
| Respuestas a los formularios | Preparadas, sin enviar | [GOOGLE_PLAY.md](tienda/GOOGLE_PLAY.md) |
| Cuenta, firma definitiva, correo público y 12 personas de prueba | No. Son del dueño | — |

**Fallo visto y corregido:** en una tanda de `main`, Atrás en la portada no dejó la app en 40 segundos. La causa **no se ha confirmado**. La portada podía salir antes de que la app escuchara el botón; ahora lo escucha antes. La prueba también espera más.

**Otro fallo, del emulador:** una tanda de la versión de tienda se paró en «Atrás cierra Pausa». La captura muestra el aviso «Process system isn't responding»: se atascó el Android emulado y su aviso recibió la pulsación. La prueba oculta ya esos avisos y cuenta aparte los bloqueos de la app.

**Pruebas:** 336 reglas, 110 de 110 en navegador y, en Android 15 emulado, bien el APK de prueba y la versión de tienda. Sin probar en teléfonos reales.

**Skill usada:** ninguna propia. No hay una para publicar en Google Play un juego hecho con Capacitor.

### Toques perdidos en la app (0.22.1)
Commit del juego: [`45cf2c7`](https://github.com/pieromazaro1-dev/valdehondo/commit/45cf2c7).

En el emulador, a veces hacían falta varios toques en «Jugar», y una tanda falló con seis. Medido: con fotogramas de 2 a 4 segundos, Android tomaba el toque breve por una pulsación larga y no hacía clic. Ahora, en la app, una pulsación larga sobre un botón también lo pulsa (`longPress()` en `src/ui/native.ts`).

**Pruebas:** tres emuladores a la vez, dos pulsaciones cada uno: seis de seis al primer toque, y en cuatro actuó el arreglo. 336 reglas y las dos de navegador de la app. No se repitió la batería completa de la web: el cambio solo va en el trozo de la app.

### App de Android (0.22.0)
Commit del juego: [`92428c4`](https://github.com/pieromazaro1-dev/valdehondo/commit/92428c4). Captura: [126](docs/capturas/126-app-android.jpg), tomada en el Android emulado de GitHub.

| Qué | Estado | Dónde |
|---|---|---|
| APK de prueba | Hecho; se fabrica solo en GitHub | `.github/workflows/android.yml` |
| Botón Atrás | Hecho | `goBack()` en `src/ui/device.ts` |
| Compartir | Hecho; no probado con una app de destino real | `src/ui/native.ts` |
| La web no carga la app | Comprobado por una prueba | `e2e/app.spec.ts` |
| Entrar con Google en la app | No. Se entra con correo | [Guía](docs/ANDROID.md) |
| Publicar en Google Play | No: falta cuenta, firma y correo público | [Lista](docs/ANDROID.md) |

**Emulado en GitHub (Android 15):** todo bien. Abre, el toque responde, suena, Atrás cierra diálogos, pausa y sale, se calla y se pausa al dejar la app, y la partida sigue tras cerrarla. Encontró y se arregló una franja blanca junto a la cámara. Se intentó también Android 13: abrió y sonó, pero el emulador era demasiado lento para terminar; no cuenta como probado. Los toques perdidos se explican abajo.

**Lo que no se sabe:** cómo va en un teléfono real. El emulador dibuja sin tarjeta gráfica, así que no mide fluidez.

**Pruebas:** 336 reglas y 110 de navegador. En la última pasada falló una, la de la marea de las Minas: miraba el agua una vez por segundo y podía saltarse el momento alto. Corregida la prueba, 10 de 10. 60 fps de mediana en las seis escenas de la web.

**Skills usadas:** ninguna de las instaladas trata Android con Capacitor; las de Expo son para React Native. Se siguió la documentación oficial.

### Música de combate (0.21.0)
Commit del juego: [`d05bb17`](https://github.com/pieromazaro1-dev/valdehondo/commit/d05bb17). Captura: [125](docs/capturas/125-musica-combate.jpg) (espectro antes y después; no es una grabación de móvil).

**El problema, medido:** por encima de 300 Hz, lo que de verdad reproduce un móvil, la cripta sonaba igual en combate que en calma (−26,5 LUFS). Las capas de peligro eran casi todo graves.

| Pieza | Calma | Combate antes | Combate ahora | En apuros ahora |
|---|---|---|---|---|
| Cripta | −26,5 | −26,5 | −25,0 | −21,9 |
| Bosque | −22,6 | −23,6 | −22,3 | −20,5 |
| Minas | −28,1 | −28,1 | −26,4 | −22,8 |
| Ruinas | −26,3 | −26,7 | −25,1 | −22,5 |
| Palacio | −25,8 | −26,3 | −24,4 | −21,8 |
| Jefe de la cripta | — | −25,5 al empezar, −25,7 al final | −24,4 al empezar | −21,8 en la última fase |

Volumen en LUFS por encima de 300 Hz, 24 segundos por pieza, solo música.

| Qué | Dónde |
|---|---|
| Cuerdas, tambores, redobles y capa de furia | `battle()` en `src/audio/score.ts` |
| Aceleración con el peligro y fases del jefe | `src/audio/band.ts` |
| La música se aparta más en los golpes fuertes | `Desk.play()` en `src/ui/audio.ts` |

**Coste:** en el PC, generar la música del jefe al máximo pasa del 3,2 % al 3,7 % de un núcleo. En plena furia callan los adornos para compensar.

**Lo que no sé:** no puedo oírla. Está medida, no escuchada; que emocione lo decide el dueño. Tampoco se ha medido en un teléfono. En apuros la música sube unos 2,5 dB frente a los golpes pequeños, que no la apartan.

**Pruebas:** 336 reglas y 108 de navegador. En la pasada completa fallaron dos de navegador, con otro juego abierto en el PC: la de la nube pasó 4 de 4 al repetirla; la de tres habilidades fallaba también en la versión anterior (6 de 8), porque pulsaba antes de que acabara la habilidad previa. Corregida la prueba, 8 de 8. 60 fps de mediana en las seis escenas.

**Skills usadas:** `gamedev:audio-design` (capas verticales, cambios al compás, medir volumen).

### Decisiones del dueño (0.20.1)
Commit del juego: [`1855066`](https://github.com/pieromazaro1-dev/valdehondo/commit/1855066).

| Decisión | Qué se hizo |
|---|---|
| Quitar los anuncios simulados | Ya no salen en la aldea, en Pausa ni al caer. El enchufe sigue en `src/ads/provider.ts`, apagado y con pruebas |
| Licencia | Todos los derechos reservados: [LICENSE](LICENSE). Lo de terceros conserva la suya |
| Edad mínima para crear cuenta | 14 años |
| Correo de contacto | Falta la dirección. Mientras tanto, el contacto es GitHub |
| Música | Gusta, pero hay que mejorarla pronto |

**Pruebas:** 332 reglas y 108 de navegador, todas bien; una nueva comprueba que no sale ningún anuncio. 60 fps de mediana en las seis escenas.

### El pozo e iconos propios (0.20.0)
Commit del juego: [`b32b56a`](https://github.com/pieromazaro1-dev/valdehondo/commit/b32b56a). Capturas: [123](docs/capturas/123-pozo-y-obras.jpg) (antes, después y la pantalla) · [124](docs/capturas/124-iconos-propios.jpg).

| Qué | Estado | Dónde |
|---|---|---|
| Gasto para monedas que sobran | Hecho: cinco obras por 2.420 en total, y devolver al río sin tope | `src/core/works.ts`, `src/view/works.ts` |
| No dar ventaja | Hecho; una prueba compara fuerza y renombre antes y después: iguales | `tests/obras.test.ts` |
| No estorbar al principio | Hecho: se abre con las cuatro casas básicas | `wellOpen` |
| Iconos propios | Hecho en 41; quedan emojis del sistema en pantallas secundarias. Las 24 capturas de tienda se rehicieron | `herramientas/iconos.py` |

**Por qué esos precios:** en la simulación, tras 24 expediciones sobran unas 1.995 monedas y cada una trae unas 181. Las obras absorben ese sobrante y el río, lo que venga después. No se ha medido con personas.

**Nombre «Valdehondo»:** ninguna coincidencia exacta en una búsqueda web, Steam, App Store (EE. UU., España, México y Argentina), itch.io y los primeros resultados de Google Play. Los registros de marcas siguen sin consultar.

**Pruebas:** 332 reglas y 107 de navegador, todas bien. 60 fps de mediana en las seis escenas; la aldea con todas las obras y 60 luces mide lo mismo que sin ellas (95 % por debajo de 17 ms, dos mediciones de cada una).

**Skills usadas:** `gamedev:rpg` (gasto calculado sobre lo que gana el jugador, sin tocar la fuerza) y `gamedev:game-visuals` (mirar antes y después; así se vieron los cerezos oscuros y las piedras tapadas).

### Sonido en móvil (0.19.1)
Commit del juego: [`868a375`](https://github.com/pieromazaro1-dev/valdehondo/commit/868a375). El dueño avisó de que en su móvil no se oía nada.

**Causa hallada en el código:** el audio se activaba solo en `pointerdown`. Con el dedo, ese momento no cuenta como permiso; cuenta al levantarlo. Reproducido con una prueba que imita esa norma: 4 toques, 4 intentos rechazados. Tampoco se atendía el estado `interrupted` del iPhone ni su interruptor de silencio.

**De paso, otro fallo:** al morir un jefe, los ayudantes que estaban apareciendo o escondidos seguían vivos y la salida tardaba en abrirse. Lo destapó una prueba que fallaba a ratos. Corregido en `src/core/room.ts`, con prueba para los jefes de Cripta, Bosque, Ruinas y Minas.

**Pruebas:** 326 reglas bien. Navegador: 104 de 105 en la pasada completa; «el obelisco avisa, gira y quema» agotó su tiempo con otro juego pesado abierto en el PC, y repetida pasó 6 de 6. Fluidez: falló una medición en esas condiciones (Minas y Palacio) y pasaron las dos siguientes, a 60 fps de mediana. Una prueba nueva imita el permiso del iPhone. **Sin comprobar:** que se oiga en un teléfono real.

**Skill usada:** `gamedev:audio-design` (contexto de audio suspendido y primer sonido con entrada real).

### Cuentas (0.19.0)
Commit del juego: [`93187a6`](https://github.com/pieromazaro1-dev/valdehondo/commit/93187a6). Jugar: https://pieromazaro1-dev.github.io/valdehondo/. Captura: [122](docs/capturas/122-cuenta.jpg). Guía: [docs/CUENTAS.md](docs/CUENTAS.md).

| Comprobado en el proyecto real de Firebase | Resultado |
|---|---|
| Reglas: 17 casos de leer, escribir y borrar, propios y ajenos | 17 de 17 |
| Subir en Chrome, bajar en el motor de Safari, avanzar allí y recibirlo de vuelta | Bien |
| Borrar la cuenta desde el juego; el servidor confirma que ya no existe | Bien |
| Google: la ventana de acceso abre sin error en Chrome y en el motor de Safari | Bien |

**Pruebas:** 325 reglas y 104 de navegador, todas bien. Fluidez: 60 fps de mediana en las seis escenas; 95 % de los fotogramas por debajo de 34 ms, dos mediciones de dos.

**Sin comprobar:** terminar el acceso con una cuenta de Google de verdad, que lleguen los correos de confirmación y de contraseña, y un iPhone real.

**Datos personales:** ahora sí se guardan, solo de quien crea cuenta: correo y partida. [Privacidad](https://pieromazaro1-dev.github.io/valdehondo/privacidad.html). El contacto y la edad mínima (14) son provisionales, a falta de que los confirme el dueño.

**Skill usada:** `gamedev:save-systems` (número de versión en el servidor, envío que se reconoce al repetirse, preguntar ante un conflicto).

## Lo que hay hoy
| Parte | Estado real |
|---|---|
| Zonas | Cinco: Cripta, Bosque, Ruinas, Palacio y Minas (opcional). Seis salas cada una, seis jefes y dos finales |
| Habilidades por clase | Tres activas a la vez, una definitiva y una pasiva para Guerrero, Mago y Cazador; 36 talentos |
| Equipo | Seis huecos, 69 objetos normales, 24 legendarios, cuatro rarezas y seis conjuntos |
| Personalización | Dos sexos, dos peinados por sexo, 7 colores de pelo, 6 de piel, 6 de ropa, sombrero y apodo |
| Seis capas visuales | Las seis hechas, más hora, tiempo y suelo mojado |
| Salas | Generadas por semilla, compartibles |
| Tras la historia | Sin nivel máximo; Pesadilla, maestría, renombre y contratos |
| Sonido | Nueve piezas y todos los efectos, propios |
| Anuncios | Ninguno |

## Cierre (0.10.1)
Histórico: así estaba antes de las ocho mejoras. El cierre actual es la [mejora 8](#mejora-8-cierre-0180).

| Comprobación | Resultado |
|---|---|
| Build, tipos, reglas y navegador | Pasó todo: 213 pruebas de reglas y 61 de navegador. Detalle en la sección 4 |
| Fluidez | Las seis escenas a 60 fps y 95 % por debajo de 16,8 ms, tres mediciones de tres. En un PC, no en un teléfono |
| Carga | 4,6 s con 4G normal y 13 s con 4G lenta, simuladas |
| Consola | Limpia en título, creación, equipo, aldea, las cinco zonas y dos jefes |
| Bugs graves abiertos | Ninguno conocido |
| Corregido en el cierre | Un fallo real en pantallas táctiles: ventanas que se cerraban solas. Ver sección 6 |

**Lo que falta de verdad:** probar en teléfonos y con personas, decidir la licencia, revisar el nombre y oír el sonido. No hay tienda, anuncios, pase ni versión para Android.

Capturas finales, del juego actual: [82 título](docs/capturas/82-final-titulo.jpg), [83 creación](docs/capturas/83-final-creacion.jpg), [84 aldea](docs/capturas/84-final-aldea.jpg), [85 río](docs/capturas/85-final-rio.jpg), [86 Cripta](docs/capturas/86-final-cripta.jpg), [87 Bosque](docs/capturas/87-final-bosque.jpg), [88 Ruinas](docs/capturas/88-final-ruinas.jpg), [89 Minas](docs/capturas/89-final-minas.jpg), [90 Rey](docs/capturas/90-final-palacio-jefe.jpg), [91 Madre Zarza, apaisado](docs/capturas/91-final-apaisado-jefa.jpg), [92 equipo](docs/capturas/92-final-equipo.jpg) y [93 mapa](docs/capturas/93-final-mapa.jpg). Son tamaños de móvil simulados y salas preparadas, no ganadas jugando.

## Las seis capas, corregidas (0.10.0)
Misma escena y misma cámara que en la auditoría de abajo. Cada captura enseña el antes y el después. Las escenas están preparadas, no ganadas jugando.

| Capa | Qué se hizo | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| 1. Movimiento | Hecho: viento con ráfagas y fase propia por planta, agua con corriente, llamas, brasas, polvo, hojas, humo, molino, aves y vecinos que pasean, trabajan y se paran a hablar | `src/view/surface.ts`, `alive.ts` | Quédate quieto diez segundos en la aldea | [74](docs/capturas/74-capa1-movimiento.jpg), [75](docs/capturas/75-capa1-mapa-de-movimiento.jpg) |
| 2. Materiales | Hecho: piedra con grietas y musgo, madera con vetas, metal con óxido, tela y cuero mates. Acabado propio en las seis zonas. Los caminos ya no tienen borde en zigzag | `KIND` y `FINISH` en `src/view/surface.ts` | Compara un muro de la Cripta con uno de las Ruinas | [76](docs/capturas/76-capa2-materiales.jpg) |
| 3. Reflejos | Hecho: agua, hielo y mármol pulido reflejan la sala, con ondas y desenfoque. Los metales reflejan un degradado con los colores de la zona, no los objetos de alrededor | `src/view/mirror.ts` | Entra en el Palacio y mira el suelo | [77](docs/capturas/77-capa3-reflejos.jpg) |
| 4. Luces | Hecho: resplandor solo en lo que brilla; faroles, ventanas, antorchas, hechizos y botín. Sombra de contacto bajo personajes y objetos | `src/view/lens.ts`, `fx.ts` | Acércate a un farol de la aldea | [78](docs/capturas/78-capa4-luces.jpg) |
| 5. Volumen | Hecho: haces entre árboles, ventanas y puertas, bruma baja por bancos y polvo luminoso. Se dibujan por debajo de los avisos rojos | `Shafts` en `src/view/alive.ts` | Entra en el Bosque | [79](docs/capturas/79-capa5-volumen.jpg) |
| 6. Color | Hecho: aldea cálida, Cripta fría, Bosque húmedo, Ruinas doradas y Palacio desaturado. Los rojos de aviso y los colores vivos no se apagan, y los personajes llevan un filo de luz | `GRADES` en `src/view/lens.ts` | Pasa de la aldea a la Cripta | [80](docs/capturas/80-capa6-color.jpg) |

Las seis zonas a la vez, diez segundos: [81, vídeo](docs/capturas/81-las-seis-zonas-10s.mp4).

### El criterio, medido
| Escena, 412×915 | Imagen que cambia en 10 s, antes → ahora | Tarjeta gráfica, antes → ahora |
|---|---|---|
| Aldea | 25 → 96 % | 1,9 → 4,1 ms |
| Cripta | 26 → 76 % | 1,4 → 3,5 ms |
| Minas inundadas | 66 → 99 % | 1,4 → 3,6 ms |
| Palacio | 34 → 75 % | 1,6 → 4,4 ms |
| Bosque | 18 → 94 % | 1,1 → 2,6 ms |
| Ruinas | 7 → 96 % | 1,1 → 2,2 ms |

- **Movimiento:** lo que queda quieto en la Cripta y el Palacio son suelo, muros y columnas de piedra.
- **Coste:** la imagen cuesta entre 2 y 2,8 veces más que en la 0.9.0. Queda dentro del presupuesto de 4,5 ms, con poco margen en el Palacio. La nitidez máxima baja de 1,75 a 1,6 para pagarlo.
- **60 fps en un móvil de gama media: sin confirmar.** No se ha medido en un teléfono. Con la estimación de abajo (tres veces más lento), el Palacio rondaría 13 ms de los 16,7 disponibles.
- **Si un móvil no llega**, el juego se ajusta solo, en este orden: nitidez, reflejos, resplandor, más nitidez y, al final, sombras. En el Palacio eso baja de unos 4,4 a 2 ms. Si no gana fluidez, devuelve toda la calidad.

## Las seis capas, antes de tocar nada (0.9.0)
Medido y mirado sobre la 0.9.0 compilada, en salas preparadas y detenidas tras 150 pasos exactos, para repetir después la misma escena con la misma cámara.

| Capa | Qué hay | Qué se ve plano o falso | Qué cuesta rendimiento | Captura |
|---|---|---|---|---|
| 1. Movimiento | Agua que se desliza, halos que laten, luciérnagas y animaciones de personajes | En rojo, lo que no cambia en 10 segundos: tres cuartos de la aldea y el 93 % de las Ruinas. Árboles, hierba, estandartes, humo y molino están congelados. No hay llamas: solo un halo. Los vecinos no andan nunca | Las luciérnagas se mueven una a una en el procesador | [68](docs/capturas/68-auditoria-1-movimiento.jpg) |
| 2. Materiales | Un único material mate para todo; color plano por cara | Piedra, madera, metal, tela y hierba responden igual a la luz: todo parece plástico. Los caminos de la aldea tienen el borde en zigzag. Ninguna zona tiene materiales propios, solo otro tinte | Casi nada: es lo más barato posible, y ahí está el margen | [69](docs/capturas/69-auditoria-2-materiales.jpg) |
| 3. Reflejos | Ninguno | El agua es una lámina de color con rayas. El suelo del Palacio y los metales no reflejan nada. No existe hielo en el suelo | Nada | [70](docs/capturas/70-auditoria-3-reflejos.jpg) |
| 4. Luces | Halos pegados sobre las antorchas y el botín | El halo no ilumina ni desborda; las ventanas están apagadas. Barriles y columnas flotan: casi no hay sombra de contacto | Tres luces puntuales se calculan también en la aldea, donde están a cero | [71](docs/capturas/71-auditoria-4-luces.jpg) |
| 5. Aire | Niebla uniforme por distancia y columnas de luz planas en las salidas | No hay rayos entre los árboles, ni bruma a ras de suelo, ni polvo. El aire no existe | La superposición de halos grandes | [72](docs/capturas/72-auditoria-5-aire.jpg) |
| 6. Color | Una paleta por sala, sin ajuste final | La aldea es verde chillón, no cálida; la Cripta es marrón rosada, no fría; el Palacio final está tan saturado como el resto | Nada | [73](docs/capturas/73-auditoria-6-color.jpg) |

### De dónde se parte
| Escena, 412×915 con nitidez 1,75 | Parte de la imagen que cambia en 10 s | Tarjeta gráfica | Procesador al dibujar | Dibujos |
|---|---|---|---|---|
| Aldea junto al río | 25 % | 1,9 ms | 0,9 ms | 65 |
| Cripta | 26 % | 1,4 ms | 0,5 ms | 45 |
| Minas inundadas | 66 % | 1,4 ms | 0,6 ms | 53 |
| Palacio | 34 % | 1,6 ms | 0,8 ms | 53 |
| Bosque | 18 % | 1,1 ms | 0,5 ms | 63 |
| Ruinas | 7 % | 1,1 ms | 0,4 ms | 65 |

La tarjeta es una GTX 750 Ti a plena frecuencia, unas tres veces más rápida que la de un móvil de gama media: es una estimación por potencia de cálculo, no una medida en un teléfono. **Presupuesto que se pone esta fase:** 4,5 ms por fotograma en esta tarjeta, para dejar sitio dentro de los 16,7 ms de los 60 fps. En el porcentaje de movimiento cuentan también los personajes; el vídeo se comprime, así que es aproximado.

## El valle entero (0.9.0)
| Pedido | Estado | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| Aldea central segura | Hecho: sin enemigos, con las cinco puertas alrededor | `src/core/village.ts`, `src/view/places.ts` | Pulsa Continuar | [55](docs/capturas/55-aldea-por-reconstruir-movil.png), [56](docs/capturas/56-aldea-reconstruida-movil.png) |
| Zonas en orden de dificultad | Hecho: Cripta, Bosque, Ruinas y Palacio. Las Minas quedan opcionales | `ORDER` y `ZONES` en `src/core/run.ts` | Botón Mapa | [57](docs/capturas/57-mapa-cinco-zonas-movil.png) |
| Cripta mejorada | Hecho: salas nuevas con sarcófagos y placas de pinchos | `Spikes` y `VAULTS` en `src/core/wilds.ts` | Baja a la Cripta; salen al azar | [60](docs/capturas/60-cripta-pinchos-movil.png) |
| Bosque, sin recolorear la cripta | Hecho: suelo, árboles, troncos y luz propios | `src/view/wild.ts` | Mapa → Bosque | [61](docs/capturas/61-bosque-movil.png) |
| Ruinas, sin recolorear la cripta | Hecho: arena, sillares, columnas y obelisco propios | `src/view/wild.ts` | Mapa → Ruinas | [63](docs/capturas/63-ruinas-obelisco-movil.png) |
| Zona final | Hecho: el Palacio, que ahora se abre al vencer al Archivista | `src/core/run.ts` | Mapa → Palacio | [67](docs/capturas/67-palacio-movil.png) |
| Enemigos con conducta distinta | Hecho: 8 nuevos. El Lobo espera turno, el Brote deja zarzas, el Esporón se entierra, el Ciervo se estrella, el Escarabajo rebota, la Centinela solo anda si no la miras, la Vidente se desvanece y el disco vuelve | `src/core/beasts.ts` | Entra varias veces en cada zona | [66](docs/capturas/66-criaturas-nuevas.png) |
| Élites | Hecho: los mismos seis rasgos, también en las criaturas nuevas | `src/core/room.ts` | Sala de élite | Sin captura propia |
| Jefe con fases por zona | Hecho: la Madre Zarza y el Archivista, tres fases cada uno. Los otros cuatro ya las tenían | `src/core/beasts.ts` | Llega a la sala 6 | [62](docs/capturas/62-madre-zarza-apaisado.png), [64](docs/capturas/64-archivista-apaisado.png) |
| Recompensa por zona | Hecho: 3 armas y 3 legendarias propias en Bosque y en Ruinas, y un material: retales y esencia. La primera victoria da una legendaria de la zona | `src/core/data.ts`, `run.ts` | Botón Mapa → zona | [57](docs/capturas/57-mapa-cinco-zonas-movil.png) |
| Puerta de acceso clara | Hecho: una por zona, con rótulo; cerrada, dice qué falta | `GATES` en `src/core/village.ts` | Camina al oeste de la aldea | [56](docs/capturas/56-aldea-reconstruida-movil.png) |
| Atajo de vuelta | Hecho: piedra de camino en la sala 4; con la torre, también de ida | `WAY` en `src/core/run.ts` | Sala 4 de cualquier zona | [65](docs/capturas/65-iria-piedra-de-camino-movil.png) |
| Vecinos con función | Hecho: Brasa forja, Olmo vende, Tomo lleva las misiones y Ágata cura. Iria y Teo abren la torre y la capilla | `src/core/story.ts`, `src/main.ts` | Habla con cada uno | [59](docs/capturas/59-botica-agata-movil.png) |
| Misiones principales y secundarias | Hecho: 4 principales y 14 secundarias, con objetivo, marcador, flecha y recompensa. Se sigue la que elijas | `src/core/quests.ts` | Botón Misiones | [58](docs/capturas/58-misiones-movil.png) |
| Reconstruir desbloquea juego | Hecho: forja, taberna, botica, torre (atajos), mercado (renovar la tienda) y capilla (un favor al salir) | `BUILD` en `src/core/profile.ts` | Toca un edificio con 🔨 | [55](docs/capturas/55-aldea-por-reconstruir-movil.png) |
| Progresión y guardado por zona | Hecho: peligro, mejor sala, victorias y piedra de camino de cada zona | `zones` en `src/core/profile.ts` | Botón Mapa | [57](docs/capturas/57-mapa-cinco-zonas-movil.png) |
| Equilibrio | Primera entrada, jugador artificial normal (80 partidas): Bosque 65 a 81 %, Ruinas 56 a 65 %, Palacio 63 a 73 %. Meta, 60 a 80 %. **Fuera de meta:** las Minas, opcionales, 88 a 90 %: se llega más fuerte que antes. Sin medir con personas | `src/core/run.ts` | `npm run equilibrio` | — |
| La partida sigue valiendo | Hecho: no se pierde nada, y quien tenía el Palacio abierto lo conserva | `tests/zonas.test.ts`, `e2e/zonas.spec.ts` | Abre el enlace con tu partida | [17](docs/capturas/17-guardado.png) |

Las capturas 55 a 67 usan partidas y salas preparadas, con mucha vida para que dé tiempo a mirar; no están ganadas jugando. La 66 es una hoja con los retratos del propio juego. Las tres páginas arrancadas salen ahora en cualquier zona, una por zona.

## Clases y equipo (0.8.0)
| Pedido | Estado | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| Ataque básico propio | Hecho: Tajo, Descarga y Disparo, con su ficha | `BASIC` en `src/core/hero.ts` | Botón Héroe → Habilidades | [50](docs/capturas/50-habilidades-movil.png) |
| 3 habilidades activas | Hecho: las tres a la vez, un botón cada una. La tercera se abre a nivel 4 | `src/core/hero.ts`, `room.ts` | Q, X y Z en combate | [52](docs/capturas/52-tres-habilidades-apaisado.png), [53](docs/capturas/53-tres-habilidades-320.png) |
| Definitiva | Hecho; ya existía | `src/core/talents.ts` | V cuando brille | [definitivas](muestra/definitivas-y-talentos.png) |
| 1 pasiva por clase | Hecho: Temple, Resonancia y Rastro | `PASSIVES` en `src/core/hero.ts` | Botón Héroe → Habilidades | [50](docs/capturas/50-habilidades-movil.png) |
| 2 rutas de talentos por clase | Hecho: los 36 talentos, en 6 rutas con nombre. Con 4 de la misma hay un extra | `ROUTES` en `src/core/talents.ts` | Botón Héroe → Talentos | [51](docs/capturas/51-rutas-talentos-movil.png) |
| Esperas visibles | Hecho: segundos sobre cada botón | `src/ui/ui.ts` | Usa una habilidad | [52](docs/capturas/52-tres-habilidades-apaisado.png) |
| Arma, armadura, casco, botas y accesorio | Hecho, más la mochila que ya había. Icono propio cada pieza; las legendarias comparten forma con su pieza normal, con fondo dorado y destellos propios | `src/core/data.ts`, `src/view/wear.ts`, `relics.ts` | Botón Equipo | [49](docs/capturas/49-equipo-conjunto-movil.png) |
| Aspecto visible | Hecho en arma, armadura, casco y botas. Accesorio y mochila no se ven en la figura. El casco se puede ocultar | `src/view/wear.ts`, `assets.ts` | Equipa un casco | [54](docs/capturas/54-seis-conjuntos.png) |
| Rareza, stats y nivel requerido | Hecho. Los objetos antiguos no piden nivel | `forgeItem()` en `src/core/profile.ts` | Toca un objeto | [49](docs/capturas/49-equipo-conjunto-movil.png) |
| Conjuntos con 2 y 4 piezas | Hecho: 6, dos por clase | `SETS` en `src/core/data.ts` | Ponte dos piezas iguales | [49](docs/capturas/49-equipo-conjunto-movil.png), [54](docs/capturas/54-seis-conjuntos.png) |
| Botín en cripta | Hecho: sueltan los seis huecos, retales y esencia | `src/core/room.ts` | Vence una sala | Sin captura propia |
| Tienda en la aldea y venta | Hecho: puesto de Olmo | `src/view/places.ts`, `shopPanel()` en `src/ui/ui.ts` | Habla con Olmo, junto a la forja | [46](docs/capturas/46-puesto-olmo-movil.png), [47](docs/capturas/47-tienda-comprar-movil.png) |
| Crear con materiales | Hecho: en la forja, eliges la pieza exacta | `craft()` en `src/core/profile.ts` | Brasa → Crear | [48](docs/capturas/48-crear-equipo-movil.png) |
| Nada pay-to-win | Hecho: solo monedas del juego; no hay pagos | `PRICE` en `src/core/profile.ts` | Tabla en [docs/DATOS.md](docs/DATOS.md) | — |
| Equilibrio | Primera entrada, jugador artificial normal: Cripta 50 a 63 %, Minas 62 a 77 %, Palacio 63 a 75 % (60 partidas). La 4.ª de la Cripta da 82 a 88 %, algo por encima de la meta de 60 a 80 %. Sin medir con personas | `src/core/run.ts` | `npm run equilibrio` | — |
| La partida sigue valiendo | Hecho: las antiguas reciben casco y botas de inicio, y ningún número baja | `tests/reglas.test.ts`, `tests/clases.test.ts` | Abre el enlace con tu partida | [17](docs/capturas/17-guardado.png) |

Las capturas 46 a 53 usan una partida preparada, no ganada jugando. La 54 es un montaje con los retratos e iconos del propio juego.

## Fase RPG 5
| Pedido | Estado | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| Palacio del Rey | Hecho: 6 salas. Se abre al vencer al Capataz | `src/core/run.ts`, `src/view/palace.ts` | Botón Mapa → Palacio | [40](docs/capturas/40-palacio-enemigos-movil.png), [45](docs/capturas/45-mapa-tres-zonas-movil.png) |
| Losas del tributo | Hecho: avisan, cobran y curan enemigos | `src/core/toll.ts` | Pisa una losa que brille | [39](docs/capturas/39-losas-movil.png) |
| 3 enemigos | Hecho: Alabardero, Heraldo y Ladrón de nombres. Son esqueletos del mismo paquete con piezas propias | `src/core/room.ts`, `src/view/foes.ts` | Entra tres veces en el Palacio | [40](docs/capturas/40-palacio-enemigos-movil.png) |
| Jefe final con 3 fases | Hecho: el Rey sin Nombre | `decree()` en `src/core/room.ts` | Llega a la sala 6 del Palacio | [41](docs/capturas/41-rey-movil.png) |
| Final 1: romper el trato | Hecho, con tu nombre y créditos | `ENDINGS` en `src/core/story.ts` | Vence al Rey | [42](docs/capturas/42-eleccion-final-movil.png), [43](docs/capturas/43-aldea-tras-final.png) |
| Final 2: heredar la corona | Hecho. Pide tres páginas, una por zona, tras los muros agrietados | `PAGES` en `src/core/run.ts` | Vence al Rey con las tres | [42](docs/capturas/42-eleccion-final-movil.png), sin las tres |
| Cierre de vecinos | Hecho: Ferrán vuelve con Tomo; charlas nuevas de Brasa, Ágata, Lope y el Cobrador según el final | `src/core/story.ts` | Habla con ellos tras el final | [43](docs/capturas/43-aldea-tras-final.png) |
| Encargos | Hecho: 4 de historia y un tablón sin fin | `src/core/quests.ts` | Botón Encargos | [44](docs/capturas/44-encargos-movil.png) |
| Botín de zona | Hecho: 3 armas y 3 legendarias | `src/core/data.ts` | Vence salas del Palacio | Sin captura propia |
| Seguir tras el final | Hecho: la aldea cambia y el otro final se puede ver en la misma partida | `finale()` en `src/main.ts` | Vuelve a vencer al Rey | [43](docs/capturas/43-aldea-tras-final.png) |
| Equilibrio | Primera entrada: el jugador artificial normal gana 79, 82 y 61 % (guerrero, mago, cazador; 150 partidas); meta, 60 a 80 %. Sin medir con personas | `src/core/run.ts` | `npm run equilibrio` | — |
| Peligro 8 y 10 con equipo +8 | Medido, y suavizado porque era un muro | `steep()` en `src/core/run.ts` | Tabla en [docs/DATOS.md](docs/DATOS.md) | — |
| La partida sigue valiendo | Hecho: solo se añaden datos | `tests/palacio.test.ts` | Abre el enlace con tu partida | [17](docs/capturas/17-guardado.png) |

Las capturas 39 a 45 usan salas y partidas preparadas, no ganadas jugando.

## Fase RPG 4
| Pedido | Estado | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| Minas Ahogadas | Hecho: 6 salas, 4 formas de sala y la del jefe | `src/core/run.ts`, `src/view/mine.ts` | Vence a un jefe de la Cripta y cruza el puente | [38](docs/capturas/38-verja-apaisado.png) |
| Agua que sube | Hecho: avisa, frena y arrastra monedas; las tarimas quedan secas | `src/core/water.ts` | Espera 11 s en una sala con combate | [35](docs/capturas/35-minas-agua-movil.png) |
| 3 enemigos | Hecho: Minero, Ahogado y Farolero. Son esqueletos del mismo paquete con piezas propias | `src/core/room.ts`, `src/view/foes.ts` | Baja a las Minas tres veces | [36](docs/capturas/36-enemigos-minas-apaisado.png) |
| Jefe con 3 fases | Hecho: el Capataz | `command()` en `src/core/room.ts` | Llega a la sala 6 de las Minas | [37](docs/capturas/37-capataz-apaisado.png) |
| Mapa por anillos | Hecho como pantalla para elegir zona. No es un mundo que se recorra a pie | `src/ui/map.ts` | Botón Mapa en la aldea | [34](docs/capturas/34-mapa-movil.png) |
| Botín de zona | Hecho: 3 armas, 3 legendarias y plata ahogada para llegar a +8 | `src/core/data.ts`, `profile.ts` | Vence salas de las Minas | Sin captura propia |
| Historia corta | Hecho: verja, Lope, dos encargos y segunda página | `src/core/story.ts`, `quests.ts` | Habla con Lope en la aldea | [38](docs/capturas/38-verja-apaisado.png) |
| Equilibrio | Primera entrada a las Minas: el jugador artificial normal gana 82, 73 y 69 % (guerrero, mago, cazador); meta, 60 a 80 %. Sin medir con personas | `src/core/run.ts` | `npm run equilibrio` | — |
| La partida sigue valiendo | Hecho: solo se añaden datos | `tests/minas.test.ts` | Abre el enlace con tu partida | [17](docs/capturas/17-guardado.png) |

Las capturas 34 a 38 usan salas y partidas preparadas, no ganadas jugando.

## Fase RPG 3
| Pedido | Estado | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| 5 enemigos nuevos | Hecho. Son esqueletos del mismo paquete con piezas y color propios | `src/core/room.ts`, `src/view/foes.ts` | Baja varias veces: entra uno nuevo por expedición | [29](docs/capturas/29-enemigos-nuevos.png) |
| 2 rasgos de élite | Hecho: Gélido y Gemelo. Se distinguen por el brillo | `src/core/room.ts` | Entra en una sala de élite | Sin captura propia |
| Tesorero con 3 fases y memoria | Hecho | `turn()` en `src/core/room.ts` | Llega a la sala 6 | [31](docs/capturas/31-jefe-apaisado.png) |
| Segundo jefe | Hecho: la Campanera | `toll()` en `src/core/room.ts` | Vence al Tesorero y baja en peligro 1 | [30](docs/capturas/30-campanera-movil.png) |
| Peligro con reglas nuevas | Hecho en 2, 4, 6 y 8 | `RULES` en `src/core/run.ts` | Lee cada nivel al bajar | [33](docs/capturas/33-peligro-reglas-movil.png) |
| Bestiario | Hecho. Empieza en cero: antes no se contaba | `questPanel()` en `src/ui/ui.ts` | Encargos → Bestiario | [32](docs/capturas/32-bestiario-movil.png) |
| Barra del jefe en horizontal | Hecho, probada en 4 tamaños simulados | `src/ui/ui.css` | Gira el móvil ante el jefe | [31](docs/capturas/31-jefe-apaisado.png) |
| Equilibrio | En la 4.ª expedición el jugador artificial normal gana 66, 73 y 82 % según clase; meta, 60 a 80 %. Sin medir con personas | `src/core/run.ts` | `npm run equilibrio` | — |
| La partida sigue valiendo | Hecho: solo se añaden datos | `tests/enemigos.test.ts` | Abre el enlace con tu partida | [17](docs/capturas/17-guardado.png) |

Las capturas 29 a 33 usan salas y partidas preparadas, no ganadas jugando. La 29 reúne a los cinco nuevos y a un Guardia para comparar; en el juego salen como mucho dos tipos nuevos por sala.

## Fase RPG 2
| Pedido | Estado | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| Imagen propia por objeto | Hecho: 12 armas, 12 armaduras, 6 amuletos y 3 mochilas. Una legendaria comparte figura con su objeto base, salvo cuatro armaduras | `src/view/relics.ts` | Botón Equipo | [24](docs/capturas/24-forja-movil.png) |
| Armaduras por clase, visibles | Hecho: 3 por clase, más las 3 comunes | `outfit()` en `src/view/assets.ts` | Equipa una armadura | [28](docs/capturas/28-armaduras.png), [27](docs/capturas/27-cripta-movil.png) |
| Arma nueva por clase | Hecho: Hacha de verdugo, Báculo de hueso, Ballestas gemelas | `src/core/data.ts` | Gana expediciones | [28](docs/capturas/28-armaduras.png) |
| 3 amuletos y 6 legendarias | Hecho: cada legendaria cambia una regla y tiene prueba | `src/core/data.ts`, `room.ts` | Toca una legendaria | [25](docs/capturas/25-legendaria-movil.png) |
| Mochila | Hecho: ordenar, bloquear, fundir lo que sobra y aviso ▲. El aviso es una estimación | `src/ui/ui.ts`, `src/core/sheet.ts` | Habla con Brasa | [24](docs/capturas/24-forja-movil.png) |
| Dificultad creciente | Hecho: peligro 0 a 10. En la 4.ª expedición el jugador artificial normal gana 68, 74 y 78 % según clase; antes, 100 %. Sin medir con personas | `src/core/run.ts` | Vence al jefe y vuelve a bajar | [26](docs/capturas/26-peligro-movil.png) |
| La partida sigue valiendo | Hecho: ningún objeto cambia de nombre interno; las expediciones a medias se pueden terminar | `tests/equipo.test.ts` | Abre el enlace con tu partida | [17](docs/capturas/17-guardado.png) |

Las capturas 24 a 27 usan una partida preparada con botín, no ganada jugando. La 28 es una hoja de revisión hecha con las figuras del juego.

## Fase RPG 1
| Pedido | Estado | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| Nivel y experiencia | Hecho: ya existían; ahora con barra y «Nivel 2 / 20» | `src/core/profile.ts` | Botón Héroe | [22](docs/capturas/22-heroe-antes-despues.png) |
| Vida, daño, defensa, velocidad, crítico y peso máximo | Hecho: un solo cálculo para todas las pantallas | `src/core/sheet.ts` | Botón Héroe | [22](docs/capturas/22-heroe-antes-despues.png) |
| Puntos al subir de nivel | Hecho: 1 por nivel; nuevo atributo Agilidad | `src/core/data.ts` | Toca + en un atributo | [22](docs/capturas/22-heroe-antes-despues.png) |
| Comparar antes y después | Hecho: al repartir puntos y al elegir un objeto; nada se gasta sin confirmar | `src/ui/ui.ts` | Toca + y mira `110 → 120` | [22](docs/capturas/22-heroe-antes-despues.png), [09](docs/capturas/09-equipo.png) |
| Pantalla de héroe clara en móvil | Hecho: retrato, pestañas; probada en 4 tamaños simulados, desde 320 px | `src/ui/ui.ts` | Botón Héroe | [22](docs/capturas/22-heroe-antes-despues.png), [08](docs/capturas/08-habilidades.png) |
| Se ve igual en aldea, cripta, equipo y marcador | Hecho: las cuatro usan la misma figura. El marcador enseña solo la cara | `shot()` y `wear()` en `src/view/stage.ts` | Cambia de arma y abre Equipo | [09](docs/capturas/09-equipo.png), [13](docs/capturas/13-movil-vertical.png), [11](docs/capturas/11-combate.png) |
| Silueta propia por clase y sexo | Hecho: 6 cuerpos | `extras()` y `resize()` en `src/view/assets.ts` | Cambia clase y sexo al crear | [23](docs/capturas/23-siluetas.png) |
| Animación propia por clase y sexo | Hecho en reposo, carrera y marcha: postura y balanceo por código sobre animaciones comunes. Entre sexos la diferencia es sutil. Los ataques dependen del arma, no del sexo | `GAIT` y `pose()` en `src/view/assets.ts` | Camina con cada uno | [23](docs/capturas/23-siluetas.png) |
| La partida sigue valiendo | Hecho: Agilidad empieza en 0; lo demás no cambia | `readProfile()` en `src/core/profile.ts` | Abre el enlace con tu partida | [17](docs/capturas/17-guardado.png) |

La captura 22 usa un punto ganado jugando. La 23 es una hoja de revisión hecha con las figuras del juego: reposo, dos pasos de carrera, espalda y silueta.

La rama incluye las clases, los sexos, la creación de personaje, las definitivas y los talentos que antes estaban solo en `fase-4-definitiva`.

## 1. Seguridad
| Revisión | Resultado |
|---|---|
| Claves, tokens y contraseñas, en todo el historial de todas las ramas | Ninguno. Búsqueda por patrones conocidos |
| Archivos `.env`, certificados y almacenes de claves | Ninguno, ni borrado |
| Correos personales | Ninguno; los commits usan la dirección privada de GitHub |
| Variables de entorno | El juego no usa. No se crea `.env.example` |
| Carpeta de figuras con un espacio en el nombre | **Nunca existió** en ninguna rama. La ruta siempre fue `public/modelos`. Se reescribieron textos para que la búsqueda dé cero |
| Vulnerabilidades en lo que se publica (`npm audit --omit=dev`) | 0 |

No hay nada que rotar.

## 2. Estado de cada sistema
**Hecho** = tiene archivo, prueba y captura. **Parcial** = funciona una parte. **No hecho** = no está en esta rama.

### Personajes
| Sistema | Estado | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| Guerrero | Hecho | `src/core/hero.ts` | Pulsa Guerrero en la creación | [02](docs/capturas/02-guerrero-masculino.png) |
| Guerrero masculino | Hecho | `src/view/assets.ts` | Pulsa Masculino | [02](docs/capturas/02-guerrero-masculino.png) |
| Guerrero femenino | Hecho | `src/view/assets.ts` | Pulsa Femenino | [03](docs/capturas/03-guerrero-femenino.png) |
| Mago | Hecho | `src/core/hero.ts` | Pulsa Mago en la creación | [04](docs/capturas/04-mago-masculino.png) |
| Mago masculino | Hecho | `src/view/assets.ts` | Pulsa Masculino | [04](docs/capturas/04-mago-masculino.png) |
| Mago femenino | Hecho | `src/view/assets.ts` | Pulsa Femenino | [05](docs/capturas/05-mago-femenino.png) |
| Cazador | Hecho | `src/core/hero.ts` | Pulsa Cazador en la creación | [06](docs/capturas/06-cazador-masculino.png) |
| Cazador masculino | Hecho | `src/view/assets.ts` | Pulsa Masculino | [06](docs/capturas/06-cazador-masculino.png) |
| Cazador femenino | Hecho | `src/view/assets.ts` | Pulsa Femenino | [07](docs/capturas/07-cazador-femenino.png) |
| Personalizar pelo | Hecho: 2 peinados por sexo y 7 colores | `src/core/hero.ts` | Toca un color de Pelo | [01](docs/capturas/01-creacion-personaje.png) |
| Personalizar piel | Hecho: 6 tonos | `src/core/hero.ts` | Toca un color de Piel | [01](docs/capturas/01-creacion-personaje.png) |
| Personalizar ropa | Hecho: 6 colores y sombrero; sin prendas distintas | `src/core/hero.ts` | Toca un color de Ropa | [01](docs/capturas/01-creacion-personaje.png) |

### Habilidades
| Sistema | Estado | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| Ataque básico, Guerrero | Hecho | `src/core/room.ts` | Acércate a un enemigo | [11](docs/capturas/11-combate.png) |
| 3 habilidades, Guerrero | Hecho: Giro, Embestida, Muro. Van las tres; la tercera se abre a nivel 4 | `src/core/hero.ts`, `room.ts` | Q, X o Z en combate | [08](docs/capturas/08-habilidades.png) |
| Definitiva, Guerrero | Hecho | `src/core/talents.ts`, `room.ts` | V cuando brille | [definitivas](muestra/definitivas-y-talentos.png) |
| Pasiva, Guerrero | Hecho: Temple, más 12 talentos en dos rutas | `src/core/hero.ts`, `talents.ts` | Botón Héroe → Habilidades | [50](docs/capturas/50-habilidades-movil.png) |
| Ataque básico, Mago | Hecho | `src/core/room.ts` | Acércate a un enemigo | [combate](muestra/combate-b.png) |
| 3 habilidades, Mago | Hecho: Meteoro, Escarcha, Paso arcano. Van las tres; la tercera se abre a nivel 4 | `src/core/hero.ts`, `room.ts` | Q, X o Z en combate | [04](docs/capturas/04-mago-masculino.png) |
| Definitiva, Mago | Hecho | `src/core/talents.ts`, `room.ts` | V cuando brille | [definitivas](muestra/definitivas-y-talentos.png) |
| Pasiva, Mago | Hecho: Resonancia, más 12 talentos en dos rutas | `src/core/hero.ts`, `talents.ts` | Botón Héroe → Habilidades | [50](docs/capturas/50-habilidades-movil.png) |
| Ataque básico, Cazador | Hecho | `src/core/room.ts` | Acércate a un enemigo | [combate](muestra/combate-c.png) |
| 3 habilidades, Cazador | Hecho: Andanada, Trampa, Salto atrás. Van las tres; la tercera se abre a nivel 4 | `src/core/hero.ts`, `room.ts` | Q, X o Z en combate | [06](docs/capturas/06-cazador-masculino.png) |
| Definitiva, Cazador | Hecho | `src/core/talents.ts`, `room.ts` | V cuando brille | [definitivas](muestra/definitivas-y-talentos.png) |
| Pasiva, Cazador | Hecho: Rastro, más 12 talentos en dos rutas | `src/core/hero.ts`, `talents.ts` | Botón Héroe → Habilidades | [50](docs/capturas/50-habilidades-movil.png) |

### Equipo
| Sistema | Estado | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| Equipo con imagen | Hecho: imagen de su figura 3D. Arma y armadura se ven en el héroe; amuleto y mochila, no | `src/view/relics.ts` | Botón Equipo | [24](docs/capturas/24-forja-movil.png) |
| Variedad por clase | Hecho: 4 armas, 3 armaduras y 2 legendarias o más por clase; amuleto y mochila comunes | `src/core/data.ts` | Mira el arma de cada clase | [02](docs/capturas/02-guerrero-masculino.png), [04](docs/capturas/04-mago-masculino.png), [06](docs/capturas/06-cazador-masculino.png) |
| Comparar | Hecho | `src/ui/ui.ts` | Toca un objeto de la mochila | [09](docs/capturas/09-equipo.png) |
| Equipar | Hecho, también en la cripta | `src/core/profile.ts` | Pulsa Equipar | [09](docs/capturas/09-equipo.png) |

### Mundo
| Sistema | Estado | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| Mapa: centro con anillos | Hecho como pantalla | `src/ui/map.ts` | Botón Mapa | [93](docs/capturas/93-final-mapa.jpg) |
| Puertas | Hecho: una por zona; las cinco abren | `GATES` en `src/core/village.ts` | Botón Mapa | [93](docs/capturas/93-final-mapa.jpg) |
| Río de montaña al mar | Parcial: baja entre montañas hasta el mar, que solo asoma en el borde de la imagen | `river()` en `src/core/village.ts` | Sigue el río al sur | [10](docs/capturas/10-mapa.png), [21](docs/capturas/21-rio-y-playa.png) |
| Niveles, zona 1 (Cripta) | Hecho: 6 salas | `src/core/run.ts` | Entra por la puerta morada | [12](docs/capturas/12-zona-o-nivel.png) |
| Jefes, zona 1 (El Tesorero y la Campanera) | Hecho | `src/core/room.ts` | Llega a la sala 6 | [15, abierta con atajo de prueba](docs/capturas/15-jefe-atajo-de-prueba.png) |
| Zona 2 (Bosque): niveles y jefa | Hecho | `src/core/run.ts`, `beasts.ts`, `wilds.ts` | Botón Mapa → Bosque | [87](docs/capturas/87-final-bosque.jpg), [91](docs/capturas/91-final-apaisado-jefa.jpg) |
| Zona 3 (Ruinas): niveles y jefe | Hecho | `src/core/run.ts`, `beasts.ts`, `wilds.ts` | Botón Mapa → Ruinas | [88](docs/capturas/88-final-ruinas.jpg), [64](docs/capturas/64-archivista-apaisado.png) |
| Zona opcional (Minas): niveles y jefe | Hecho | `src/core/run.ts`, `room.ts` | Botón Mapa → Minas | [35](docs/capturas/35-minas-agua-movil.png), [37](docs/capturas/37-capataz-apaisado.png) |
| Zona 4 (Palacio): niveles y jefe | Hecho | `src/core/run.ts`, `room.ts`, `toll.ts` | Botón Mapa → Palacio | [40](docs/capturas/40-palacio-enemigos-movil.png), [41](docs/capturas/41-rey-movil.png) |

### Las 6 capas visuales
Las seis están hechas desde la 0.10.0. Detalle, archivos y capturas en «Las seis capas, corregidas», al principio.

### Generales
| Sistema | Estado | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| Controles móvil | Hecho; sin probar en un teléfono físico | `src/ui/input.ts` | Arrastra el dedo | [13](docs/capturas/13-movil-vertical.png), [14](docs/capturas/14-movil-horizontal.png) |
| Controles PC | Hecho; sin mando ni cambio de teclas | `src/ui/input.ts` | WASD | [10](docs/capturas/10-mapa.png) |
| Guardado y carga | Hecho | `src/ui/store.ts` | Recarga y pulsa Continuar | [17](docs/capturas/17-guardado.png) |
| Sonido | Parcial: existe y se activa; calidad no juzgada de oído, pruebas en silencio | `src/ui/audio.ts` | Juega con volumen | [18, ajuste](docs/capturas/18-ajustes.png) |
| Música | Parcial: por el mismo motivo | `src/ui/audio.ts` | Entra en la aldea | [18, ajuste](docs/capturas/18-ajustes.png) |
| Español e inglés | Hecho | `src/ui/store.ts` | Pausa → Español / English | [19](docs/capturas/19-ingles.png) |
| Accesibilidad | Hecho: botones de 48 px, rareza con forma y color, quitar temblor, foco visible, zurdos, botones grandes y, desde la 0.23.0, texto grande y avisos con rayas. Sin revisar por personas con baja visión o daltonismo | `src/ui/ui.css`, `ui.ts` | Pausa → Temblor | [18](docs/capturas/18-ajustes.png) |
| Monetización | No hay, por decisión del dueño: sin compras y con los anuncios quitados (0.20.1) | — | — | — |
| Analítica | No hecho. Hay un diario de prueba local que no se envía | `src/ui/diary.ts` | Pausa → Datos de prueba | [18](docs/capturas/18-ajustes.png) |

## 3. Capturas
Hechas sobre el juego compilado. Las de partida las consigue un piloto que solo pulsa teclas, sin tocar vida, daño ni botín. **Excepción:** la 15 abre la sala del jefe con un atajo.

| Pedida | Estado |
|---|---|
| [01-creacion-personaje](docs/capturas/01-creacion-personaje.png) | Hecha |
| [02-guerrero-masculino](docs/capturas/02-guerrero-masculino.png) | Hecha |
| [03-guerrero-femenino](docs/capturas/03-guerrero-femenino.png) | Hecha |
| [04-mago-masculino](docs/capturas/04-mago-masculino.png) | Hecha |
| [05-mago-femenino](docs/capturas/05-mago-femenino.png) | Hecha |
| [06-cazador-masculino](docs/capturas/06-cazador-masculino.png) | Hecha |
| [07-cazador-femenino](docs/capturas/07-cazador-femenino.png) | Hecha |
| [08-habilidades](docs/capturas/08-habilidades.png) | Hecha: panel de habilidades |
| [09-equipo](docs/capturas/09-equipo.png) | Hecha, con botín ganado jugando |
| [10-mapa](docs/capturas/10-mapa.png) | Hecha: la aldea. La pantalla de mapa es la 34 |
| [11-combate](docs/capturas/11-combate.png) | Hecha |
| [12-zona-o-nivel](docs/capturas/12-zona-o-nivel.png) | Hecha: sala de tesoro |
| [13-movil-vertical](docs/capturas/13-movil-vertical.png) | Hecha, tamaño móvil simulado |
| [14-movil-horizontal](docs/capturas/14-movil-horizontal.png) | Hecha, tamaño móvil simulado |

De clases y equipo: 46 a 54. Del valle entero: 55 a 67. De las seis capas: 68 a 81. Finales, del juego actual: 82 a 93, enlazadas al principio. Las capturas 01 a 67 son anteriores a las seis capas y se ven distintas del juego actual. Enlazadas arriba.

Extra: [15 jefe](docs/capturas/15-jefe-atajo-de-prueba.png), [16 regreso](docs/capturas/16-regreso.png), [17 guardado](docs/capturas/17-guardado.png), [18 ajustes](docs/capturas/18-ajustes.png), [19 inglés](docs/capturas/19-ingles.png), [21 río y mar](docs/capturas/21-rio-y-playa.png). De la fase RPG 1: [22 antes y después](docs/capturas/22-heroe-antes-despues.png), [23 siluetas](docs/capturas/23-siluetas.png). Fase 2, en vertical y apaisado: 24 forja, 25 legendaria, 26 peligro, 27 cripta; y [28 armaduras](docs/capturas/28-armaduras.png). Las capturas 01 a 21 son anteriores a esta fase: en la 09, los iconos eran símbolos. Las [definitivas](muestra/definitivas-y-talentos.png) y los [combates por clase](muestra/combate-b.png) son de la entrega anterior, con las siluetas antiguas; las definitivas se tomaron con la barra llena por atajo.

## 4. Pruebas reales
De la 0.10.1. Las actuales están en la [mejora 8](#mejora-8-cierre-0180).

| Comando | Resultado | Detalle |
|---|---|---|
| `npm run build` | Pasó | |
| `npm run types` | Pasó | Sin errores |
| `npm test` | Pasó | 213 de 213, con partidas de 0.2.0 a 0.8.0 |
| `npm run e2e` | Pasó | 61 de 61: 55 en Chrome, 5 en el motor de Safari y 1 de rendimiento. Detalle en la sección 5 |
| `npm run equilibrio` | Terminó | Tabla en [docs/DATOS.md](docs/DATOS.md) |
| CI de GitHub (`.github/workflows/ci.yml`) | Pasó | Build y tests en cada subida; las e2e no corren ahí |

**Consola limpia**, comprobado en: creación de las tres clases, prólogo, aldea, combate, tesoro, regreso, equipar, recargar, ajustes y sala del jefe. No se comprobó cada rincón del juego.

## 5. Rendimiento
De la 0.10.1. Lo actual está en la [mejora 8](#mejora-8-cierre-0180).

| Medida | Valor | Cómo |
|---|---|---|
| Fluidez en la aldea | 60 fps de mediana (16,7 ms); 95 % por debajo de 16,8 ms | Procesador frenado 4 veces |
| Fluidez con 12 enemigos en Cripta, Minas, Palacio, Bosque y Ruinas | 60 fps de mediana en las cinco; 95 % por debajo de 16,8 ms, con la nitidez completa | Igual. Tres mediciones de tres, con el PC libre |
| Carga, 4G normal (9 Mb/s) | 4,6 s | Simulada, procesador frenado 4 veces |
| Carga, 4G lenta (1,6 Mb/s) | 13,0 s | Igual |
| Descarga hasta poder jugar | 2,2 a 2,7 MB | El resto llega mientras juegas |
| Tamaño del build | 5,0 MB | |
| Abrir la forja por primera vez, 13 iconos | Abre en unos 0,2 s y pinta los iconos en 1 s, con el juego en pausa | PC sin frenar, dos páginas a la vez |
| Assets 3D | 3,96 MB en 14 archivos; esta fase no añade ninguno | |
| Código | 1.133 kB (339 kB comprimido) | |

**Con el PC ocupado sale peor.** Horas antes, de siete mediciones de la 0.10.0, seis pasaron y una falló (95 % por debajo de 50 ms en dos escenas; el límite es 34). En la mejor, las seis escenas quedaron en 16,8 ms con la nitidez completa; en las demás hubo escenas a 33 ms y el juego bajó solo la nitidez. Para saber si era el juego o el PC, que tenía otros programas usando la tarjeta gráfica, se alternó con la 0.9.0 en el mismo momento: la 0.9.0 falló dos de dos y la 0.10.0 pasó dos de dos. Repetido con el PC libre, desaparece. Falta medirlo en un teléfono.

Equipo: Windows 11, NVIDIA GTX 750 Ti, Chrome 159, WebKit 27.2. En la 0.6.0 dos de siete mediciones salieron del límite mientras otro juego pesado estaba abierto en el PC. En la 0.8.0 pasó lo mismo con otro juego 3D abierto: dos de seis mediciones de fluidez salieron del límite (50 y 67 ms), y tres arranques en el motor de Safari no llegaron a tiempo; repetidas después, pasaron todas. Aparte, dos pruebas de Safari avisaban a veces de texturas sin cargar: era la propia prueba, que recargaba la página a media carga (9 de 9 avisos salieron en ese momento; 0 en 20 vueltas sin recargar). Sin medir: teléfonos reales, batería y calor.

## 6. Bugs conocidos
| Gravedad | Bug | Estado |
|---|---|---|
| — | Ninguno conocido ahora mismo. Ver «Funciona, pero se ve mal» y «Riesgos» | — |

### Corregidos en 0.10.1, encontrados en el cierre
| Gravedad | Bug | Arreglo |
|---|---|---|
| Medio | En pantallas táctiles, el toque que abría una ventana podía cerrarla o elegir una opción al levantar el dedo, si caía encima de un botón. Por ejemplo, el informe de vuelta a casa desaparecía sin leerse. Lo guardado no se perdía | La ventana ignora los toques empezados antes de abrirse. La prueba nueva falla con el código anterior y pasa con este |
| Ninguna | Una prueba del final del Rey fallaba a veces: se saltaba la frase que buscaba | Corregida la prueba; 8 de 8 repeticiones |

### Corregidos en 0.10.0, encontrados al probarla
| Gravedad | Bug | Arreglo |
|---|---|---|
| Medio | Los materiales nuevos retrasaban la apertura: de 4,5 a 7,6 s con 4G normal | Un programa gráfico por tipo de material, preparados en paralelo: 4,7 s |
| Medio | Tirones con monedas en el suelo: su material se recalculaba en cada fotograma | Material propio. Una prueba nueva lo vigila |
| Leve | Los haces de luz se dibujaban dos veces | Una sola pasada |
| Leve | En apaisado, el botón «Hablar» pisaba el menú de la aldea | Queda por encima |

### Corregidos en 0.9.0, encontrados al probarla
| Gravedad | Bug | Arreglo |
|---|---|---|
| **Grave** | Con la torre reconstruida, la aldea no cargaba: pedía una pieza que no viene en el paquete | Pieza correcta. Una prueba nueva compara todas las piezas pedidas con las que hay |
| Medio | Enemigos atascados contra los sarcófagos | Los rodean |
| Leve | En 320 px los rótulos del mapa se pisaban con cinco zonas | Nombres cortos en el dibujo |
| Leve | En apaisado, la barra tapaba a los dos jefes nuevos | La cámara mira un poco hacia ellos |

### Corregidos en 0.8.0
| Gravedad | Bug | Arreglo |
|---|---|---|
| **Grave** | Con Mago o Cazador, volver a la aldea tras reunir 6 de hierro congelaba el juego: la recompensa de Brasa buscaba sin fin un arma de Guerrero. Estaba en la 0.6.1 y sigue solo en las carpetas de prueba antiguas, como `/rpg5/` | La recompensa se crea para tu clase; prueba en `tests/clases.test.ts` |

### Corregidos en 0.7.0
| Gravedad | Bug | Arreglo |
|---|---|---|
| Medio | Lope aparecía en la sala tranquila de las Minas con la figura de Ferrán. Estaba en la 0.6.0 y la 0.6.1 | Cada sala usa la figura de su vecino |
| Medio | El peligro 8 y 10 era casi imposible aun con equipo +8 | Desde el 6 sube más despacio; medido en `docs/DATOS.md` |
| Leve | En pantallas apaisadas medianas, como 1024×600, la barra del jefe tapaba al jefe | Sube al borde |

### Corregido en 0.6.1
| Gravedad | Bug | Arreglo |
|---|---|---|
| Leve | El héroe podía quedar pisando el borde del río ([captura 21](docs/capturas/21-rio-y-playa.png), anterior al arreglo) | El límite cubre toda la orilla. La prueba nueva recorre la aldea entera; falla con el código anterior y pasa con este |

### Corregidos en 0.6.0
| Gravedad | Bug | Arreglo |
|---|---|---|
| Medio | El idioma elegido en el título se olvidaba al recargar | Se guarda igual que en Pausa |
| Leve | Al cambiar idioma en Pausa, marcador vacío y dos botones sin traducir | Se vuelven a escribir en el momento |
| Leve | El rótulo de Tomo pisaba el precio de la taberna | Los rótulos se separan |

### Corregidos en 0.5.0
| Gravedad | Bug | Arreglo |
|---|---|---|
| Leve | En horizontal, la barra del jefe pisaba la de carga | Nueva posición; prueba en 4 tamaños |
| Leve | El hacha de verdugo se sujetaba con una mano en reposo | Usa la postura de dos manos |
| Ninguna | Safari escribía «Couldn't load texture» al recargar | No es un fallo del juego: 17 de 17 avisos, en 15 recargas, salieron de la página que se cerraba al cancelar sus descargas |

### Corregidos en 0.4.0
| Gravedad | Bug | Arreglo |
|---|---|---|
| **Grave** | Tras la primera victoria sobre el jefe, entrar en la luz azul antes de 1,9 s podía dejar el juego sin responder; había que recargar. Afectaba a la 0.3.0, ya sustituida; la copia de `/rpg1/` lo conserva | Las ventanas hacen cola. La prueba nueva falla con el código anterior y pasa con este |
| Medio | Demasiado fácil desde la 3.ª o 4.ª expedición | Niveles de peligro |

### Corregidos en 0.3.0
| Gravedad | Bug | Arreglo |
|---|---|---|
| Medio | Una pulsación se perdía si el juego daba un tirón de más de 140 ms | Espera al siguiente paso del juego. La prueba nueva falla con el código anterior y pasa con este |
| Leve | El color de la armadura teñía también piel y pelo | Solo tiñe la ropa |

### Corregidos en 0.2.0
| Gravedad | Bug | Arreglo |
|---|---|---|
| **Grave** | Abrir `/v1/` borraba partidas de mago o cazador | La primera muestra guarda con nombre propio. Comprobado en línea: la partida de nivel 7 sigue intacta |
| **Grave** | Una partida ilegible se sustituía sin aviso | Se guarda una copia y se avisa. Tiene prueba automática |
| Licencia | Faltaba el aviso de Three.js | Pausa → Licencias, en las dos versiones |

### Placeholders
- Iconos de salas y favores: emojis; cambian según el teléfono.
- Vecinos rescatados: la misma figura con otro color.
- Jefes: esqueletos agrandados y teñidos, con monedas, campanas, casco o corona. El Rey no es una figura esculpida para él.

### Se ve, pero no funciona
- El castillo del fondo es decorado.

### Funciona, pero se ve mal
- Los haces de luz, vistos de muy cerca en la creación de personaje, dejan ver su borde recto.
- En la aldea, el recuadro de la misión puede tapar el rótulo de un vecino.
- Los obstáculos y andamios tapan al héroe en algunos puntos.

### Riesgos
- Tienda, materiales y precios no se han probado con personas. El jugador artificial no compra ni crea.
- Con nivel 5, el Cazador gana más que las otras clases en la medida de armas (90 a 94 %, frente a 68 a 85 %).
- Sin prueba en teléfonos reales ni con personas. Con las seis capas es más importante que antes: la imagen cuesta más del doble.
- Contenido: 24 enemigos, 6 jefes, 5 zonas y 2 finales. Ver todo una vez puede ser corto para algunos.
- El peligro se ajustó con un jugador artificial: puede resultar duro o fácil a personas.
- Sin cuenta, el guardado vive solo en el navegador: borrar sus datos borra la partida.
- El nombre «Valdehondo» no se ha buscado en registros de marcas.

## 7. Guardado
| Pregunta | Respuesta |
|---|---|
| Dónde | `localStorage` del navegador. Con cuenta, además una copia en Firestore, `saves/{usuario}` |
| Nombres | `valdehondo.partida`, `valdehondo.ajustes`, `valdehondo.diario`; `valdehondo.partida.previa`, la última que se abrió bien; `valdehondo.partida.borrada`, la que se apartó; y, si hizo falta, `valdehondo.partida.copia`. La primera muestra usa `valdehondo.v1.partida`; las carpetas de prueba `/rpg1/` a `/rpg9/`, `valdehondo.rpgN.partida`; lo avanzado allí no pasa a la partida principal |
| Formato | JSON. Esquema: `Profile` en `src/core/profile.ts` |
| Versión | `v: 1` |
| Contenido | Personaje, habilidades, nivel, atributos, talentos, equipo, mochila, monedas, hierro, retales, esencia, género de la tienda, pociones, edificios, nombres rescatados, conversaciones vistas y expedición en curso |
| Cuándo guarda | Al entrar en cada sala, al volver y al cambiar algo en la aldea. Cerrar a mitad de sala la reinicia |
| **¿Valdrá al actualizar?** | Sí para lo hecho hasta hoy: las partidas anteriores a las clases se abren y piden crear personaje. Si una versión futura no pudiera abrirla, se guarda copia y se avisa |
| Recuperar la copia | No hay botón; hay que hacerlo a mano |
| Nube | No existe |

## 8. Privacidad
| Dato | ¿Sí o no? |
|---|---|
| Datos personales | Sin cuenta, no. Con cuenta: correo y partida, con su apodo |
| Analítica | No. El diario de prueba queda en el dispositivo; solo sale si el jugador lo copia o comparte |
| Cuentas | Sí, opcionales, en Firebase (Google). Se borran desde el juego |
| Anuncios | No |
| Compras | No |
| Cookies | No; comprobado: 0 |
| Conexión a terceros | Sin cuenta, no. Al abrir «Cuenta», a los servidores de Google |

El juego se sirve desde GitHub Pages: GitHub puede registrar la dirección IP de cada visita, como cualquier alojamiento.

**Publicadas en la 0.24.0** el 2026-12-31, con la aprobación del dueño.

## Capas 3D · Prompt 1

**Skills usadas:** `gamedev:physics-tuning` (paso fijo, tope tras un tirón, prueba de que nada atraviesa suelo ni muros), `gamedev:performance-optimization` (medir, arreglar lo más caro y volver a medir). El detalle está en [docs/CAPAS_3D.md](docs/CAPAS_3D.md).

## Capas 3D · Prompt 2

**Skills usadas:** `gamedev:procedural-gen` (ruido propio con los primeros valores fijados, barrido de 300 salas comprobando salidas) y `gamedev:shader-programming` (espacios de coordenadas, bordes de `smoothstep`, comparar en movimiento).

## Capas 3D · Prompt 3

**Skills usadas:** `gamedev:threejs-materials-lighting` (rugosidad y metal por material, una sola luz con sombra y lo demás simulado) y `gamedev:shader-programming` (borde de Fresnel con vectores normalizados, todo en espacio de vista o de mundo).

## Capas 3D · Prompt 4

**Skills usadas:** `gamedev:game-visuals` (el brillo, en pocos sitios; comparar la misma escena con y sin efecto) y `gamedev:shader-programming` (ramas solo por variables fijas, pocas lecturas de imagen). `gamedev:performance-optimization` (medir antes de tocar: encontró el arranque lento y su causa).

## Capas 3D · Capas más visibles (0.25.0)

**Skills usadas:** `gamedev:game-visuals` (comparar la misma escena antes y después, y no subir lo que tapa el combate), `gamedev:shader-programming` (encontrar en qué orden se sumaba la luz que borraba la sombra) y `gamedev:performance-optimization` (medir las dos versiones alternadas).

## Inicio guiado y regiones (0.26.0)

Rama `inicio-guiado`, fases 0 a 13. Detalle, medidas y fallos en [PROGRESO_INICIO.md](PROGRESO_INICIO.md).

**Pruebas:** 471 reglas y el navegador completo en Chrome y en el motor de Safari (170 de 170), todas bien. App probada en un teléfono emulado. Partida de la 0.25.0 abierta sin perder nada.

**Sin probar:** teléfonos reales y personas. **Privacidad:** sin cambios; ningún servicio ni dependencia nueva.

**Publicada en la 0.26.0** el 2027-01-01, con la aprobación del dueño. La prueba con 5 personas sigue pendiente.

## Encargo v6, fases 0 a 2 (0.27.0)

Rama `mundo-y-menus`. Detalle, medidas y fallos en [PROGRESO_V6.md](PROGRESO_V6.md) y [ERRORES_V6.md](ERRORES_V6.md).

**Pruebas:** 497 reglas. Navegador en Chrome y en el motor de Safari: 248 de 248; una falló en la vuelta completa por un defecto de la propia prueba (E14) y pasó al corregirla y repetir su archivo. Fluidez con el procesador 4 veces más lento y la gráfica libre: 60 imágenes por segundo de mediana en seis escenarios, y el 95 % de los cuadros en menos de 34 ms. Partidas de la 0.25.0 y la 0.26.0 abiertas sin perder nada.

**Teléfono real:** un POCO M7 Pro 5G, con Chrome. Sigue abierto E12: va por debajo de 60 imágenes por segundo, igual que con la 0.26.0.

**Sin probar:** iPhone real, app de Android con esta versión y personas. **Privacidad:** sin cambios. Recursos nuevos: sonidos CC0 y la letra Alegreya (OFL), con su licencia.

**Publicada en la 0.27.0** el 2027-01-02, por la regla del dueño de publicar al cerrar cada fase en verde.

## Encargo v6, fase 3 (0.28.0)

Botones de combate nuevos. Ni daño, ni esperas, ni teclas cambian: `npm run equilibrio` da el mismo resultado, byte a byte.

**Pruebas:** 502 reglas. Navegador en Chrome y en el motor de Safari: 259 de 259. Fluidez con el procesador 4 veces más lento: 60 imágenes por segundo de mediana en seis escenarios.

**Teléfono real:** un POCO M7 Pro 5G, con Chrome. 50 toques sin fallos. La pelea va a unas 30 imágenes por segundo, igual que la 0.27.0, y la respuesta al toque pasa de 100 ms: sigue abierto E12.

**Sin probar:** iPhone real, app de Android con esta versión y personas. **Privacidad:** sin cambios. Recursos nuevos: iconos propios.

**Publicada en la 0.28.0** el 2027-01-02, por la regla del dueño de publicar al cerrar cada fase en verde.

## Encargo v6, fase 4 (0.29.0)

Menú de Pausa nuevo y Ajustes en cinco secciones. Ninguna opción se ha perdido. Las reglas del juego no cambian: `npm run equilibrio` da el mismo resultado.

**Pruebas:** 502 reglas. Navegador en Chrome y en el motor de Safari: 274 de 274. Fluidez con el procesador 4 veces más lento: pasa en los seis escenarios. Las partidas guardadas de la 0.25.0 y la 0.26.0 abren sin perder nada.

**Teléfono real:** un POCO M7 Pro 5G, con Chrome. La Pausa cabe entera, aparece en 47 ms de mediana y el teclado no tapa el nombre.

**Sin probar:** iPhone real, app de Android con esta versión y personas. **Privacidad:** sin cambios. Sin recursos de terceros nuevos.

**Publicada en la 0.29.0** el 2027-01-02, por la regla del dueño de publicar al cerrar cada fase en verde.

## Encargo v6, fase 5 (0.30.0)
Commit del juego: [`468438a`](https://github.com/pieromazaro1-dev/valdehondo/commit/468438a). Informe completo en `PROGRESO_V6.md`; capturas en `evidencias/v6-fase-5/`.

- Equipo nuevo: héroe en 3D que gira, seis huecos, mochila con filtros y orden, comparación lado a lado y venta en toda la aldea al precio del puesto.
- Reglas 508 de 508; navegador 288 de 288; fluidez en verde; equilibrio idéntico; las partidas 0.25.0 y 0.26.0 abren sin perder nada.
- En un POCO M7 Pro: Equipo abre en 78 ms de mediana y el héroe gira a 60 imágenes por segundo.

**Publicada en la 0.30.0** el 2027-01-02, por la regla del dueño de publicar al cerrar cada fase en verde.

## Encargo v6, fase 6 (0.31.0)
Commit del juego: [`d5ef90d`](https://github.com/pieromazaro1-dev/valdehondo/commit/d5ef90d). Informe completo en `PROGRESO_V6.md`; capturas y doce vídeos en `evidencias/v6-fase-6/`.

- Doce Memorias guardadas en objetos, prestadas o aprendidas; Códice de Memorias; en una partida nueva, el menú de combate se descubre botón a botón.
- Reglas 552 de 552; navegador 300 de 300; fluidez en verde; equilibrio de siempre idéntico y ninguna combinación a más de 3 puntos sobre la normal; las partidas 0.25.0 y 0.26.0 abren sin perder nada.
- Bandada está hecha, pero aún no se puede conseguir.

**Publicada en la 0.31.0** el 2027-01-02, por la regla del dueño de publicar al cerrar cada fase en verde.

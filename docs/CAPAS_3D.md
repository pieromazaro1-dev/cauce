# Doce capas gráficas

Registro del trabajo pedido en los seis archivos de instrucciones (inicial y prompts 0 a 4). Rama `capas-3d`, creada desde la versión 0.23.0 (`6fa9638`). Durante el trabajo no se tocaron `main` ni la web; se publicó después, en la 0.24.0 (2026-12-31), con la aprobación del dueño. Copia de seguridad: el propio `6fa9638`, que está en GitHub en `main`.

---

# Prompt 0 — Auditoría

Solo lectura: no se ha cambiado código del juego.

## Lo que hay de verdad

| # | Pregunta | Respuesta |
|---|---|---|
| 1 | Motor | **Three.js 0.188.0** (WebGL 2) con TypeScript 7.1.2 y Vite 8.4.6. Sin motor de física. |
| 2 | Formato de los modelos | **GLB** comprimido con meshopt, de KayKit (CC0): 14 archivos, 3,9 MB. Una textura de color por paquete; **sin** mapas de normales, rugosidad ni metal. Cascos, botas, armaduras, parte de las armas, fieras y jefes del Bosque y las Ruinas se hacen por código. |
| 3 | Guerrero, Mago y Arquero (en el juego, Cazador), hombre y mujer | **Malla real con esqueleto de 41 huesos**, no primitivas. Cada clase usa su cuerpo (`Knight`, `Mage`, `Rogue`, de 5.700 a 6.650 triángulos). Hombre y mujer comparten el cuerpo base; cambian proporciones, cabeza, falda, peinado y forma de andar. Las armaduras añaden piezas hechas con formas simples. Todo se funde en **una sola malla**: el casco, el pecho y las hombreras **no** son mallas separadas. El arma y el escudo sí. **El Guerrero de nivel 1 ya parece llevar armadura de placas. No existe ningún arco**: el Cazador usa ballestas, cuchillos y arpones. |
| 4 | Animación | 35 animaciones de esqueleto con `AnimationMixer`, más postura por clase y sexo, respiración e inercia por código. Las fieras se mueven por código, sin esqueleto. |
| 5 | Luces y sombras | Una luz de cielo y una direccional (sol o luna) con mapa de 1024 y sombra suave. Hasta tres focos cálidos calculados dentro del material: el héroe y las dos antorchas más cercanas. Manchas de contacto bajo personajes. **Las antorchas y los hechizos no dan sombra.** El mapa no se ajusta a la rejilla, así que el borde puede temblar al andar. |
| 6 | Postproceso | Bloom: **sí**, por umbral de brillo, no por objeto. Niebla: **sí**, lineal por distancia más bancos bajos por ruido; **no** es volumétrica. Mapa de tonos: **solo un hombro suave** al final; sin exposición automática. Desenfoque de movimiento: **no existe**. Hay una profundidad de campo leve en los bordes. |
| 7 | Partículas | 320 puntos reutilizables en el procesador y motas de ambiente en la gráfica (nueve tipos: brasa, polvo, hoja, humo, luciérnaga, gota, arena, lluvia y salpicadura). Los arcos de golpe crean y tiran geometría en cada uso. |
| 8 | Rendimiento | Tabla siguiente. |

**No existe:** zona de volcán, zona de nieve, simulación de tela, muñeco de trapo al morir, niveles de detalle, barniz, brillo por rareza en el equipo puesto, sombras de antorcha, niebla volumétrica, desenfoque de movimiento, exposición automática.

**Ya existía y se conserva:** ruido por semilla en suelos y materiales, río y mar con corriente, reflejos planos a baja resolución, viento en árboles y telas, hora y tiempo.

## Rendimiento de partida

Medido en este PC, pantalla de móvil simulada (390×844, nitidez 1,6), doce enemigos por sala y sin límite de fotogramas. Son milisegundos de trabajo; para 60 FPS el límite es 16,7. **No es un teléfono real.**

| Lugar | Gráfica (ms) | Procesador (ms) | Llamadas | Triángulos |
|---|---|---|---|---|
| Aldea | 4,07 | 1,8 | 55 | 141.676 |
| Cripta | 5,21 | 2,9 | 64 | 101.731 |
| Minas | 5,26 | 2,8 | 77 | 102.044 |
| Bosque | 3,34 | 1,6 | 86 | 46.290 |
| Ruinas | 2,68 | 1,2 | 150 | 52.346 |
| Palacio | 5,75 | 3,3 | 81 | 106.615 |

Con el procesador cuatro veces más lento y límite de 60: mediana de 16,7 ms en todas las zonas; en los combates más llenos el juego baja un escalón de calidad.

**Dónde se va el tiempo:** en la gráfica, el material único de todo el mundo y los reflejos, que repintan la escena; en el procesador, el esqueleto de cada enemigo, que se dibuja tres veces (escena, sombra y reflejo) siempre con todos sus triángulos.

![Clases antes](capas3d/00-antes-clases.jpg)
![Zonas antes](capas3d/00-antes-zonas.jpg)

## Plan de las doce capas

Todas llevan interruptor en Pausa → Gráficos y se guardan aparte de la partida. **Apagar una capa devuelve lo que se veía en la 0.23.0 o quita el efecto.** El modo rendimiento apaga o abarata las caras de golpe.

| Capa | Archivos | Riesgo | Coste previsto | Cómo se revierte |
|---|---|---|---|---|
| 1 Malla | `view/assets.ts`, `view/detalle.ts` | Medio: vestuario | Negativo: menos triángulos en sombra y reflejo | Interruptor «Malla»; `git revert` del Prompt 1 |
| 2 Física | `view/fisica.ts`, `core/room.ts` | Medio: atravesar suelo, equilibrio | Procesador, menos de 0,5 ms | Interruptor «Física» |
| 3 Desenfoque | `view/lens.ts` | Medio: legibilidad | Cero parado; menos de 0,5 ms al esquivar | Interruptor «Desenfoque» |
| 4 Ruido | `view/surface.ts`, `view/places.ts` | Medio: suelo y colisiones | Bajo | Interruptor «Relieve» |
| 5 Sombras | `view/stage.ts`, `view/surface.ts` | Bajo | 0,3–0,8 ms | Interruptor «Sombras» |
| 6 PBR y barniz | `view/surface.ts`, `view/assets.ts` | Bajo | Menos de 0,3 ms | Interruptor «Barniz» |
| 7 Partículas | `view/fx.ts` | Bajo | Menos de 0,3 ms | Interruptor «Partículas» |
| 8 Reflejos | `view/mirror.ts`, `view/surface.ts` | Medio: repinta escena | Ya incluido hoy | Interruptor «Reflejos» |
| 9 Emisivos | `view/surface.ts`, `view/stage.ts` | Bajo | Menos de 0,2 ms | Interruptor «Luz propia» |
| 10 Niebla | `view/surface.ts`, `view/alive.ts` | Alto: tapar enemigos | 0,3–0,8 ms | Interruptor «Niebla» |
| 11 Bloom | `view/lens.ts`, `view/surface.ts` | Bajo | Ya incluido hoy | Interruptor «Resplandor» |
| 12 Tono y color | `view/lens.ts` | Medio: contraste | Menos de 0,2 ms | Interruptor «Color» |

## Cierre del Prompt 0

1. **Hecho:** auditoría. Capas nuevas encendidas: ninguna.
2. **Archivos:** este documento y dos capturas.
3. **Pruebas:** seis zonas y seis personajes abiertos en Chrome con gráfica real: 0 errores en consola.
4. **Errores:** ninguno.
5. **FPS:** la tabla de arriba es el «antes» de todo lo que sigue.
6. **Decisiones:** el Arquero es el Cazador del juego, con su nombre y sus partidas. El arco se añade como pieza visible, no como arma nueva, para no alterar botín ni semillas. Volcán y nieve no existen como zonas: se prepararán sus paletas, sin inventar zonas. No se publica en la web.
7. **Pendiente:** teléfono real.
8. **Commit:** ver el historial de la rama, «Prompt 0».


## Prompt 1 · Base 3D

![Clases antes y ahora](capas3d/01-clases-antes-ahora.jpg)
![Caída de los enemigos](capas3d/01-caida.jpg)

1. **Hecho.**
   - **Capa 1, malla: encendida.** Guerrero de nivel 1 sin placas: túnica, cuello de piel y una hombrera de cuero; el acero llega con las corazas. Mago con túnica hasta el suelo y cuello alto. Cazador con arco y carcaj a la espalda. Casco, pecho, hombreras, botas, capa, falda, correas y espalda son mallas propias unidas al mismo esqueleto; arma, escudo y bastón ya iban en los huesos de la mano. Tres niveles de detalle: completo de cerca, medio en juego, simple de lejos, en la sombra y en el reflejo.
   - **Capa 2, física: encendida.** Tela en capa, falda, correas y estandartes. Caída con peso al morir (como mucho seis a la vez; dos en modo rendimiento). El cuerpo se inclina con cada golpe. Los golpes fuertes empujan hasta un 60 % más según la Fuerza.
   - **Interruptores:** Pausa → Gráficos. Se aplican sin salir de la partida y se guardan aparte de ella.
2. **Archivos.** Nuevos: `src/view/capas.ts`, `detalle.ts`, `fisica.ts`, `simplificador.d.ts`, `tests/capas.test.ts`, `e2e/capas.spec.ts`. Cambiados: `src/core/room.ts`, `src/main.ts`, `src/ui/store.ts`, `src/ui/ui.ts`, `src/view/assets.ts`, `beast.ts`, `places.ts`, `stage.ts`.
3. **Pruebas.** Tipos sin errores. 344 reglas (7 nuevas): 90 caídas a 20, 60 y 144 fotogramas sin hundirse ni atravesar muros o columnas; tela 600 pasos con giros y saltos de sala; empuje según la Fuerza; héroe quieto; interruptores. 115 pruebas de navegador (2 nuevas): 114 bien y una caída en el motor de Safari por pérdida del contexto gráfico, con otro Chrome abierto a la vez; repetido después sin interferencias, Safari completo pasa 5 de 5 dos veces. Procesador 4 veces más lento: 16,7 ms de mediana en las seis escenas; el peor 5 % del combate es 33,5 ms, igual que en la 0.23.0 (33,4–33,5).
4. **Errores y arreglos.**
   - Telas demasiado caras (0,77 ms por personaje): bucles reescritos sin crear objetos y menos vértices. Quedó en 0,24 ms. Dos intentos.
   - La capa mordía la ropa de debajo: más aire entre tela y cuerpo. Un intento.
   - Empujar más en cada golpe bajaba las victorias del Guerrero de prueba en las Minas: 55 de 200 frente a 68. Ahora solo empujan más los golpes fuertes: 136 de 400 frente a 131. Dos intentos; el listón de la regla no se tocó.
   - Un emoji del sistema en el botón nuevo: quitado.
5. **FPS.** Tiempo de gráfica y triángulos, mismo banco que el Prompt 0:

| Sitio | Gráfica antes | Ahora | Procesador antes | Ahora | Triángulos antes | Ahora |
|---|---|---|---|---|---|---|
| Aldea | 4,07 ms | 3,98 | 1,8 ms | 2,0 | 141.676 | 129.136 |
| Cripta | 5,21 | 4,35 | 2,9 | 2,9 | 101.731 | 69.456 |
| Minas | 5,26 | 4,54 | 2,8 | 3,0 | 102.044 | 70.116 |
| Bosque | 3,34 | 3,15 | 1,6 | 1,9 | 46.290 | 44.834 |
| Ruinas | 2,68 | 2,72 | 1,2 | 1,5 | 52.346 | 48.491 |
| Palacio | 5,75 | 4,97 | 3,3 | 3,3 | 106.615 | 73.310 |

6. **Decisiones.** El arco es visible, no un arma nueva: así no cambian botín ni semillas. El pelo no lleva tela suelta: es una pieza rígida corta y moverla la separaba de la cabeza. La física es visual salvo el empuje, y ninguna parte mueve al jugador. Se usa el simplificador que ya trae Three.js: nada nuevo instalado.
7. **Pendiente.** Teléfono real.
8. **Commit.** «Prompt 1 - Base 3D», en el historial de `capas-3d`.

## Prompt 2 · Mundo

![Zonas antes y ahora](capas3d/02-zonas-antes-ahora.jpg)
![El río nace en cascadas y llega al mar](capas3d/02-rio.jpg)
![Sombra de antorcha: con la capa y sin ella](capas3d/02-sombra-antorcha.jpg)

1. **Hecho.**
   - **Capa 4, ruido: encendida.** Colinas alrededor de la aldea; el río baja por dos cascadas, cruza la aldea y sale al mar. Suelo del Bosque, macizos de roca y tono de cada losa salen de un ruido con la semilla de la sala. Dos manchas amplias de luz y tono evitan que el dibujo se repita. Lo que se pisa no cambia de altura ni de choques.
   - **Capa 5, sombras: encendida.** El mapa de sombra avanza por casillas enteras: los bordes no tiemblan al andar. Su nitidez depende de la distancia de la cámara (2048 cerca, 1536 lejos, 768 en modo rendimiento). Antorchas y hechizos dan sombra suave de seis cuerpos, calculada en el propio suelo. El hechizo más cercano alumbra mientras vuela. La mancha de contacto bajo cada figura se conserva.
   - **Capa 10, niebla: encendida en Bosque, Cripta, Minas y Palacio.** Se espesa junto al suelo, tiene grosor al mover la cámara y toma el color de las antorchas. Se abre alrededor del héroe y de las salidas, y apenas cubre enemigos ni trampas. Haces nuevos entre los troncos. En modo rendimiento vuelve la niebla sencilla.
2. **Archivos.** Nuevos: `src/core/noise.ts`, `tests/mundo.test.ts`. Cambiados: `src/core/village.ts`, `src/view/capas.ts`, `palace.ts`, `places.ts`, `stage.ts`, `surface.ts`, `wild.ts`.
3. **Pruebas.** Reglas: 350 de 350, con seis nuevas (ruido con valores fijados, 300 salas de cinco zonas con todas las salidas alcanzables, río siempre cuesta abajo, colinas fuera de lo que se pisa). Navegador: 114 de 115 en la pasada completa; la que falló se arregló y se repitió con otras cuatro, 5 de 5. Rendimiento con procesador 4 veces más lento: mediana 16,7 ms; combate, p95 33,5 ms, igual que antes (dos pasadas en reposo; una anterior dio 50 ms con otra tarea al lado). Consola sin errores en el banco.
4. **Errores y arreglos.**
   - La primera niebla lavaba el Bosque, las Ruinas y las losas trampa del Palacio: tres ajustes de cantidad; fuera de Aldea y Ruinas; trampas protegidas.
   - Las sombras de antorcha costaban hasta 2 ms: solo focos cercanos y sin el del héroe. Dos intentos.
   - Esas sombras no se apreciaban al comparar con y sin: más fuerza y más alcance. Tres intentos. Sigue siendo una sombra discreta.
   - La niebla aclaraba el suelo bajo las rayas de aviso para quien no distingue colores, y el negro perdía contraste: rayas más opacas. Un intento.
5. **FPS.** Tiempo de gráfica por fotograma:

| Sitio | 0.23.0 | Prompt 1 | Ahora |
|---|---|---|---|
| Aldea | 4,07 ms | 3,98 | 4,57 |
| Cripta | 5,21 | 4,35 | 5,42 |
| Minas | 5,26 | 4,54 | 5,48 |
| Bosque | 3,34 | 3,15 | 3,71 |
| Ruinas | 2,68 | 2,72 | 3,03 |
| Palacio | 5,75 | 4,97 | 5,99 |

   Entre 0,2 y 0,5 ms más que la 0.23.0, con 16,7 ms de presupuesto.
6. **Decisiones.** El valle es el mismo para todos (semilla fija) y las salas cambian con cada expedición: así las semillas compartidas siguen valiendo. Las sombras de antorcha se calculan en el suelo y no con mapas: seis mapas por foco no caben en un móvil. Siguen valiendo las conexiones de siempre: una puerta principal por zona, con camino hasta ella.
7. **Pendiente.** Teléfono real.
8. **Commit.** «Prompt 2 - Mundo», en el historial de `capas-3d`.

## Prompt 3 · Materiales

![Rareza: antes arriba, ahora debajo](capas3d/03-rareza.jpg)
![Élites, botín legendario y mercader](capas3d/03-luz-y-reflejos.jpg)

1. **Hecho.**
   - **Capa 6, materiales y barniz: encendida.** Metal, cuero, tela y madera ya eran distintos; ahora también piel, hueso y cristal. Segunda capa lisa sobre metal, y menos sobre cuero: común mate, rara satinada, épica brillante, legendaria con un brillo que la recorre. Piel, tela, falda y capa nunca la llevan.
   - **Capa 8, reflejos: encendida.** El río, los charcos y el hielo comparten un reflejo pequeño que ya existía; se suma el suelo mojado de las Minas. La armadura refleja un cielo calculado y las antorchas, sin pintar la escena otra vez. El modo rendimiento la apaga.
   - **Capa 9, luz propia: encendida.** Runas en lo épico y legendario, cristales, frascos del mercader, ojos de élite con el color de su rasgo y botín que alumbra el suelo. Seis elementos con su color: fuego, hielo, rayo, veneno, sagrado y sombra. La columna del botín conserva el color de la rareza. Beber una poción y la salida abierta también alumbran.
2. **Archivos.** Nuevos: `src/view/brillo.ts`, `tests/materiales.test.ts`. Cambiados: `assets.ts`, `beast.ts`, `capas.ts`, `foes.ts`, `places.ts`, `stage.ts`, `surface.ts`, `tools.ts` y `wear.ts`, todos en `src/view`.
3. **Pruebas.** Reglas: 356 de 356, con seis nuevas (barniz por rareza, color por elemento, capas que se apagan, gemas de cristal, piel y tela sin barniz). Navegador: 115 de 115. Rendimiento con procesador 4 veces más lento: mediana 16,7 ms en todas las escenas; combate, p95 33,5 ms. Consola sin errores en las capturas y en el banco.
4. **Errores y arreglos.**
   - La falda del mago cuenta como cuero y se llevaba barniz: falda y capa excluidas. Un intento.
   - Con el botín teñido por elemento se perdía el dorado de legendario: columna por rareza, halo por elemento. Un intento.
5. **FPS.** Tiempo de gráfica por fotograma:

| Sitio | 0.23.0 | Prompt 2 | Ahora |
|---|---|---|---|
| Aldea | 4,07 ms | 4,57 | 4,69 |
| Cripta | 5,21 | 5,42 | 5,70 |
| Minas | 5,26 | 5,48 | 5,54 |
| Bosque | 3,34 | 3,71 | 3,99 |
| Ruinas | 2,68 | 3,03 | 3,21 |
| Palacio | 5,75 | 5,99 | 6,47 |

6. **Decisiones.** El juego no tiene tipos de daño ni resistencias: el elemento solo se ve y no cambia ningún número. El barniz va dentro del material que ya había, y no en el material físico de la biblioteca, que obligaría a preparar otro programa por variante y alargaría la carga. «Portal» es aquí la salida de cada sala.
7. **Pendiente.** Teléfono real.
8. **Commit.** «Prompt 3 - Materiales», en el historial de `capas-3d`.

## Prompt 4 · Efectos

![Esquiva, golpe pesado, crítico, tiros, nivel y curación: antes a la izquierda de cada pareja](capas3d/04-efectos.jpg)
![Zonas: 0.23.0 arriba, ahora debajo](capas3d/04-zonas-antes-ahora.jpg)

1. **Hecho.**
   - **Capa 3, desenfoque: encendida.** Solo donde algo va muy deprisa: esquiva, golpe pesado, tiros rápidos y, en los bordes, cámara veloz. Como mucho cuatro estelas pequeñas a la vez. Los textos y botones van aparte y nunca se tocan.
   - **Capa 7, partículas: encendida.** Chispas que saltan hacia donde va el golpe, polvo que se abre al esquivar, estela de virotes, curación, subida de nivel y muerte. Lluvia, hojas y polvo de cada zancada ya existían y siguen. Reserva fija de 320 motas (220 o 140 si el aparato no llega). Los arcos de golpe se reutilizan en vez de crearse cada vez.
   - **Capa 11, resplandor: encendida.** Lo que no da luz propia no pasa de blanco, así que cielo y armadura no se queman. Brillan fuego, magia, críticos, legendarias y salidas.
   - **Capa 12, tono y color: encendida.** Curva de cine, exposición que se adapta despacio (entre 0,84 y 1,1) y color por zona. El río tiñe la aldea al acercarse a la orilla. Los jefes llevan sombras más cálidas.
2. **Archivos.** Nuevo: `tests/efectos.test.ts`. Cambiados: `capas.ts`, `fx.ts`, `lens.ts`, `stage.ts` y `surface.ts`, en `src/view`, y una línea de `src/main.ts`.
3. **Pruebas.** Tipos sin errores. Reglas: 362 de 362. Navegador: 115 de 115, con el motor de Chrome y el de Safari. Rendimiento con el procesador cuatro veces más lento: dos pasadas de dos en verde, 16,7 ms de mediana en los seis sitios y como mucho 33,5 ms en los peores fotogramas. Cero errores de consola en las capturas. Una tanda anterior falló una vez en el Palacio (33,3 ms de mediana) y no se repitió en las siete pasadas siguientes; no se encontró la causa.
4. **Errores y arreglos.**
   - La exposición aclaraba demasiado la Cripta: límites más estrechos. Un intento.
   - La curación nacía dentro del cuerpo y no se veía: motas más abiertas y grandes. Tres intentos.
   - Abrir el juego por primera vez tardaba 1,4 s más que la 0.23.0 (5,0 frente a 3,6 s, medido en este PC). Los materiales con todas las capas tardan más en prepararse, y venía ya del Prompt 3. Dos intentos: prepararlos de fondo durante la intro lo empeoró; ahora se abre con materiales sencillos y se cambian a los completos ya jugando, dos por fotograma. Arranque: 3,7 s. El cambio cuesta un único fotograma de 75 a 95 ms (en la 0.23.0, el peor de ese rato es de 51 a 58).
   - El test de la intro llegó una vez a su límite de 40 s por dos motivos: ese arranque lento, ya corregido, y una espera de unos 13 s de la propia lección. Si se sueltan monedas antes de recoger las últimas, la carga sigue siendo pesada y hay que soltar otra vez. Esa lección no se ha tocado en esta rama.
   - Un test de reglas agotó sus 5 segundos con el PC ocupado; solo tarda 1,6 s, y 1,8 s en la 0.23.0.
5. **FPS.** En la tabla del cierre.
6. **Decisiones.** La cámara de este juego no gira: el desenfoque de cámara responde a su desplazamiento rápido. No hay zonas de volcán ni de nieve, y crearlas no estaba pedido: sus paletas quedan preparadas y sin uso.
7. **Pendiente.** Teléfono real.
8. **Commit.** «Prompt 4 - Efectos y cierre», en el historial de `capas-3d`.

# Cierre · Las doce capas

Coste: diferencia en la gráfica, en la Cripta con doce enemigos, entre todo encendido (6,1 a 6,3 ms) y esa capa apagada. Dos medidas iguales ya difieren 0,2 ms: por debajo de eso se anota «no se nota». Medido en este PC, no en un teléfono.

| # | Capa | Interruptor | Estado | Coste |
|---|---|---|---|---|
| 1 | Malla y equipo por piezas | Figuras con detalle | Encendida | Ahorra unos 0,8 ms |
| 2 | Física visual | Física | Encendida | No se nota en la gráfica; 0,24 ms de procesador por la tela |
| 3 | Desenfoque de movimiento | Desenfoque de movimiento | Encendida; apagada en modo rendimiento | No se nota en la medida, que apenas tiene esquivas |
| 4 | Ruido procedural | Relieve con ruido | Encendida | No se nota |
| 5 | Sombras suaves | Sombras suaves | Encendida | Unos 0,5 ms |
| 6 | Materiales y barniz | Materiales y barniz | Encendida | No se nota |
| 7 | Partículas | Partículas | Encendida | No se nota |
| 8 | Reflejos | Reflejos | Encendida; apagada en modo rendimiento | Unos 0,7 ms, y cerca de 0,5 a 1 de procesador |
| 9 | Emisivos | Luz propia | Encendida | No se nota |
| 10 | Niebla volumétrica | Niebla con volumen | Encendida; apagada en modo rendimiento | Unos 0,3 ms |
| 11 | Resplandor selectivo | Resplandor | Encendida | No se nota |
| 12 | Tono y color | Tono y color | Encendida | No se nota |

| Sitio | 0.23.0: gráfica / procesador | Con las doce capas |
|---|---|---|
| Aldea | 4,07 / 1,8 ms | 4,62 / 2,1 |
| Cripta | 5,21 / 2,9 | 5,62 / 3,3 |
| Minas | 5,26 / 2,8 | 5,39 / 3,3 |
| Bosque | 3,34 / 1,6 | 3,77 / 2,1 |
| Ruinas | 2,68 / 1,2 | 2,92 / 1,7 |
| Palacio | 5,75 / 3,3 | 6,72 / 3,6 |

Para 60 FPS hay 16,7 ms por fotograma.

**Cómo probarlo.** `npm ci`, `npm run build` y `npx vite preview`; abre la dirección que aparece. Dentro del juego: Pausa → Gráficos. Cada capa se apaga y se enciende sin salir de la partida.

**Pendiente de verdad.** Probar en teléfonos reales: velocidad, calor y batería. Las sombras de antorcha son discretas. Los elementos de las armas son solo visuales. Volcán y nieve no existen como zonas.

# Mejora posterior · Capas más visibles (0.25.0)

![Sombras de antorcha: 0.24.0 a la izquierda, ahora a la derecha](capas3d/05-antorchas.jpg)
![Zonas: 0.24.0 arriba, ahora debajo](capas3d/05-zonas.jpg)
![Rareza, de común a legendario: 0.24.0 arriba, ahora debajo](capas3d/05-rareza.jpg)

En la tabla del cierre, «no se nota» habla del coste, no del aspecto. El dueño pidió que cinco capas se vieran más:

1. **Sombras de antorcha.** La sombra estaba bien colocada, pero la luz de las antorchas se sumaba después y la borraba. Ahora también se apaga en la sombra. Llega más lejos y ya no mancha la tapa de las columnas.
2. **Relieve.** Más contraste y grietas más marcadas en suelo y muros.
3. **Niebla.** Más densa al fondo y limpia cerca del héroe; las salidas siguen despejadas. En la aldea y las ruinas no cambia.
4. **Color.** Paletas `DEEP`: cada par de zonas queda más separado que antes; lo vigila una regla. Con la capa apagada se usan las de siempre.
5. **Materiales.** Metal común más mate y apagado. Épico y legendario, con borde del color de su elemento y runas más vivas. En la ropa de tela la diferencia sigue siendo pequeña.

**Coste en la gráfica** (ms, móvil simulado en este PC, doce enemigos; una pasada tranquila de cada versión; una primera, con ruido, no se usa):

| Sitio | 0.24.0 | 0.25.0 |
|---|---|---|
| Aldea | 5,54 | 5,50 |
| Cripta | 5,89 | 6,60 |
| Minas | 5,88 | 6,44 |
| Bosque | 3,80 | 3,92 |
| Ruinas | 3,33 | 3,35 |
| Palacio | 6,77 | 7,46 |

**Pruebas.** Reglas: 363 de 363. Navegador: 115 de 115, con los motores de Chrome y Safari. Cero errores de consola en las capturas.

**Rendimiento, sin dar por bueno.** Con el procesador cuatro veces más lento, la prueba falló una vez al esperar más de 5 s la entrada a las Minas; medida aparte, esa entrada tarda lo mismo que en la 0.24.0 (0,5 a 0,8 s) y el fallo no se repitió. En tres pasadas alternas, la 0.24.0 y la 0.25.0 dieron lo mismo: pasa una y fallan dos por fotogramas lentos. Ese rato otros programas del PC usaban la gráfica. Falta repetirla con el PC libre.

**Pendiente.** Teléfono real.

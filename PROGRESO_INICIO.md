# Progreso · Inicio guiado

Rama `inicio-guiado`, desde `fase-rpg-9` (`9f5636b`, versión 0.25.0). Instrucciones: [PROMPT_VALDEHONDO_v4.md](PROMPT_VALDEHONDO_v4.md).
**No se publica** ni se tocan `main`, `fase-rpg-9` ni `docs/` hasta que el dueño escriba «PUBLICA».

**Fase actual:** ninguna; las 13 están hechas. Falta la prueba con 5 personas y que el dueño escriba «PUBLICA». Desde el 2027-01-01 el dueño pidió encadenar las fases sin «SIGUE»: cada una se revisa al menos cinco veces. Nada se publica sin «PUBLICA».

## Fase 13 · Validación final (cerrada, salvo la prueba con personas)

| Recorrido | Estado | Prueba |
|---|---|---|
| Jugador nuevo | ✅ | `e2e/tutor.spec.ts`, `e2e/juego.spec.ts` (expedición completa) |
| «Ya sé jugar» | ✅ | `e2e/tutor.spec.ts` |
| Muerte en la sala 2 | ✅ | `e2e/tutor.spec.ts` |
| Partida vieja | ✅ | `e2e/region.spec.ts`, con una partida creada por la 0.25.0 publicada |
| Sin conexión | ✅ con el juego ya abierto | `e2e/nube.spec.ts`. La web no se abre sin red; la app lleva todo dentro |
| App de Android | ✅ en teléfono emulado | [Ejecución en GitHub](https://github.com/pieromazaro1-dev/valdehondo/actions/runs/53122572101), versión de prueba y de tienda. Es anterior a los dos arreglos de letra y avisos |
| Tres clases, dos idiomas, cinco tamaños | ✅ | `e2e/recorridos.spec.ts`: diez recorridos de aldea, camino y combate. Cada tamaño en los dos idiomas y con dos de las clases |
| Cinco personas | **Pendiente** | [`PRUEBA_5_PERSONAS.md`](PRUEBA_5_PERSONAS.md). Una máquina no puede hacerla |

**Nota visual**, puesta por quien lo ha programado mirando las capturas; conviene que Piero ponga la suya:

| Paleta | Estilo | Luz | Silueta | Interfaz | Respuesta |
|---|---|---|---|---|---|
| 4 | 4 | 4 | 3 | 4 | 4 |

La silueta se queda en 3: con mucha niebla, y con la bolsa llena a la espalda, cuesta más distinguir al héroe de un vistazo.

**Equilibrio:** `npm run equilibrio` da el mismo resultado, letra por letra, que en la 0.25.0.
**Descarga:** 5,80 MB frente a 5,67 MB, un 2,3 % más. El máximo es un 5 %.

**Fallos encontrados aquí y arreglados:**
- En móvil, los avisos de trampas y enemigos tapaban al héroe en pleno combate. Ahora salen arriba, con prueba propia.
- Los paneles tenían letra de 13 a 15 px. Toda pasa a 16 y los cinco tamaños siguen sin cortes; los móviles de 320 px conservan la suya porque no cabe (`evidencias/fase-13/paneles-360.jpg`).

**Revisiones:** 1 reglas (471), 2 recorridos cruzados, 3 capturas de las tres clases, 4 letra y cortes panel a panel, 5 equilibrio comparado, 6 app en teléfono emulado, 7 navegador completo en Chrome y Safari (170 de 170).

## Fase 12 · Gráficos: solo lo que faltaba (cerrada)

Miradas de cerca las salas de las cinco zonas, las puertas, el agua y el equipo. Dos cambios; ninguno añade capas ni trabajo por fotograma.

| Visto | Beneficio | Coste | ¿Se hace? |
|---|---|---|---|
| Ruinas: camino, suelo y piedra del mismo color | Alto: no se veía por dónde pasar | Ninguno: solo cambian colores | **Sí** · `ruinas-antes.jpg`, `ruinas-despues.jpg` |
| La niebla tapa los cofres en Bosque y Minas | Alto: se pasaba de largo | Ninguno medible: un material que ya existía | **Sí** · `cofres-antes-despues.jpg`. El cofre falso lleva el mismo, para no delatarse |
| Orilla del lago con alguna punta | Bajo | Más triángulos | No |
| Muros y manchas que se repiten | Bajo: el ruido por semilla ya las varía | Texturas nuevas que descargar | No |
| Equipo borroso o estirado | No se ha visto | — | No |

Fotogramas lentos en combate con 12 enemigos, 0.25.0 frente a esta versión, media de tres vueltas: Cripta 37 y 40 %, Bosque 2,5 y 4,2 %, Ruinas 0,2 y 1,9 %, Palacio 34 y 47 %. Minas, con cinco vueltas: 38 y 36 %. Cada medida varía mucho de una vuelta a otra (en el Palacio, de 8 a 48 % con la misma versión), así que no demuestran ni mejora ni pérdida.

## Fase 11 · Zonas vivas (cerrada)

Cada camino tiene quien vive en él, el río tiene peces y vencer al jefe cambia el lugar.

| Criterio | Estado | Prueba |
|---|---|---|
| Cada zona se reconoce sin texto | ✅ | `evidencias/fase-11/regiones-sin-texto.jpg` |
| Aviso corto con el nombre al entrar | ✅ | «De camino» y el nombre de la zona |
| Un vecino propio por región, con consejo útil | ✅ | Petra, Fresno, Salina, Cosme y Nevia; prueba «las cinco regiones se abren» en `e2e/region.spec.ts` |
| Peces que no estorban | ✅ | Río de la aldea y lago de las Minas; no chocan ni se tocan. `evidencias/fase-11/peces.jpg` |
| Vencer al jefe se nota | ✅ | Faroles en los caminos, estandartes en la puerta, más flores, y el vecino dice otra cosa. Las obras de la aldea ya se veían |
| Fluidez | ✅ | Ver Fase 10; la aldea con peces no va peor que la 0.25.0 |

**Fallo encontrado al mirar las capturas:** la guía del Palacio pedía un peinado que no existe. Entrar al Palacio fallaba y devolvía al título. Arreglado, con una prueba que entra en las cinco regiones.

## Fase 10 · El mundo entre la aldea y las mazmorras (cerrada)

Cinco regiones a pie. En cada una hay un camino seguro con fuente, otro peligroso con cofre, y un atajo que se abre una vez y queda abierto.

| Criterio | Estado | Prueba |
|---|---|---|
| Dos rutas de verdad a cada mazmorra | ✅ | `tests/region.test.ts` recorre las dos en las cinco |
| Menos de 20 s entre sitios de interés | ✅ | Misma prueba |
| Límites naturales, sin muros invisibles | ✅ | Roca, árboles, agua y nieve donde se acaba el paso |
| El mapa sale de los mismos datos que el mundo | ✅ | `src/ui/map.ts` dibuja `REGIONS`; ya no dice «anillo». `evidencias/fase-10/mapa.jpg` |
| Ir directo a lo ya conocido | ✅ | «Ir allí» e «Ir andando» en el mapa |
| Una partida de la 0.25.0 conserva zonas, bolsa y misiones | ✅ | `tests/partida-0.25.0.json`, creada con la versión publicada; `e2e/region.spec.ts` |

Medidas en móvil simulado (390×844, procesador cuatro veces más lento, tres vueltas):

| | Aldea | Cripta | Bosque | Minas | Ruinas | Palacio |
|---|---|---|---|---|---|---|
| Lentos, % | 25 · 0,8 · 15 | 1,3 · 15,8 · 0,4 | 0 · 0,4 · 0 | 0,4 · 0 · 0,8 | 0 · 0 · 0 | 0,8 · 0,8 · 1,3 |
| Entrar, s | 0,6 | 1,9 | 2,0 | 1,6 | 3,3 | 3,1 |

Aldea, 0.25.0 frente a esta versión: 19,3 · 17,9 · 19,3 % de lentos frente a 16,8 · 16,8 · 18,6 %. Descarga: +2,2 % antes de los vecinos y los peces, con un máximo de +5 %.

**Decisiones:** la primera visita a una zona es andando, y después se puede ir directo. El peligro del camino no mata: nunca baja del 30 % de la vida. El formato de la partida no cambia.
**Revisiones (Fases 9 a 11):** 1 reglas (471), 2 navegador completo en Chrome y Safari (159 de 159), 3 capturas de las cinco regiones en PC y móvil, 4 fluidez alternada con la 0.25.0, 5 capturas sin texto, 6 perfil de carga, 7 partida vieja.
**Límite conocido:** entrar en Ruinas y Palacio tarda unos 3 s en un móvil lento simulado (0,8 s en PC).

## Fase 9 · Qué mundo construir (cerrada)

Elegido: **regiones conectadas**. Comparación, prototipo y datos en `evidencias/fase-9/DECISION.md`.

## Fase 8 · Objetos con identidad (cerrada)

Los 93 objetos tienen icono, ninguno se confunde con otro y todos se pueden llevar puestos.

| Criterio | Estado | Prueba |
|---|---|---|
| Lista de los que fallaban | ✅ | 1 sin icono ni figura («Cara de piedra»), 1 sin figura puesta propia («Corazón de zarza»), 10 legendarios calcados de su pieza normal |
| Cero objetos sin diseño | ✅ | `tests/objetos.test.ts`, `e2e/objetos.spec.ts` (pinta, compara y viste todos) |
| Rareza por marco y símbolo | ✅ | ● ◆ ★ ✦, además del color |
| Hoja de muestra a 48 px | ✅ | `evidencias/fase-8/objetos-48px.jpg`; se repite con `herramientas/inicio-guiado/objetos.mjs` |

**Fallo grave encontrado:** en la 0.25.0 publicada, llevar puesto «Cara de piedra» (casco legendario de las Ruinas) da un error al dibujar al héroe. Comprobado en `docs/`. Arreglado aquí; llega a los jugadores al publicar.

Las piezas nuevas están hechas por código: no hay descargas ni licencias nuevas. Las cinco armas legendarias conservan la forma de su arma normal, con fondo dorado, destellos y brillo propio. El dueño delegó la elección de la muestra: se hicieron solo las que fallaban.

## Fase 7 · Victoria que se siente (cerrada)

Vencer, volver y caer acaban en la misma pantalla: logro, botín con rareza y «Mejor que lo que llevas», monedas y nivel que suben, y lo que se abre. La fiesta dura 1,5 s y se salta con un toque.

| Criterio | Estado | Prueba |
|---|---|---|
| 0, 1 y 12 objetos, con legendario y con subida de nivel | ✅ | `e2e/final.spec.ts`, `tests/final.test.ts` |
| Móvil apaisado y cinco tamaños más, letra de 16 px o mayor, botón siempre visible | ✅ | `e2e/final.spec.ts` |
| Movimiento reducido: todo sale puesto | ✅ | `e2e/final.spec.ts` |
| Se recoge todo el suelo; si queda un cofre, avisa | ✅ | `e2e/final.spec.ts` |
| Volver y caer, con su tono y sin fiesta | ✅ | `e2e/final.spec.ts` |

Arreglado de paso: repetir una zona en un peligro bajo anunciaba como nuevo un peligro ya abierto. «Seguir» en la Pesadilla sigue siendo la puerta de la sala: la pantalla sale al volver a casa. Capturas: `evidencias/fase-7/`.

## Fase 6 · Aprender jugando (cerrada)

La primera expedición enseña una cosa por sala, cuando hace falta. El botón late, la frase sale a su lado y el resto baja a media luz; la vida y «¡Esquiva!» no se apagan nunca. Cada puerta dice su peligro, lo que da y cuánto pesas.

| Criterio | Estado | Prueba |
|---|---|---|
| Cada lección aparece en su momento y se aprende como dice el plan | ✅ | `tests/tutor.test.ts` (11) |
| Una por sala, sin pausar; si no se hace caso, la frase se va a los 12 s y el botón se queda | ✅ | `tests/tutor.test.ts` |
| Botón sin enseñar oculto, pero su tecla funciona | ✅ | `e2e/tutor.spec.ts` |
| Saltar en el prólogo y en Pausa; repetir desde Pausa | ✅ | `e2e/tutor.spec.ts` |
| Caer en la sala 2 y recargar a mitad no repiten lo aprendido | ✅ | `e2e/tutor.spec.ts` |
| Partida con expediciones: todo a la vista | ✅ | `e2e/tutor.spec.ts` |
| Ante el jefe se ve todo lo disponible | ✅ | `tests/tutor.test.ts` |
| Puertas con peligro, premio y peso, sin encimarse en cuatro tamaños | ✅ | `e2e/tutor.spec.ts` |

Reglas: 459. Navegador (Chrome y motor de Safari): 146 de 146, más 4 pruebas nuevas del botón «Ya sé jugar». Fotogramas lentos en la aldea, 3 alternancias: 0.25.0 20,9 %, ahora 18,8 %. Capturas: `evidencias/fase-6/`.

Fallos encontrados al revisar y arreglados: los rótulos de las puertas se amontonaban en apaisado y uno quedaba bajo la vida; «Ya sé jugar» descolocaba las tarjetas del Diario y pisaba el menú en pantallas estrechas; el aviso de enemigo nuevo coincidía con una lección.

Decisiones: «Suelta monedas» se enseña en plena sala sin nadie encima, no en sala limpia, porque allí ese botón guarda toda la bolsa. Lo aprendido va en las marcas de la partida: el formato de guardado no cambia.

Sin probar: teléfono real y personas que no conozcan el juego.

## Fase 5 · PC y móvil (2027-01-01)

- Manda la última entrada usada (`device()` en `ui/input.ts`): pone o quita la clase `pc` en `<html>`. El estilo hace el resto, sin rehacer el marcador.
- Con teclado: barra pequeña abajo con la tecla y la espera de cada cosa; sin palanca. El ratón solo usa menús y botones.
- Con dedo: el arco de siempre y ninguna tecla escrita.
- Los avisos dicen «Pulsa V» o «Toca el botón» según con qué se juegue (`k` en `COACH`, `byKeys()` en los avisos).

**Revisiones:** reglas (448), navegador (140, con `e2e/mandos.spec.ts` nueva), cinco tamaños con teclado y con dedo en normal y zurdo + grande, capturas (`evidencias/fase-5`), prólogo con teclado, cambio en portátil táctil sin parpadeos, fluidez.

## Fase 4 · Un objetivo, siempre (2027-01-01)

- `core/goal.ts` decide qué toca: peligro > lección > decisión > misión. Lo usan la pastilla, la flecha y los consejos del prólogo. Seis palabras como máximo, en los dos idiomas.
- `Room.threat`: el golpe marcado en el suelo que daría al héroe si no se mueve. Usa la misma cuenta que el daño (`inside`).
- Flecha dorada también con el destino a la vista, y en las salas cuando solo hay una salida. Si hay que elegir, no señala nada.
- Con jefe, el objetivo es el título de su barra: nada más lo tapa ni repite su nombre.
- Pedido por el dueño: sin mochila arriba en las salas; el equipo está en el menú.
- Cierre de la Fase 3: Atrás cierra el menú, probado en `e2e/app.spec.ts` con un Android de mentira.

**Revisiones:** 1 reglas (448), 2 navegador (Chrome y Safari completos), 3 capturas en tres tamaños y dos idiomas, 4 fluidez alternada con la 0.25.0, 5 lectura de los cambios.
**Fallos encontrados y arreglados:** la pastilla se movía al pulsarla y perdía el toque; su estilo chocaba con el de las misiones; la flecha pisaba el retrato al apartarse de un rótulo; pastilla vacía si se abría una ventana al entrar; la barra y la pastilla tapaban al jefe en vertical.

## Fase 3 · Menú desplegable (2027-01-01)

- Un botón redondo (`.menu`) sustituye a la fila de cuatro. Aldea: Equipo, Héroe, Diario y Mapa. Salas: Equipo y Héroe. Zurdo: a la izquierda.
- Se cierra al elegir, al tocar fuera, con Esc y con Atrás. En las salas el juego se detiene mientras está abierto.
- Esc cierra ahora **cualquier** ventana con la misma regla que Atrás (`goBack` en `ui/device.ts`); antes, en PC, no cerraba ninguna.
- J abre el Diario en la aldea; en las salas sigue siendo habilidad.
- Punto de aviso: `core/news.ts`. Lo visto se anota en `flags` (`newHero`, `newGear`, `newGearAt`, `newQuest`): el formato de la partida no cambia y las antiguas no se llenan de avisos.
- En pelea, el botón baja de 64 a 48 px y queda atenuado, junto al arco de botones.
- Pruebas: `abre(página, 'map')` en `e2e/ayuda.ts` y `.menu.home` como «estoy en la aldea» sustituyen a `.vil` en los 17 archivos.
- **Fallo propio de la Fase 2, arreglado:** la tecla 2 había dejado de lanzar la segunda habilidad. Ahora tiene prueba.

**Pruebas:** 443 reglas (`tests/avisos.test.ts`, nueva); 126 de Chrome y 5 del motor de Safari. **Fluidez:** la prueba oficial alternada falla por poco en las dos versiones (0.25.0, 2 de 3; la nueva, 2 de 4): no hay empeoramiento atribuible. Datos en `evidencias/fase-3/fluidez.txt`.

## Fase 2 · Aldea sin lluvia de rótulos (2027-01-01)

- Un solo rótulo: lo decide `core/focus.ts`, y es lo mismo que responde a la E o al botón. Se nombra a 1,6 del alcance de uso; otro solo le quita el sitio si está 0,5 más cerca.
- «!» en quien tiene algo que contar; relleno en dorado, el destino de la misión elegida. Fuera de la pantalla sigue la flecha, que se aparta del rótulo.
- Teclado: pastilla «E · Hablar con Tomo» encima del vecino. Dedo: nombre encima y botón corto («Hablar»). Lo decide la última entrada usada (`byKeys()` en `ui/input.ts`); la Fase 5 parte de ahí.
- Salas: las puertas siguen con su rótulo, y ahora también se ven en PC y desde lejos; ya no quedan bajo la caja de misión.
- Letra de los rótulos: de 13 a 16 px (18 con texto grande).

| Rótulos a la vez | 360×640 | 390×844 | 844×390 | 1280×720 | 1920×1080 |
|---|---|---|---|---|---|
| 0.25.0 | 7 | 6 | 7 | 8 | 10 |
| Ahora, como mucho | 1 | 1 | 1 | 1 | 1 |

**Pruebas:** 438 reglas (`tests/rotulos.test.ts`, nueva); 119 de Chrome y 5 del motor de Safari; recorrido de la aldea en PC, móvil y apaisado en `e2e/inicio.spec.ts`. **Fluidez de la aldea**, seis aperturas alternadas: 16,3 % de fotogramas lentos frente a 16,9 % de la 0.25.0. Evidencias en `evidencias/fase-2/`.

## Fase 1 · Cuatro fallos (2026-12-31)

| Fallo | Causa | Arreglo | Prueba |
|---|---|---|---|
| Puertas | En la aldea las entradas no tenían colisión | `SHUT` en `core/village.ts`: hoja, marco y muro de cada una. Las salas ya frenaban bien | `tests/puertas.test.ts`: cinco puertas, abiertas y cerradas, tres ángulos, andando y esquivando; no se rodean; salidas de las cinco zonas |
| Agua | El chapoteo era ruido filtrado. Bajarle el tono no bastó: el dueño lo rechazó el 2027-01-01. Además sonaba cada medio metro, varias veces por zancada | Siete pasos **grabados** de alguien vadeando agua (CC0, `src/audio/agua.mp3`, 37 KB), uno por zancada; nunca dos seguidos iguales, más graves, lentos y fuertes con la carga. Se recortan con `herramientas/inicio-guiado/cortar-pasos.py` | `tests/audio.test.ts`, `e2e/inicio.spec.ts`; `evidencias/fase-1/agua-antes.mp3` y `agua-ahora.mp3` |
| Sombra | La mancha era casi del tamaño del cuerpo. En Cripta y Palacio quedaba debajo de las losas, para todas las figuras | Mancha propia, más ancha y llena; todas suben por encima del suelo; en el agua, sobre la superficie | `e2e/inicio.spec.ts`; `evidencias/fase-1/sombra-*.jpg` |
| Nombre | Solo se cambiaba pasando por la creación, en la aldea | Lápiz en la ficha, también en expedición; límite y aviso al escribir | `e2e/inicio.spec.ts`, `e2e/nube.spec.ts`, `e2e/app.spec.ts` |

Oscurecimiento del suelo junto a los pies: antes 0–10 %; ahora 25–33 % en la aldea y las zonas, 12–16 % dentro del agua.

**Pruebas:** 432 reglas; 115 de Chrome y 5 del motor de Safari. **Fluidez:** igual que la 0.25.0 (`evidencias/fase-1/fluidez.txt`).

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
| Puertas de las salas (arreglado en la Fase 2) | En PC a 1280×720 los rótulos no se ven al acabar la sala 1: se ocultan a menos de 90 px del borde superior (`drawLabels()`). En móvil los tapan la caja de misión y los botones |
| Victoria | En 844×390 el botón «A la aldea» queda cortado |
| `referencias-ui/` | Ya está en el repositorio |

El resto de la tabla se confirma.

## Riesgos

| Riesgo | Qué se hará |
|---|---|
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
- Agua: el dueño aprobó el sonido grabado con el «SIGUE» de la Fase 2.
- Las herramientas de medida quedan en `herramientas/inicio-guiado/` para repetir lo mismo en cada fase.
- Fluidez: se mantienen los topes de 18 y 34 ms; en vez de «+0,5 ms» se compara el porcentaje de fotogramas lentos alternando versiones (aceptado con el «SIGUE» de la Fase 1).
- En plena expedición se guarda solo el nombre: guardar lo demás permitiría repetir la sala con lo ya ganado.

## Fallos abiertos
- La prueba oficial de fluidez no es estable en este PC: la propia 0.25.0 falla 2 de 3 (aldea o Cripta, 50 ms). Conviene decidir en la Fase 5 o la 12 si se aligera la aldea o se repite la medida.
- La prueba oficial de fluidez falló en 2 de 4 ejecuciones de la Fase 1: aldea, 50 ms en el 5 % peor. Fueron siempre la primera ejecución tras arrancar. En 10 aperturas alternadas las dos versiones dan lo mismo (33,5 ms; 15 % de lentos). La aldea no tiene margen: vigilarla en cada fase.
- Varios avisos de enemigos pasan de seis palabras. No se han acortado: explican cómo defenderse.
- Los del apartado «Correcciones» que no son de la Fase 1.

## Sin probar
- Con personas: la aceptación final del apartado 8.
- Teléfono real: fluidez, calor, batería y sonido.
- Al publicar: `docs/ARQUITECTURA.md` dice que todo el sonido es por código; ya hay un efecto grabado.

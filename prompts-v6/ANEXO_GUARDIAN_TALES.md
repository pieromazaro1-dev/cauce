# ANEXO · Referencia Guardian Tales, salida y arte del mundo

Completa al maestro v6; no lo sustituye ni abre fases nuevas. Si algo choca, mandan `00_MAESTRO.md` y la fase en curso. Recoge lo útil de `PROMPT_VALDEHONDO_v5.md`, que **no se ejecuta**.

Lee de este anexo solo las referencias y el apartado de la fase en la que estés. Sigue en la rama `mundo-y-menus`.

## Pedidos del dueño que se añaden

| # | Pedido, con sus palabras | Dónde |
|---|---|---|
| 29 | «el menú de pausa/escape no tiene un botón de salir de partida a pantalla principal» | 1.9 y Fase 4 |
| 30 | «dicho menú debe ser rediseñado, toma de ejemplo menús de juegos TOP como Guardian Tales» | Fases 2 y 4 |
| 31 | «toma de ejemplo el mismo juego para diseño y renderización de mapa, zonas, objetos, suelos, efectos» | Fases 9 a 13 |
| 32 | «esto se juega tanto en celular como en PC» | Todas |
| 33 | «debe usar sus skills de developer y de diseño artístico» | Todas |

## Referencias

Ábrelas en el navegador, ve a la imagen indicada y hazle una captura de pantalla para **verla**; leer el texto de la página no cuenta. En Nintendo son las miniaturas bajo la imagen grande; en App Store, la fila bajo la puntuación. Si no logras verlas, dilo y pídemelas. No subas imágenes ajenas al repositorio: es público.

| Ref. | Captura | Para | Qué aprender |
|---|---|---|---|
| **R1** | [Nintendo](https://www.nintendo.com/us/store/products/guardian-tales-switch/), 2.ª: claro con un gran tocón | Bosque | Árboles solo en los bordes, centro limpio y claro, un objeto enorme como punto de interés, suelo de flores que marca la zona |
| **R2** | [Nintendo](https://www.nintendo.com/us/store/products/guardian-tales-switch/), 3.ª: calle de piedra clara | **Ruinas** y aldea | Mismo tono cálido con **tres suelos distintos**: adoquín, losa lisa y piedra rota, separados por un bordillo |
| **R3** | [Nintendo](https://www.nintendo.com/us/store/products/guardian-tales-switch/), 4.ª: pasarelas azules | Cripta y Minas | Suelo oscuro con dibujo, borde luminoso que marca hasta dónde se anda, objeto útil en color contrario |
| **R4** | [Nintendo](https://www.nintendo.com/us/store/products/guardian-tales-switch/), 5.ª: jefe morado sobre alfombra roja | Palacio y efectos | Fondo de un color plano y oscuro, efecto grande de otro color, velas que enmarcan |
| **R5** | [App Store, versión iPad](https://apps.apple.com/us/app/guardian-tales/id1485526957?platform=ipad), 1.ª: castillo flotante | Mapa y menú | Mapa como lugar vivo; botones con icono abajo y recursos arriba |
| **R6** | [App Store, versión iPad](https://apps.apple.com/us/app/guardian-tales/id1485526957?platform=ipad), 2.ª: jefe en sala oscura | Cripta y combate | Antorchas a los lados, centro despejado, círculo rojo de peligro muy visible |
| **R7** | [App Store, versión iPad](https://apps.apple.com/us/app/guardian-tales/id1485526957?platform=ipad), 4.ª: granja con casa de tejado rojo | Aldea | Una casa que se reconoce por su tejado, barriles agrupados junto a ella, camino claro alrededor |

Guardian Tales es escuela, no molde:

| Aprende esto | No hagas esto |
|---|---|
| Salas que se leen de un vistazo: por dónde se anda, qué bloquea y qué se toca | Copiar sus mapas, iconos, marcos, personajes, nombres o textos |
| Suelos con bordes claros entre hierba, camino, agua y piedra | Pasar a píxeles o a 2D: Valdehondo sigue siendo 3D |
| Objetos agrupados con sentido, que cuentan quién vive ahí | Llenar por llenar |
| Un punto de interés y un pequeño secreto por lugar | Añadir muchos puzles o sistemas nuevos |
| Color vivo, con personajes y peligros siempre por encima del fondo | Un solo tono para toda la zona |
| Efectos cortos, con forma clara y un color por significado | Pantallas llenas de brillo |

## Fase 1 · Punto nuevo 1.9: salir a la pantalla principal
Hazlo antes de cerrar la Fase 1, en la Pausa actual. La Fase 4 le dará su aspecto definitivo: apúntalo en «Por recolocar».

Hoy «Salir al título» solo sale dentro de una sala de expedición (`press('pause')` en `src/main.ts`). Falta en la aldea, en los caminos y en el prólogo.

| Dónde estoy | Antes de salir | Al pulsar «Continuar» o «Jugar» |
|---|---|---|
| Aldea | Guarda con `saveProfile()` | Aldea, con todo igual. Sale sin confirmar |
| Camino a pie | Guarda la partida. Confirma: lo recogido en el camino puede perderse | Aldea, hasta que la Fase 9 cambie esta regla |
| Sala o Pesadilla | Ya se guardó al entrar. Confirma: se repite la sala | La misma sala, como hoy |
| Prólogo | Limpia lección, ayudas y `hold`. Confirma: se empieza de nuevo | Prólogo desde el principio |

- Una sola función de salida para todos los casos. **No copies la rama `quit` tal cual:** llama a `loadProfile()`, y en la aldea podría perder cambios sin guardar.
- `menu()` sigue con la sala que haya en `this.room`. Tras salir del prólogo hay que volver a montarlo antes de empezar la lección.
- `saveProfile()` no guarda si otra pestaña guardó después o si no hay espacio (`lost` en `store.ts`). No digas «guardado» en ese caso: avisa y deja elegir.

**Cierre:** una prueba de navegador por fila, con dedo, ratón y teclado, también recargando. Salir y continuar 5 veces seguidas no duplica sonidos, rótulos ni errores.

## Fases 2 y 4 · Menús
- Mira R5. Busca además el menú de pausa de Guardian Tales; si no aparece en fuentes públicas, dilo y no lo describas de memoria.
- La Pausa ocupa bien cada pantalla: en vertical, lo que se toca queda al alcance del pulgar; en PC no es una tarjeta de celular estirada.
- Girar el teléfono, cambiar el tamaño de la ventana o recibir una llamada no cierra el menú ni pierde la pestaña.

## Fases 9, 10 y 13 · Zonas, suelos y objetos

Medido en la 0.26.0, con una sola captura por zona (1100×700, de día, sala 2, semilla 5). El tono dominante es la parte de los píxeles con color del centro que cae en una misma franja de 30° de tono. Repite la medida antes de tocar nada.

| Zona | Tono dominante | Qué falla |
|---|---|---|
| Ruinas, sala | **99 %** | Suelo, muros y columnas son del mismo ocre; no se separa lo que bloquea de lo que se pisa |
| Ruinas, camino | 81 % | Bloques y rocas repetidos, sin un lugar que destaque |
| Bosque, sala | 76 % | La niebla verde tapa el fondo; los árboles forman un muro igual |
| Bosque, camino | 33 % | Copas repetidas, muy juntas; el vecino y el héroe se tapan al empezar |
| Cripta | 47 % | La niebla azul lava a los enemigos del fondo |
| Aldea | 43 % | Muebles y obras del mismo marrón, sueltos; cuesta ver qué es cada puesto |
| Minas | 29 % | La niebla turquesa cubre el fondo. Es de las que mejor se leen: consérvala |
| Palacio | 28 % | Buen suelo; los muros están vacíos y la parte cercana, sin nada |

**Qué debe lograr cada mazmorra y la aldea** (en la Fase 9 mandan las formas de sus cinco caminos; las Ruinas van primero en la 13, con R2):

| Orden | Zona | Qué debe lograr |
|---|---|---|
| 1 | Bosque | Claros y sotobosque en capas; niebla baja que no tapa; un árbol o tocón que se recuerde |
| 2 | Aldea | Cada puesto se reconoce por su forma y su toldo; calles claras desde la plaza; obras ordenadas |
| 3 | Cripta | Nichos, lápidas y velas; luz cálida que separa a los enemigos del azul |
| 4 | Palacio | Muros con tapices y ventanales; alfombra que guía al trono |
| 5 | Minas | Retoques: fondo más limpio, raíles y vetas |

Referencias: Bosque R1 · Aldea R2 y R7 · Cripta R3 y R6 · Palacio R4 · Minas R3 · Ruinas R2.

Cómo trabajar cada zona:
1. **Claridad primero:** en escala de grises se distinguen suelo, obstáculo, héroe, enemigo y salida.
2. **Suelo:** tres familias que se reconocen, con borde trabajado entre ellas, como en R2. Guían hacia la salida.
3. **Muros:** base, cuerpo y remate, con variantes que escondan la repetición.
4. **Objetos en grupos** que cuentan algo, fuera de la zona de pelea. En vertical **los laterales de la sala no se ven**: al menos un grupo y el punto de interés van al fondo, en el tercio central.
5. **Renderización:** sombras con color; personajes y peligros separados del fondo por contorno o luz de borde; texturas a la misma escala; zona de juego nítida; blancos sin quemar.

**Cierre que se añade a la Fase 13:** tono dominante en 65 % o menos, o igual si ya estaba por debajo; cinco semillas no repiten composición; se entiende en el último escalón de calidad (`quality()` en `src/view/stage.ts`) y en modo rendimiento. El decorado no cambia colisiones, botín ni semillas. **Enséñame las Ruinas antes de seguir con las demás.**

## Fase 11 · Mapa
Mira R5: el mapa como un lugar vivo, con cada región reconocible por su forma. En los cinco tamaños principales se ven a la vez el mapa y el botón de ir; hoy, en 844×390, mide 651 px donde caben 362.

## Fase 12 y efectos de combate
Mira R4, R6 y R7. Aviso, golpe y resto, con un color por significado: rojo peligro, dorado botín, azul tuyo, verde curación. Ningún efecto tapa un aviso enemigo ni queda solo bajo los pulgares.

## Skills
Además de lo que dice el apartado 7 del maestro: en cada fase **carga de verdad** al menos una skill de desarrollo y una de diseño artístico, y cuenta qué decisión cambió cada una. Si la sesión se reinicia, vuelve a cargarlas. Si no tienes ninguna de un tipo, dilo.

## En cada informe
Añade: capturas en celular vertical, tumbado y PC; qué tomaste de cada referencia; y qué pedidos del 29 al 33 quedan cumplidos o pendientes.

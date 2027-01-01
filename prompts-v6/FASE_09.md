# FASE 9 · Caminos a las mazmorras

**Fuera de esta fase:** el interior de las mazmorras, la aldea y el mapa.

**Problema:** las cinco regiones son el mismo mapa con otro color: tres caminos, el del medio con un obstáculo. Ver `referencias-ui/08_camino_actual.png` y `evidencias/fase-11/regiones-sin-texto.jpg`.

**Quiero:** reformar todo. Cada camino a cada zona, totalmente diferente, con enemigos donde encajen y bastante grande, para que llegar a la mazmorra sea también un pequeño reto.

## 9.1 Base técnica, antes de dibujar nada
Comprobado: hoy no se puede pelear fuera.
- Un camino es una sala de tipo `village` sin expedición (`run` nulo). Al vencer a un enemigo ahí, `kill()` **da error**: «Cannot read properties of null (reading 'kills')». `take()` ignora el botín y las oleadas no avanzan.
- El marcador solo enseña la vida y Esquivar. Necesita los mandos completos.
- Lo que se lleva del paseo (`trip`) no se guarda: al recargar se pierde.
- El peligro actual nunca baja del 30 % de vida (`FLOOR`). Eso cambia: ahora se puede caer (D4).

Ojo: muchas partes distinguen sitio por «hay expedición o no» (`room.run`): el mapa, el marcador, la pausa y el guardado. Revísalas todas.

Haz primero una prueba pequeña y desechable con dos soluciones: dar al camino su propio estado, o crear un tipo de sala `road`. Elige con datos. Evita repartir `if (region)` por todo `room.ts`.

Además, `known()` da la Cripta por conocida desde el principio: quien empieza **nunca pasa por su camino**. Cámbialo para que la primera vez se llegue andando, también en partida nueva. Las partidas viejas conservan el acceso directo.

Reglas del camino:
- Habilidades, poción, botín y experiencia funcionan como en una sala. El descubrimiento de botones de la Fase 6 también: quien empieza llega a la Cripta por aquí.
- Lo recogido va a la bolsa del viaje y baja contigo, como ya hace `pack()`.
- Caer devuelve a la aldea y pierde solo lo recogido allí (D4). No cuenta como expedición ni como muerte en la historia.
- Recargar te deja al principio del camino, con lo abierto y vencido guardado.
- Los enemigos no vuelven a salir en el mismo viaje y se cansan de perseguir.
- La experiencia de un camino no puede ser mejor negocio que una mazmorra: mídelo.

## 9.2 Nueva descripción de una región
`Region` obliga hoy a tres caminos `safe`, `risk` y `cut`. Cámbialo por una descripción libre: zonas andables de cualquier forma, tramos, desniveles, puertas y mecanismos, grupos de enemigos, sitios, puntos de referencia y atajos.
- De esos datos salen límites, choques, dibujo y mapa, como ahora.
- Reescribe primero `tests/region.test.ts` con las reglas nuevas: se llega siempre, nada queda encerrado, ningún muro invisible, todo sitio es alcanzable y **no hay dos regiones con la misma estructura**.
- Las marcas `cut_*` y `seen_*` de partidas viejas siguen valiendo: quien abrió un atajo conserva un atajo.

## 9.3 Las cinco

| Región | Forma | Qué se hace | Enemigos | Duración la 1.ª vez |
|---|---|---|---|---|
| **Cripta** · Cementerio en terrazas | Bancales que suben en espiral alrededor de un mausoleo | Encender dos faroles de tumba para abrir la verja. Enseña a pelear fuera | Peones y un guardia; alguno sale de la tierra | 60 a 90 s |
| **Bosque** · Laberinto de claros | Red de claros unidos por sendas que se bifurcan, sin eje central | Seguir luciérnagas; las zarzas cierran unas sendas y abren otras | Los de la Umbría, en emboscada | 2 a 3 min |
| **Minas** · Cuenca inundada | Un lago grande con islas, tarimas y raíles | Girar dos compuertas para bajar el agua y mover una vagoneta que hace de puente | Los de las Minas, desde el agua | 2 a 3 min |
| **Ruinas** · Patio del sol | Explanada abierta, sin caminos marcados, con muros rotos | Cruzar de sombra en sombra bajo un rayo que gira y orientar espejos hacia la puerta | Los del Archivo; centinelas quietos hasta que te ven | 2 a 3 min |
| **Palacio** · Subida al paso | Ascenso en zigzag por la montaña, con puentes estrechos | Avanzar entre aludes avisados y romper dos puestos de guardia | Guardia de corte y una élite en el último puente | 3 a 4 min |

### Cómo se recorre cada una
- **Cripta.** Entras por abajo y ves el mausoleo en lo alto. Primer bancal: dos peones. La verja pide dos llamas: un farol está a la vista; el otro, tras unas tumbas de donde salen esqueletos. Al abrirla, un guardia en la escalera final. Secreto: una tumba que se aparta.
- **Bosque.** Un claro con tres salidas y sin camino claro. Las luciérnagas marcan la buena. Si te equivocas, das con una emboscada y un premio, no con un muro. En el centro, un árbol enorme que se ve desde todas partes. Las zarzas cierran la última senda hasta cortar su raíz.
- **Minas.** Llegas a la orilla con el agua alta. Primera compuerta: baja el agua y aparecen tarimas. Saltas de isla en isla mientras algo sale del fondo. Segunda compuerta: la vagoneta cruza y hace de puente.
- **Ruinas.** Una explanada con un obelisco que barre con luz. No hay senda: eliges qué sombras usar. Tres espejos abren la puerta; girar cada uno despierta a un centinela.
- **Palacio.** Subes en zigzag y siempre ves la puerta arriba. Un puesto de guardia, un tramo con aludes avisados, otro puesto y un puente estrecho con una élite.

Es una propuesta: mejórala si conservas que las cinco sean distintas en forma, reto y silueta.

- Superficie andable, al menos **tres veces** la actual en cada una.
- Un punto de referencia alto que se vea desde la entrada y diga hacia dónde se va.
- Algo nuevo cada 10 a 15 s: pelea, mecanismo, vista, secreto, vecino o cofre.
- Cada región: un vecino, un descanso, un trozo de historia, un cofre, un secreto fuera del paso y un atajo que se abre para siempre. Colocados de forma distinta en cada una.
- En el Bosque, un cuervo posado fuera de la senda principal: la Fase 6 lo necesita para la Memoria escondida «Bandada». Conéctala aquí y pruébala.
- El mapa actual lee `REGIONS`: al cambiar su forma se rompe. Mantenlo funcionando, aunque sea sencillo, hasta rehacerlo en la Fase 11.
- Nunca más de 12 enemigos a la vez; grupos de 2 a 5. La primera región es amable: puede ser el primer combate de alguien.
- La mecánica del camino adelanta la de la mazmorra que espera al final.
- Límites naturales. Desde cada bifurcación se entiende que hay elección.
- La segunda vez se puede ir directo (D5) o volver andando.

## 9.4 Rendimiento
Las regiones actuales van bien porque son pequeñas. Antes de ampliar: divide en celdas que no se dibujan fuera de la vista, repite piezas en una sola llamada, simplifica lo lejano y deja dormidos a los enemigos lejanos. Entrar tarda como mucho 3 s en móvil lento simulado; hoy Ruinas y Palacio ya rondan eso.

## 9.5 Orden
Base técnica → **Cripta completa → PARA y la juego yo** → Bosque → Minas → Ruinas → Palacio. Una región cerrada antes de abrir la siguiente.

## Cierre, por región y al final
- [ ] plano, captura y vídeo corto del recorrido
- [ ] tres veces más superficie andable, como mínimo
- [ ] vecino, descanso, historia, cofre, secreto y atajo presentes y alcanzables
- [ ] vista sin texto, se sabe cuál es; puestas en gris, también
- [ ] recorrido automático de punta a punta por cada ruta, con las tres clases
- [ ] caer, recargar, salir al título y volver a mitad
- [ ] de la primera pisada a la mazmorra, dentro de la duración
- [ ] jugador artificial novato: llega a la Cripta al menos 8 de cada 10 veces; en las demás, 7
- [ ] el mapa abre, enseña las cinco regiones y «Ir allí» funciona
- [ ] la Memoria «Bandada» se puede conseguir
- [ ] partida vieja conserva atajos y zonas conocidas
- [ ] fluidez y carga dentro del presupuesto

**PARA** al cerrar las cinco.

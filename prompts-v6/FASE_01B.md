# FASE 1B · Mazmorras: puertas limpias, oscuridad total y sonido de pasos

Va después de la Fase 1 y antes de la 2. Vale para **las cinco mazmorras**, no solo la Cripta.

**Fuera de esta fase:** el dibujo de los botones, las ventanas, los caminos exteriores y la animación de los cofres (Fase 12).

Tres bloques. Uno cerrado antes de abrir el siguiente. En cada uno, di qué patrón de 0.3 aplicas y de qué juegos sale.

---

## 1B.1 Puertas sin ruido visual

**Problema:** al limpiar una sala, cada puerta muestra un cartel de hasta cuatro líneas (nombre, peligro, premio y peso), más otro en «A casa», todos a la vez y siempre. Ver `referencias-ui/10_puertas_rotulos_actual.png`. En 390×844 un solo cartel mide 130 × 93 px.

**Quiero:** lo mismo que en la aldea: limpio de lejos, y el nombre solo al acercarse.

**Causa:** `drawLabels()` en `src/main.ts` pinta todos los rótulos de la sala. La aldea usa otra vía, `drawVillage()` con `focus()`, que nombra una sola cosa. Además `facing` solo se calcula en salas de tipo `village`.

Esto **anula** la regla de la v4 que mantenía los rótulos de las puertas.

### De lejos: la puerta se explica sola, sin letras
- Un **emblema** en relieve sobre el arco, con luz propia, distinto para cada tipo: combate, élite, tesoro, altar, mercader, encuentro, sala oscura, sala inundada, élite dormido, tesoro pesado, jefe, piso más hondo y vuelta a casa.
- El peligro, con **llamas junto al arco**: ninguna, una, dos o tres. Se cuenta por número, no solo por color.
- Forma parte del 3D, no es un cartel sobre la pantalla. Se reconoce a 48 px y en gris.
- Referencia de idea: en Hades II cada puerta enseña un símbolo con lo que espera dentro y una calavera pequeña si hay un enemigo fuerte. Los dibujos son nuestros.

### De cerca: una sola etiqueta
- Solo la puerta que tienes delante. Nunca dos a la vez. Mismo estilo, fundido de 150 ms y misma regla contra el parpadeo que en la aldea.
- Dos líneas como máximo: «Élite» y debajo «Objeto y favor». El peligro ya lo dicen las llamas. **El peso desaparece**: ya está en la barra.
- Las puertas se cruzan solas al tocarlas. La etiqueta debe verse al menos 0,6 s antes, corriendo de frente hacia ella. Con la distancia de la aldea (`NAMED`, 1,6) se vería solo unos 0,3 s: para las puertas hace falta nombrarlas desde unas 4,5 unidades.
- Vale también para «A casa», cofres, altar, mercader, hojas, bolsa y todo lo que hoy lleva rótulo en una sala.
- «¿Sigues o vuelves?» se queda en la pastilla de arriba.

### Ver siempre al héroe
- Ningún texto cae sobre el héroe ni a menos de 24 px de él.
- Si un pilar o un muro lo tapa, se ve su silueta con un contorno suave.
- Con la bolsa llena o mucha niebla se sigue distinguiendo del suelo.

### Enseñarlo
La primera vez que hay que elegir, una ayuda breve señala un emblema y sus llamas. La lista completa, en Ayuda.

**Cierre**
- [ ] sala limpia, lejos de las puertas: **cero** rótulos en pantalla
- [ ] cerca: uno, nunca dos, recorriendo la sala entera
- [ ] los trece emblemas en una lámina a 48 px, en color y en gris
- [ ] cinco mazmorras, con una y con dos puertas, con y sin salida a casa, en todos los tamaños
- [ ] el héroe se ve siempre: tras un pilar, con niebla y con la bolsa llena, en las cinco
- [ ] pruebas antiguas de rótulos de puerta reescritas con la regla nueva

---

## 1B.2 Salas oscuras, oscuras de verdad

**Problema:** se ve todo, así que encender no sirve de nada. Ver `referencias-ui/11_sala_oscura_actual.png`. Medido: luz media de la sala, 0,27 sobre 1; solo el **0,3 %** de la imagen es casi negro.

**Causa:** con `room.light` en 0,12 solo bajan la luz general y el sol (`stage.ts`). Siguen encendidos el foco del héroe (`LAMPS`), la niebla con volumen, el brillo de los bordes, el fondo y la exposición automática de `lens.ts`, que aclara las escenas oscuras.

**Límite del motor:** solo hay **tres focos** (`LAMPS` en `surface.ts`): uno es el del héroe y los otros dos siguen a las antorchas **más cercanas**, con 11 unidades de alcance en una sala de unas 12 × 18. Así, una antorcha encendida iluminaría casi toda la sala y la tercera se apagaría al alejarte. Resuélvelo antes de nada, con una prueba pequeña. Opción recomendada: una **máscara de oscuridad** sobre la imagen del mundo, con cuatro círculos (halo y tres antorchas), que deja en negro todo lo demás sin importar qué luces o capas estén activas. Mide su coste.

### Sin ninguna antorcha
Negro total. Solo se ve esto:

| Se ve | Por qué |
|---|---|
| El héroe y un halo tenue de 1 a 1,5 unidades a sus pies | Saber dónde estás. No alumbra la sala |
| Una brasa diminuta en cada antorcha apagada | Tener adónde ir |
| Los ojos de los enemigos despiertos | Que dé miedo sin ser injusto |
| El aviso rojo de un golpe | Regla del juego: el peligro siempre se ve |
| El marcador y los botones | Interfaz |

**No** se ven: muros, suelo, pilares, trampas inactivas, cofre, puertas ni cuerpos de enemigos. Tampoco hay rótulos de nada que no se vea.

### Encender
- Son tres. En los textos, **antorchas**, no faroles; también en inglés.
- Quedarse junto a una unos 0,5 s la prende: chispa, llamarada y sonido. Recibir un golpe lo interrumpe.
- Cada una ilumina **su** parte, unas 5 unidades, para siempre, estés donde estés. El resto sigue negro.
- Un hechizo se ve, pero no alumbra la sala.
- Con las tres, una ola de luz recorre la sala y vuelve la iluminación normal. Conserva el aturdimiento al prender y el golpe un 25 % más fuerte a oscuras.
- Objetivo: «Enciende las antorchas · 1 de 3».
- El enemigo que apaga luces (`snuffer`) usa la misma oscuridad mientras dure su hechizo.

### Difícil, no injusto
- Ningún enemigo despierta a menos de 5 unidades de la entrada.
- Las antorchas crepitan flojo y se oyen del lado donde están.
- No muevas su posición. Si hiciera falta, cambia lo que da una semilla: sube `GEN`.
- Igual de oscuro con cualquier calidad, con cada capa gráfica apagada, en modo rendimiento y con avisos con rayas. Al apagar una capa no puede colarse luz.
- El salto a negro al entrar dura 0,6 s; sin destellos.

### Una recompensa a la altura
Hoy la puerta avisa de peligro alto y dentro hay un **cofre normal**: 7 monedas y un objeto que puede salir común.

Nuevo: **Cofre de la Penumbra**, con figura propia, de hierro negro y brasas.
- Se abre al encender las tres y vencer a todos.
- Dentro: un objeto **raro como mínimo**, con una probabilidad de épico claramente mayor que la del cofre dorado; 2 de esencia; el material propio de la zona y unas 15 monedas. Además del favor que ya da la sala.
- La primera vez en cada mazmorra, el objeto es **épico seguro**. Se anota en `flags`, una marca por zona; quien ya tenía partida también lo recibe una vez.
- Debe valer más que una sala de élite. Compruébalo con números: valor medio en 1.000 salas de cada tipo.
- En la puerta, su emblema y su premio dicen la verdad: «Cofre de la Penumbra».
- El premio sale del azar de la sala sin alterar lo demás: la misma semilla da las mismas salas, enemigos y cofres.
- No puede descompensar: `npm run equilibrio` antes y después.

**Cierre**
- [ ] sin antorchas, el **98 %** o más de la sala por debajo del 3 % de luz, sin contar marcador, héroe, halo, brasas, ojos ni avisos, en las cinco zonas y todas las calidades
- [ ] con una y con dos, solo se ve lo suyo; una encendida sigue encendida desde la otra punta
- [ ] cofre, puertas y trampas no se adivinan en la captura aclarada al máximo
- [ ] jugador artificial novato: la supera al menos 7 de cada 10 veces
- [ ] tabla de premio frente a élite y cofre dorado
- [ ] cofre imposible de abrir antes de tiempo, también recargando

---

## 1B.3 Pasos y esquiva que suenen a lo que son

**Problema:** los pasos en las criptas suenan fatal, no parecen pasos. La esquiva tampoco suena a esquiva.

**Medido grabando el propio juego:**

| Sonido | Duración audible | Volumen máximo | Graves (< 200 Hz) |
|---|---|---|---|
| Paso en piedra (`slab`) | 24 ms | 0,06 | 2 % |
| Esquiva | 93 ms | 0,16 | 1 % |
| Paso en agua, ya aprobado | 280 ms | 0,25 | 0 % |

**Causas:**
1. No es una pisada: es ruido filtrado por código, un chasquido sin cuerpo. Con el agua pasó lo mismo y solo se arregló con una **grabación**.
2. Con la bolsa a más de un tercio suena un **tintineo de monedas en cada paso**, encima de la pisada.
3. El paso salta por un reloj, cada 0,30 s, no cuando el pie toca el suelo.
4. La esquiva es un soplido corto: no hay impulso ni caída.

### Pasos
- Grabaciones **CC0**, como el agua. Para empezar: «RPG Audio» de Kenney y «Fantozzi's Footsteps» de OpenGameArt, ambos CC0 al consultarlos el 2027-01-01. «Footsteps on different surfaces», de congusbongus, es CC BY 3.0: solo si se cita. Confirma cada licencia en su página y apúntala en `LICENCIAS.md`.
- Tres capas: golpe del tacón, cuerpo grave y roce de la suela.
- Seis variantes o más por suelo. Nunca la misma dos veces seguidas. Pie izquierdo y derecho algo distintos, tono ± 4 % y volumen ± 2 dB.
- Suenan **cuando el pie toca el suelo** en la animación, a cualquier velocidad.
- Cada suelo, lo suyo: losa, mármol, tierra, hierba, arena y tabla. Empieza por la piedra de la Cripta; el fallo está en los seis.
- En mazmorra, un eco corto de sala de piedra. Fuera, seco.
- El peso los hace más graves y lentos. La armadura pesada añade un roce de metal leve; la tela y el cuero, no.
- El tintineo de monedas, uno de cada tres o cuatro pasos, más flojo y solo con carga.
- Enemigos: pisadas solo en los grandes, élites y jefes, tres a la vez como mucho, por el lado en que están.
- Por debajo de golpes y avisos. Tras cinco minutos andando no deben cansar.

### Esquiva
En este juego no hay un botón de correr aparte: el impulso rápido **es** la esquiva. Su sonido tiene tres momentos ligados a la animación:
1. **Impulso**, al instante: la bota rasca el suelo.
2. **Aire y ropa**, mientras se desplaza: un barrido corto hacia el lado del movimiento. Metal, tela o cuero según la clase.
3. **Caída**, al terminar: un apoyo firme sobre el suelo que toque.
- Cuatro variantes, 0,45 s como máximo, arranque por debajo de 50 ms.
- Con peso, más pesada, y dos o tres monedas al caer.
- Debe distinguirse con los ojos cerrados de un espadazo y de un paso.

### Comparar y elegir
- Mira y escucha al menos 5 juegos de acción actuales (por ejemplo Hades II, Dead Cells, Diablo IV, un Zelda reciente y Archero 2) en vídeos públicos. Apunta ritmo, peso y cuánto destacan frente a la música. Con enlace. **No grabes ni uses su audio.**
- Prepara una página interna para escuchar: lo actual y **tres propuestas** de paso en piedra y de esquiva, sueltas y corriendo 10 s con música.
- Tú no puedes oír: mide y descarta lo claramente malo, pero **el sonido lo apruebo yo**.

**Presupuesto:** 120 KB para todo, cargado como el agua, fuera de la descarga inicial. Si aún no ha llegado, silencio, nunca el sonido viejo.

**Cierre**
- [ ] cada paso coincide con el pie, con menos de 40 ms de diferencia, andando, corriendo y con peso
- [ ] seis suelos, tres pesos, tres clases
- [ ] 200 pasos seguidos sin dos iguales consecutivos
- [ ] esquiva con sus tres momentos, tres clases y tres pesos, en 0,45 s como máximo
- [ ] tres propuestas de paso y tres de esquiva listas para que yo elija
- [ ] cero restos del paso generado por código
- [ ] silencio, volumen, iPhone y vuelta de una llamada siguen bien
- [ ] licencias apuntadas

---

**PARA.** Enséñame capturas de puertas y oscuridad, y dame la página para escuchar. No pases a la Fase 2 sin mi visto bueno del sonido.

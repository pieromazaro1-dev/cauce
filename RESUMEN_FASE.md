# Valdehondo · Fase 2, paso 2b: definitiva, talentos y pruebas

**Jugar:** https://pieromazaro1-dev.github.io/valdehondo/ · **para probadores:** https://pieromazaro1-dev.github.io/valdehondo/?prueba · estudio: [`ESTUDIO_DEFINITIVA_TALENTOS.md`](ESTUDIO_DEFINITIVA_TALENTOS.md) · guía de prueba: [`PRUEBA_MOVIL.md`](PRUEBA_MOVIL.md)

![Definitivas y talentos](muestra/definitivas-y-talentos.png)

- **Definitiva por clase:** Terremoto, Lluvia de estrellas y Tormenta de saetas. Se carga peleando y pasa de sala en sala.
- **36 talentos, 12 por clase:** 6 escalones (niveles 3 a 18), uno de dos en cada uno, reinicio gratis en la aldea. Cada clase guarda los suyos.
- **Controles:** modo zurdo y botones grandes en Pausa.
- **Pruebas:** encuesta, resumen para compartir y medida de fluidez con el criterio de Google Play.

| Prueba | Resultado |
|---|---|
| Reglas | 38 de 38 |
| Navegador, motor de Safari y rendimiento | 14 de 14 |
| Definitiva con 12 enemigos, procesador 4× más lento | Mediana 16,7 ms; menos del 1 % de cuadros lentos |
| Botones en 7 tamaños de pantalla, normal, zurdo y grande | Ninguno tapado ni fuera |
| Entrar a jugar, 4G normal / lenta | 4,5 / 12,1 s |

| 1.ª → 6.ª expedición (jugador artificial) | Novato | Normal | Experto |
|---|---|---|---|
| Guerrero | 0 → 100 % | 20 → 100 % | 88 → 100 % |
| Mago | 3 → 100 % | 20 → 100 % | 93 → 100 % |
| Cazador | 0 → 100 % | 40 → 100 % | 98 → 100 % |

**Pendiente:** móviles reales y personas (el motor de Safari en PC no es un iPhone). A partir de la 4.ª expedición es demasiado fácil.
**Teclado:** V lanza la definitiva.

---

# Valdehondo · Fase 2, paso 2: clases y creación de personaje

**Jugar:** https://pieromazaro1-dev.github.io/valdehondo/ · muestra v1: https://pieromazaro1-dev.github.io/valdehondo/v1/ · vídeo: [`muestra/clases.mp4`](muestra/clases.mp4)

| Clase | Pelea | Armas | Habilidades (llevas 2 de 3; la tercera se abre en el nivel 4) |
|---|---|---|---|
| Guerrero / Guerrera | De cerca | Espada, mandoble, hacha | Giro, Embestida, Muro |
| Mago / Maga | A distancia, explota | Bastón, varita, tomo | Meteoro, Escarcha, Paso arcano |
| Cazador / Cazadora | A distancia, rápido | Ballesta de mano, arbalesta, cuchillos | Andanada, Trampa, Salto atrás |

- **Creación:** clase, sexo, 2 peinados por sexo, 6 pieles, 7 colores de pelo, 6 de ropa, sombrero o yelmo y apodo opcional. Se gira con el dedo.
- **Cambiar de personaje:** en la aldea, tocando el retrato. No se pierde nivel ni equipo; las armas de otra clase quedan en la mochila.
- **Partidas anteriores:** crean personaje una vez y conservan todo.
- **Botín y textos:** las armas que caen son de tu clase; los diálogos cambian con el sexo elegido.
- **Modelos:** los de Quaternius se descartaron por proporciones realistas que chocan con el resto ([comparación](muestra/comparacion-modelos.png)). Los héroes combinan piezas de KayKit (CC0).

## Comprobado
| Prueba | Resultado |
|---|---|
| Reglas | 29 de 29 |
| Navegador y rendimiento | 9 de 9 |
| Imagen en combate con 12 enemigos | Mediana 16,7 ms (60 fps), en PC con tarjeta gráfica |
| Entrar a jugar, 4G normal / lenta (procesador 4× más lento) | 4,5 / 12,4 s (paso 1: 3,8 / 11,5 s) |

Equilibrio con jugador artificial: las 9 armas ganan entre 32 y 45 %. Un favor fijado desde el inicio, por clase: 19–36 % (medido antes de un último ajuste que debilitó un poco a los enemigos).

| 1.ª → 6.ª expedición | Novato | Normal | Experto |
|---|---|---|---|
| Guerrero | 0 → 100 % | 25 → 100 % | 88 → 100 % |
| Mago | 0 → 93 % | 13 → 100 % | 88 → 100 % |
| Cazador | 0 → 83 % | 33 → 100 % | 95 → 100 % |

## No incluido
- Habilidad definitiva y árbol de talentos propio de cada clase: los talentos siguen siendo comunes.
- Prueba en móviles reales y con personas.

**Teclado:** WASD, Espacio esquiva, Q y X habilidades, E usar, R poción, F soltar monedas, Esc pausa.

---

# Valdehondo · Fase 2, paso 1: pulido

**Jugar:** https://pieromazaro1-dev.github.io/valdehondo/ · muestra anterior: https://pieromazaro1-dev.github.io/valdehondo/v1/ (rama `muestra-v1`). `docs/` = versión nueva, `docs/v1/` = muestra anterior.

| Mejora | Antes | Ahora |
|---|---|---|
| Victorias por arma: espada / mandoble / hacha | 17 / 57 / 35 % | 36 / 36 / 33 % |
| Entrar a jugar, 4G normal / lenta (procesador 4× más lento) | 8,0 / 31,7 s | 3,8 / 11,5 s |
| Peso total | 6,2 MB | 4,5 MB |
| Primer combate | Tras conversaciones y aldea | Menos de 15 s tras el primer texto |

- **Controles:** la esquiva y el giro pulsados hasta 0,16 s antes se recuerdan; la esquiva corta el ataque.
- **Favores:** los 10 rehechos. Fijando uno desde el inicio, las victorias van de 27 a 35 %.
- **Carga:** media o pesada atrae una élite por sala de combate y mejora el botín.
- **Equipo en la cripta:** botón de mochila. Si caes, vuelves con el equipo que traías de casa.
- **Prólogo jugable:** despiertas peleando, abres un cofre y sales a la aldea.
- **Mochila llena:** se funde lo menos valioso, nunca lo mejor.
- **Datos de prueba** (menú de pausa): caídas, favores, armas y fluidez. Solo en el dispositivo; nada se envía.

Curva con jugador artificial, 1.ª → 6.ª expedición: novato 0 → 93 %, normal 20 → 100 %, experto 75 → 100 %.

Comprobado: reglas 22 de 22, navegador y rendimiento 6 de 6. En combate con 12 enemigos la mediana es 16,7 ms (60 fps); hay cuadros sueltos lentos, 13–16 de 280, igual o menos que en la versión anterior (10–30).

**Pendiente del paso 1:** probar en 3 móviles reales y con 5–10 personas.

---

# Valdehondo · Entrega 1

RPG roguelite 3D: bajas a la cripta, peleas, cargas monedas que fueron personas y decides cuándo volver a casa.

## Qué hay
- **Aldea** con Tomo, Brasa y Ágata (y el Cobrador tras la primera muerte), 3 edificios que reconstruir, río de la montaña al mar, una puerta abierta y dos cerradas.
- **Expedición** de 6 salas con puertas a elegir: combate, élite, tesoro, altar, mercader, historia, jefe y una sala secreta.
- **Combate**: ataque automático, esquiva, giro, 3 armas distintas, 4 enemigos, 3 tipos de élite y jefe con armadura de monedas.
- **Progresión**: 20 niveles, 3 atributos, 4 talentos, 4 huecos de equipo, 4 rarezas, 4 legendarias con regla propia, forja, 10 favores por expedición.
- **Historia**: introducción, conversaciones que cambian con lo que haces, 4 encargos, 5 vecinos que regresan y un giro al vencer al jefe.
- Español e inglés, guardado al entrar en cada sala, música y sonidos propios.

## Comprobado
| Prueba | Resultado |
|---|---|
| Reglas (`npm test`) | 16 de 16 |
| Navegador en tamaño móvil (`npm run e2e`) | 4 de 4, con una expedición entera |
| Rendimiento, procesador 4× más lento, 12 enemigos | 16,7 ms por imagen (60 fps), 101 dibujos |
| Peso total | 6,2 MB |

Dificultad según un jugador artificial (40 partidas por perfil; victorias en la 1.ª → 6.ª expedición): novato 0 % → 70 %, normal 15 % → 100 %, experto 50 % → 100 %. Es una orientación, no sustituye a personas.

## Límites conocidos
- El rendimiento se midió en este PC con tarjeta gráfica dedicada, no en un móvil real.
- La prueba de expedición completa usa ayudas (vida infinita y golpes letales): comprueba el recorrido, no la dificultad.
- Vecinos y personajes comparten figuras con distinto color. Iconos de favores y salas: emojis provisionales.
- Zonas 2 y 3 cerradas. Sin monetización ni versión Android todavía.

## Probar
`npm install`, `npm run build`, `npm run dev:movil` y abrir la dirección que aparece.
Teclado: WASD, Espacio esquiva, Q giro, E usar, R poción, F soltar monedas, Esc pausa.

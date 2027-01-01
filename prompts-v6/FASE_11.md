# FASE 11 · Mapa y minimapa

**Fuera de esta fase:** mover caminos, edificios o puertas.

**Problema:** el mapa es un dibujo de 360 × 244, sin el héroe y tapado por sus propios rótulos. No hay minimapa. Ver `referencias-ui/09_mapa_actual.jpg`.

**Quiero:** reestructurarlo del todo: más calidad, nitidez, detalle, utilidad y saber dónde estoy.

Los dos salen de los mismos datos que el mundo. Si cambia un camino, cambia el mapa sin tocarlo.

## 11.1 Cómo se dibuja
Prueba pequeña con dos técnicas y elige con datos:
- **Vista cenital real** de cada lugar, generada por una herramienta del proyecto con el propio motor, cargada solo al abrir el mapa o entrar en la zona.
- **Dibujo por código** con relieve, sombras, vegetación y agua.

En los dos casos, iconos, rutas y textos van encima, en vector. Nítido en pantallas de densidad 3 y al acercar. Las imágenes no entran en la descarga inicial.

## 11.2 Minimapa
En la aldea y en los caminos. Dentro de una sala de mazmorra no hace falta: basta una fila de seis puntos con la sala actual.
- Entre 96 y 120 px, arriba a la izquierda bajo la vida. No tapa al héroe ni los mandos.
- Norte siempre arriba y el héroe en el centro, con **flecha que gira hacia donde mira**.
- Enseña: terreno andable, destino, puertas, vecinos con «!», descansos, cofres ya vistos, atajos y enemigos que te han visto.
- Lo que queda fuera se marca en el borde, en su dirección.
- Tocar lo abre en grande, sin robarle el gesto al joystick. En PC, M; también en las salas, solo para consultar. Interruptor y tamaño en Ajustes.
- Se actualiza unas 10 veces por segundo sobre una imagen ya dibujada: no repinta el mapa entero.

## 11.3 Mapa grande
- Dos niveles: **valle**, con la aldea y las cinco regiones, y **lugar**, con el detalle de donde estás o de lo que elijas.
- **El héroe, siempre**, con su retrato y dirección. Botón para centrar en él.
- Acercar y mover con dedos, rueda, arrastre y teclado.
- Lo no explorado, cubierto por niebla que se abre al andar y se queda abierta. Con partidas viejas, lo ya visitado empieza abierto.
- Iconos propios, leyenda corta y filtro. Los rótulos no tapan el terreno: se apartan o se ocultan al alejar.
- Una marca propia que deja el jugador y que también sale en el minimapa.
- Ficha de la zona: peligro, jefe vencido, enemigos vistos, qué se encuentra, atajo, piedra de camino, bolsa abandonada, secretos hallados.
- Conserva todo lo que el mapa hace hoy: Ir allí, Ir andando, Pesadilla y usar una semilla.
- Abrirlo en un camino permite consultar. «Ir allí» desde un camino pide confirmación si se pierde algo.

## 11.4 Datos
La niebla se guarda compacta, una rejilla por lugar, con valor por defecto y tope de tamaño: la partida viaja por código y por nube. Mide cuánto crece el código de partida.

## Cierre
- [ ] el héroe del mapa coincide con el del mundo en 50 puntos al azar por lugar, con menos de 1 unidad de error
- [ ] la flecha mira adonde mira el héroe
- [ ] nítido en captura a densidad 3, de lejos y de cerca
- [ ] ningún rótulo tapa a otro en ningún tamaño
- [ ] se entiende sin leyenda: tres preguntas a una persona que no lo conozca, o «sin probar»
- [ ] niebla, marca propia, leyenda, acercar y centrar funcionan con dedo, ratón y teclado
- [ ] nada de lo que hacía el mapa antiguo se ha perdido
- [ ] el minimapa no cuesta más de 0,3 ms
- [ ] partidas viejas, código y nube

**PARA** y enséñame mapa y minimapa.

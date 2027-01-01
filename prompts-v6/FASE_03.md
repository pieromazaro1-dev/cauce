# FASE 3 · Botones de combate

**Fuera de esta fase:** crear habilidades, cambiar daño, esperas o teclas, y mover el menú (ya se hizo en 1.1).

**Importante:** no hay botón de atacar porque el ataque es automático (D1). Aquí se rediseñan esquivar, las tres habilidades, la definitiva, la poción, soltar y la acción de usar.

Estado actual: círculos planos del mismo morado, icono de línea fina y borde de color. Ver `referencias-ui/07_combate_actual_movil.png`.

## 3.1 Colocación
- Ordena por importancia y frecuencia, con lo aprendido en 0.3. Esquivar es el mayor y el ancla del pulgar; las habilidades lo rodean en arco; la definitiva destaca y queda algo apartada para no gastarla sin querer; poción y soltar son menores y van fuera del arco rápido.
- Dibuja tres propuestas sobre capturas reales, elige una y explica por qué.
- Zona táctil mayor que el dibujo, sin que dos zonas se pisen. Entre dibujos, 8 px o más.
- **Los huecos no se mueven.** Cuando una habilidad se desbloquea aparece en su sitio de siempre: así el pulgar no reaprende.
- Zurdo, botones grandes y los tamaños del maestro. Valora una opción de tamaño y opacidad en Ajustes → Controles.

## 3.2 Aspecto
Cada botón, por capas: sombra de apoyo, aro metálico con bisel, fondo con profundidad del color de su función, icono relleno y grande con luz propia, brillo superior sutil.
- Una identidad por clase: acero y brasa para el Guerrero, cristal y astros para el Mago, cuero y hoja para el Cazador.
- Iconos propios, de una sola familia, reconocibles a 48 px y en gris. Nada sacado de otros juegos.
- Atractivo no es recargado: a media pelea se lee en un vistazo.

## 3.3 Estados

| Estado | Cómo se ve |
|---|---|
| Lista | Color pleno, aro encendido |
| Pulsada | Se hunde, destello corto, en menos de 100 ms |
| En espera | Recarga **circular**, icono apagado, segundos en grande |
| Vuelve a estar lista | Un destello y un sonido breve, una vez |
| Definitiva cargando | El aro se llena con la carga |
| Definitiva llena | Halo lento. Solo ella late |
| Sin uso posible | Poción a cero: apagada, con «0» |
| No descubierta | No se ve (Fase 6) |
| Enseñándose | El resalte de las lecciones, adaptado |

- Pulsar en espera: pequeña sacudida y sonido sordo. Conserva el recuerdo de 0,16 s que ya existe.
- Mantener pulsado fuera de combate: nombre y qué hace.

## 3.4 PC
- La barra inferior usa los mismos botones e iconos, con su tecla legible. La tecla sale del mapa real, no escrita a mano.
- Al pulsar la tecla, el botón de pantalla responde igual.

## 3.5 Rendimiento y accesibilidad
- Anima solo transformación, opacidad y el trazo de la recarga. Nada de sombras animadas sin fin: hoy la definitiva y el resalte lo hacen.
- `Hud` ya evita reescribir lo que no cambia: consérvalo.
- Ya hay vibración al recibir daño y con la definitiva. Extiéndela con medida y dale un interruptor; sin dependencias nuevas.
- Movimiento reducido y avisos con rayas siguen funcionando.

## 3.6 Comparación con los mejores
Pon tu resultado junto a capturas de 5 juegos de acción de móvil de nivel A de la Fase 0, todos a 844×390, y puntúa de 1 a 5: se entiende de un vistazo, profundidad y acabado, diferencia entre listo y en espera, personalidad propia, comodidad del pulgar. Nada por debajo de 4. La lámina es para decidir: no entra en el repositorio si lleva capturas ajenas; guarda los enlaces.

## Cierre
- [ ] lámina de comparación con nota de 4 o más en todo
- [ ] tres propuestas y elección razonada
- [ ] capturas de los nueve estados, tres clases, PC y móvil
- [ ] ningún solape en ningún tamaño ni modo
- [ ] prueba de pulsación: 50 toques alternando esquivar y habilidad, cero fallos y cero menús abiertos
- [ ] fluidez igual o mejor con 12 enemigos
- [ ] `npm run equilibrio` da el mismo resultado que antes

**PARA** y enséñame el antes y el después.

# FASE 13 · Capas de mejora visual del mundo

**Fuera de esta fase:** personajes, paquetes nuevos y mover cosas de sitio.

Ya hay doce capas gráficas y seis visuales, con su interruptor y su coste medido en `docs/CAPAS_3D.md`. **No las rehagas.** En cada punto: mira, compara con los patrones de la Fase 0 y mejora solo lo que se quede corto. Añadir una capa nueva es la última opción.

Antes de empezar, media página con la dirección de arte: qué debe sentirse en la aldea, cada camino y cada mazmorra, y qué color se reserva. El color de peligro y el del botín no se usan en decoración.

Mejora por capas, una cada vez, midiendo FPS antes y después:

| Capa | Qué buscar |
|---|---|
| 1 Luz y sombra | Sombras coherentes, sombra de contacto bajo personaje/NPC/enemigos, luz cálida en aldea y fría en cripta. Nadie parece flotar |
| 2 Materiales y texturas | Suelo, piedra, madera, agua y metal con acabado propio por zona, sin patrones repetidos evidentes |
| 3 Atmósfera | Niebla suave por zona, rayos de luz, polvo, partículas ambientales discretas. Nunca tapa enemigos |
| 4 Movimiento vivo | Viento en vegetación, agua con corriente y ondas, llamas, fauna y flora con vida |
| 5 Color y postproceso | Corrección de color por zona, viñeta sutil, brillo de botín y peligro legible |
| 6 Detalle cercano | Props, carteles, cercas, cultivos, ruinas y puntos de interés que cuenten historia sin texto |

- Empieza por lo nuevo de las Fases 9 y 10: es lo menos pulido.
- Problema conocido: con mucha niebla y la bolsa llena cuesta distinguir al héroe. Resuélvelo aquí.
- La sala oscura sigue negra con cualquier capa nueva: repite la medida de la Fase 1B.
- Cada capa con niveles de calidad y apagado automático si caen FPS.
- Mide milisegundos por fotograma, no solo FPS: con límite de 60 el coste se esconde.
- Compara cada capa con los patrones visuales de los juegos top de la Fase 0, sin copiar su arte.
- Tras cada capa, captura de pelea en móvil: héroe, enemigo, golpe y botín se distinguen de un vistazo. Si no, se corrige.

## Cierre
- [ ] capas aplicadas una a una
- [ ] FPS estables, con tabla de coste por capa
- [ ] mundo se ve mejor en captura antes/después, mismo sitio, hora y cámara
- [ ] pelea legible en las cinco zonas y los cinco caminos

**PARA** antes de tocar personajes.

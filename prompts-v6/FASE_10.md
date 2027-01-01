# FASE 10 · Aldea ampliada

**Fuera de esta fase:** edificios con función nueva, misiones nuevas y los caminos ya cerrados.

**Quiero:** una aldea más grande, para explorar con mayor amplitud.

Hoy mide 37 × 29 unidades. Objetivo: alrededor de **70 × 56**, con más cosas que ver, no con más vacío.

## 10.1 Primero, el rendimiento
La aldea ya es el sitio con más fotogramas lentos en móvil simulado. Antes de crecer, divide en celdas, no dibujes lo que no se ve, simplifica lo lejano y limita vecinos y animales activos por distancia. Mide antes y después. **No se amplía hasta ganar margen.**

## 10.2 Barrios

| Barrio | Qué hay |
|---|---|
| Plaza | La fuente y los servicios de siempre: taberna, forja, botica, puesto. Todo a menos de 6 s de donde se aparece |
| Casas | Vecinos rescatados, patios, callejones |
| Huertas y molino | Cultivos, gallinas, espantapájaros, vista al río |
| Ribera | Muelle, barcas, lavadero, peces |
| Alto de la torre | Mirador desde el que se ven las cinco regiones |
| Arboleda | Zona tranquila con un secreto y una hoja suelta |

- Algo que mirar o tocar cada 8 s de paseo, como mucho.
- Cinco sorpresas que se encuentran explorando, sin flecha: un cofre, una hoja, un vecino con algo que contar, un rincón con vistas y un animal curioso.
- La aldea se reconstruye por capítulos y lo nuevo también cambia: ruina al principio, vida al final.
- Señales de madera y caminos que lleven la vista. De cualquier punto se vuelve a la plaza sin mapa.
- Cada puerta queda en el borde hacia su región.

## 10.3 Lo que arrastra este cambio
Posiciones y choques viven en `village.ts` y el aspecto en `places.ts`. Revisa todo lo que depende de las medidas: río, puente, colinas, `SPOTS`, `PEOPLE`, `HOMES`, `WALKS`, `HOURS`, `MOOD`, `DUSK`, `FEAST`, `GATES`, `SHUT`, `ARCH`, el lugar al volver de un camino (`back()`), sonido del río, `REGIONS.at` y el mapa. Este último debe seguir funcionando hasta la Fase 11.

La primera partida no se complica: la flecha y el objetivo siguen llevando a la Cripta en menos de 20 s.

## Cierre
- [ ] `tests/aldea.test.ts` ampliada: todo al alcance, nadie atraviesa paredes a ninguna hora
- [ ] servicios principales a menos de 6 s de la aparición
- [ ] las cinco sorpresas existen y se encuentran sin flecha
- [ ] ningún tramo de más de 8 s sin nada
- [ ] todos los capítulos, horas y climas revisados en captura
- [ ] partida vieja: edificios, vecinos y obras en su sitio
- [ ] fluidez igual o mejor que en la Fase 0

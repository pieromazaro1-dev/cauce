# Errores del encargo v6

Cada error: síntoma, causa, arreglo y prueba. Se anota también lo que falla en la línea base, aunque venga de antes.

| # | Fase | Síntoma | Causa | Arreglo | Prueba |
|---|---|---|---|---|---|
| E1 | Antes de la 0 (está en la 0.26.0) | `e2e/safari.webkit.ts:5` falla: la maga no llena la definitiva en 15 s. En la línea base: 169 pasan, 1 falla y las de rendimiento no llegan a correr. Repetida a solas 9 veces: 6 fallos y 3 aciertos | Un enemigo con una **columna redonda** justo entre él y el héroe se queda empujándola 3 o 4 s de juego. `steer()` (`src/core/room.ts`) sale antes de tiempo si la sala no tiene pinchos ni cajas, así que nadie lo rodea. Visto en Safari (WebKit) y en Chrome. En Safari se nota más porque aquí va a unas 10 imágenes por segundo | **Sin arreglar.** La Fase 0 prohíbe tocar el juego. Propuesta: que `steer()` rodee también las columnas redondas | Por crear: regla con enemigo, columna y héroe en línea que exija llegar en menos de 2 s. Después, `npm run equilibrio`, porque los enemigos llegarán antes |

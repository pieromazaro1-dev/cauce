# FASE 1 · Refuerzo de lo que quedó a medias

**Fuera de esta fase:** rediseñar botones, ventanas o colores. Aquí solo se coloca, se muestra y se arregla.

Un punto cada vez, probado y cerrado antes del siguiente.

## 1.1 El menú desplegable, lejos de los mandos
**Fallo comprobado:** en móvil el botón está a 11,6 px de la habilidad 1 y a 27,5 px de la 3. Un toque fallido detiene la pelea. Ver `referencias-ui/07_combate_actual_movil.png`.

Solución probada sobre el juego con estilos provisionales:
- El menú pasa arriba a la derecha, junto a Pausa: **debajo** en pantallas normales (`top: 68px; right: 10px`) y **a su izquierda** con el móvil tumbado (`top: 10px; right: 66px`).
- Ese hueco es hoy el de Silencio. En salas y caminos, Silencio queda en Pausa y en la tecla N. En la aldea sigue a la vista, más pequeño.
- Distancias medidas al botón de acción más cercano: 97 px en 844×390, 82 px en 667×375 y 53 px en el peor caso (667×375 con botones grandes).
- **Falta resolver:** en 667×375 el menú pisa la pastilla del objetivo. Recorta la zona de la pastilla en 56 px y revisa también la barra del jefe.
- Vale para salas y para los caminos. En la aldea, donde no hay combate, puede seguir abajo.
- En zurdo los mandos cambian de lado; el menú se queda arriba a la derecha.

*Cierre:* prueba en `e2e/mandos.spec.ts` que exige **48 px o más** entre el borde del menú y el de cualquier botón de acción, en todos los tamaños y modos, sin pisar objetivo, vida, jefe ni pausa.

## 1.2 «Sala X de 6» permanente, conviviendo con «¡Esquiva!»
**Causa:** `aim()` escribe los dos textos en la misma pastilla.
- Separa dos elementos: la pastilla del objetivo, siempre quieta, y el aviso de peligro, cerca del héroe o bajo la pastilla.
- El total sale de `LAST + 1`, no se escribe a mano. En la Pesadilla, su piso.
- Conserva el medio segundo mínimo del aviso y que no parpadee.
- No puede tapar al héroe ni al enemigo que golpea.

## 1.3 Objetivo con destino visible
«Equipa lo que trajiste» hoy no señala nada.
- Punto de aviso en el botón del menú; al abrirlo, Equipo resaltado; dentro, la pieza mejor resaltada. Un solo resalte cada vez.
- Se quita al equipar, no al abrir. Si se cierra a medias, sigue donde iba.
- Hazlo general, para cualquier objetivo cuyo destino sea un menú: amplía `Goal` en `src/core/goal.ts`.

## 1.4 Soltar monedas solo cuando sirve
- El botón aparece con monedas encima **y** carga media o pesada. Si no, ni botón ni hueco vacío. La tecla F sigue la misma condición.
- Muestra «Soltar» hasta que se use una vez.
- Comprueba que no rompe la lección de soltar del prólogo ni la de la primera expedición.

## 1.5 Indicador de peso
- La barra ya existe. Añade el estado que falta: **ligero / cargado / pesado**, con icono, palabra y color. Nunca solo color.
- Al cambiar de estado, un aviso breve con el efecto real.
- En 360 px de ancho debe caber junto a las monedas.

## 1.6 Recursos con nombre
- Hoy solo el ratón ve el nombre, por `title`. Al tocar un recurso: nombre y para qué sirve, unos 2 segundos.
- La primera vez que se consigue: «+3 Hierro», con nombre. Después basta icono y cantidad.
- Una sola lista de nombres para marcador, tienda y forja.

## 1.7 Pausa y silencio, discretos
- Dibujo de 32 a 36 px y opacidad del 60 al 70 % en reposo, con zona táctil de 48 px.
- Respeta la zona segura del teléfono. Silencio enseña claramente su estado.

## Cierre
- [ ] los 6 puntos visibles y probados en PC y móvil, más el menú reubicado
- [ ] causa raíz explicada en cada uno
- [ ] partida nueva completa hasta la Cripta sin bloqueos
- [ ] batería en verde

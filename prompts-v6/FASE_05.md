# FASE 5 · Inventario / Equipo

**Fuera de esta fase:** objetos nuevos, estadísticas nuevas, habilidades y precios.

Parte de `gearPanel()`, que ya equipa, compara, bloquea y oculta casco. Se rehace el aspecto y el orden, no las reglas. Referencia: `06_inventario_elegante.webp`.

## 5.1 Distribución en PC
```
+---------------------------------------------------------------+
| Equipo                     monedas · materiales           [X] |
|  [Arma]              [Casco]  | Peso ======-----     18 / 30  |
|          (héroe 3D)           | Todo Armas Armadura Otros     |
|  [Armadura]      [Accesorio]  | [ ][ ][ ][ ][ ]               |
|          que gira             | [ ][ ][ ][ ][ ]               |
|  [Botas]          [Mochila]   | [ ][ ][ ][ ][ ]               |
|        Nivel · Clase          |-------------------------------|
|                               | Nombre · Rareza               |
|                               | Daño 24 (+6)  Vida 8 (-2)     |
|                               | [Equipar] [Comparar] [Vender] |
+---------------------------------------------------------------+
```
- Héroe visible con huecos alrededor: arma, casco, armadura, botas, amuleto, mochila, con lo equipado puesto en el personaje.
- Cuadrícula de ítems con icono y marco por rareza, ordenable o filtrable por tipo si hay muchos.
- Peso con barra y monedas arriba, siempre visibles.
- Ítem seleccionado: nombre, rareza, stats y comparación con lo equipado en verde/rojo, botones Equipar / Comparar / Vender.
- En móvil: tocar ítem muestra detalle, botones de pulgar grandes.

El peso es de **monedas en la expedición**, no de objetos. En la aldea enseña la capacidad; no inventes un peso por pieza.

## 5.2 Móvil
Tumbado: héroe pequeño con los seis huecos a la izquierda y cuadrícula de 4 columnas a la derecha. De pie: héroe arriba, cuadrícula debajo y ficha que sube sin tapar el objeto elegido.

## 5.3 Héroe y huecos
- Un solo lienzo 3D, con el modelo real en reposo; gira al arrastrar. Valora reutilizar el estudio de `stage.ts`. En modo rendimiento, el retrato quieto.
- Hueco vacío: silueta y nombre. Tocar un hueco filtra lo compatible.

## 5.4 Cuadrícula
- Conserva el pintado de iconos de uno en uno: abrir la ventana no da tirones.
- Rareza por borde, fondo y símbolo. La selección es un doble marco dorado que no se confunde con «legendaria».
- Marcas: puesto, nuevo, mejor ▲, bloqueado.
- Filtros a partir de unos 12 objetos. Orden: mejor, rareza, tipo, nivel.
- Prueba con mochila vacía, 1 objeto y llena (`BAG`), y con lo encontrado en una expedición. Vacía: «Aún no llevas nada. El botín de la Cripta aparecerá aquí.»

## 5.5 Ficha y comparación
- Diferencia siempre a la vista: flecha, signo y color. Igual en gris.
- **Comparar** pone las dos piezas lado a lado con cada dato alineado.
- Los números salen de `sheet.ts`: no calcules en la ventana.
- Regla de las legendarias, piezas del conjunto y nivel requerido, a la vista.
- Deja sitio para «Memoria que enseña» (Fase 6), sin texto de relleno.

## 5.6 Acciones
- Equipar en dos toques; doble clic en PC.
- Lo que no se puede, apagado y con motivo: «Pide nivel 14», «Solo Mago», «Vende al volver a la aldea».
- **Vender** funciona desde Equipo en toda la aldea, con la misma función y el mismo precio que el puesto de Olmo (`sell()`, `sellPrice()`). En expedición, apagado con motivo. Así el botón que pedí no queda muerto y los precios no cambian. El puesto sigue teniendo su pestaña de venta. Épica y legendaria piden confirmación. Lo puesto y lo bloqueado no se vende.
- Una pulsación doble no vende ni equipa dos veces.

## Cierre
- [ ] equipar en 2 toques/clics
- [ ] comparación clara
- [ ] rareza legible, también en escala de grises
- [ ] peso visible
- [ ] Vender desde Equipo da lo mismo que en el puesto; en expedición, apagado con motivo
- [ ] usable con el pulgar en todos los tamaños de móvil
- [ ] ningún objeto duplicado ni perdido tras equipar, vender, fundir y recargar
- [ ] lo equipado se ve puesto en la ventana y en el mundo

**PARA** y enséñame Pausa y Equipo juntos, en PC y móvil.

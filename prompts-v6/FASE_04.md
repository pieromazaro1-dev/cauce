# FASE 4 · Menú de Pausa

**Fuera de esta fase:** rediseñar por dentro Diario, Gráficos o Mis partidas.

Sustituye el actual por completo siguiendo la referencia `05` y la Fase 2.

## Lo que falla hoy
a. Barra de desplazamiento blanca del navegador.
b. Siete botones con el mismo peso visual.
c. «Salir al título» pegado a «Seguir jugando»: toque accidental.
d. Dice «Silenciado» y a la vez Música marca 7 en dorado.
e. Efectos queda fuera de la pantalla.
f. Herramientas internas al nivel de las del jugador.
g. Panel casi opaco: se pierde el mundo.

## 4.1 Distribución en PC
```
+-----------------------------------------------------------+
|                         Pausa                         [X] |
|  +-----------+   [ ▶  Seguir jugando                  > ] |
|  |  retrato  |     Diario                                 |
|  |           |     Gráficos                               |
|  +-----------+     Sonido                                 |
|   Nombre (lápiz)   Ajustes                                |
|   Nivel · Clase    ---------------------------------      |
|   ==== exp ====    Salir al título                        |
|   monedas                                                 |
|  -------------------------------------------------------  |
|  Música ====o---  70    Efectos =====o--  80   (silencio) |
|                                          ESC  Continuar   |
+-----------------------------------------------------------+
```
- Izquierda: retrato del héroe (`shot()`), nombre editable con icono de lápiz, nivel, monedas y clase.
- Derecha: Seguir jugando destacado, Diario, Gráficos, Sonido, Ajustes y Salir al título con aviso de guardado claro y corto.
- Abajo: sliders finos Música y Efectos con valor, silencio como icono, no como botón gigante de texto.
- «Ya sé jugar» solo si el tutorial sigue activo; si ya lo terminó, no ocupa sitio.
- Sin scrollbar. Todo cabe en una pantalla PC y móvil.

## 4.2 Móvil
```
+-----------------------------------------------+
| (retrato) Nombre (lápiz) Nv 12 · monedas  [X] |
| [ ▶ Seguir jugando ]  | Música   ====o--      |
| [Diario]  [Gráficos]  | Efectos  =====o-      |
| [Sonido]  [Ajustes]   | (silencio)            |
|                       | Salir al título       |
+-----------------------------------------------+
```
Clase y experiencia van bajo el nombre. En vertical: cabecera, botón principal, filas y deslizadores.

## 4.3 Adónde va cada opción actual
Nada se pierde. **Ajustes se crea aquí**, con las piezas de la Fase 2 y estas secciones: Controles, Accesibilidad, Idioma, Partida y Ayuda. Recoge también todo lo apuntado en «Por recolocar». «Ver controles» no aparece hasta la Fase 7: nada de botones muertos.

| Hoy en Pausa | Destino |
|---|---|
| Ambiente | Sonido |
| Temblor, zurdo, botones grandes | Ajustes → Controles |
| Texto grande, avisos con rayas | Ajustes → Accesibilidad |
| Español / English | Ajustes → Idioma |
| Mis partidas, compartir semilla | Ajustes → Partida |
| Ver controles, repetir el tutorial, dar mi opinión, licencias | Ajustes → Ayuda |
| Anuncio opcional y su interruptor, si están activos | Ajustes → Partida |
| Datos de prueba | Solo con `?prueba` |

## 4.4 Comportamiento
- **Nombre:** reutiliza `nameField()`. Máximo 14 letras; vacío se permite y se ve «Sin nombre». Enter guarda, Esc cancela sin cerrar Pausa. Escribir no mueve al héroe ni dispara teclas; el teclado del móvil no tapa el campo.
- **Seguir jugando** recibe el foco al abrir.
- **Volumen:** los deslizadores de abajo y la ventana Sonido son el mismo valor. Se muestra de 0 a 100, pero el dato guardado sigue siendo de 0 a 10 para no tocar los ajustes antiguos.
- **Silencio:** atenúa los deslizadores y conserva su valor. Mover uno lo quita.
- **Salir al título:** confirma con lo que de verdad pasa en cada sitio: sala, camino, aldea. Foco en quedarse. Espera a que el guardado termine; si falla, avisa.
- Desde cualquier subventana se vuelve a Pausa, no al juego.
- «Diario» abre el de la historia, también en expedición (`press('quests')`). En el código, la opción `data` es «Datos de prueba», y la función que la pinta se llama `diary()`: no las confundas.

## Cierre
- [ ] sin scrollbar
- [ ] jerarquía clara
- [ ] nombre editable desde pausa
- [ ] cabe en móvil sin texto pequeño
- [ ] los 7 fallos a–g resueltos uno a uno
- [ ] todas las opciones antiguas localizadas en su sitio nuevo
- [ ] el mundo se detiene de verdad, también con jefe
- [ ] nombre y volumen se conservan al recargar; salir y continuar devuelve a la misma sala
- [ ] con 14 letras anchas y 999.999 monedas nada se rompe

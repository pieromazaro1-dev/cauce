# FASE 2 · Sistema visual común de menús

**Fuera de esta fase:** rediseñar Pausa, Equipo u otra ventana que no sea la de prueba.

## Referencias
Están en `referencias-ui/`. Son dirección visual: no copiar tal cual ni pegar dentro del juego.

- `00_pausa_actual_a_cambiar.png`: lo que hay hoy.
- `05_pausa_elegante.webp`: panel del 64 % de ancho y 74 % de alto, mundo desenfocado detrás, columna izquierda del 32 % con retrato. **Un solo** botón con caja; el resto son filas limpias con icono, texto y línea fina. Ahí está la elegancia.
- `06_inventario_elegante.webp`: panel del 85 % por 95 %, héroe a la izquierda con tres huecos a cada lado, cuadrícula de 5 × 4, ficha del objeto abajo.

Lo que las imágenes no resuelven:
- No traen móvil ni botón X: se diseñan aquí.
- Rango, Esencia 3, Racha, gemas, nombres y cifras son decorado. Solo datos reales.
- Sus letras E, C y V pueden chocar con las del juego: compruébalo.
- Son pintura digital. El 3D del juego no llegará a eso: toma la composición, el metal y la luz.

## 2.1 Panel
Cristal oscuro translúcido, borde dorado fino, esquinas con ornamento sutil, fondo del juego desenfocado detrás.

| Uso | Color de partida |
|---|---|
| Panel | `#161B25` a `#1A1B26`, opacidad del 88 al 94 % |
| Borde y líneas | `#A88B6C`, brillo `#EFD9BA` |
| Título / texto / secundario | `#F8EDE1` / `#E7DBCF` / `#B0A69A` |
| Opción activa | `#FFEDC8` |
| Barras | `#EBB26F`; experiencia `#2A93AD` |
| Botón principal | `#B58034` a `#D9A550` con texto `#14151C` |
| Peligro | `#3C1817` con borde rojizo |

Las rarezas son las cuatro del juego, con sus símbolos ● ◆ ★ ✦. Ajusta tono solo si el contraste baja de 3:1 sobre el panel.

Variables centrales en `:root` de `ui.css`. Ningún color ni tamaño suelto en una ventana. Espacios en múltiplos de 4.

## 2.2 Tipografía
Títulos elegantes, cuerpo legible grande, español.
- Hoy se usan Georgia y la letra del sistema. Compara Cormorant Garamond, Cinzel, Alegreya y Spectral, todas con licencia abierta que debes confirmar.
- Máximo dos familias, recortadas a los caracteres necesarios, dentro del proyecto y contando en la descarga. Con á é í ó ú ü ñ ¿ ¡ y cifras.
- `Iconos` va primera en cada familia o desaparecen los iconos.
- Cuerpo 16 px mínimo y 18 recomendado; opciones 20 a 28; títulos 32 a 56.

## 2.3 Piezas
Panel, título con adorno, botón principal, fila de menú, botón secundario, botón de peligro, deslizador, interruptor, pestañas, hueco de objeto, ficha, barra, cápsula de recurso, confirmación, aviso breve, ayuda de tecla y estado vacío.
- Estados: normal, encima, foco, pulsado, activo y desactivado **con su motivo a la vista**.
- Botones: icono y texto, un solo botón principal dorado por pantalla, secundarios discretos, peligro en rojo solo si destruye.
- Separación generosa, nada de listas infinitas de botones iguales, nada de scrollbar visible estilo navegador. En listas largas se permite un indicador dorado fino propio o páginas. Pausa no se desplaza nunca.

## 2.4 Fondo sin castigar la fluidez
- Al abrir, captura un fotograma, desenfócalo una vez y úsalo quieto. Nada de desenfoque en vivo en móvil.
- En modo rendimiento, velo oscuro sin desenfoque.
- `dialog()` ya detiene el juego: consérvalo, con su cola de ventanas y su protección contra toques heredados.

## 2.5 Apertura, cierre y navegación
- Apertura y cierre con animación corta y suave, sonido discreto: abrir en 180 a 240 ms, cerrar en 120 a 160 ms, solo transformación y opacidad. Nunca bloquea una pulsación.
- Cerrar siempre igual: Esc en PC, botón X y tocar fuera en móvil. Atrás de Android hace lo mismo que Esc y retrocede **un** nivel.
- Tocar fuera **no** cierra confirmaciones, crear personaje, título ni final de expedición.
- Todo se recorre con flechas, Tab y Enter, con foco visible. El foco entra al abrir y vuelve a su sitio.
- Al abrir, la música baja; no se corta.

## 2.6 Opciones de prueba fuera del menú del jugador
«Datos de prueba», «Dar mi opinión» y similares van en un apartado separado y discreto, nunca mezcladas con Jugar, Diario o Gráficos. Datos de prueba solo con `?prueba` o en desarrollo; la opinión, en Ajustes → Ayuda cuando exista (Fase 4).

## 2.7 Ventana de prueba
Crea la ventana **Sonido** con el sistema nuevo: música, efectos, ambiente y silencio. Añade una página interna de muestra con todas las piezas y estados, que no entre en la versión pública.

## Cierre
- [ ] sistema definido
- [ ] aplicado a un menú de prueba
- [ ] se ve premium sin bajar FPS
- [ ] todos los estados en la página de muestra
- [ ] contraste, tildes, inglés y teclado comprobados
- [ ] el panel responde en menos de 100 ms tras el toque

**PARA** y enséñame capturas en PC y móvil.

# Progreso del encargo v6

Rama `mundo-y-menus`, creada desde `fase-rpg-9` (`6029496`, versión 0.26.0). Plan: [`prompts-v6/00_MAESTRO.md`](prompts-v6/00_MAESTRO.md).
**Se publica al cerrar cada fase en verde** (regla del dueño, 2027-01-01; detalle en el maestro, «Publicación»). En línea sigue la 0.26.0.

**Fase actual: 3**. Las fases 0, 1, 1B y 2 están publicadas en la 0.27.0 (2027-01-02). El 2027-01-02 el dueño respondió «no preguntar, sigue» al PARA de la Fase 2: se sigue sin esperar y se cuenta lo decidido.

## Arranque (apartado 11 del maestro)
- Rama, commit y versión: confirmados.
- Imágenes `00` y `05` a `11` en `referencias-ui/`: están las ocho.
- `npm test` antes de empezar: 471 de 471.

## Por recolocar
- Nada pendiente. «Salir», «Sonido» y «Dar mi opinión» se recolocaron en la Fase 4.

## Fase 0
| Punto | Archivos | Qué lo cierra | Estado |
|---|---|---|---|
| 0.1 Línea base | `evidencias/v6-fase-0/`, `tests/partida-0.26.0-*.json` | Batería, medidas y capturas guardadas | Hecho; `e2e` en rojo por E1 |
| 0.2 Investigación | `INVESTIGACION_MENUS_TOP100.md` | 100 juegos con fuente, 40 de nivel A | Hecho |
| 0.3 Estudio de cerca | El mismo | 5 juegos por tema | Hecho; falta nivel A en 4 temas |
| 0.4 Síntesis | El mismo | Patrones con número de juegos | Hecho |
| 0.5 Auditoría | `AUDITORIA_V6.md` | Tabla del apartado 5, pantallas, teclas, pruebas y causas | Hecho |

## Fase 1
| Punto | Archivos | Prueba que lo cierra | Estado |
|---|---|---|---|
| E1 Enemigos atascados en columnas | `src/core/room.ts` | `tests/columnas.test.ts`, `e2e/safari.webkit.ts` repetida y `npm run equilibrio` antes y después | Hecho |
| 1.1 Menú lejos de los mandos | `src/ui/ui.css`, `src/ui/ui.ts`, `e2e/mandos.spec.ts` | 48 px o más al botón de acción más cercano, en todos los tamaños y modos, sin pisar nada | Hecho. Antes, 12 px; ahora 48 o más en 8 tamaños, 4 modos, con dedo y con teclado, en sala, jefe y camino |
| 1.2 «Sala X de 6» y «¡Esquiva!» separados, y E2 | `src/core/goal.ts`, `src/ui/ui.ts`, `src/ui/ui.css`, `src/main.ts` | `tests/objetivo`, `e2e/objetivo.spec.ts`: la pastilla no cambia con el peligro; el aviso no tapa al héroe ni al que golpea; recursos a la vista | Hecho. Además, «6/6» se ve también ante el jefe y al elegir puerta |
| E3 Esc y Atrás en Gráficos | `src/ui/device.ts` | `e2e/app.spec.ts` | Hecho |
| 1.3 Objetivo con destino visible | `src/core/goal.ts`, `src/core/news.ts`, `src/ui/ui.ts`, `src/main.ts` | `tests/objetivo.test.ts`, `e2e/objetivo.spec.ts`: punto en el menú, Equipo y pieza resaltados, uno cada vez; se quita al equipar | Hecho. También vale para «Elige tu próxima expedición» (Mapa) y el encargo de Tomo (Diario). Si sales de expedición sin ponértela, no insiste más |
| 1.4 Soltar solo cuando sirve | `src/ui/ui.ts`, `src/main.ts`, `src/core/room.ts` | `tests/peso.test.ts`, `e2e/peso.spec.ts`: ligero, ni botón ni tecla; cargado, sí; prólogo y primera expedición sin bloqueo | Hecho. Consecuencia: con la sala en calma, dejar la bolsa en el suelo también pide carga media o más |
| 1.5 Indicador de peso | `src/ui/ui.ts`, `src/ui/ui.css`, `src/main.ts`, `src/core/room.ts` | `e2e/peso.spec.ts`: tres estados con icono, palabra y color, sin cortes a 360 px; aviso al cambiar | Hecho. Las cifras del aviso salen de las mismas reglas que frenan al héroe |
| 1.6 Recursos con nombre | `src/core/goods.ts` (nuevo), `src/ui/ui.ts`, `src/ui/ui.css`, `src/main.ts` | `tests/recursos.test.ts`, `e2e/recursos.spec.ts`: tocar dice nombre y uso 2 s, en marcador y ventanas; primera vez con nombre, después icono; una sola lista | Hecho. El nombre se ve también con el teclado en las ventanas. Las monedas no dan aviso de «primera vez»: las enseña el prólogo. Repaso posterior: el mapa y la tienda del Cobrador aún tenían nombres propios; ya usan la lista |
| 1.7 Pausa y silencio, discretos | `src/ui/ui.css`, `src/ui/ui.ts` | `e2e/mandos.spec.ts`: dibujo de 32 a 36 px, opacidad de 0,6 a 0,7 en reposo, 48 px al tacto, dentro de la zona segura; silencio distinto encendido y apagado | Hecho. De paso, con muesca a los lados el marcador ya no queda debajo ni los avisos pisan las habilidades (simulado, no en teléfono) |
| 1.8 Partidas antiguas y partida nueva | `e2e/partidas.spec.ts` y arreglos de la batería | Partidas de la 0.25.0 y 0.26.0 sin pérdidas; partida nueva hasta el final de la Cripta | Hecho. Batería completa del 2027-01-01: 187 pruebas pasan y falla la de fluidez (E6). Segunda, con WoW abierto: 205 pasan y falla la de fluidez en el Palacio (E8, arreglado). Repetida el 2027-01-02 con la gráfica libre: pasa |
| 1.9 Salir a la pantalla principal (anexo) | `src/main.ts`, `src/ui/store.ts`, `e2e/salir.spec.ts` (nuevo) | Una prueba de navegador por fila del anexo, con dedo, ratón y teclado, también recargando; salir y continuar 5 veces sin duplicar nada; sin sitio para guardar y con otra pestaña | Hecho, 16 pruebas. Con la sala llena de botín sin guardar se vuelve a como se entró. Con otra pestaña por delante solo se ofrece abrir lo último, como ya pasaba jugando |

## Fase 1B
| Punto | Archivos | Prueba que lo cierra | Estado |
|---|---|---|---|
| 1B.1 Puertas sin ruido visual | `src/core/focus.ts`, `src/core/room.ts`, `src/main.ts`, `src/view/emblems.ts` (nuevo), `src/view/places.ts`, `src/view/stage.ts`, `src/ui/ui.css` | `tests/emblemas.test.ts`, `e2e/puertas.spec.ts`: cero rótulos de lejos, uno de cerca, 0,6 s antes de cruzar, nada a menos de 24 px del héroe, silueta tras un pilar | Hecho |
| 1B.2 Salas oscuras | `src/core/room.ts`, `src/core/goal.ts`, `src/view/dark.ts` (nuevo), `stage.ts`, `wild.ts`, `places.ts`, `src/audio/ambience.ts`, `src/main.ts` | `tests/oscuridad.test.ts`, `tests/penumbra.ts`, `e2e/oscuridad.spec.ts` | Hecho |
| 1B.3 Pasos y esquiva | `src/audio/pasos.ts` y `pasos.mp3` (nuevos), `synth.ts`, `sfx.ts`, `src/ui/audio.ts`, `src/view/assets.ts` (el pie que toca suelo), `beast.ts`, `stage.ts`, `main.ts`, `herramientas/v6/{pasos.py,escucha.mjs,volumen.mjs}` | `tests/pasos.test.ts`, `e2e/pasos.spec.ts` y las de sonido que ya había | En curso: falta que Piero elija el sonido |

## Informe de la Fase 0

**Fase 0: ROJO**, por dos casillas. Todo lo pedido está entregado; las dos necesitan una decisión.

**Resumen**
1. Cien juegos investigados y todas las pantallas medidas y fotografiadas. El juego no ha cambiado.
2. `npm run e2e` no está en verde: un fallo de la 0.26.0 deja a enemigos atascados contra columnas redondas.
3. En el estudio de cerca, cuatro temas no llegan a cinco juegos de nivel A. El de sonido lo tiene que juzgar una persona.

**Cambios**
| Archivo | Qué es |
|---|---|
| `INVESTIGACION_MENUS_TOP100.md` | 100 juegos, 9 temas, síntesis |
| `AUDITORIA_V6.md` | Tabla del maestro, pantallas, teclas, medidas, causas, pruebas y riesgos |
| `ERRORES_V6.md` | E1 a E4, todos anteriores a este trabajo |
| `evidencias/v6-fase-0/` | Fluidez, descarga, distancias y fotos de «antes» |
| `herramientas/v6/` | Lo que mide y fotografía, para repetirlo en cada fase |
| `tests/partida-0.26.0-avanzada.json`, `-nueva.json` | Partidas de la 0.26.0 |

**Skills**
| Skill | Decisión que cambió |
|---|---|
| `gamedev:game-ui-ux` | Medir foco, tamaño y Esc ventana a ventana. Así salió E3 |
| `gamedev:level-design` | Calcular lo que dura cada camino con la velocidad real |
| `gamedev:web-game-playtest` | Abrir y pulsar de verdad los 15 juegos de navegador |
| `kete-loom-coding:change-impact-analysis` | Buscar las pruebas afectadas por marcas y textos |

**Pruebas**
| Qué | Resultado |
|---|---|
| `npm run build` | Bien. 2,6 s la primera vez |
| `npm test` | 471 de 471, 21 s, también con las partidas nuevas |
| `npm run e2e` | **Rojo.** 169 pasan y 1 falla (Safari, E1) en 9 min 14 s. La de rendimiento no corrió porque depende de las otras |
| Safari a solas, 9 veces | 3 bien, 6 mal |
| Rendimiento a solas | Una vez mal, con otro programa ocupando el PC. Con el PC libre, bien: mediana 16,7 ms y peor 33,5 ms |
| Consola durante las fotos | Cero errores |

**Errores corregidos:** ninguno. La fase prohíbe tocar el juego.

**Medidas:** en `AUDITORIA_V6.md`, punto 4. Descarga inicial, 4,12 MB. Cripta, Minas y Palacio con 12 enemigos y la calidad al máximo ya pasan de 18 ms.

**Checklist**
- [x] 100 juegos revisados con fuente: tabla, con lista, puesto, enlace y fecha
- [x] Patrones extraídos: 10 de pausa, 10 de inventario, 5 errores, 5 por tema y 10 de mundo
- [x] Inventario completo de menús. Sin foto: cuenta, tarjeta, película y usar un código
- [x] Skills declaradas
- [x] Nivel de evidencia en cada fila: las 100 son A. En 77 se vio un menú; en 23, solo la partida
- [x] Línea base y capturas guardadas
- [x] Cero cambios en el juego: `git diff` vacío en `src/`, `public/`, `docs/` y las pruebas que ya existían
- [ ] **Cinco juegos de nivel A por tema:** faltan en habilidades, puertas, oscuridad y, sobre todo, sonido
- [ ] **Batería en verde:** falta E1

**Sin probar:** teléfono real, tableta real, Google Play como lista, animaciones de apertura y todo lo que haya que oír.

**Sobre las fotos:** 36 pantallas en 8 tamaños y 4 modos. Las que quedan igual en otro modo no se repiten; `medidas.json` lo dice. Son 28 MB.

**Otra rama:** `inicio-guiado` tiene un commit que esta no lleva (`a979548`): la prueba de Android apunta por qué se cierra la app. No afecta al juego.

**Decisiones**
| # | Pregunta | Recomendación |
|---|---|---|
| 1 | ¿Arreglo E1 al empezar la Fase 1? | Sí. Sin eso ninguna fase puede cerrar en verde. Los enemigos llegarán mejor al héroe: mediré el equilibrio |
| 2 | ¿Das por buena la investigación con esos cuatro temas incompletos? | Sí. El sonido lo elegirás tú de oído en la 1B |
| 3 | ¿E2 y E3 en la Fase 1, y E4 en la 2? | Sí |
| 4 | La gráfica varía más de 0,5 ms entre vueltas iguales. ¿Comparo antes y después en la misma sesión, alternando? | Sí. Una cifra suelta no distingue medio milisegundo |

## Informe de la Fase 1B
**Fase 1B: VERDE.** Sonido elegido por el dueño: paso A y esquiva A. Las otras dos propuestas salieron del juego; siguen en `escuchar.html`.

Las puertas se explican con una señal y solo se nombra lo que se tiene delante. Las salas oscuras son negras de verdad y dan un premio propio. Pasos y esquiva son grabaciones y van con el pie.

**Qué patrón sigue cada bloque** (de `INVESTIGACION_MENUS_TOP100.md`)
| Bloque | Patrón | Juegos | Qué decidió |
|---|---|---|---|
| 1B.1 | Un símbolo por salida; el peligro, con otra marca; los detalles, solo de cerca | Hades, Hades II, Honkai: Star Rail | Señal con dibujo, llamas contadas de 1 a 3 y una sola etiqueta |
| 1B.2 | Círculo propio; fuentes que se adivinan de lejos; el enemigo se ve aunque la trampa no; lo encendido sigue encendido; más oscuro, más premio | Dead Cells, Curse of the Dead Gods, Zelda: Tears of the Kingdom, Darkest Dungeon | Halo, brasas, ojos rojos, antorchas fijas y Cofre de la Penumbra |
| 1B.3 | Capas de tacón, suela y roce; muchas tomas por suelo; ropa aparte | Ghost of Yōtei, Assassin's Creed (2007) | Tres capas, seis tomas, y metal, tela o cuero según la clase |

**Errores corregidos:** E9, E10 y E11, en `ERRORES_V6.md`. **Abierto:** E12.

**Skills**
| Skill | Decisión que cambió |
|---|---|
| `gamedev:game-visuals` | La oscuridad es una capa por encima del mundo, no luces más bajas: así queda igual de negra en todas las calidades |
| `gamedev:audio-design` | El volumen se fijó midiendo cada sonido contra los golpes; nunca dos tomas iguales seguidas |

**Referencias del anexo:** de R6, antorchas como guía, centro despejado y círculo rojo muy visible sobre negro. De R3, un borde luminoso en color contrario para lo que se puede usar.

**Pruebas**
| Qué | Resultado |
|---|---|
| `npm run build` | Bien |
| `npm test` | 492 de 492 |
| Navegador, móvil y Safari | 233 de 233. En tandas, porque el PC se quedó sin memoria a mitad; las 27 primeras, antes del último cambio de estilos, que solo actúa por debajo de 340 px de alto |
| Fluidez (`rendimiento.perf.ts`) | Pasa el 2027-01-02, con la gráfica libre: 16,7 ms de mediana y 33,5 ms o menos en el 95 % de los cuadros, en seis escenarios |

**Medidas**
| Qué | Antes | Después |
|---|---|---|
| Paso en losa, duración audible | 20 ms | 109 ms |
| Esquiva con su apoyo | 71 ms | 372 ms, 410 como mucho |
| Fuerza frente a un golpe (0,103) | — | Paso 0,022, esquiva 0,028, apoyo 0,041 |
| Sonido grabado, agua incluida | 37 KB | 111 KB de 120 |
| 10 s corriendo con música | −23,5 LUFS | −22,9 LUFS |
| Imágenes por segundo en la Cripta a 1920×1080, con WoW abierto, tres vueltas alternadas | 11, 7 y 9 | 9, 9 y 9 |
| Guerrero, victorias en la expedición 1 (novato, normal, experto) | 25, 65 y 93 % | 25, 65 y 93 % |

**Premio de la sala oscura** (media de 1.000 salas)
| | Sala oscura | Sala de élite |
|---|---|---|
| Monedas | 41,0 | 28,1 |
| Valor de venta | 25,2 | 17,2 |
| Esencia | 2,20 | 0,70 |
| Material de la zona | 3,96 | 4,00 |
| Llaves | 0,48 | 0,69 |
| Objetos épicos | 0,92 | 0,17 |
| Objetos legendarios | 0,21 | 0,19 |

Solo el cofre: el de la Penumbra da 0,17 legendarios y 15 monedas; el dorado, 0,09 y 12. Los dos dan épico como mínimo, así que no hizo falta una garantía aparte para la primera vez.

**En un teléfono de verdad** (POCO M7 Pro 5G, Android 16, Chrome 159, por cable)
| Sitio | Imágenes por segundo | Mediana | 5 % peor |
|---|---|---|---|
| Aldea al atardecer con lluvia | 30 | 33,2 ms | 49,9 ms |
| Cripta, 12 enemigos | 44 | 16,7 ms | 49,8 ms |
| **Sala oscura** | **60** | 16,6 ms | 16,7 ms |
| Minas inundadas, 12 enemigos | 37 | 33,2 ms | 49,9 ms |
| Palacio, 12 enemigos | 36 | 33,2 ms | 49,9 ms |
| Bosque, 12 enemigos | 45 | 16,7 ms | 33,3 ms |
| Ruinas, 12 enemigos | 52 | 16,6 ms | 33,3 ms |

La 0.26.0 da lo mismo: la 1B no lo empeora (E12, abierto). También van bien andar, esquivar y pausar con toques puestos por Chrome, las grabaciones, que arrancan en 7 a 10 ms, y volver de segundo plano: queda en Pausa y el sonido sigue.

**Checklist**
- [x] 1B.1: nada escrito de lejos, una etiqueta de cerca, silueta tras un pilar, primera vez y lista en Ayuda (`e2e/puertas.spec.ts`)
- [x] 1B.2: 98 % en negro en cinco zonas, siete calidades, cada capa apagada y modo rendimiento; aviso normal y con rayas a la vista (`e2e/oscuridad.spec.ts`)
- [x] Novato: supera 33 de 33 salas oscuras. El jugador artificial «ve» a oscuras: es un cálculo optimista
- [x] 1B.3: pie, seis suelos, tres pesos y tres clases; 200 pasos sin repetir; esquiva en tres momentos (`e2e/pasos.spec.ts`, `tests/pasos.test.ts`)
- [x] Cero restos del paso hecho por código. El aire de la esquiva sí sigue siendo un barrido por código, bajo la tela grabada
- [x] Licencias en `LICENCIAS.md`
- [x] Tres propuestas: `evidencias/v6-fase-1b/escuchar.html`
- [ ] **Escuchar cinco juegos: no hecho.** No puedo oír vídeos. Solo leí sobre ellos: [Zelda](https://www.asoundeffect.com/zelda-game-sound-design/) saca el eco de las paredes, y de ahí el eco solo en salas de piedra
- [ ] **El sonido lo aprueba Piero**

**Pedidos 29 a 33:** 29, hecho en la 1.9. 30 y 31, pendientes de sus fases. 32, capturas en vertical, apaisado y PC. 33, arriba.

**Una prueba cambió de sitio:** «en las salas las dos puertas siguen con su rótulo» pedía justo lo contrario que el 1B.1. La sustituyen las de `e2e/puertas.spec.ts`.

**Sin probar:** iPhone real, una llamada de verdad, un dedo de verdad, el retraso entre ver y oír el paso en el altavoz, y cómo suena: eso solo puede decirlo una persona. Cazadora y maga no se midieron en el equilibrio.

**Visto y no tocado:** de lejos y en vertical, el botón del menú roza la señal de la derecha. Al acercarse se separan.

## Fase 2
Fuera: rediseñar Pausa, Equipo u otra ventana que no sea la de prueba.

| Punto | Archivos | Prueba que lo cierra | Estado |
|---|---|---|---|
| 2.1 a 2.3 Panel, letra y piezas | `src/ui/ui.css` (variables), `src/ui/piezas.css` y `piezas.ts` (nuevos), `src/ui/fuente/alegreya.woff`, `herramientas/letras.py` | `tests/piezas.test.ts`: contraste de cada pareja y letras españolas; `e2e/ventanas.spec.ts` | Hecho |
| 2.4 y 2.5 Fondo, apertura, cierre y foco | `src/ui/ventana.ts` (nuevo), `dialog()` en `src/ui/ui.ts`, `src/ui/audio.ts`, `src/audio/sfx.ts`, `src/main.ts` | `e2e/ventanas.spec.ts`: un solo desenfoque, nada en modo rendimiento, teclado, toque fuera, Atrás, música baja | Hecho |
| 2.6 Opciones de prueba aparte | `src/main.ts`, `settingsPanel()` | `e2e/ventanas.spec.ts`: «Datos de prueba» solo con `?prueba` | Hecho |
| 2.7 Ventana Sonido y página de muestra | `src/ui/sonido.ts`, `piezas.html`, `src/ui/muestra.ts` | `e2e/ventanas.spec.ts`; la muestra no está en `dist/` | Hecho |

**Pruebas que cambian a propósito:** los volúmenes pasan de Pausa a su ventana, así que `audio.spec.ts` entra antes en Sonido y `app.spec.ts` reconoce la Pausa por ese botón. «Datos de prueba» pide `?prueba` en `juego.spec.ts`.

## Informe de la Fase 2
**Fase 2: VERDE, falta el visto bueno del dueño.**

**Resumen:** hay un sistema visual único con 15 piezas y todos sus estados. La ventana Sonido ya lo usa y se abre desde Pausa. Con ella abierta, el 3D descansa.

**Cambios**
| Archivo | Qué |
|---|---|
| `src/ui/ui.css` | Variables `--v-*`: colores, espacios de 4 en 4, tamaños de letra y tiempos |
| `src/ui/piezas.css`, `src/ui/piezas.ts` | Las piezas y sus estados. Lo apagado dice por qué |
| `src/ui/ventana.ts` | Foto de fondo desenfocada una vez, despedida, foco y flechas |
| `src/ui/sonido.ts` | Ventana Sonido |
| `src/ui/ui.ts` | `dialog()` reconoce las ventanas nuevas; conserva la cola y la protección contra toques heredados |
| `src/main.ts`, `src/ui/audio.ts`, `src/audio/sfx.ts` | El 3D para con la ventana abierta; la música baja a la mitad; dos sonidos discretos |
| `piezas.html`, `src/ui/muestra.ts` | Página interna de muestra: `npm run dev` y abrir `/piezas.html` |
| `src/ui/fuente/alegreya.woff`, `herramientas/letras.py` | Letra de títulos, 29 KB, licencia OFL incluida |

**Errores corregidos:** E13 y E14, en `ERRORES_V6.md`. Los dos venían de antes.

**Skills**
| Skill | Decisión que cambió |
|---|---|
| `gamedev:game-ui-ux` (diseño) | El foco no sale de la ventana y vuelve al botón de origen; flechas por cercanía, que servirán en el inventario |
| `kete-loom-coding:css-architecture` (desarrollo) | Variables por significado, y estados leídos de `aria-*` en vez de clases sueltas |

**Letra:** Alegreya para títulos y opciones, y la del sistema para el cuerpo. Cinzel lo pone todo en mayúsculas, Cormorant queda fina en un móvil y Spectral es tan ancha que parte líneas. Comparación en `letras.webp`.

**Referencias:** de la imagen 05, el panel, la línea con rombo y un solo botón dorado; de la 06, huecos, ficha y cápsulas. No hay imagen pública del menú de pausa de Guardian Tales: se buscó el 2027-01-01 y no se describe de memoria. La R5 no se volvió a abrir en esta fase.

**Pruebas**
- Reglas: 497 de 497. Las 5 nuevas miden contraste, espacios, peso y licencia de la letra.
- Navegador: 248 de 248, en once tandas. En la primera vuelta cayó una en `salir.spec.ts` por un defecto de la propia prueba (E14); corregida, pasa el archivo entero
- **Pruebas cambiadas a propósito:** los volúmenes se mudaron de Pausa a Sonido. `audio.spec.ts` entra antes ahí y `app.spec.ts` reconoce la Pausa por ese botón. `juego.spec.ts` abre con `?prueba` para ver los datos de prueba.

**En el teléfono real** (POCO M7 Pro 5G, tumbado, 767 × 288): la ventana se ve entre 25 y 53 ms después del toque. Al abrir hay un fotograma largo, de 66 a 91 ms. Abrir, deslizar, silenciar y tocar fuera, bien. Los toques los pone Chrome.

**Visto al mirar las fotos, y corregido:** título más pequeño de lo definido, cifras de alturas distintas, «pulsado» igual que «encima», fondo demasiado borroso y una barra de desplazamiento con 288 px de alto.

**Checklist**
- [x] Sistema definido: `ui.css`, `piezas.css`
- [x] Aplicado a un menú de prueba: `sonido-*.webp`
- [x] Sin bajar la fluidez: el 3D no se dibuja con la ventana abierta (`e2e/ventanas.spec.ts`)
- [ ] Se ve premium: lo decide el dueño
- [x] Todos los estados en la página de muestra: `piezas-pc.webp`, `piezas-movil.webp`
- [x] Contraste, tildes, inglés y teclado
- [x] Responde en menos de 100 ms, en el PC y en el teléfono

**Pedidos:** 29, cumplido en la Fase 1. 30, a medias: falta la Pausa, que es la Fase 4. 31, pendiente (Fases 9 a 13). 32 y 33, cumplidos en esta fase.

**Por recolocar en la Fase 4:** el botón «Sonido» de Pausa, y «Dar mi opinión», que irá en Ajustes → Ayuda.

**Sin probar:** iPhone real, dedo real, y cómo suenan la apertura, el cierre y la bajada de la música.

## Fase 3
Solo los mandos de pelea. Ni daño, ni esperas, ni teclas.

| Punto | Archivos | Prueba | Estado |
|---|---|---|---|
| 3.1 Colocación | `src/ui/mandos.css` | `e2e/botones.spec.ts`: huecos fijos, zona táctil mayor sin pisarse; las de `mandos` y `juego` | Hecho |
| 3.2 Aspecto e iconos | `src/ui/iconos.ts`, `src/ui/mandos.css` | `tests/botones.test.ts` y lámina a 48 px y en gris | Hecho |
| 3.3 Estados | `src/ui/ui.ts` (`Hud`), `src/audio/sfx.ts` | `e2e/botones.spec.ts`: los nueve estados | Hecho |
| 3.4 PC | `src/ui/teclas.ts`, `src/main.ts` | La tecla sale del mapa real y el botón responde a ella | Hecho |
| 3.5 Rendimiento y accesibilidad | `src/ui/store.ts`, ajustes | Solo se anima transformación, opacidad y trazo; vibración con interruptor | Hecho |
| 3.6 Comparación | `evidencias/v6-fase-3/` | Notas de 4 o más | Hecho |

## Informe de la Fase 3
**Fase 3: VERDE.** El dueño pidió seguir sin preguntar: se publica, se enseñan el antes y el después, y se pasa a la siguiente.

**Resumen:** los mandos de pelea son nuevos: forma, iconos, estados y material propio de cada clase. Cada uno tiene su hueco fijo y el pulgar descansa en la esquina, sobre Esquivar. Ni daño, ni esperas, ni teclas cambian.

**Cambios**
| Archivo | Qué |
|---|---|
| `src/ui/iconos.ts` | 15 iconos propios, rellenos y de una sola familia. Salen también en el panel del héroe |
| `src/ui/mandos.css` | Colocación, materiales, estados, PC y pantalla baja. Salió de `ui.css` |
| `src/ui/teclas.ts` | Un solo mapa de teclas: lo usan el teclado y el rótulo del botón |
| `src/ui/ui.ts` | Recarga circular, destello al volver, sacudida si aún espera y explicación al mantener pulsado |
| `src/ui/store.ts`, `src/audio/sfx.ts`, `src/main.ts` | Ajustes «Vibración» y «Botones tenues»; sonidos «listo» y «aún no» |

**Propuestas** (`propuestas.webp`). Elegida la A, «Arco y corona»: Esquivar en la esquina, habilidades en arco a la misma distancia del pulgar, y la definitiva fuera del arco para no gastarla sin querer.

**Skills**
| Skill | Decisión que cambió |
|---|---|
| `gamedev:create-game-assets` (arte) | Iconos rellenos con un segundo tono, revisados a 48 px y en gris antes de colocarlos |
| `web-animation-skills:micro-interaction` (desarrollo) | Respuesta inmediata al pulsar, regreso más lento, y un solo movimiento sin fin: el halo de la definitiva llena |
| `gamedev:performance-optimization` (desarrollo) | Medir en el teléfono quitando una cosa cada vez; así salió E15 |

**Comparación.** Cinco juegos de la Fase 0, con sus fotos de tienda a 844 × 390. La lámina queda fuera del repositorio porque lleva capturas ajenas: [Diablo Immortal](https://apps.apple.com/us/app/id1492005122), [Wild Rift](https://apps.apple.com/us/app/id1480616990), [Where Winds Meet](https://apps.apple.com/us/app/id6472396866), [Wuthering Waves](https://apps.apple.com/us/app/id6475033368) y [Zenless Zone Zero](https://apps.apple.com/us/app/id1606356401).

| Criterio | Nota propia | Por qué |
|---|---|---|
| Se entiende de un vistazo | 5 | Un color por función, e iconos grandes y rellenos |
| Profundidad y acabado | 4 | Aro, fondo y luz. Diablo Immortal y Wild Rift pintan cada icono con más detalle |
| Listo o en espera | 5 | Color pleno frente a oscuro con segundos grandes |
| Personalidad propia | 4 | Acero, cristal y cuero según la clase |
| Comodidad del pulgar | 4 | Arco desde la esquina. Falta que lo diga una mano de verdad |

Las notas son de quien lo ha hecho: sirven para decidir, no como opinión de jugadores.

**De las referencias:** de Diablo Immortal, el arco y el botón grande en la esquina; de Wild Rift, el aro que se recarga; de Zenless Zone Zero, un color fuerte solo para lo importante. Ningún icono ni trazo viene de ellos.

**Error corregido:** E15. En el teléfono, los mandos nuevos bajaban la pelea de unas 30 a unas 20 imágenes por segundo. No se veía en el PC.

**Medidas**
| Qué | Antes (0.27.0) | Ahora |
|---|---|---|
| POCO M7 Pro, pelea, imágenes por segundo | 27, 26 y 29 | 28 y 29 (una vuelta no llegó a cargar) |
| PC, 12 enemigos, mediana y 95 % | 16,7 ms y hasta 33,5 ms | 16,7 ms y hasta 33,5 ms |
| PC, del toque al cambio en el botón | sin medir | de 30 a 37 ms; con tecla, de 0 a 2 ms |
| `npm run equilibrio` | referencia | idéntico, byte a byte |

**Pruebas**
- Reglas: 502 de 502. En una vuelta con la batería en marcha, una simulación se pasó medio segundo de su límite de 30; repetida con el PC libre, pasa.
- Navegador: 259 de 259 a la primera, 11 de ellas nuevas (`e2e/botones.spec.ts`). Las que miden milisegundos van solas; el resto, en dos carriles.
- Fluidez: pasa en las seis escenas.
- En esta fase se machacó por error una prueba antigua, `tests/iconos.test.ts` (ningún emoji del sistema). Se vio al revisar los cambios, se restauró entera y pasa. Las nuevas están en `tests/botones.test.ts`.

**Checklist**
- [x] Lámina de comparación con 4 o más en todo (nota propia)
- [x] Tres propuestas y elección razonada: `propuestas.webp`
- [x] Estados, tres clases, PC y móvil: `estados-tres-clases.webp`, `pulsada-y-leccion.webp`. «No descubierta» no se ve: es la Fase 6
- [x] Ningún solape: `e2e/botones.spec.ts` y `e2e/mandos.spec.ts`, con zurdo, botones grandes, muesca y pantalla baja
- [x] 50 toques alternos: cero fallos y cero menús abiertos, en el PC y en el teléfono
- [x] Fluidez igual con 12 enemigos en el PC; en el teléfono, igual que la publicada en una pelea normal
- [x] `npm run equilibrio`, idéntico
- [ ] Menos de 100 ms **en el teléfono**: no se cumple. Con toques puestos por Chrome, la mediana es de 105 ms y el 95 %, de 234. La 0.27.0 tarda lo mismo o más en la medida comparable; viene de las 30 imágenes por segundo (E12)

**Pedidos:** 7, cumplido. 32 y 33, cumplidos en esta fase.

**Sin probar:** iPhone real, un dedo de verdad, cómo se siente la vibración y cómo suenan «listo» y «aún no».

**Decisiones:** tamaño y opacidad van en dos ajustes, «Botones grandes» y «Botones tenues», en vez de barras. La primera pulsación después de usar el teclado puede tardar hasta 207 ms, porque la barra cambia de forma; las siguientes, no.

## Fase 4
Menú de Pausa nuevo y Ajustes. Fuera: rediseñar por dentro Diario, Gráficos o Mis partidas.

| Punto | Archivos | Prueba | Estado |
|---|---|---|---|
| 4.1 y 4.2 Distribución, PC y móvil | `src/ui/pausa.ts`, `src/ui/pausa.css` (nuevos) | `e2e/pausa.spec.ts`: cabe sin desplazarse en todos los tamaños y modos | Hecho |
| 4.3 Ajustes, con todo lo antiguo en su sitio nuevo | `src/ui/pausa.ts`, `src/ui/ui.ts` | Lista de opciones antiguas, una a una | Hecho |
| 4.4 Nombre, volumen, silencio, salir y volver a Pausa | `src/main.ts`, `src/ui/sonido.ts`, `src/ui/ventana.ts` | `e2e/pausa.spec.ts` y `e2e/salir.spec.ts` | Hecho |

**Pruebas que cambian a propósito:** las opciones se mudan de Pausa a Ajustes, así que las pruebas que las tocan entran antes ahí. Salir desde la aldea ahora también pide confirmación, como manda 4.4.

## Informe de la Fase 4
**Fase 4: VERDE.** El dueño pidió seguir sin preguntar: se publica, se enseñan el antes y el después, y se pasa a la siguiente.

**Resumen:** la Pausa es nueva. Arriba o a la izquierda, el héroe; un solo botón dorado; cinco caminos más y el volumen a mano. Todo lo demás vive en Ajustes, en cinco secciones, y cabe sin desplazarse.

**Cambios**
| Archivo | Qué |
|---|---|
| `src/ui/pausa.ts`, `src/ui/pausa.css` | Pausa, Ajustes y la pregunta de salir |
| `src/main.ts` | Cada ventana vuelve a Pausa, a la misma fila. Salir pregunta siempre y dice qué pasa en sala, camino o aldea |
| `src/ui/sonido.ts` | El volumen de Pausa y el de Sonido son el mismo; moverlo quita el silencio |
| `src/ui/piezas.ts`, `src/ui/ventana.ts` | Siete iconos, volumen de 0 a 100 y foco inicial |
| `src/ui/ui.css` | Con una ventana abierta, los avisos salen por encima |

**Los siete fallos**
| Fallo | Ahora |
|---|---|
| a) Barra blanca del navegador | No se desplaza nada |
| b) Siete botones iguales | Uno dorado, filas discretas y Salir aparte |
| c) Salir junto a Seguir | A 48 px o más en los 11 tamaños probados |
| d) «Silenciado» con la música en dorado | Al silenciar se apagan de color y guardan su número |
| e) Efectos fuera de la pantalla | Los dos volúmenes siempre a la vista |
| f) Herramientas internas | Datos de prueba, solo con `?prueba`, dentro de Ayuda |
| g) Panel casi opaco | El juego se ve desenfocado detrás |

**Skills**
| Skill | Decisión que cambió |
|---|---|
| `gamedev:game-ui-ux` (diseño) | Foco inicial en Seguir jugando, y al volver, en la fila de la que se salió |
| `kete-loom-coding:change-impact-analysis` (desarrollo) | Buscar cada opción por su marca en pruebas y herramientas antes de mudarla: 11 archivos de prueba y 3 herramientas puestos al día |

**De las referencias:** de `05_pausa_elegante`, el retrato a la izquierda, el botón destacado, los volúmenes abajo y la pista de Esc. No se encontró ninguna captura pública fiable de la pausa de Guardian Tales: no se describe ni se copia nada de ella.

**Errores corregidos**
- E16: la fila del anuncio opcional no se iba al apagarlos. Lo cazó la batería.
- Al subir los avisos por encima de las ventanas volvió E7 (tapaban el menú). Lo cazó su prueba; ahora solo suben con una ventana abierta.
- La primera versión de la prueba de tamaños no activaba el tutorial ni usaba teclado. Al corregirla salieron varios desbordes, ya arreglados.

**Medidas**
| Qué | Antes (0.28.0) | Ahora |
|---|---|---|
| Lo que hay que desplazar, 1280 × 720 | 209 px | 0 |
| 390 × 844 | 127 px | 0 |
| 844 × 390 | 539 px | 0 |
| POCO M7 Pro, abrir la Pausa | sin medir | mediana 47 ms, peor de 8: 120 ms |
| `npm run equilibrio` | referencia | idéntico |

**Pruebas**
- Reglas: 502 de 502.
- Navegador: 274 de 274, 15 de ellas nuevas (`e2e/pausa.spec.ts`). La primera vuelta se paró por falta de memoria del PC; se repitió entera, por tramos.
- Fluidez: pasa en las seis escenas.
- Partidas de la 0.25.0 y de la 0.26.0 (nueva y avanzada): abren sin perder nada, en PC y en móvil.

**Checklist**
- [x] Sin barra de desplazamiento: 11 tamaños en español, inglés, tutorial y letra grande, más 5 de PC con teclado. Excepción: con letra grande y el móvil tumbado a 288 px de alto puede desplazarse
- [x] Jerarquía clara: `antes-y-ahora.webp`
- [x] Nombre editable: `nombre-silencio-salir.webp`. En el teléfono, el teclado no tapa el campo
- [x] Cabe en móvil sin texto menor de 16 px
- [x] Los siete fallos, uno a uno
- [x] Opciones antiguas en su sitio nuevo: `ajustes-cinco-secciones.webp`. «Ver controles», en la Fase 7
- [x] El mundo se detiene, también con jefe
- [x] Nombre y volumen se conservan; salir y continuar devuelve a la misma sala
- [x] 14 letras anchas y 999.999 monedas

**Pedidos:** 30, cumplido: ya tiene la Pausa.

**Sin probar:** iPhone real, una llamada de verdad con la Pausa abierta y un mando.

**Decisiones:** la experiencia se oculta donde no cabe (320 × 568, letra grande con poco alto, o nombre largo con el móvil tumbado). Mientras se escribe el nombre, el botón dorado es «Guardar». Diario, Gráficos y Mis partidas conservan su aspecto antiguo por dentro: les toca en su fase.

## Fase 5
Ventana de Equipo nueva. Ni objetos, ni números, ni precios. La Forja de Brasa y el puesto de Olmo conservan su ventana.

| Punto | Archivos | Prueba | Estado |
|---|---|---|---|
| 5.1 y 5.2 Distribución, PC y móvil | `src/ui/equipo.ts`, `src/ui/equipo.css` (nuevos) | `e2e/equipo.spec.ts`: cabe en los 12 tamaños y en los modos | Hecho |
| 5.3 Héroe que gira y seis huecos | `src/view/stage.ts` (`model`), `src/ui/equipo.ts` | Gira al arrastrar; en modo rendimiento, retrato quieto; viste lo equipado | Hecho |
| 5.4 Cuadrícula, filtros y orden | `src/core/pack.ts` (nuevo) | `tests/mochila.test.ts` y mochila vacía, con 1, llena y en expedición | Hecho |
| 5.5 Ficha y comparación | `src/core/pack.ts` | Los números salen del núcleo, no de la ventana | Hecho |
| 5.6 Equipar, vender y bloquear | `src/ui/equipo.ts`, `src/main.ts` | Mismo precio que el puesto; doble pulsación; nada se duplica ni se pierde | Hecho |

**Pruebas que cambian a propósito:** en Equipo, las piezas son `.e-it` y la ficha `.e-ficha`; lo puesto se toca en su hueco. Cambian cuatro líneas en `inicio`, `juego` y `objetivo`, con las mismas exigencias.

## Informe de la Fase 5
**Fase 5: VERDE.** Sin esperar en el PARA, como pidió el dueño.

**Resumen:** Equipo es nuevo. El héroe en 3D con sus seis huecos, la mochila en cuadrícula y una ficha con la diferencia siempre a la vista. Se equipa, se compara y se vende ahí mismo. Ni objetos, ni números, ni precios han cambiado.

**Cambios**
| Archivo | Qué |
|---|---|
| `src/ui/equipo.ts`, `src/ui/equipo.css` | La ventana |
| `src/core/pack.ts` | Filtros, orden, diferencias y por qué no se puede vender |
| `src/view/stage.ts` | `model`: el héroe de verdad en la ventana, con la misma gráfica del juego, que mientras tanto descansa |
| `src/ui/ui.ts`, `src/main.ts` | La ventana antigua queda solo para la Forja (`forgePanel`) |
| `src/view/wild.ts` | Nombre para el marco de aviso de los pinchos, sin cambio visible |

**Skills:** en esta fase no se volvió a cargar ninguna; se aplicaron las normas de dos ya cargadas.
| Skill | Decisión que cambió |
|---|---|
| `gamedev:game-ui-ux` (diseño) | El foco vuelve a la pieza o al botón tras cada cambio; la rareza lleva símbolo y marco, no solo color |
| `kete-loom-coding:change-impact-analysis` (desarrollo) | Buscar antes quién usaba las marcas de la ventana: cinco archivos de prueba y una herramienta |

**De las referencias:** de `06_inventario_elegante`, el héroe al centro con tres huecos por lado, la cuadrícula, el doble marco dorado, los tres botones y las pistas de teclado. De Guardian Tales no se ha tomado nada en esta fase.

**Errores corregidos**
- E17: una prueba de oscuridad medía demasiado pronto.
- En el teléfono real, con la barra del navegador, el héroe desaparecía. Ningún tamaño de laboratorio lo enseñaba: 384 × 710 se añade a la lista.
- La protección contra el doble toque frenaba también a quien elegía otra pieza muy rápido.
- Con texto grande se ampliaba la ventana entera y la mochila quedaba en 29 px. Ahora crece solo lo que se lee.
- A 320 px un hueco quedaba escondido: van en dos filas.

**Medidas**
| Qué | Antes (0.29.0) | Ahora |
|---|---|---|
| Lo que hay que desplazar la ventana, 1280 × 720 | 403 px | 0 |
| 390 × 844 | 269 px | 0 |
| 844 × 390 | 733 px | 0 |
| POCO M7 Pro, abrir Equipo | sin medir | primera vez 228 ms; mediana 78; peor de 8: 258 |
| POCO M7 Pro, girar al héroe | no había | 17 ms por cuadro (60 por segundo) |
| POCO M7 Pro, elegir una pieza | sin medir | de 73 a 99 ms |
| `npm run equilibrio` | referencia | idéntico |

La mochila y la ficha larga sí se desplazan por dentro.

**Pruebas**
- Reglas: 508 de 508, 6 nuevas (`tests/mochila.test.ts`).
- Navegador: 288 de 288, por tramos; 14 nuevas. En la primera vuelta falló una, E17; corregida, se repitió su tramo entero.
- Fluidez en verde. Partidas 0.25.0 y 0.26.0 (avanzada y nueva) abren sin perder nada.

**Lista de cierre**
- [x] Equipar en dos toques (`e2e/equipo.spec.ts`)
- [x] Comparación clara, con filas alineadas (`comparar.webp`)
- [x] Rareza legible en gris: cuatro símbolos y cuatro marcos distintos
- [x] Peso visible; en la aldea, la capacidad
- [x] Vender da lo mismo que en el puesto; en expedición, apagado con motivo
- [x] Cabe con botones de 48 px en los 12 tamaños, en español, inglés, texto grande y modo rendimiento
- [x] Nada duplicado ni perdido tras equipar, vender y recargar; fundir sigue en la Forja, con sus pruebas de siempre
- [x] Lo equipado se ve en la ventana y en el mundo

**Sin probar:** un iPhone de verdad y la cuadrícula con lector de pantalla.

**Decisiones**
- Peso: son las monedas de la expedición. No se inventa un peso por pieza.
- Los filtros salen desde 12 objetos.
- Por debajo de 680 px de alto, de pie, el héroe deja su sitio a la mochila.
- Con texto grande, los rótulos de las pestañas y los botones conservan su tamaño.

**Evidencias:** `evidencias/v6-fase-5/`.

## Fase 6
Memorias y menú de combate que se descubre. Fuera: talentos, maestría, definitivas nuevas y más de doce Memorias.

**Cómo se guarda (decidido antes de programar):** `p.skills` sigue teniendo solo las tres de clase. Las Memorias van encima, en `flags`: `mem_<id>` para lo descubierto y aprendido, y el hueco aparte. Al quitarse el objeto asoma sola la habilidad de clase que había debajo; cambiar de clase no toca nada, y una versión anterior del juego conserva lo que no conoce.

| Punto | Archivos | Prueba | Estado |
|---|---|---|---|
| 6.1 Trampas 2, 3 y 4 | `src/core/profile.ts`, `room.ts`, `tutor.ts` | `tests/memorias.test.ts`: fallaban las tres antes del arreglo | Hecho |
| 6.1 Trampas 1, 5 y 6 | `src/core/memorias.ts` (nuevo) | Recargar, cambiar de clase y volver, código, versión anterior | Hecho, probado junto con 6.3 |
| 6.2 El menú se descubre | `src/core/tutor.ts`, `src/main.ts`, `src/ui/ui.ts` | Partida nueva, botón a botón; tecla y botón juntos | Hecho |
| 6.3 Prestada y aprendida | `src/core/memorias.ts` | Requisitos uno a uno, quitar, vender y fundir | Hecho |
| 6.4 Las doce | `src/core/room.ts`, `data.ts` | `tests/memorias.test.ts`: una por Memoria, más jefes, hazañas y pistas | Hecho |
| 6.5 Códice | `src/ui/codice.ts` (nuevo) | Cabe en los 12 tamaños; las ocultas no se delatan | Hecho |
| 6.6 Equilibrio | `tests/bot.ts` | No más de 5 puntos sobre la combinación normal | Hecho |

## Informe de la Fase 6
**Fase 6: VERDE.** Sin esperar en el PARA, como pidió el dueño.

**Resumen:** los objetos guardan habilidades. Te los pones, las recuerdas, eliges su botón y, con uso, se vuelven tuyas. El Códice lo enseña todo, y en una partida nueva el menú de combate aparece botón a botón.

**Cambios**
| Archivo | Qué |
|---|---|
| `src/core/memorias.ts` (nuevo) | Qué objeto guarda cada una, prestada, aprendida, requisitos y huecos |
| `src/core/hero.ts`, `room.ts`, `data.ts` | Las doce: sus números y lo que hacen |
| `src/core/tutor.ts` | Cuándo nace cada botón |
| `src/ui/codice.ts`, `codice.css` (nuevos) | El Códice, la elección de botón y el rótulo «Recuerdas» |
| `src/view/memorias.ts` (nuevo), `stage.ts`, `dark.ts` | Gestos, luces y efectos; el farol alumbra de verdad en las salas oscuras |
| `src/core/lore.ts` | Tres hojas sueltas con las pistas |
| `src/main.ts`, `src/ui/ui.ts`, `equipo.ts`, `teclas.ts` | Menú, tecla B, ficha del objeto, avisos |

**Las doce, en una frase** (vídeo de cada una en `evidencias/v6-fase-6/`)
| Memoria | Objeto | Cómo cambia el juego | Vídeo |
|---|---|---|---|
| Quiebratierra | Pico de veta | Abres la guardia del que se cubre sin rodearlo | `rift.webm` |
| Gancho | Alabarda de corte | Juntas a tres lejanos para pegarles a la vez | `hook.webm` |
| Aullido | Piel de lobo | Te quitas a todos de encima dos segundos | `howl.webm` |
| Campanada (escondida) | Campanilla muda | Cortas el golpe de toda la sala | `chime.webm` |
| Farol errante | Farol de mina | Peleas de cerca y enciendes antorchas sin parar | `wisp.webm` |
| Raíces | Vara viva | Clavas a un grupo y te colocas | `roots.webm` |
| Rastro de brasas | Túnica de brasas | Correr en círculos hace daño | `embers.webm` |
| Hora quieta (escondida) | Gnomon | Sales de un golpe que ya venía | `stillhour.webm` |
| Cabo tenso | Arpón de pozo | Entras o escapas de un tirón | `tether.webm` |
| Disco de ida y vuelta | Discos de bronce | Te mueves para recogerlo y recargar antes | `disc.webm` |
| Desvanecerse | Capa de sombra | Eliges cuándo empieza la pelea | `fade.webm` |
| Bandada (escondida) | Garra de cuervo | Los cuervos se llevan los golpes | `flock.webm` |

**Skills:** en esta fase no se volvió a cargar ninguna; se aplicaron las normas de tres ya cargadas.
| Skill | Decisión que cambió |
|---|---|
| `gamedev:game-visuals` (arte) | Comparar las doce a tamaño de juego: cuervos y raíces se aclararon y agrandaron, y los anillos dejaron de salirse de la sala |
| `gamedev:game-ui-ux` (diseño) | El foco vuelve al botón tocado en el Códice; lo prestado, lo propio y lo apagado se dicen con palabras, no solo con color |
| `kete-loom-coding:change-impact-analysis` (desarrollo) | Buscar quién suponía tres habilidades por clase: el tutorial, el orden de las teclas, el jugador simulado y la ventana de Héroe |

**De las referencias:** de Guardian Tales, solo la idea de que el arma trae su habilidad. Aquí, además, se aprende y se queda. Ningún nombre, dibujo ni número viene de allí.

**Errores corregidos**
- E18: el menú se salía por arriba en pantallas bajas; en parte venía de la 0.30.0.
- El rótulo «Recuerdas» pisaba los botones o el objetivo en tres tamaños.
- El recuerdo se abría encima de un aviso a medio irse. Lo enseñó el teléfono real.
- Nombres largos partidos en los botones del Códice, de pie.
- Con la hora quieta, los enemigos congelados seguían respirando.
- Las partidas simuladas tardaban el doble: el reparto de botones se recalculaba en cada cuadro.

**Equilibrio** (300 partidas por combinación, mismo jugador simulado, nivel 5; límite: 5 puntos)
| Clase | Combinación normal | La mejor con Memorias | Diferencia |
|---|---|---|---|
| Guerrero | 89,0 % | 92,0 % (Gancho) | +3,0 |
| Mago | 80,7 % | 79,0 % (Farol errante) | −1,7 |
| Cazador | 90,0 % | 92,7 % (Disco) | +2,7 |

Con 300 partidas el margen de azar es de unos 3 a 4 puntos: dicen que no hay ninguna rota, no cuál es mejor. `npm run equilibrio` y `npm run equilibrio:armas` salen idénticos a los de antes.

**Medidas en el POCO M7 Pro** (media por cuadro, habilidad de clase y Memoria, dos veces cada una)
| Memoria | De clase | Memoria |
|---|---|---|
| Quiebratierra | 40,5 y 21,1 ms | 30,0 y 21,9 ms |
| Rastro de brasas | 20,8 y 20,8 ms | 20,9 y 20,6 ms |
| Hora quieta | 16,6 y 16,6 ms | 16,6 y 16,6 ms |
| Bandada | 16,6 y 16,6 ms | 16,6 y 16,7 ms |

La primera cifra de Quiebratierra incluye la carga de la primera sala. Las otras ocho no se han medido en el teléfono.

**Pruebas**
- Reglas: 552 de 552, 44 nuevas.
- Navegador: 300 de 300, por tramos; 12 nuevas. En la vuelta final falló una que mide la respuesta de un botón (155 ms; límite 100), con el PC sin memoria porque había otro juego abierto. Repetida cinco veces con el PC libre, bien las cinco.
- Una vuelta anterior, con ese mismo juego abierto, dio varios fallos por carga. Cada prueba se repitió sola y pasó; la del objetivo se comparó además con la versión publicada.
- Fluidez en verde. Con el PC libre, 16,7 ms por cuadro a 390 × 844 y a 1280 × 720, igual que la 0.30.0.
- Partidas 0.25.0 y 0.26.0 (avanzada y nueva) abren sin perder nada, en móvil y PC.

**Lista de cierre**
- [x] Las seis trampas, con prueba (`tests/memorias.test.ts`)
- [x] Sin el objeto y sin aprenderla no se usa: ni botón, ni tecla, ni recargando
- [x] Aprendida, funciona sin el objeto tras recargar, por código y por la cuenta. Lo de la cuenta se prueba en las reglas, no con dos aparatos
- [x] Quitar, vender o fundir el objeto a mitad no rompe el hueco
- [x] Cambiar de clase y volver conserva todo
- [x] Las tres escondidas: nada las nombra antes de tiempo y cada una tiene su pista
- [x] Una frase y un vídeo de cada una de las doce
- [x] Partida vieja: nada desaparece
- [x] Partida nueva: cada botón en su momento y en su sitio (`e2e/tutor.spec.ts`, `e2e/codice.spec.ts`)
- [x] Equilibrio dentro del límite

**Pedidos del dueño:** 15, 16, 17 y 26, hechos.

**Pruebas que cambian a propósito:** la tecla y el botón llegan ahora a la vez (`tutor`); dominada la primera habilidad nace la segunda (`tutor`); el diario cuenta 18 hojas y no 15 (`historia`).

**Sin probar:** iPhone de verdad, lector de pantalla en el Códice y la cuenta con dos aparatos.

**Decisiones**
- **Bandada aún no se puede conseguir:** la despertará el cuervo del camino, que aún no ha vuelto al juego. Está hecha, probada y con su pista; el Códice no la cuenta ni la promete.
- Los caminos no tienen enemigos, así que las habilidades se recuerdan solo en las salas.
- El Códice está en el menú solo cuando hay algo que recordar.

**Evidencias:** `evidencias/v6-fase-6/`.

## Fase 7
Tutorial con pausa activa. Fuera: la historia del prólogo, la cinemática y las lecciones de la primera expedición, salvo que choquen.

| Punto | Archivos | Prueba | Estado |
|---|---|---|---|
| 7.1 Pausa activa, cinco pasos | `src/core/lesson.ts`, `room.ts` | `tests/tutorial.test.ts` (nuevo): cada paso se supera haciéndolo; el círculo de práctica no quita vida; a los 20 s, «Seguir»; el muñeco no da nada | Pendiente |
| 7.2 Según dónde se juega | `src/ui/tutorial.ts` (nuevo), `src/main.ts` | `e2e/tutorial.spec.ts` (nuevo): PC, móvil, tableta y zurdo; cambiar de teclado a dedo no pierde el paso | Pendiente |
| 7.2b El tablero completo | `src/ui/tutorial.ts`, `src/ui/teclas.ts` | Sale de `KEYS`: cada tecla que funciona está, y ninguna de más | Pendiente |
| 7.3 Ver controles, en Ayuda | `src/ui/pausa.ts` | La misma ficha, con lo descubierto | Pendiente |
| 7.4 Recargar, lector de pantalla, movimiento reducido | `src/main.ts`, `src/ui/tutorial.ts` | Recargar a mitad no encierra; partida vieja no lo ve | Pendiente |

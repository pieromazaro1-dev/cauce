# Progreso del encargo v6

Rama `mundo-y-menus`, creada desde `fase-rpg-9` (`6029496`, versión 0.26.0). Plan: [`prompts-v6/00_MAESTRO.md`](prompts-v6/00_MAESTRO.md).
**Se publica al cerrar cada fase en verde** (regla del dueño, 2027-01-01; detalle en el maestro, «Publicación»). En línea sigue la 0.26.0.

**Fase actual: 1B**. La 1 está hecha, pero sin publicar: falta la prueba de fluidez con la gráfica libre, que el dueño dejó pendiente el 2027-01-01. Fase 0 entregada. El dueño aprobó el 2027-01-01 las cuatro recomendaciones de la Fase 0.

## Arranque (apartado 11 del maestro)
- Rama, commit y versión: confirmados.
- Imágenes `00` y `05` a `11` en `referencias-ui/`: están las ocho.
- `npm test` antes de empezar: 471 de 471.

## Por recolocar
- «Salir a la pantalla principal» (1.9): está en la Pausa actual. La Fase 4 le da su sitio y su aspecto.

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
| 1.8 Partidas antiguas y partida nueva | `e2e/partidas.spec.ts` y arreglos de la batería | Partidas de la 0.25.0 y 0.26.0 sin pérdidas; partida nueva hasta el final de la Cripta | Hecho. Batería completa del 2027-01-01: 187 pruebas pasan y falla la de fluidez (E6). Segunda, con WoW abierto: 205 pasan y falla la de fluidez en el Palacio (E8, arreglado). Falta repetirla con la gráfica libre |
| 1.9 Salir a la pantalla principal (anexo) | `src/main.ts`, `src/ui/store.ts`, `e2e/salir.spec.ts` (nuevo) | Una prueba de navegador por fila del anexo, con dedo, ratón y teclado, también recargando; salir y continuar 5 veces sin duplicar nada; sin sitio para guardar y con otra pestaña | Hecho, 16 pruebas. Con la sala llena de botín sin guardar se vuelve a como se entró. Con otra pestaña por delante solo se ofrece abrir lo último, como ya pasaba jugando |

## Fase 1B
| Punto | Archivos | Prueba que lo cierra | Estado |
|---|---|---|---|
| 1B.1 Puertas sin ruido visual | `src/core/focus.ts`, `src/core/room.ts`, `src/main.ts`, `src/view/emblems.ts` (nuevo), `src/view/places.ts`, `src/view/stage.ts`, `src/ui/ui.css` | `tests/emblemas.test.ts`, `e2e/puertas.spec.ts`: cero rótulos de lejos, uno de cerca, 0,6 s antes de cruzar, nada a menos de 24 px del héroe, silueta tras un pilar | En curso |
| 1B.2 Salas oscuras | Por fijar al empezarlo | Las del archivo de la fase | Pendiente |
| 1B.3 Pasos y esquiva | Por fijar al empezarlo | Las del archivo de la fase | Pendiente |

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

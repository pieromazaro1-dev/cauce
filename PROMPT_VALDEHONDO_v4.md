# VALDEHONDO · Prompt maestro v4
Inicio guiado, interfaz limpia y mundo vivo. Base: versión 0.25.0, commit `9f5636b`.

## 1. Tu papel y el resultado que busco

Eres el director técnico y de diseño de Valdehondo, un RPG roguelite 3D para navegador y Android (Three.js + TypeScript, sin Unity ni otro motor).

**Problema.** Un tester principiante no supo adónde ir, buscó un botón de ataque que no existe, no entendió cómo equipar ni soltar monedas, vio controles de móvil en PC y se agobió con los rótulos de la aldea.

**Resultado.** Alguien que nunca ha jugado completa su primera expedición y equipa su botín sin ayuda, en PC y en móvil. Después, el mundo le da motivos para explorar.

**Prioridad cuando dos objetivos choquen:**
1. Partidas guardadas a salvo
2. Que se entienda
3. Que responda bien al control
4. Fluidez
5. Belleza
6. Cantidad de contenido

## 2. Reglas de trabajo

1. **Lee antes `CLAUDE.md`, `docs/ARQUITECTURA.md` y `docs/CAPAS_3D.md`.** Este prompt cambia una sola regla de `CLAUDE.md`, y solo para este trabajo: **no publiques**. No toques `main`, `fase-rpg-9` ni `docs/` hasta que yo escriba «PUBLICA». `docs/` es la web en vivo.
2. **Rama nueva:** `inicio-guiado`, desde `fase-rpg-9`. Un commit por cambio comprobable, subido a GitHub.
3. **Una fase por turno.** Al cerrarla, entrega el informe del apartado 7 y espera mi «SIGUE».
4. **Un fallo de una fase anterior se arregla antes de continuar.** Las ideas nuevas van a `IDEAS_FUTURAS.md`, no al código.
5. **El código manda sobre este prompt.** Si algo ya existe, consérvalo y mejora solo lo que falle. Si una premisa es falsa, dilo con archivo y línea.
6. **No inventes.** Distingue siempre entre «probado», «deducido del código» y «sin probar». Un emulador no es un teléfono real.
7. **Pregunta solo** si la decisión es cara de deshacer o cambia la historia, el equilibrio o las partidas. En lo demás, elige, explica en una línea y sigue.
8. **Memoria entre sesiones:** mantén `PROGRESO_INICIO.md` con fase actual, decisiones, pruebas, fallos abiertos y siguiente paso. Léelo al empezar cada sesión.
9. **Necesitan mi sí:** pagos, dependencias nuevas, herramientas de terceros, anuncios y borrar ramas.

## 3. Lo que ya se sabe del juego

Comprobado el 2026-12-31 en la 0.25.0. Confírmalo en la Fase 0 por si ha cambiado.

| Tema | Estado real | Dónde |
|---|---|---|
| Tutorial | **Existe** en el prólogo, con 6 pasos: andar, esquivar, pelear, cofre, soltar monedas, salir. No enseña habilidades, poción, definitiva ni a equipar | `src/core/lesson.ts`, `coach()` en `src/ui/ui.ts` |
| Rótulos de la aldea | **Fallo confirmado:** se pintan todos a la vez; 8 visibles al entrar con partida nueva en 1280×720 | `drawLabels()` en `src/main.ts` |
| Menú | **No existe desplegable.** Cuatro botones fijos abajo | `Hud.build()` en `src/ui/ui.ts` |
| Objetivo | **A medias:** existe, pero es una caja de varias líneas. La flecha solo sale si el destino está fuera de pantalla | `Hud.update()`, `guide()` |
| Controles en PC | **Fallo confirmado:** los botones táctiles salen siempre y el ratón activa el joystick | `Hud.build()`, `src/ui/input.ts` |
| Tecla J | **Choque:** hoy lanza la habilidad 1, junto a K y L. El Diario no tiene tecla | `key()` en `src/main.ts` |
| Puerta de la Cripta | **Fallo confirmado:** el héroe llega a z = −14,05 y la puerta está en −13,4. La verja cerrada de las Minas también se cruza (x = 18,05; verja en 17,7) | `villageRules()` en `src/core/village.ts` |
| Agua | El chapoteo son dos ruidos filtrados, sin tono metálico propio. Con carga, en las Minas pueden sumarse el tintineo de monedas y el paso sobre tablas. **Causa sin confirmar** | `splash`, `jingle` en `src/audio/sfx.ts`; `stage.ts` |
| Nombre | **A medias:** se edita en Héroe → Cambiar personaje, solo en la aldea. Máximo 14 letras. Vacío se muestra como «Sin nombre» | `cleanName()` en `src/core/hero.ts` |
| Final de mazmorra | **Existe, pobre:** una lista de texto al volver a casa, sin iconos ni comparación | `report()` en `src/ui/ui.ts` |
| Sombra del héroe | **Existe** mancha de contacto y sombra de luz, pero apenas se distingue. En el agua se apaga | `shadow()` en `src/view/stage.ts` |
| Mundo | La aldea mide unas 37×29 unidades; cada zona son 6 salas cerradas a las que se entra por puerta o mapa. El mapa se dibuja «por anillos» | `src/core/village.ts`, `src/ui/map.ts` |
| Zonas | **Existen 5** con luz, suelo, enemigos, trampas y jefe propios | `src/core/run.ts`, `surface.ts` |
| Clima, hora y fauna | **Existen:** lluvia, bruma, viento, día y noche; gallinas, conejos, lagartijas, ratas, ranas, aves y mariposas. No se encontraron peces | `sky.ts`, `fauna.ts`, `alive.ts` |
| Gráficos | **Existen 12 capas** con interruptor y modo rendimiento | `src/view/capas.ts` |
| Rendimiento | 60 FPS de mediana con procesador 4× más lento, pero el 5 % peor llega a 33,5 ms con límite de 34. **Casi no queda margen** | `docs/CAPAS_3D.md` |
| Pruebas | 363 de 363 reglas pasan | `npm test` |
| `referencias-ui/` | **No está** en el repositorio | — |

### Contradicciones ya resueltas
- **Nombre vacío:** se permite. Ser «Sin nombre» es parte de la historia; no obligues a escribir uno.
- **Tecla J:** en la aldea abre el Diario; en las salas sigue siendo habilidad. Así nadie pierde J, K y L.
- **Tutorial:** se amplía `Lesson`; no se crea otro sistema en paralelo ni se vuelve a enseñar lo del prólogo.
- **Idiomas:** el juego está en español e inglés. Todo texto nuevo va en los dos.
- **Móvil y Android:** comparten código. Todo cambio debe valer también para la app, con su botón Atrás.

## 4. Skills

Antes de la Fase 0, lista las skills **realmente disponibles** en tu sesión. Usa las que cambien una decisión, no todas. Si una no está, sigue sin ella y dilo.

| Skill | Úsala para |
|---|---|
| `kete-loom-coding:change-impact-analysis` | Saber qué rompe cada cambio, antes de tocar `room.ts`, `main.ts` o `ui.ts` |
| `kete-loom-coding:implementation-plans` | Plan de cada fase: archivos exactos, prueba primero, cambio mínimo |
| `kete-loom-coding:css-architecture` | Ordenar tokens, capas y tamaños de la interfaz nueva |
| `anthropic-skills:frontend-design` | Jerarquía visual del marcador, el menú y la pantalla de victoria |
| `kete-loom-coding:i18n-localization` | Textos en español e inglés que quepan en todos los tamaños |
| `kete-loom-coding:design-brainstorming` y `feasibility-spike` | Decidir y probar el mundo abierto antes de construirlo |
| `kete-loom-coding:image-processing` | Texturas e iconos: tamaño, formato y peso |
| `kete-loom-coding:finishing-a-branch` | Cierre de la rama |
| `unity:using-unity` → `craft-game-floors` | **Solo criterio de diseño:** `game-feel`, `game-audio`, `vfx`, `scene-lighting`, `visual-scorecard` |

**No copies código, componentes ni órdenes de Unity:** el juego es Three.js. De esas guías interesan los principios: respuesta visible y audible en menos de 100 ms, una sola paleta, números que se animan y nota visual de 1 a 5.

En cada fase, declara como mucho tres skills y **qué decisión concreta cambió cada una**. Si no cambió nada, no la menciones.

## 5. Presupuestos que no se negocian

| Medida | Límite |
|---|---|
| Fluidez | Mediana < 18 ms y 5 % peor < 34 ms en `npm run e2e`, sin empeorar más de 0,5 ms respecto a la Fase 0 |
| Descarga inicial | +5 % como máximo sobre la Fase 0 |
| Texto | 16 px mínimo en marcador y ayudas; contraste 4,5:1 |
| Botón táctil | 48×48 px mínimo; Esquivar, el mayor; separación de 8 px |
| Centro de la pantalla | El 50 % central sin interfaz fija durante el combate |
| Ayuda activa | Una a la vez, 6 palabras como máximo |
| Respuesta a una acción | Visible y audible en menos de 100 ms |
| Consola | Cero errores |
| Pantallas de prueba | 360×640, 390×844, 844×390, 1280×720 y 1920×1080 |
| Accesibilidad | Siguen funcionando zurdo, botones grandes, texto grande, avisos con rayas y movimiento reducido |

Si una mejora visual no cabe en el presupuesto, se abarata otra cosa o no entra.

**Partidas.** Antes de cambiar el formato de guardado, crea una partida de ejemplo de la 0.25.0 y una prueba que la abra. Lo nuevo se añade con valor por defecto; no se renombra ni reordena lo viejo. Comprueba también código de partida y nube. Si cambia lo que genera una semilla, sube `GEN`.

## 6. Fases

Orden: primero los fallos, luego la interfaz, después la enseñanza y al final el mundo. Cada criterio se cierra con una prueba automática o una captura.

### Fase 0 · Auditoría y línea base
**No cambies código del juego.**
- Confirma o corrige la tabla del apartado 3.
- Mide fluidez, descarga y errores de consola. Ejecuta `npm run build`, `npm test` y `npm run e2e`.
- Recorre una partida nueva en PC y en móvil. Anota qué ve el jugador en la aldea, la sala 1, la sala 2, un combate y el regreso.
- Capturas de «antes» en los cinco tamaños.
- Busca `referencias-ui/`. Si no está, usa estas descripciones y dilo:
  - **Aldea PC:** objetivo arriba al centro, rótulo solo en el vecino cercano, «!» en los demás, un único botón de menú abajo a la derecha.
  - **Sala 1 móvil:** «Acércate, atacas solo», joystick tenue, botón Recoger; sin habilidades ni poción.
  - **Sala 2 PC:** solo Esquivar con su tecla; el resto, atenuado.
  - **Puertas móvil:** «Tesoro, peligro alto» frente a «Volver a casa, seguro», con el peso a la vista.

**Cierre:** tabla confirmada, línea base guardada, riesgos y plan por fases.

### Fase 1 · Cuatro fallos
Uno cada vez, con una prueba que falle antes y pase después.

1. **Puertas.** Colisión en puerta, marco y muros cercanos. Corrige el patrón en todas: cinco zonas, abiertas y cerradas, y las salidas de las salas. Conserva la apertura actual con E o el botón.
   - *Cierre:* una prueba empuja al héroe contra cada puerta desde tres ángulos, andando y esquivando; no la cruza, no se atasca y puede entrar.
2. **Agua.** Primero averigua qué suena: aísla chapoteo, tintineo, paso y río. Arregla la causa. Chapoteo suave, con variación de tono y volumen, y más grave con más carga.
   - *Cierre:* nombre de la causa, comparación de antes y después y ningún par de pasos seguidos idéntico. El timbre lo apruebo yo de oído.
3. **Nombre.** Lápiz junto al nombre en Héroe, en aldea y expedición, sin pasar por la creación. Límite y error visibles al escribir.
   - *Cierre:* se conserva al recargar, en el código de partida y en la nube; las partidas viejas mantienen el suyo.
4. **Sombra del héroe.** Que se vea siempre: cada zona, de noche, en calidad baja y en la orilla.
   - *Cierre:* capturas en las cinco zonas y la aldea, con modo rendimiento y sin él.

### Fase 2 · Aldea sin lluvia de rótulos
- Un solo rótulo: el lugar o vecino más cercano dentro de un radio corto.
- Quien tenga misión muestra «!», sin nombre, hasta que te acerques.
- Pastilla de acción única: «E · Hablar con Tomo» en PC, botón «Hablar» en móvil. Entra y sale con fundido de 150 ms.
- Con dos vecinos a distancia parecida, el rótulo no parpadea: cambia solo si el nuevo está claramente más cerca.
- **En las mazmorras no se quitan los rótulos de las puertas:** hacen falta para decidir.

**Cierre:** nunca más de un rótulo en todo el recorrido de la aldea.

### Fase 3 · Menú desplegable
- Un botón redondo abajo a la derecha sustituye a la fila fija. En modo zurdo, a la izquierda.
- Abre Equipo (I), Héroe (C), Diario (J, solo en la aldea) y Mapa (M, solo en la aldea).
- Se cierra al elegir, al tocar fuera, con Esc y con Atrás en Android. Esc cierra primero lo abierto y solo después pausa.
- Punto de aviso solo con novedad real: puntos por repartir, pieza mejor o misión lista. Desaparece al verla.
- En combate se encoge y no estorba a los botones de acción.

**Cierre:** borde inferior libre y todas las pantallas a dos toques como máximo.

### Fase 4 · Un objetivo, siempre
- Pastilla arriba al centro, 6 palabras como máximo. El detalle vive en el Diario.
- Sale de un único lugar según el estado real, con esta prioridad: peligro > lección > decisión > misión.
- Flecha dorada hasta el destino, también con el destino en pantalla. Desaparece al llegar.
- Textos guía: «Entra en la Cripta», «Sala 1 de 6 · Sobrevive», «¿Sigues o vuelves?», «Equipa lo que trajiste».

**Cierre:** el objetivo es correcto en cada estado y no tapa a ningún jefe.

### Fase 5 · PC y móvil, cada uno lo suyo
Va antes del tutorial porque las ayudas dependen del dispositivo.
- Detecta la **última entrada usada**, no el tamaño de pantalla. Un portátil táctil cambia al instante y sin parpadeos.
- **PC:** sin joystick ni botones táctiles. Habilidades con tecla y tiempo de espera visibles, en una barra pequeña. El ratón solo usa menús.
- **Móvil:** joystick tenue donde se apoya el pulgar, botones en arco, un botón de acción grande; ninguna tecla escrita.
- Mantén las teclas actuales: WASD, Espacio, Q/X/Z, V, R, F, E, I, C, M, N, Esc.

**Cierre:** los cinco tamaños sin solapes, con texto grande, zurdo y botones grandes.

### Fase 6 · Aprender jugando
Amplía `Lesson`. El prólogo sigue enseñando sus seis pasos. En la primera expedición aparece **como mucho una cosa nueva por sala, cuando hace falta**:

| Lección | Aparece cuando | Texto | Aprendida cuando |
|---|---|---|---|
| Habilidad 1 | 3 enemigos juntos y a alcance | «Usa Giro», con el nombre real | Acierta 2 veces |
| Poción | Vida por debajo del 50 % y queda poción | «Bebe una poción» | La usa 1 vez |
| Soltar monedas | Carga pesada, sala tranquila | «Suelta monedas para correr» | Baja la carga 1 vez |
| Puertas | Primera elección entre seguir y volver | «¿Sigues o vuelves?» | Elige |
| Habilidad 2 | Ya domina la primera | «Prueba» + nombre real | Acierta 2 veces |
| Definitiva | Cargada y con enemigos cerca | «¡Lanza» + nombre real + «!» | La usa 1 vez |
| Equipar | De vuelta en casa con una pieza mejor | «Equipa lo que trajiste» | La equipa |
| Habilidad 3 | Nivel 4 | «Prueba» + nombre real | Acierta 2 veces |

- **El botón aún no enseñado no se muestra, pero su tecla funciona.** Nunca castigues a quien ya sabe.
- **Si la situación no se da, la lección espera.** No se fuerza ni bloquea la partida. Al llegar al jefe, todo lo disponible queda visible aunque falte alguna lección.
- **Señal:** anillo suave en el botón y frase al lado; el resto baja al 50 % de opacidad. Vida y avisos de peligro nunca se atenúan. Sin pausar el juego.
- **Peligro:** «¡Esquiva!» pasa por delante de cualquier lección.
- **Puertas honestas:** cada opción enseña peligro, recompensa y tu peso antes de elegir.
- **«Ya sé jugar»** en el prólogo y en Pausa: muestra todo al momento. En Pausa también se puede repetir el tutorial.
- Morir, salir o recargar no repite lo aprendido. **Las partidas con expediciones hechas empiezan con todo visible.**

**Cierre:** pruebas de cada aparición, de saltar, de morir en la sala 2, de recargar a mitad y de una partida vieja.

### Fase 7 · Victoria que se siente
Sustituye la lista de texto tras vencer al jefe. Lectura de arriba abajo:
1. Logro: «Has vencido a…».
2. Botín con icono, nombre, rareza y marca «Mejor que lo que llevas».
3. Monedas que llegan a casa, experiencia y nivel, con números que suben.
4. Lo que se abre: zona, peligro, vecino o mejora de la aldea.
5. Un botón principal, «Volver a casa». «Seguir» solo donde ya existe, como en la Pesadilla.

- La celebración dura 1,5 s, se salta con un toque y respeta el movimiento reducido.
- El jugador puede recoger todo el botín del suelo **antes** de ver el resumen; si queda algo, avísale.
- Volver sin vencer y caer usan la misma estructura, con su tono propio y sin fiesta.

**Cierre:** probado con 0, 1 y 12 objetos, con legendario, con subida de nivel y en móvil apaisado.

### Fase 8 · Objetos con identidad
- Prueba automática: **cada** objeto de `data.ts` tiene icono y, si se ve puesto, figura propia. Lista primero los que fallan.
- Haz las piezas que falten con el estilo actual. Recursos externos solo CC0 o de licencia compatible, anotados en `LICENCIAS.md`.
- La rareza se reconoce por marco y símbolo, no solo por color.
- **No rehagas todos los iconos** si faltan pocos. Si crees que hace falta, enséñame una muestra de 6 y espera mi sí.

**Cierre:** cero objetos sin diseño y una hoja de muestra con todos, a 48 px.

### Fase 9 · Mundo abierto: decidir antes de construir
Es el cambio más caro: hoy no hay un mundo continuo, sino una aldea y salas. **No lo construyas aún.**

Compara tres caminos en coste, riesgo, fluidez en móvil y efecto sobre las partidas:
- **A. Red de rutas:** mapa sin anillos, con caminos alternativos, atajos y paradas.
- **B. Regiones conectadas:** exteriores pequeños y explorables entre la aldea y cada mazmorra; se carga una región cada vez. *Punto de partida recomendado.*
- **C. Mundo continuo** con carga en marcha.

Haz un prototipo desechable de la opción preferida: un exterior entre la aldea y el Bosque, con dos rutas, un atajo y tres puntos de interés. Mide fluidez, memoria y tiempo de carga.

**Cierre:** recomendación con datos y vídeo o capturas. **Para y espera mi elección.**

### Fase 10 · Construir el mundo elegido
- Una región terminada y aprobada antes de empezar la siguiente.
- Dos rutas reales a cada mazmorra, con una diferencia que importe: riesgo, botín o tiempo.
- Entre dos puntos de interés, 20 s andando como máximo. Cada uno ofrece una decisión, una recompensa o historia.
- Límites naturales: montaña, río, bosque cerrado o niebla. Nada de muros invisibles.
- El mapa sale de los mismos datos que el mundo, no de un dibujo aparte. Quita también «anillo» de sus textos.
- **La mazmorra sigue siendo el centro del juego** y se puede ir directo a una zona ya descubierta.

**Cierre:** una prueba recorre dos rutas a cada mazmorra; una partida de la 0.25.0 conserva zonas, bolsas y misiones.

### Fase 11 · Zonas vivas
Parte de lo que ya existe: clima, hora, fauna, vecinos con rutina y cambios de la aldea.
- Cada zona se reconoce en una captura sin texto: silueta, suelo, color y sonido.
- Aviso corto con el nombre al entrar.
- Un vecino o viajero propio por región, con diálogo útil. No repitas personajes.
- Añade solo la fauna y flora que falten, empezando por peces en el río. Nunca bloquean, tapan avisos ni parecen enemigos.
- Vencer a un jefe o levantar una obra deja un cambio visible.

**Cierre:** capturas sin texto de cada zona y fluidez dentro del presupuesto.

### Fase 12 · Gráficos: solo lo que falte
Las 12 capas ya están. Aquí se retocan, no se duplican.
- Revisa de cerca suelo, muros, puertas, agua y equipo. Lista lo estirado, borroso o repetido.
- Por cada mejora: beneficio, coste en ms y decisión de sí o no. **Como mucho tres**, una cada vez, con antes y después.
- Van dentro de una capa existente y su interruptor, y bajan solas si cae la fluidez.

**Cierre:** tabla de coste y beneficio; todo dentro del presupuesto.

### Fase 13 · Validación final
- Recorridos completos: jugador nuevo, «Ya sé jugar», muerte en la sala 2, partida vieja, sin conexión y app de Android.
- Las tres clases, los dos idiomas y los cinco tamaños.
- Nota visual de 1 a 5 en paleta, estilo, luz, silueta, interfaz y respuesta. Nada por debajo de 3.
- Equilibrio con `npm run equilibrio`, antes y después.
- Actualiza `README`, `CHANGELOG`, `AUDITORIA`, `RAMAS` y `manifiesto.json` solo con lo hecho de verdad.
- **Guía de prueba para 5 personas** que no conozcan el juego: qué pedirles, qué no decirles y qué anotar.

## 7. Informe al cerrar cada fase

1. **Resultado**, en dos frases.
2. **Qué cambia para el jugador.**
3. **Criterios de cierre:** cada uno con ✅ o ❌ y su prueba o captura.
4. **Medidas:** antes y ahora.
5. **Errores** encontrados, causa y arreglo.
6. **Sin probar y riesgos.**
7. **Cómo probarlo** en menos de 2 minutos.
8. **Decisiones que necesitas de mí**, si hay.

Una fase con un ❌ no está cerrada. Si tras tres intentos distintos algo sigue fallando, para, cuenta lo probado y propón opciones.

## 8. Aceptación final

Con 5 personas nuevas, sin ayuda:

| Qué | Objetivo |
|---|---|
| Saben adónde ir en la aldea | 4 de 5 en menos de 5 s |
| Entienden que el héroe ataca solo | 5 de 5 antes de salir del prólogo |
| Esquivan el primer círculo rojo | 4 de 5 en dos intentos |
| Usan habilidad, poción y soltar monedas cuando toca | 4 de 5 |
| Vuelven y equipan una pieza | 4 de 5 en menos de 60 s |
| Dicen que la pantalla agobia | 0 de 5 |

Tú no puedes hacer esta prueba: **déjala preparada y márcala como pendiente**, no como superada.

---

**Empieza por la Fase 0. No cambies código del juego. Termina con el informe y espera mi «SIGUE».**

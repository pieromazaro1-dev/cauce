# Validación del prompt v6

Hecha el 2027-01-01 contra el commit `6029496` (0.26.0). Este archivo es para el dueño; Claude Code no necesita leerlo.

| # | Qué se comprobó | Cómo | Resultado |
|---|---|---|---|
| 1 | El proyecto compila | `npm run build` | Bien |
| 2 | Las reglas están en verde | `npm test` | 471 de 471 |
| 3 | El menú está pegado a los mandos | Medido con el juego abierto, 4 tamaños | 11,6 px. Confirmado |
| 4 | La nueva posición del menú sirve | Probada en el juego, 20 combinaciones de tamaño y modo | De 53 a 1.120 px. Choca con el objetivo solo en 667×375: añadido como tarea |
| 5 | «Sala X de 6» existe | Captura y código | Existe; el aviso lo sustituye. Corregida la tarea |
| 6 | Los cinco caminos son iguales | Datos de `region.ts` | Misma estructura; de 9 a 13 s cada uno |
| 7 | Se puede pelear en un camino | Prueba que vence a un enemigo allí | **Da error.** Añadida la fase técnica previa |
| 8 | La Cripta se visita andando | Código de `known()` | Nunca se obliga. Añadida la corrección |
| 9 | Una habilidad nueva se guarda | Prueba de guardar y abrir | **Se borra.** Añadida como trampa 1 |
| 10 | Una habilidad nueva respeta su bloqueo | Prueba | **Queda siempre abierta.** Trampa 2 |
| 11 | Una habilidad sin efecto escrito | Prueba | **Hace Salto atrás.** Trampa 3 |
| 12 | El progreso en marcas sobrevive | Prueba | Sí. Es la vía recomendada |
| 13 | La tapa del cofre se puede mover | Modelo 3D | Viene separada. No hace falta otro modelo |
| 14 | El mapa enseña al héroe | Código y captura | No. También se corrigió: sí se abre en los caminos |
| 15 | Errores de la v5 | Comparados con el código | Corregidos: nombre de 14 letras y vacío permitido, cuatro rarezas, tres volúmenes, iconos y retrato que ya existían, rama oficial |
| 16 | Opciones que la v5 dejaba sin sitio en Pausa | `settingsPanel()` | Doce, reubicadas en Sonido y Ajustes |
| 17 | Archivos y funciones citados existen | Búsqueda automática | Todos |
| 18 | Nada de la v4 se perdió | Comparación de sus 25 casillas y de sus puntos | Las 25, literales; los puntos, presentes |
| 19 | Orden, paradas y apartados coherentes | Revisión automática de las 16 fases | Sin contradicciones |
| 20 | Contraste de la paleta | Cálculo | Textos de 4,8 a 14,8; botón dorado corregido a 5,3 o más |
| 21 | Choque con `CLAUDE.md`, que ordena publicar sin preguntar | Lectura | Resuelto: aquí no se publica sin «PUBLICA» |
| 22 | El nombre del Códice no choca | Búsqueda en los textos del juego | Libre; «Eco» no lo estaba |

## Segunda revisión: la v6.1 contra todo lo que escribiste

| # | Qué se comprobó | Resultado |
|---|---|---|
| 1 | Tus tres mensajes, pedido por pedido | 24 pedidos, todos con fase. Añadidos con tus palabras en `PEDIDOS_DEL_DUENO.md` |
| 2 | Tutorial: «explicación detallada y pausada de sus teclas» | **Estaba incompleto:** solo enseñaba cinco controles. Ahora hay tablero con todos, en pausa |
| 3 | Habilidades en armas | **Estaba abstracto.** Ahora hay un ejemplo completo y las 12 con objeto, efecto y espera |
| 4 | Caminos distintos | **Faltaba contar cómo se recorren.** Ahora cada uno tiene su recorrido |
| 5 | Botones «en comparación con juegos top» | **Faltaba la comparación final.** Añadida, con nota mínima |
| 6 | Rótulos de las puertas | Visto en el juego: hasta 4 líneas, 130 × 93 px por cartel. La v4 los mantenía a propósito: regla anulada |
| 7 | Oscuridad | Medida en el juego: solo el 0,3 % de la sala es casi negro |
| 8 | Recompensa de la sala oscura | En el código es un cofre normal, aunque la puerta avisa de peligro alto |
| 9 | Pasos y esquiva | Grabados del juego: 24 y 93 ms, sin graves. Causas localizadas |
| 10 | «Sprint» | No existe como acción aparte; es la esquiva. Queda escrito como decisión D7 |
| 11 | Las 12 habilidades | Sus objetos existen y son de la clase correcta o de todas; ningún nombre se repite en el juego |
| 12 | Teclas del tablero | Comparadas con `key()` en `src/main.ts`: coinciden |
| 13 | Referencias entre archivos, apartados y paradas | Revisión automática: sin enlaces rotos |

## Tercera revisión: cinco lecturas completas de la v6.2

| Lectura | Qué buscaba | Qué encontró y corrigió |
|---|---|---|
| 1. Contradicciones | Dos sitios que digan cosas distintas | El maestro prohibía leer `PEDIDOS_DEL_DUENO.md` y a la vez lo exigía. El círculo de práctica «sin peligro» hoy quita vida |
| 2. Orden de las fases | Algo que se use antes de existir | Las Fases 1B, 2 y 3 mandaban cosas a Ajustes, que no se crea hasta la 4. Regla «Por recolocar» y Ajustes asignado a la 4. «Ver controles» aparece en la 7 |
| 3. Contra el código | Cifras y teclas | La etiqueta de las puertas se vería solo 0,3 s. Las salas tienen una o dos puertas, no tres. J cambia de función en las salas. M no sirve en el prólogo |
| 4. Como jugador nuevo | El recorrido de principio a fin | En el camino a la Cripta no se decía si se descubren habilidades, ni que ahora sí se puede caer |
| 5. Como Claude Code | Qué haría si se corta o duda | Faltaba qué leer al retomar, dónde guardar el prompt y cuatro archivos de pruebas afectados |

## Cuarta revisión: diez en cadena, hasta la v6.3

Cada una partió del resultado de la anterior.

| # | Qué miró | Qué corrigió |
|---|---|---|
| 1 | Orden y dependencias | Cuatro fases no declaraban todas las fases que necesitan; la 14 no repetía lo que puede estropear |
| 2 | Si el motor puede hacerlo | Solo hay tres focos de luz: la tercera antorcha se habría apagado al alejarse. Añadidos el límite y la solución |
| 3 | Botones sin función | «Vender» en Equipo habría estado siempre apagado. Ahora vende en toda la aldea, al mismo precio |
| 4 | Partidas guardadas | Faltaba dónde anotar el primer premio de cada zona y los hallazgos ya vistos, y qué pasa al recargar |
| 5 | Pruebas existentes | 25 archivos encuentran los botones por marcas que un rediseño borraría. Regla para conservarlas |
| 6 | Lo escrito en las revisiones 1 a 5 | **Dos errores míos:** un nombre de función cambiado en la 3 y una cuenta de archivos en la 5 |
| 7 | Palabras con dos sentidos | Glosario de diez términos: zona, camino, mazmorra, menú, mandos, memoria… |
| 8 | Promesas sin comprobación | Trece casillas nuevas; entre otras, faltaban la visibilidad del héroe y la esquiva |
| 9 | Fidelidad a tus mensajes | Cuatro frases tuyas no estaban en la lista: pasa de 24 a 28 |
| 10 | Lo que una fase deja para otra | El cuervo del Bosque no lo colocaba nadie, y el mapa se habría roto entre las fases 9 y 11 |

Confirmado además: `main` y `fase-rpg-9` siguen en el commit `6029496`, así que los datos del prompt están vigentes.

**Sin comprobar:** la prueba completa de navegador (`npm run e2e`) no se ejecutó aquí; la fluidez no se midió, porque este equipo no tiene gráfica; nada se probó en un teléfono real.

## Dónde está cada cosa que pediste

| Pedido | Fase |
|---|---|
| Puertas sin carteles | 1B.1 |
| Salas oscuras de verdad y mejor premio | 1B.2 |
| Pasos y esquiva | 1B.3 |
| Mover el menú desplegable en combate | 1.1 |
| Botones de ataque más atractivos | 3 |
| Caminos distintos, grandes y con enemigos | 9 |
| Cofres que se abren y desaparecen | 12.1 |
| Animación de objetos clave | 12.2 |
| Aldea más grande | 10 |
| Mapa y minimapa con posición del héroe | 11 |
| Tutorial con pausa activa, PC y móvil o tableta | 7 |
| Botones de combate que se descubren | 6.2 |
| Habilidades ocultas en armas y equipo | 6.3 y 6.4 |
| Lista de habilidades descubiertas | 6.5, Códice de Memorias |
| Aprenderlas para siempre | 6.3 |
| Paso a paso y corregir antes de seguir | Maestro, apartados 2 a 4 |
| Pausa, inventario y demás menús | 2, 4, 5 y 8 |
| Top 100 | 0 |
| Capas visuales y paquetes de arte | 13 y 14 |

# Arquitectura · `fase-rpg-9`

## Cómo fluye el juego
```text
index.html → src/main.ts (Game)
  boot()   carga figuras 3D → crea Stage → muestra título
  menu()   jugar / continuar / idioma → create() si no hay personaje → prólogo
  frame()  cada fotograma:
           entrada → Room.step() → eventos → Stage.sync() → render → marcador
```

| Parte | Cómo funciona | Archivo |
|---|---|---|
| Entrada | Joystick táctil flotante o teclado. La sala recuerda 0,16 s una pulsación hecha durante un golpe | `src/ui/input.ts`, `press()` y `key()` en `src/main.ts` |
| Pantallas | No hay motor de escenas. `showPrologue()`, `showVillage()` y `go()` crean cada lugar. Las ventanas son HTML y pausan el juego | `src/main.ts`, `src/ui/ui.ts` |
| Estado | `Profile` = lo permanente. `RunState` = la expedición en curso, dentro de `Profile.run`. `Room` = la sala viva, no se guarda | `src/core/profile.ts`, `run.ts`, `room.ts` |
| Diario de prueba | Hasta 400 anotaciones en el dispositivo; no se envían | `src/ui/diary.ts` |
| Guardado | Texto JSON en el navegador. Se escribe al entrar en cada sala, al volver y al cambiar algo en la aldea | `src/ui/store.ts` |
| Carga de assets | 14 archivos `.glb` comprimidos (meshopt) por grupos: primero lo imprescindible, el resto mientras juegas | `src/view/assets.ts` |
| Render | Three.js con una cámara fija inclinada. Cada fotograma: reflejo o sombra (se turnan), escena en rango amplio, resplandor y color final | `src/view/stage.ts`, `mirror.ts`, `lens.ts` |
| Mundo | Aldea y salas se construyen por código | `src/view/places.ts` |

La sala no conoce los gráficos: deja **eventos** (`hit`, `hurt`, `die`, `pick`…) y `main.ts` los convierte en sonido, texto y efectos.

## Decisiones y por qué
| Decisión | Motivo | Coste |
|---|---|---|
| Reglas separadas del 3D | Se prueban en menos de un segundo y un jugador artificial mide la dificultad | Todo cambio visible pasa por un evento |
| Three.js sin motor completo | Peso bajo y una sola dependencia dentro del juego | Colisiones, menús y sonido son propios |
| Interfaz en HTML | Texto nítido, dos idiomas, accesible | Los rótulos se recolocan cada fotograma |
| Azar con semilla | La misma sala se reconstruye al recargar | El azar nuevo debe usar `Rng`, no `Math.random` |
| Un solo material físico para todo, en `surface()` | Piedra, madera, metal, tela y cuero sin texturas nuevas; pocos programas gráficos que preparar al abrir | Lo que cambia entre objetos va en variables. Cada variante nueva alarga la carga |
| Tres focos propios en vez de luces de la biblioteca | Cuestan menos en cada punto de la imagen | No dan sombra |
| Calidad que baja sola | Por debajo de 54 fps baja nitidez, reflejos, resplandor y sombras, por pasos; si no gana, lo devuelve todo | La imagen puede cambiar durante la partida |
| Sonido generado por código, salvo los pasos en el agua (`src/audio/agua.mp3`, CC0) | Casi sin archivos ni licencias | Suena sencillo |

## Qué archivo tocar
| Para cambiar | Archivo | Cuidado con |
|---|---|---|
| Clases, sexos, pelo, piel, ropa | `src/core/hero.ts` | Los índices se guardan en la partida: añade al final, no reordenes |
| Aspecto de los materiales y de cada zona | `KIND` y `FINISH` en `src/view/surface.ts` | No compartas un material entre una malla suelta y una repetida: se recalcula en cada fotograma |
| Color de cada zona | `GRADES` en `src/view/lens.ts` | Comprueba que los avisos rojos se siguen viendo |
| Viento, agua, haces y vecinos que andan | `src/view/alive.ts`, `surface.ts` | Los haces van por debajo de los avisos |
| Montaje del personaje | `src/view/assets.ts`, `dress()` en `src/view/stage.ts` | Usa el esqueleto KayKit |
| Pantalla de creación | `createPanel()` en `src/ui/ui.ts` | |
| Los seis números visibles y sus comparaciones | `src/core/sheet.ts` | Héroe y Equipo leen de ahí: no calcular en la pantalla |
| Silueta de clase y sexo | `BUILD`, `extras()` en `src/view/assets.ts` | Solo mueve la piel; no cambiar huesos |
| Reposo y carrera por clase y sexo | `GAIT`, `LIMB` en `src/view/assets.ts` | La postura se suma a la animación y se quita antes del siguiente fotograma |
| Retrato | `shot()` en `src/view/stage.ts` | Es una imagen guardada por aspecto, arma y armadura |
| Atributos, nivel y vida | `stats()` en `src/core/profile.ts`; `xpNeed()`, `MAIN` y frenos en `src/core/growth.ts` | Cambia toda la dificultad |
| Maestría y renombre | `NODES`, `FACTIONS` y `*Track()` en `src/core/growth.ts` | Usar siempre `eff()` o `soft()`: así nada se dispara |
| Pesadilla | `nightWeight()`, `MODS` y `weekZone()` en `src/core/night.ts` | Medir con `tests/subida.ts` |
| Contratos y marcas | `src/core/contracts.ts` | Los textos salen de `goalText()` |
| Habilidades: texto y espera | `SKILLS` en `src/core/hero.ts` | El daño está en `stepSkill()` de `src/core/room.ts` |
| Definitivas | `ULTS` en `src/core/talents.ts`; efecto en `startUlt()` y `stepUlt()` de `room.ts` | Se carga con `charge()` |
| Talentos y favores: texto | `TALENTS` en `src/core/talents.ts`, `BOONS` en `src/core/data.ts` | El efecto está en `room.ts` y `profile.ts`. Cambia los dos |
| Equipo | `BASES`, `LEGENDS`, `RARITY`, `STATS` en `src/core/data.ts` | No borres un `id`: las partidas que lo lleven puesto no se podrán abrir |
| Armadura visible | `outfit()` en `src/view/assets.ts` | Cada `id` de armadura tiene su caso; sin él solo cambia el color |
| Cascos y botas | `HELMS`, `BOOTS` y `FIT` en `src/view/wear.ts` | Cada `id` de casco o bota de `data.ts` necesita su figura, también las legendarias |
| Conjuntos | `SETS` en `src/core/data.ts`; efecto de 4 piezas en `room.ts` | `fullSet()` dice si está completo |
| Rutas de talentos | `ROUTES` y `MASTERY` en `src/core/talents.ts` | Un talento de cada ruta por escalón |
| Tienda y creación | `PRICE`, `stock()`, `COST` y `craft()` en `src/core/profile.ts`; pantallas en `src/ui/ui.ts` | Vender debe pagar siempre menos que comprar o crear: hay una prueba |
| Iconos de objetos | `src/view/relics.ts` | Se pintan una vez y de uno en uno. Una legendaria usa la figura de `from` |
| Peligro | `DANGER` en `src/core/run.ts` | Medir con `npm run equilibrio` antes y después |
| Aviso de «mejor» | `might()` en `src/core/sheet.ts` | Es una estimación |
| Ventanas | `dialog()` en `src/ui/ui.ts` | Una a la vez: las demás hacen cola. No responden a un toque empezado antes de abrirse |
| Botín y mejora | `makeItem()`, `upgradeCost()` en `src/core/profile.ts` | |
| Aldea | Posiciones y colisiones: `src/core/village.ts`. Aspecto: `village()` en `src/view/places.ts` | `tests/aldea.test.ts` comprueba que todo queda al alcance |
| Forma de las salas y semillas | `plan()`, `encode()` y `route()` en `src/core/dungeon.ts` | Si cambia lo que sale de una semilla, sube `GEN`: los códigos viejos se rechazan en vez de dar otra mazmorra. Pasa `tests/semillas.test.ts` |
| Orden de salas | `doors()` y `LAST` en `src/core/run.ts` | Los precios y textos dicen «seis salas» |
| Oleadas y obstáculos | `build()` en `src/core/room.ts` | |
| Enemigos: números | `ENEMIES`, `TRAITS` en `src/core/data.ts` | |
| Enemigos: conducta | `attack()` y `stepEnemy()` en `src/core/room.ts` | |
| Enemigos: aspecto | `LOOK` y `foeActor()` en `src/view/foes.ts` | Las piezas propias se comparten: no liberarlas |
| Enemigo nuevo | `EnemyKind`, `ENEMIES` y `TIPS` en `data.ts`; `NEWS` en `run.ts` si entra poco a poco | Medir con `npm run equilibrio` y dar un aviso claro |
| Jefes | `turn()`, `attack()` y `toll()` en `src/core/room.ts` | Usar `isBoss()`, nunca comparar con `'boss'` |
| Zonas | `ZONES`, `danger()` y `raise()` en `src/core/run.ts` | `place` es la zona de la sala. El peligro de las Minas es `flags.dangerMines` |
| Orden de las zonas y puertas | `ORDER` y `ZONES` en `run.ts`; `GATES` en `village.ts`; escena de apertura en `OPENS` de `main.ts` | `palaceKept` guarda el Palacio de partidas anteriores a la 0.9.0 |
| Zarzas, obelisco, pinchos y formas de sala nuevas | `src/core/wilds.ts` | Los obstáculos de `GROVES`, `COLUMNS` y `VAULTS` son también lo que se dibuja |
| Conducta de criaturas y jefes de Bosque y Ruinas | `src/core/beasts.ts` | `ram` en un aviso significa que el cuerpo embiste al cumplirse |
| Aspecto de esas criaturas | `SHAPES` y `update()` en `src/view/beast.ts` | No tienen esqueleto: la postura sale del estado en cada fotograma |
| Decorado de Bosque y Ruinas | `src/view/wild.ts` | Sin muros al sur: la cámara mira desde ahí |
| Misiones y marcador | `QUESTS` y `tracked()` en `quests.ts`; `aims()` y `guide()` en `main.ts` | Se cobran solas al volver o al construir |
| Remedios y pociones | `REMEDIES` en `profile.ts`; `carePanel()` en `ui.ts` | |
| Piedra de camino | `WAY` y `wayOpen()` en `run.ts` | Está en la sala 4; el atajo pide la torre |
| Agua y tarimas | `src/core/water.ts`; aspecto en `src/view/mine.ts` | Las tarimas de `MINE_ROOMS` y `BOSS_DECKS` son también lo que se dibuja |
| Losas del tributo | `src/core/toll.ts`; aspecto en `src/view/palace.ts` | En la sala son `tax`; el cobro está en `stepToll()` de `room.ts` |
| Rey | `decree()` en `src/core/room.ts` | Sus losas las enciende él; en la última fase, también solas |
| Finales | `ENDINGS` en `story.ts`; `finale()` en `src/main.ts` | `flags.ending` es el último elegido; `endBreak` y `endCrown`, los vistos |
| Encargos sin fin | `bounty()` en `quests.ts` | La lista `KINDS` se guarda por posición: añadir solo al final |
| Capataz | `command()` y `smash()` en `src/core/room.ts` | Descansa mientras cruza la ola |
| Mapa | `src/ui/map.ts` | Los rótulos se prueban a 320×568 |
| Piezas propias (casco, vagoneta, armas) | `src/view/tools.ts` | Su nombre empieza por `~` |
| Reglas de peligro | `RULES` en `src/core/run.ts`; efecto en `build()`, `step()` y `kill()` de `room.ts` | Cambia los dos |
| Peso y bolsas | `WEIGHT`, `BAGS` y `FALLEN` en `src/core/bags.ts`; ruido en `loud()` de `room.ts` | Medir con `npm run equilibrio`: un 8 % más de golpe sube mucho las victorias |
| Música | Notas en `src/audio/score.ts`; instrumentos en `synth.ts`; capas en `band.ts` | `tests/audio.test.ts` avisa si un compás no cuadra |
| Efectos y ambiente | `src/audio/sfx.ts` y `ambience.ts`; volúmenes en `src/ui/audio.ts` | `__vhSound.record()` graba sin altavoz para medir |
| Anuncios opcionales | Reglas en `src/core/ads.ts`, proveedor en `src/ads/provider.ts`, pantallas en `src/ui/ads.ts` | [Guía](ANUNCIOS.md) |
| Cuentas y nube | Decisión: `src/core/sync.ts`. Unión: `src/cloud/account.ts`. Firebase: `src/cloud/firebase.ts`. Pantallas: `src/ui/account.ts`. Reglas: `firestore.rules` | [Guía](CUENTAS.md) |
| Guardar, copiar y recuperar | `src/ui/store.ts` guarda; `src/core/transfer.ts` hace el código; `src/ui/saves.ts`, las pantallas | Claves y copias: sección 7 de [AUDITORIA](../AUDITORIA.md) |
| Material de tienda | `tienda/`; el icono del juego sale de `public/icono.svg` | [Guía](../tienda/LEEME.md) |
| Hora, tiempo y luz | Qué toca: `src/core/sky.ts`. Cómo se ve: `src/view/climate.ts` | Para fijarlo en una prueba: `stage.forced = { hour, weather }` y volver a entrar |
| Animales | `src/view/fauna.ts` | Solo miran las reglas, nunca las cambian |
| Día, precios y frases de la aldea | `src/core/today.ts`; rutinas en `HOURS` de `src/core/village.ts` | `tests/peso.test.ts` comprueba que nadie atraviesa paredes |
| Aspectos | `src/core/looks.ts` y `CLOTHS` en `hero.ts` | Añadir siempre al final: la partida guarda el número |
| Precios | `BUILD` en `profile.ts`; mercader y altar en `using()` de `src/main.ts` | El precio del mercader está escrito dos veces |
| Historia | `src/core/story.ts`, `quests.ts` | Siempre pareja `[español, inglés]` |
| Balance | Cambiar números y ejecutar `npm run equilibrio` y `npm run equilibrio:armas` | Comparar con la tabla de [DATOS.md](DATOS.md) |

## Reglas para no romper nada
1. Tras cada cambio: `npm run build`, `npm test`, `npm run e2e`.
2. Un campo nuevo en `Profile` necesita valor inicial en `newProfile()`; `readProfile()` lo completa en partidas antiguas.
3. `docs/` mezcla el juego compilado con estos documentos. **No borrar la carpeta entera.** Para republicar: vaciar solo `docs/assets/` y `docs/modelos/`, y copiar encima el contenido de `dist/`. `docs/v1/` es la primera muestra: no tocar.
4. La web se sirve desde la carpeta `docs/` de la rama oficial, `fase-rpg-9`. **Subir un cambio de `docs/` a esta rama cambia el juego en línea.** Para probar antes, compila en una carpeta nueva `docs/rpgN/`. Las versiones anteriores están en `docs/rpg1/` a `docs/rpg9/`: no borrarlas.
5. No cambiar el nombre `valdehondo.partida` ni escribir en él desde otra versión: así se perdían partidas.
6. En las carpetas `/rpg1/` a `/rpg9/` el juego usa `valdehondo.rpgN.partida`, con su número. En la raíz, el mismo código usa `valdehondo.partida`.

# Arquitectura · `muestra-v1`

## Cómo fluye el juego
```text
index.html → src/main.ts (Game)
  boot()   carga figuras 3D → crea Stage → muestra título
  menu()   jugar / continuar / idioma
  frame()  cada fotograma:
           entrada → Room.step() → eventos → Stage.sync() → render → marcador
```

| Parte | Cómo funciona | Archivo |
|---|---|---|
| Entrada | Joystick táctil flotante o teclado. Los botones quedan pedidos 140 ms y luego se olvidan | `src/ui/input.ts`, `press()` y `key()` en `src/main.ts` |
| Pantallas | No hay motor de escenas. `showVillage()` crea la aldea, `go()` crea una sala. Las ventanas son HTML y pausan el juego | `src/main.ts`, `src/ui/ui.ts` |
| Estado | `Profile` = lo permanente. `RunState` = la expedición en curso, dentro de `Profile.run`. `Room` = la sala viva, no se guarda | `src/core/profile.ts`, `run.ts`, `room.ts` |
| Guardado | Texto JSON en el navegador. Se escribe al entrar en cada sala, al volver y al cambiar algo en la aldea | `src/ui/store.ts` |
| Carga de assets | 13 archivos `.glb` a la vez, antes del título. Las piezas se fusionan para dibujar menos | `src/view/assets.ts` |
| Render | Three.js con una cámara fija inclinada, sol con sombra, una luz junto al héroe y dos antorchas | `src/view/stage.ts` |
| Mundo | Aldea y salas se construyen por código | `src/view/places.ts` |

La sala no conoce los gráficos: deja **eventos** (`hit`, `hurt`, `die`, `pick`…) y `main.ts` los convierte en sonido, texto y efectos.

## Decisiones y por qué
| Decisión | Motivo | Coste |
|---|---|---|
| Reglas separadas del 3D | Se prueban en menos de un segundo y un jugador artificial mide la dificultad | Todo cambio visible pasa por un evento |
| Three.js sin motor completo | Peso bajo y una sola dependencia dentro del juego | Colisiones, menús y sonido son propios |
| Interfaz en HTML | Texto nítido, dos idiomas, accesible | Los rótulos se recolocan cada fotograma |
| Azar con semilla | La misma sala se reconstruye al recargar | El azar nuevo debe usar `Rng`, no `Math.random` |
| Materiales sencillos (Lambert) | Fluidez en móviles modestos | Sin metal ni reflejos |
| Calidad que baja sola | Por debajo de 48 fps reduce nitidez y después sombras | La imagen puede cambiar durante la partida |
| Sonido generado por código | Cero archivos y cero licencias | Suena sencillo |

## Qué archivo tocar
| Para cambiar | Archivo | Cuidado con |
|---|---|---|
| Aspecto del héroe | `CAST.hero` y `gear()` en `src/view/stage.ts` | Usa el esqueleto KayKit y sus animaciones |
| Atributos, nivel y vida | `stats()`, `xpNeed()` en `src/core/profile.ts` | Cambia toda la dificultad |
| Habilidad (giro) | `stepHero()` en `src/core/room.ts`: espera 6 s, daño ×1,9, alcance 3,1 | Está escrita en el código, no en una tabla. El marcador repite el 6 en `src/ui/ui.ts` |
| Animación del giro | `sync()` y `event()` en `src/view/stage.ts` | |
| Talentos y favores: texto | `TALENTS`, `BOONS` en `src/core/data.ts` | El efecto está en `room.ts` y `profile.ts`. Cambia los dos |
| Equipo | `BASES`, `LEGENDS`, `RARITY`, `STATS` en `src/core/data.ts` | No borres un `id`: las partidas que lo tengan se reinician |
| Botín y mejora | `makeItem()`, `upgradeCost()` en `src/core/profile.ts` | |
| Aldea | `SPOTS`, `PEOPLE`, `river()`, `village()` en `src/view/places.ts` | Colisiones aparte, en `villageRules()` |
| Orden de salas | `doors()` y `LAST` en `src/core/run.ts` | Los precios y textos dicen «seis salas» |
| Oleadas y obstáculos | `build()` en `src/core/room.ts` | |
| Enemigos: números | `ENEMIES`, `TRAITS` en `src/core/data.ts` | |
| Enemigos: conducta | `attack()` y `stepEnemy()` en `src/core/room.ts` | |
| Enemigos: aspecto | `LOOK` en `src/view/stage.ts` | |
| Precios | `BUILD` en `profile.ts`; mercader y altar en `using()` de `src/main.ts` | El precio del mercader está escrito dos veces |
| Historia | `src/core/story.ts`, `quests.ts` | Siempre pareja `[español, inglés]` |
| Balance | Cambiar números y ejecutar `npm run equilibrio` | Comparar con la tabla de [DATOS.md](DATOS.md) |

## Reglas para no romper nada
1. Tras cada cambio: `npm run build`, `npm test`, `npm run e2e`.
2. Un campo nuevo en `Profile` necesita valor inicial en `newProfile()`; `readProfile()` lo completa en partidas antiguas.
3. `docs/` mezcla el juego compilado con estos documentos. **No borrar la carpeta entera.** Para republicar: vaciar solo `docs/assets/` y `docs/modelos/`, y copiar encima el contenido de `dist/`.
4. La web se sirve desde la rama `fase-4-definitiva`; `/v1/` es una copia de `docs/` de esta rama. Subir aquí no cambia el juego en línea.

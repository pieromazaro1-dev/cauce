# Árbol del repositorio

| Rama | Commit de partida | Fecha |
|---|---|---|
| `fase-rpg-9` | `b008493` | 2026-12-30 |

Un archivo no puede contener el código de su propio commit: se anota el inmediatamente anterior.

## Punto de entrada
| Para | Archivo |
|---|---|
| El juego (código) | `index.html` → **`src/main.ts`** (última línea: `game.boot()`) |
| El juego compilado | `docs/index.html` |

## Dónde está cada sistema
| Sistema | Ruta |
|---|---|
| Personaje | `src/core/hero.ts`, `src/view/assets.ts`, `src/view/stage.ts` |
| Clases | `src/core/hero.ts` (`CLASSES`) |
| Género | `src/core/hero.ts` (`Sex`, `STYLES`) |
| Personalización | `src/core/hero.ts`; pantalla `createPanel()` en `src/ui/ui.ts` |
| Habilidades | `src/core/hero.ts` (`SKILLS`); efecto en `src/core/room.ts` |
| Definitivas y talentos | `src/core/talents.ts`; efecto en `src/core/room.ts`. Pasivas: `PASSIVES` en `src/core/hero.ts` |
| Tienda y creación | `stock()` y `craft()` en `src/core/profile.ts`; `shopPanel()` en `src/ui/ui.ts` |
| Cascos, botas y conjuntos | `src/view/wear.ts`; `SETS` en `src/core/data.ts` |
| Favores | `src/core/data.ts` |
| Equipo | `src/core/data.ts`, `src/core/profile.ts` |
| Inventario | `src/core/profile.ts` (`bag`), pantalla en `src/ui/ui.ts` |
| Mapa | `src/ui/map.ts` (pantalla por anillos), `src/view/places.ts` (aldea) |
| Niveles | `src/core/run.ts`, `src/core/room.ts`, `src/core/water.ts`, `src/core/toll.ts`: las tres zonas |
| Enemigos | `src/core/data.ts`, `src/core/room.ts` |
| Jefes | `src/core/room.ts`: Tesorero, Campanera, Capataz y Rey |
| Guardado | `src/ui/store.ts`; esquema en `src/core/profile.ts` |
| Sonido y música | `src/ui/audio.ts` |
| UI | `src/ui/ui.ts`, `src/ui/ui.css` |
| Monetización | **NO IMPLEMENTADO** |
| Localización ES/EN | `src/ui/store.ts` (`tx`); textos junto a cada dato, en `story.ts`, `ui.ts` y `main.ts` |
| Analítica | **NO IMPLEMENTADO**. Diario de prueba solo local: `src/ui/diary.ts` |

## Qué contiene cada carpeta
| Carpeta | Contiene |
|---|---|
| `.github/workflows/` | Comprobación automática |
| `src/` | Código del juego |
| `src/core/` | Reglas y datos, sin gráficos |
| `src/view/` | Todo lo que se dibuja en 3D |
| `src/ui/` | Menús, controles, sonido y guardado |
| `public/` | Archivos que se copian tal cual al juego |
| `public/modelos/` | Figuras 3D y animaciones (KayKit, CC0) |
| `docs/` | Juego compilado y documentos |
| `docs/assets/` | Código y estilos compilados |
| `docs/modelos/` | Copia de `public/modelos/` |
| `docs/v1/` | Primera muestra, compilada |
| `docs/rpg1/` a `docs/rpg9/` | Versiones anteriores compiladas, con su propia partida. No se listan abajo |
| `docs/capturas/` | Capturas de la auditoría |
| `muestra/` | Capturas y vídeo de la primera entrega |
| `tests/` | Pruebas de reglas y jugador artificial |
| `e2e/` | Pruebas en navegador |
| `tools/` | Utilidades de desarrollo |

## Árbol completo (480 archivos)
```text
cauce/
├── .github/
│   └── workflows/
│       ├── android.yml                      Fabrica y prueba la app en GitHub
│       └── ci.yml                           Build y tests en cada subida
├── android/                                 Proyecto de Android que fabrica la app
│   ├── app/                                 La app: permisos, versión, iconos
│   │   ├── src/
│   │   │   ├── androidTest/
│   │   │   │   └── java/
│   │   │   │       └── com/
│   │   │   │           └── getcapacitor/
│   │   │   │               └── myapp/
│   │   │   │                   └── ExampleInstrumentedTest.java
│   │   │   ├── main/
│   │   │   │   ├── java/
│   │   │   │   │   └── com/
│   │   │   │   │       └── valdehondo/
│   │   │   │   │           └── juego/
│   │   │   │   │               └── MainActivity.java
│   │   │   │   ├── res/
│   │   │   │   │   ├── drawable/
│   │   │   │   │   │   ├── ic_launcher_background.xml
│   │   │   │   │   │   └── splash.png
│   │   │   │   │   ├── drawable-land-hdpi/
│   │   │   │   │   │   └── splash.png
│   │   │   │   │   ├── drawable-land-mdpi/
│   │   │   │   │   │   └── splash.png
│   │   │   │   │   ├── drawable-land-xhdpi/
│   │   │   │   │   │   └── splash.png
│   │   │   │   │   ├── drawable-land-xxhdpi/
│   │   │   │   │   │   └── splash.png
│   │   │   │   │   ├── drawable-land-xxxhdpi/
│   │   │   │   │   │   └── splash.png
│   │   │   │   │   ├── drawable-port-hdpi/
│   │   │   │   │   │   └── splash.png
│   │   │   │   │   ├── drawable-port-mdpi/
│   │   │   │   │   │   └── splash.png
│   │   │   │   │   ├── drawable-port-xhdpi/
│   │   │   │   │   │   └── splash.png
│   │   │   │   │   ├── drawable-port-xxhdpi/
│   │   │   │   │   │   └── splash.png
│   │   │   │   │   ├── drawable-port-xxxhdpi/
│   │   │   │   │   │   └── splash.png
│   │   │   │   │   ├── drawable-v24/
│   │   │   │   │   │   └── ic_launcher_foreground.xml
│   │   │   │   │   ├── layout/
│   │   │   │   │   │   └── activity_main.xml
│   │   │   │   │   ├── mipmap-anydpi-v26/
│   │   │   │   │   │   ├── ic_launcher_round.xml
│   │   │   │   │   │   └── ic_launcher.xml
│   │   │   │   │   ├── mipmap-hdpi/
│   │   │   │   │   │   ├── ic_launcher_foreground.png
│   │   │   │   │   │   ├── ic_launcher_round.png
│   │   │   │   │   │   └── ic_launcher.png
│   │   │   │   │   ├── mipmap-mdpi/
│   │   │   │   │   │   ├── ic_launcher_foreground.png
│   │   │   │   │   │   ├── ic_launcher_round.png
│   │   │   │   │   │   └── ic_launcher.png
│   │   │   │   │   ├── mipmap-xhdpi/
│   │   │   │   │   │   ├── ic_launcher_foreground.png
│   │   │   │   │   │   ├── ic_launcher_round.png
│   │   │   │   │   │   └── ic_launcher.png
│   │   │   │   │   ├── mipmap-xxhdpi/
│   │   │   │   │   │   ├── ic_launcher_foreground.png
│   │   │   │   │   │   ├── ic_launcher_round.png
│   │   │   │   │   │   └── ic_launcher.png
│   │   │   │   │   ├── mipmap-xxxhdpi/
│   │   │   │   │   │   ├── ic_launcher_foreground.png
│   │   │   │   │   │   ├── ic_launcher_round.png
│   │   │   │   │   │   └── ic_launcher.png
│   │   │   │   │   ├── values/
│   │   │   │   │   │   ├── ic_launcher_background.xml
│   │   │   │   │   │   ├── strings.xml
│   │   │   │   │   │   └── styles.xml
│   │   │   │   │   └── xml/
│   │   │   │   │       └── file_paths.xml
│   │   │   │   └── AndroidManifest.xml
│   │   │   └── test/
│   │   │       └── java/
│   │   │           └── com/
│   │   │               └── getcapacitor/
│   │   │                   └── myapp/
│   │   │                       └── ExampleUnitTest.java
│   │   ├── .gitignore
│   │   ├── build.gradle
│   │   ├── capacitor.build.gradle
│   │   └── proguard-rules.pro
│   ├── gradle/
│   │   └── wrapper/
│   │       ├── gradle-wrapper.jar
│   │       └── gradle-wrapper.properties
│   ├── .gitignore
│   ├── build.gradle
│   ├── capacitor.settings.gradle
│   ├── gradle.properties
│   ├── gradlew
│   ├── gradlew.bat
│   ├── settings.gradle
│   └── variables.gradle
├── docs/
│   ├── assets/
│   │   ├── firebase-B1vWUHSi.js
│   │   ├── firebase-FMv3Y0Ni.js
│   │   ├── iconos-BOd42zng.woff
│   │   ├── iconos-DLlChjaZ.woff
│   │   ├── index-4_OlT-Ca.css
│   │   ├── index-BGxkqq2m.js
│   │   ├── index-C1RwAEDp.js
│   │   ├── index-UiztNHk8.css
│   │   ├── native-8fip_qV3.js
│   │   ├── native-CBaMGU_b.js
│   │   ├── web-B9SFqdRR.js
│   │   ├── web-BIx62Ze_.js
│   │   ├── web-ESCHYMDP.js
│   │   ├── web-MkO7xWn8.js
│   │   ├── web-NLLq-dTx.js
│   │   └── web-ok5GMgZH.js
│   ├── audio/
│   │   ├── ambiente.mp3
│   │   ├── boss.mp3
│   │   ├── crypt.mp3
│   │   ├── efectos.mp3
│   │   ├── forest.mp3
│   │   ├── mezcla-combate.mp3
│   │   ├── mines.mp3
│   │   ├── palace.mp3
│   │   ├── ruins.mp3
│   │   ├── title.mp3
│   │   ├── victory.mp3
│   │   └── village.mp3
│   ├── capturas/
│   │   ├── 01-creacion-personaje.png
│   │   ├── 02-guerrero-masculino.png
│   │   ├── 03-guerrero-femenino.png
│   │   ├── 04-mago-masculino.png
│   │   ├── 05-mago-femenino.png
│   │   ├── 06-cazador-masculino.png
│   │   ├── 07-cazador-femenino.png
│   │   ├── 08-habilidades.png
│   │   ├── 09-equipo.png
│   │   ├── 10-mapa.png
│   │   ├── 100-sucesos-y-semilla.jpg
│   │   ├── 101-dano-y-maestria.jpg
│   │   ├── 102-contratos-y-renombre.jpg
│   │   ├── 103-pesadilla.jpg
│   │   ├── 104-aldea-y-coleccion.jpg
│   │   ├── 105-peso-y-bolsas.jpg
│   │   ├── 106-m5-movimiento.jpg
│   │   ├── 107-m5-suelo-mojado.jpg
│   │   ├── 108-m5-reflejos.jpg
│   │   ├── 109-m5-luces-por-hora.jpg
│   │   ├── 11-combate.png
│   │   ├── 110-m5-niebla.jpg
│   │   ├── 111-m5-color.jpg
│   │   ├── 112-m5-profundidad.jpg
│   │   ├── 113-m5-efectos.jpg
│   │   ├── 114-m5-clima.jpg
│   │   ├── 115-m5-diez-segundos.mp4
│   │   ├── 116-m6-volumen-y-espectro.jpg
│   │   ├── 117-m7-flujo-anuncio.jpg
│   │   ├── 118-m7-apaisado.jpg
│   │   ├── 119-m8-tienda.jpg
│   │   ├── 12-zona-o-nivel.png
│   │   ├── 120-m8-arreglos.jpg
│   │   ├── 121-mis-partidas.jpg
│   │   ├── 122-cuenta.jpg
│   │   ├── 123-pozo-y-obras.jpg
│   │   ├── 124-iconos-propios.jpg
│   │   ├── 125-musica-combate.jpg
│   │   ├── 126-app-android.jpg
│   │   ├── 127-texto-y-rayas.jpg
│   │   ├── 128-iconos-propios.jpg
│   │   ├── 13-movil-vertical.png
│   │   ├── 14-movil-horizontal.png
│   │   ├── 15-jefe-atajo-de-prueba.png
│   │   ├── 16-regreso.png
│   │   ├── 17-guardado.png
│   │   ├── 18-ajustes.png
│   │   ├── 19-ingles.png
│   │   ├── 21-rio-y-playa.png
│   │   ├── 22-heroe-antes-despues.png
│   │   ├── 23-siluetas.png
│   │   ├── 24-forja-apaisado.png
│   │   ├── 24-forja-movil.png
│   │   ├── 25-legendaria-apaisado.png
│   │   ├── 25-legendaria-movil.png
│   │   ├── 26-peligro-apaisado.png
│   │   ├── 26-peligro-movil.png
│   │   ├── 27-cripta-apaisado.png
│   │   ├── 27-cripta-movil.png
│   │   ├── 28-armaduras.png
│   │   ├── 29-enemigos-nuevos.png
│   │   ├── 30-campanera-movil.png
│   │   ├── 31-jefe-apaisado.png
│   │   ├── 32-bestiario-movil.png
│   │   ├── 33-peligro-reglas-movil.png
│   │   ├── 34-mapa-movil.png
│   │   ├── 35-minas-agua-movil.png
│   │   ├── 36-enemigos-minas-apaisado.png
│   │   ├── 37-capataz-apaisado.png
│   │   ├── 38-verja-apaisado.png
│   │   ├── 39-losas-movil.png
│   │   ├── 40-palacio-enemigos-movil.png
│   │   ├── 41-rey-movil.png
│   │   ├── 42-eleccion-final-movil.png
│   │   ├── 43-aldea-tras-final.png
│   │   ├── 44-encargos-movil.png
│   │   ├── 45-mapa-tres-zonas-movil.png
│   │   ├── 46-puesto-olmo-movil.png
│   │   ├── 47-tienda-comprar-movil.png
│   │   ├── 48-crear-equipo-movil.png
│   │   ├── 49-equipo-conjunto-movil.png
│   │   ├── 50-habilidades-movil.png
│   │   ├── 51-rutas-talentos-movil.png
│   │   ├── 52-tres-habilidades-apaisado.png
│   │   ├── 53-tres-habilidades-320.png
│   │   ├── 54-seis-conjuntos.png
│   │   ├── 55-aldea-por-reconstruir-movil.png
│   │   ├── 56-aldea-reconstruida-movil.png
│   │   ├── 57-mapa-cinco-zonas-movil.png
│   │   ├── 58-misiones-movil.png
│   │   ├── 59-botica-agata-movil.png
│   │   ├── 60-cripta-pinchos-movil.png
│   │   ├── 61-bosque-movil.png
│   │   ├── 62-madre-zarza-apaisado.png
│   │   ├── 63-ruinas-obelisco-movil.png
│   │   ├── 64-archivista-apaisado.png
│   │   ├── 65-iria-piedra-de-camino-movil.png
│   │   ├── 66-criaturas-nuevas.png
│   │   ├── 67-palacio-movil.png
│   │   ├── 68-auditoria-1-movimiento.jpg
│   │   ├── 69-auditoria-2-materiales.jpg
│   │   ├── 70-auditoria-3-reflejos.jpg
│   │   ├── 71-auditoria-4-luces.jpg
│   │   ├── 72-auditoria-5-aire.jpg
│   │   ├── 73-auditoria-6-color.jpg
│   │   ├── 74-capa1-movimiento.jpg
│   │   ├── 75-capa1-mapa-de-movimiento.jpg
│   │   ├── 76-capa2-materiales.jpg
│   │   ├── 77-capa3-reflejos.jpg
│   │   ├── 78-capa4-luces.jpg
│   │   ├── 79-capa5-volumen.jpg
│   │   ├── 80-capa6-color.jpg
│   │   ├── 81-las-seis-zonas-10s.mp4
│   │   ├── 82-final-titulo.jpg
│   │   ├── 83-final-creacion.jpg
│   │   ├── 84-final-aldea.jpg
│   │   ├── 85-final-rio.jpg
│   │   ├── 86-final-cripta.jpg
│   │   ├── 87-final-bosque.jpg
│   │   ├── 88-final-ruinas.jpg
│   │   ├── 89-final-minas.jpg
│   │   ├── 90-final-palacio-jefe.jpg
│   │   ├── 91-final-apaisado-jefa.jpg
│   │   ├── 92-final-equipo.jpg
│   │   ├── 93-final-mapa.jpg
│   │   ├── 94-intro-cinematica.jpg
│   │   ├── 95-prologo.jpg
│   │   ├── 96-diario.jpg
│   │   ├── 97-jefe-habla-y-aldea.jpg
│   │   ├── 98-rio-antes-despues.jpg
│   │   └── 99-tres-semillas.jpg
│   ├── docs/modelos/
│   │   ├── aldea.glb
│   │   ├── animaciones.glb
│   │   ├── armas.glb
│   │   ├── Barbarian.glb
│   │   ├── Knight.glb
│   │   ├── LICENCIAS.txt
│   │   ├── Mage.glb
│   │   ├── mazmorra.glb
│   │   ├── minas.glb
│   │   ├── Rogue_Hooded.glb
│   │   ├── Rogue.glb
│   │   ├── Skeleton_Mage.glb
│   │   ├── Skeleton_Minion.glb
│   │   ├── Skeleton_Rogue.glb
│   │   └── Skeleton_Warrior.glb
│   ├── v1/
│   │   ├── assets/
│   │   │   ├── index-DAeYZjho.css
│   │   │   └── index-fJn7fZwd.js
│   │   ├── docs/v1/modelos/
│   │   │   ├── aldea.glb
│   │   │   ├── animaciones.glb
│   │   │   ├── armas.glb
│   │   │   ├── Barbarian.glb
│   │   │   ├── Knight.glb
│   │   │   ├── LICENCIAS.txt
│   │   │   ├── Mage.glb
│   │   │   ├── mazmorra.glb
│   │   │   ├── Rogue_Hooded.glb
│   │   │   ├── Rogue.glb
│   │   │   ├── Skeleton_Mage.glb
│   │   │   ├── Skeleton_Minion.glb
│   │   │   ├── Skeleton_Rogue.glb
│   │   │   └── Skeleton_Warrior.glb
│   │   ├── index.html
│   │   └── LICENCIAS-TERCEROS.txt
│   ├── .nojekyll                            GitHub sirve los archivos tal cual
│   ├── ANDROID.md                           Instalar, fabricar y publicar la app
│   ├── ANUNCIOS.md                          Reglas de los anuncios y cómo conectar uno real
│   ├── ARQUITECTURA.md                      Cómo funciona y qué tocar
│   ├── CUENTAS.md                           Cómo funcionan las cuentas
│   ├── DATOS.md                             Números del juego
│   ├── icono-180.png
│   ├── icono.svg
│   ├── index.html                           ★ ENTRADA del juego compilado
│   ├── LICENCIAS-TERCEROS.txt
│   └── privacidad.html
├── e2e/
│   ├── accesible.spec.ts                    Texto grande y avisos con rayas
│   ├── anuncios.spec.ts                     Flujo de anuncios en navegador
│   ├── app.spec.ts                          Atrás, documentos y que la web no cargue la app
│   ├── audio.spec.ts                        Música por zona, volúmenes y silencio en navegador
│   ├── cielo.spec.ts                        Hora, tiempo y capa en navegador
│   ├── guardado.spec.ts                     Recuperar, pasar y proteger partidas en navegador
│   ├── historia.spec.ts                     Intro, diario, hojas y jefes en navegador
│   ├── juego.spec.ts                        Recorridos en navegador
│   ├── nube.spec.ts                         Cuentas en navegador con nube simulada
│   ├── obras.spec.ts                        El pozo en navegador e iconos propios
│   ├── peso.spec.ts                         Colección, bolsas y primera caída en navegador
│   ├── progreso.spec.ts                     Daño, maestría, Pesadilla y contratos en navegador
│   ├── rendimiento.perf.ts                  Fluidez con 12 enemigos
│   ├── safari.webkit.ts                     Recorrido en motor de Safari
│   ├── semillas.spec.ts                     Semilla compartida, sucesos y vado del río en navegador
│   └── zonas.spec.ts                        Zonas nuevas en navegador
├── herramientas/
│   ├── iconos.py                            Fabrica la fuente de iconos
│   └── probar-apk.mjs                       Prueba el APK en un teléfono o emulador
├── muestra/
│   ├── 1-titulo.png
│   ├── 2-aldea.png
│   ├── 3-conversacion.png
│   ├── 4-heroe.png
│   ├── 5-equipo.png
│   ├── 6-combate.png
│   ├── 7-favores.png
│   ├── clases.mp4                           Vídeo de las clases
│   ├── combate-a.png
│   ├── combate-b.png
│   ├── combate-c.png
│   ├── comparacion-modelos.png
│   ├── definitivas-y-talentos.png
│   ├── gameplay.mp4                         Vídeo de 44 s
│   ├── personaje-a.png
│   ├── personaje-b.png
│   └── personaje-c.png
├── public/
│   ├── public/modelos/
│   │   ├── aldea.glb                        Piezas de la aldea
│   │   ├── animaciones.glb                  Animaciones
│   │   ├── armas.glb                        Armas
│   │   ├── Barbarian.glb                    Tomo, vecino
│   │   ├── Knight.glb                       Héroe
│   │   ├── LICENCIAS.txt                    Licencia CC0
│   │   ├── Mage.glb                         Ágata, vecina
│   │   ├── mazmorra.glb                     Piezas de la cripta
│   │   ├── minas.glb                        Piezas de las Minas
│   │   ├── Rogue_Hooded.glb                 El Cobrador
│   │   ├── Rogue.glb                        Brasa, vecina
│   │   ├── Skeleton_Mage.glb                Hechicero
│   │   ├── Skeleton_Minion.glb              Peón
│   │   ├── Skeleton_Rogue.glb               Acechador
│   │   └── Skeleton_Warrior.glb             Guardia y jefe
│   ├── icono-180.png                        Icono para la pantalla de inicio del iPhone
│   ├── icono.svg                            Icono de la pestaña
│   ├── LICENCIAS-TERCEROS.txt               Avisos de licencia
│   └── privacidad.html                      Privacidad y borrado de cuenta, ES/EN
├── src/
│   ├── ads/                                 Paso único hacia un proveedor de anuncios
│   │   └── provider.ts                      Enchufe para un proveedor de anuncios
│   ├── audio/
│   │   ├── ambience.ts                      Agua, fuego, viento, lluvia y animales
│   │   ├── band.ts                          Toca una pieza por capas
│   │   ├── score.ts                         Partituras originales, nota a nota
│   │   ├── sfx.ts                           Efectos de sonido
│   │   └── synth.ts                         Instrumentos y ruidos por código
│   ├── cloud/                               Cuentas y partida en la nube
│   │   ├── account.ts                       Une la partida del aparato y la de la cuenta
│   │   ├── cloud.ts                         Lo que el juego pide a una cuenta
│   │   ├── config.ts                        Datos públicos del proyecto de Firebase
│   │   └── firebase.ts                      Cuentas y guardado en Firebase
│   ├── core/
│   │   ├── ads.ts                           Reglas de los anuncios opcionales
│   │   ├── bags.ts                          Peso por tramos y bolsas que esperan en su sala
│   │   ├── beasts.ts                        Conducta de criaturas y jefes de Bosque y Ruinas
│   │   ├── contracts.ts                     Contratos diarios y semanales, y marcas
│   │   ├── data.ts                          Equipo, enemigos, favores, talentos
│   │   ├── dungeon.ts                       Salas por semilla, códigos para compartir y camino de cada expedición
│   │   ├── growth.ts                        Curvas sin techo, atributo por clase, maestría y renombre
│   │   ├── hero.ts                          Clases, aspecto y habilidades
│   │   ├── lesson.ts                        Pasos del prólogo
│   │   ├── looks.ts                         Aspectos por logros
│   │   ├── lore.ts                          Capítulos, misterios, hojas sueltas, historia de objetos y frases de jefes
│   │   ├── night.ts                         Pesadilla: pisos, reglas y jefe de la semana
│   │   ├── profile.ts                       Partida, nivel, botín, forja
│   │   ├── quests.ts                        Encargos
│   │   ├── rng.ts                           Azar repetible
│   │   ├── room.ts                          Combate y reglas de sala
│   │   ├── run.ts                           Expedición y puertas
│   │   ├── sheet.ts                         Los seis números del héroe y sus comparaciones
│   │   ├── sky.ts                           Qué tiempo hace en cada lugar y rato
│   │   ├── story.ts                         Diálogos
│   │   ├── sync.ts                          Decide qué partida sigue
│   │   ├── talents.ts                       Definitivas y talentos
│   │   ├── today.ts                         Precios del día, hora y comentarios de la última bajada
│   │   ├── toll.ts                          Losas del tributo del Palacio
│   │   ├── transfer.ts                      Código para pasar la partida
│   │   ├── village.ts                       Posiciones y colisiones de la aldea
│   │   ├── water.ts                         Agua que sube y formas de sala de las Minas
│   │   ├── wilds.ts                         Zarzas, obelisco, pinchos y formas de sala nuevas
│   │   └── works.ts                         Obras de adorno y monedas devueltas
│   ├── ui/
│   │   ├── fuente/
│   │   │   └── iconos.woff                  Fuente de iconos propia
│   │   ├── account.ts                       Pantallas de la cuenta
│   │   ├── ads.ts                           Pantallas y anuncio simulado
│   │   ├── audio.ts                         Sonido y música
│   │   ├── card.ts                          Tarjeta de héroe
│   │   ├── device.ts                        Diferencias entre web y app; botón Atrás
│   │   ├── diary.ts                         Diario de prueba local
│   │   ├── input.ts                         Joystick y teclado
│   │   ├── map.ts                           Mapa por anillos
│   │   ├── native.ts                        Funciones propias de Android; la web no lo carga
│   │   ├── saves.ts                         Pantallas de «Mis partidas»
│   │   ├── store.ts                         Guardado y ajustes
│   │   ├── ui.css                           Estilos
│   │   └── ui.ts                            Menús y marcador
│   ├── view/
│   │   ├── alive.ts                         Agua, partículas, aves, vecinos que andan y haces de luz
│   │   ├── assets.ts                        Carga de figuras
│   │   ├── beast.ts                         Criaturas hechas por código
│   │   ├── climate.ts                       Luz, niebla, lluvia y color según hora y tiempo
│   │   ├── fauna.ts                         Animales pequeños de cada zona
│   │   ├── film.ts                          Cinemática de entrada
│   │   ├── foes.ts                          Figuras de enemigos y jefes
│   │   ├── fx.ts                            Partículas, brillos, avisos
│   │   ├── lens.ts                          Resplandor y color por zona
│   │   ├── mine.ts                          Aspecto de las Minas
│   │   ├── mirror.ts                        Reflejos de agua, hielo y mármol
│   │   ├── palace.ts                        Aspecto del Palacio y aldea tras el final
│   │   ├── places.ts                        Aldea y salas
│   │   ├── relics.ts                        Iconos de objetos, amuletos y mochilas
│   │   ├── stage.ts                         Cámara, luces, personajes
│   │   ├── surface.ts                       Material físico único, viento y acabado por zona
│   │   ├── tools.ts                         Piezas propias hechas por código
│   │   ├── wear.ts                          Cascos y botas hechos por código
│   │   ├── wild.ts                          Decorado de Bosque y Ruinas
│   │   └── works.ts                         Dibujo de las obras de la aldea
│   └── main.ts                              ★ ENTRADA del código
├── tests/
│   ├── aldea.test.ts                        Recorre la aldea: río, puente y alcance
│   ├── anuncios.test.ts                     Topes, espera y premios
│   ├── armas.ts                             Compara armas y favores
│   ├── audio.test.ts                        Compases, acordes y efectos
│   ├── bot.ts                               Jugador artificial
│   ├── cielo.test.ts                        Reglas del tiempo
│   ├── clases.test.ts                       Reglas de clases, conjuntos, tienda y creación
│   ├── economia.ts                          Simulación de monedas
│   ├── enemigos.test.ts                     Reglas de enemigos, jefes y peligro
│   ├── equilibrio.ts                        Mide la dificultad
│   ├── equipo.test.ts                       Reglas de equipo, mochila y peligro
│   ├── extremo.ts                           Mide el peligro alto con equipo +8
│   ├── guardado.test.ts                     Copias y código de partida
│   ├── historia.test.ts                     Reglas de historia, prólogo y hojas
│   ├── hondo.ts                             Mide pisos de Pesadilla por nivel
│   ├── iconos.test.ts                       Vigila que no quede ningún emoji del sistema
│   ├── minas.test.ts                        Reglas de las Minas
│   ├── nube.test.ts                         Decisión entre partidas
│   ├── obras.test.ts                        El pozo y las obras
│   ├── palacio.test.ts                      Reglas del Palacio, finales y encargos
│   ├── peso.test.ts                         Reglas de peso, bolsas, aldea y colección
│   ├── piezas.test.js                       Comprueba que cada pieza pedida existe
│   ├── progreso.test.ts                     Reglas de progresión, Pesadilla, contratos y partidas anteriores
│   ├── reglas.test.ts                       45 pruebas de reglas
│   ├── rutinas.test.ts
│   ├── semillas.test.ts                     13 500 salas generadas, códigos y sucesos
│   ├── subida.ts                            Mide la subida larga tras la historia
│   ├── tablas.ts                            Tablas de curva y daño para DATOS.md
│   └── zonas.test.ts                        Reglas de las zonas nuevas, misiones y aldea
├── tienda/                                  Material de tienda, sin publicar
│   ├── capturas/                            Capturas ES/EN en vertical y horizontal
│   │   ├── en-ancha-1-aldea.jpg
│   │   ├── en-ancha-2-cripta.jpg
│   │   ├── en-ancha-3-bosque.jpg
│   │   ├── en-ancha-4-jefe.jpg
│   │   ├── en-ancha-5-equipo.jpg
│   │   ├── en-ancha-6-mapa.jpg
│   │   ├── en-movil-1-aldea.jpg
│   │   ├── en-movil-2-cripta.jpg
│   │   ├── en-movil-3-bosque.jpg
│   │   ├── en-movil-4-jefe.jpg
│   │   ├── en-movil-5-equipo.jpg
│   │   ├── en-movil-6-mapa.jpg
│   │   ├── es-ancha-1-aldea.jpg
│   │   ├── es-ancha-2-cripta.jpg
│   │   ├── es-ancha-3-bosque.jpg
│   │   ├── es-ancha-4-jefe.jpg
│   │   ├── es-ancha-5-equipo.jpg
│   │   ├── es-ancha-6-mapa.jpg
│   │   ├── es-movil-1-aldea.jpg
│   │   ├── es-movil-2-cripta.jpg
│   │   ├── es-movil-3-bosque.jpg
│   │   ├── es-movil-4-jefe.jpg
│   │   ├── es-movil-5-equipo.jpg
│   │   └── es-movil-6-mapa.jpg
│   ├── FICHA_EN.md                          Textos de tienda en inglés
│   ├── FICHA_ES.md                          Textos de tienda en español
│   ├── GOOGLE_PLAY.md
│   ├── icono-1024.png                       Icono grande
│   ├── icono-512.png                        Icono para Google Play
│   ├── icono.svg                            Icono del juego
│   ├── LEEME.md                             Qué hay y qué falta antes de publicar
│   └── portada-1024x500.jpg                 Imagen destacada sin texto
├── tools/
│   ├── capturas.mjs                         Capturas de cada escena
│   ├── empaquetar.mjs                       Genera las figuras ligeras
│   ├── inspeccionar.mjs                     Datos de una figura
│   ├── medidas.mjs                          Medidas y huesos
│   └── mosaico.sh                           Une capturas
├── .gitattributes                           Reglas de Git para finales de línea
├── .gitignore                               Lo que no se sube
├── ANALISIS_TOP.md                          Comparación con otros juegos
├── ARBOL.md                                 Este documento
├── AUDITORIA.md                             Estado real, pruebas, bugs y privacidad
├── capacitor.config.json                    Nombre, identificador y ajustes de la app
├── CHANGELOG.md                             Cambios por versión
├── CLAUDE.md                                Reglas de trabajo del proyecto
├── DISENO_RPG.md                            Diseño previsto
├── ESTUDIO_DEFINITIVA_TALENTOS.md           Estudio de definitivas y talentos
├── firestore.rules                          Quién puede leer y escribir cada partida
├── HERRAMIENTAS.md                          Herramientas instaladas
├── IDEAS_FUTURAS.md                         Ideas guardadas
├── index.html                               ★ ENTRADA
├── INVESTIGACION_V2.md                      Segunda investigación
├── INVESTIGACION.md                         Primera investigación
├── LICENCIAS.md                             Licencias e inventario de assets
├── LICENSE                                  Licencia del proyecto: todos los derechos reservados
├── manifiesto.json                          Resumen para máquinas
├── MUESTRA.md                               Guía de la muestra
├── package-lock.json                        Versiones exactas
├── package.json                             Comandos y dependencias
├── playwright.config.ts                     Ajustes de las e2e
├── PRUEBA_MOVIL.md                          Guion de prueba con personas
├── RAMAS.md                                 Qué hay en cada rama y cuál es la oficial
├── README.md                                Portada
├── RESUMEN_FASE.md                          Resumen de la entrega 1
├── tsconfig.json                            Ajustes de TypeScript
└── vite.config.ts                           Ajustes de compilación
```

No se suben: `node_modules/`, `dist/`, `/capturas/` ni `modelos-originales/`.

# INVESTIGACIÓN — Fase 1

Todas las fuentes se consultaron el **2026-12-29**. No se ha escrito código del juego ni se ha instalado nada.

## 0. Cómo leer este documento

Cada dato lleva una marca de fiabilidad:

- **[D]** Dato directo: leído por script en la ficha de Google Play / App Store, GitHub o npm.
- **[P]** Página abierta y leída a través de un extractor automático.
- **[E]** Solo visto en el extracto de un buscador. No abrí la página completa. Menor fiabilidad.
- **[J]** Juicio mío, no un dato.

**Límites reales de esta investigación**

- No jugué a ningún juego.
- Vídeo: solo vi fotogramas sueltos (uno cada 3 s, máximo 30 s, sin sonido) de los avances oficiales de App Store de Block Blast!, Survivor.io, Archero 2, Soul Knight, Level Devil y Brotato. De Subway Surfers, Pizza Ready!, Capybara Go! y Vampire Survivors no encontré avance; de Paper.io 2 no lo busqué.
- Reseñas: las más recientes de App Store EE. UU., entre 100 y 200 por juego. Las quejas se contaron por palabras clave: sirven para ver tendencias, no como porcentaje exacto.
- Las descargas anuales son estimaciones de terceros, no cifras oficiales.
- Fallaron con error 403 dos análisis de Gamigion (Capybara Go! y Paper.io 2) y la página de licencia de Kenney.

---

## 1. Top 10 estudiado

Escogí por popularidad reciente y por utilidad para un juego 2D hecho por un equipo mínimo. No es "los 10 más descargados del mundo".

| # | Juego | Género | Instalaciones Google Play [D] | Nota Play [D] | Otra cifra verificable |
|---|---|---|---|---|---|
| 1 | [Block Blast!](https://play.google.com/store/apps/details?id=com.block.juggle) | Puzle de bloques | 1.000 M+ | 4,82 | 299,3 M descargas en 2026 hasta el 12-dic [P][1] |
| 2 | [Subway Surfers](https://play.google.com/store/apps/details?id=com.kiloo.subwaysurf) | Carrera infinita | 1.000 M+ | 4,58 | 177,1 M en 2026 [P][1] |
| 3 | [Pizza Ready!](https://play.google.com/store/apps/details?id=io.supercent.pizzaidle) | Arcade idle | 100 M+ | 4,43 | 128,2 M en 2026, −25,8 % [P][1] |
| 4 | [Paper.io 2](https://play.google.com/store/apps/details?id=io.voodoo.paper2) | Captura de territorio | 500 M+ | 4,09 | 127,4 M en 2026, +34,1 % [P][1] |
| 5 | [Survivor.io](https://play.google.com/store/apps/details?id=com.dxx.firenow) | Roguelite de hordas | 50 M+ | 4,52 | 37 M descargas y 75 M$ en dos meses [E][2] |
| 6 | [Archero 2](https://play.google.com/store/apps/details?id=com.xq.archeroii) | Roguelite de acción | 5 M+ | 4,49 | 27 M$/mes; no aclara si es pico o media [P][3] |
| 7 | [Capybara Go!](https://play.google.com/store/apps/details?id=com.habby.capybara) | RPG idle | 10 M+ | 4,59 | 19 M$/mes, misma salvedad [P][3] |
| 8 | [Soul Knight](https://play.google.com/store/apps/details?id=com.ChillyRoom.DungeonShooter) | Mazmorras **pixel art** | 100 M+ | 4,60 | Ingresos: sin dato verificado |
| 9 | [Vampire Survivors](https://play.google.com/store/apps/details?id=com.poncle.vampiresurvivors) | Roguelite **pixel art** | 5 M+ | 4,46 | Ingresos móvil: sin dato verificado |
| 10 | [Level Devil](https://apps.apple.com/us/app/level-devil-not-a-troll-game/id6477413486) | Plataformas trampa | Sin dato verificado | 4,78 (App Store) | 83 M partidas en Poki, dato de 2025 [P][4] |

**Contexto de mercado**

- Más descargados de 2026 hasta el 12-dic: Free Fire 362,5 M; Roblox 311,0 M; Block Blast! 299,3 M [P][1]. No estudié a fondo Free Fire ni Roblox: son 3D, multijugador y con servidores, fuera de nuestro alcance.
- En 2025 lideró Block Blast! con 368 M [P][5]; la fuente no declara de dónde saca los datos.
- Hay más competencia: unos 133.000 lanzamientos en 11 meses de 2026, frente a 88.900 en todo 2025 [E][6]. Lanzar sin plan de captación es el riesgo principal.
- Web: Poki declara 100 M de jugadores al mes, pero otra fuente da unos 50 M [E][7][8].

---

## 2. Qué hace bien cada uno y qué adaptamos

Las dos últimas columnas son interpretación [J], salvo cita.

| Juego | Bucle de ~30 s | Qué lo sostiene | Por qué se quejan o lo dejan [D] | Qué adaptamos |
|---|---|---|---|---|
| Block Blast! | Colocar 3 piezas, limpiar, encadenar combo | Se entiende solo; sesión media de 12 min [P][9] | Anuncios (6 de 15 negativas) y pérdida del modo sin conexión | Combo visible y juego 100 % sin conexión |
| Subway Surfers | Esquivar, recoger, chocar, repetir | Reintento inmediato y temporadas | Anuncios (4 de 15), monotonía, progreso perdido | Reinicio instantáneo |
| Pizza Ready! | Recoger, entregar, cobrar, ampliar | El dinero se convierte en mejora visible | Anuncios (26 de 36) cada 2-3 min | Cada mejora cambia el mundo a la vista |
| Paper.io 2 | Salir, trazar, cerrar zona | Riesgo y codicia con un dedo | Anuncios (27 de 38); promesas publicitarias falsas | La tensión de "un poco más lejos" |
| Survivor.io | Moverse, subir nivel, elegir mejora | Un dedo y ataque automático [P][10] | Anuncios (17 de 46), muros, rondas de hasta 15 min | Elegir 1 de 3 mejoras; rondas mucho más cortas |
| Archero 2 | Sala, combate, elegir habilidad | Progresión profunda bajo controles simples [P][3] | Dinero y pago por ganar (17 de 50); cierres inesperados (13) | Joystick flotante en mitad inferior |
| Capybara Go! | Un toque, un evento, una recompensa | Hábito diario corto [E][11] | Bloqueos de cuenta; meta que se aleja | Meta diaria breve, sin castigo por faltar |
| Soul Knight | Sala, arma nueva, disparar | Variedad y personajes; 0 de 56 negativas por anuncios | Ya no funciona sin conexión; personajes de pago | Prueba de que el pixel art escala; biomas con efectos propios |
| Vampire Survivors | Moverse, recoger, evolucionar | Anuncios "siempre opcionales" y que "nunca interrumpen" [P][12] | No guarda a mitad de partida; cierres | Guardado automático dentro de la ronda |
| Level Devil | Intentar, sorpresa, morir, repetir | Reaparición inmediata y sin tutorial [E][13] | Anuncios (37 de 47) | Primer nivel que enseña sin texto |

**Lo que se ve en los vídeos oficiales [D]**

- Block Blast!: fondo liso y piezas saturadas. El tablero se lee al instante.
- Archero 2: pantalla vertical, joystick flotante abajo, y elección de habilidad con fondo oscurecido.
- Survivor.io: suelo apagado para que destaquen personaje y enemigos.
- Soul Knight: cada zona tiene su color dominante, pero los efectos llegan a tapar la acción.
- Level Devil: dos o tres colores por nivel y un personaje diminuto que aun así se lee.

---

## 3. Qué NO debemos copiar

- **Mecánicas calcadas:** el tablero de Block Blast!, la captura competitiva de Paper.io, las 6+6 ranuras de Survivor.io, las trampas de Level Devil.
- **Arte, nombres y personajes:** ningún capibara guerrero, caballero de Soul Knight ni tipografía o icono parecido.
- **Economía:** cofres con azar de pago, fusión de equipo de pago, poder a la venta, energía que bloquea jugar.
- **Anuncios forzados:** es la queja dominante en Hole.io (78 de 102 negativas), Level Devil, Pizza Ready! y Paper.io 2 [D].
- **Publicidad engañosa** y **bots presentados como personas**.
- **El cambio que hizo Brotato en móvil:** reseñas recientes critican el paso de desbloquear jugando a azar y pago [D].

---

## 4. Patrones de los que retienen sin espantar

1. **Un dedo y objetivo visible.** Defold, sobre juegos en Poki: la gente decide en 10-20 s [P][14].
2. **Fallar cuesta poco.** Bucles repetibles de unos 3 min como punto de partida [P][14].
3. **Meta corta más meta larga**, visibles a la vez [P][14].
4. **Elección, no solo reflejos.** Una de tres mejoras hace distinta cada ronda [J].
5. **El progreso se ve en pantalla,** no solo en un número [J].
6. **Anuncio elegido por el jugador.** Vampire Survivors lo formula como diseño [P][12]. La cifra de "3,5 veces más retención" con anuncios recompensados circula en blogs del sector, pero es correlación, no prueba [E][15].
7. **Pase y temporadas.** Los analistas atribuyen la recuperación de Brawl Stars a pase, recompensas gratis y eventos. Quitar las cajas de azar, por sí solo, **no** les funcionó [E][16]. Ser ético no basta: hace falta una progresión atractiva.
8. **Sin conexión y guardado fiable.** Su ausencia sale en reseñas de Block Blast!, Survivor.io, Soul Knight y Vampire Survivors [D].

### Referencias de retención

GameAnalytics, 16.262 juegos móviles con más de 1.000 usuarios al mes, datos sobre todo de 2025:

| | Mediana | Mejor 25 % | Mejor 10 % |
|---|---|---|---|
| D1 | ~22 % [E][17] | algo más de 30 % [P][18] | 40 % [P][18] |
| D7 | algo menos de 4 % [P][18] | 6-7 % [P][18] | 11-12 % [P][18] |
| D30 | ~0,7-0,8 % [P][18] | ~1,6-1,8 % [P][18] | sin dato verificado |

Incluso Block Blast! figura con D1 26,1 %, D7 4,1 % y D30 1,1 % [P][9].

**Objetivo propuesto [J]:** D1 ≥ 30 % y D7 ≥ 6 %. Si D1 queda por debajo del 22 %, se corrige el inicio antes de añadir contenido.

---

## 5. Tres conceptos propios

Pesos según tu orden de prioridades: diversión 35 %, facilidad de producción 25 %, retención 25 %, monetización 15 %. Las notas (1-10) son estimaciones mías [J]; solo un prototipo las confirma.

| Concepto | Diversión | Facilidad | Retención | Monetización | **Total** |
|---|---|---|---|---|---|
| **A. Cauce** (nombre provisional) | 8 | 6 | 7 | 6 | **6,95** |
| **B. Represa** | 6 | 8 | 7 | 6 | **6,75** |
| **C. Caravana del Agua** | 6 | 6 | 7 | 7 | **6,40** |

### A. Cauce — acción roguelite de un dedo *(recomendado)*
Eres un espíritu de manantial en una tierra seca. Al moverte dejas un río. Si cierras una curva, lo encerrado florece y las criaturas de sequía de dentro se purifican. **El río se queda en el mapa**, sigue unido a su fuente y te da fuerza; los enemigos intentan cortarlo.
- **30 segundos:** salir del manantial, rodear, cerrar, ver florecer, elegir mejora.
- **Encaja con tu mapa obligatorio:** manantial en el centro, anillos de dificultad, ríos de montaña a mar. Llevar el agua al mar es ganar.
- **Riesgo de originalidad:** rodear enemigos con un trazo **ya existe** en juegos pequeños: Loop Slayer!, Loopwright, Loop Lasso, Trail Bind [E][19]; y SNIPQUAKE mezcla captura de zona y roguelite [E][20]. Lo diferente es el río **permanente y conectado** que hay que defender y llevar al mar. No encontré ese conjunto, pero unas pocas búsquedas no demuestran que no exista.
- **Riesgo técnico:** detectar curvas cerradas y rellenar zonas a 60 fps en gama baja. Se prueba lo primero.

### B. Represa — puzle diario
Colocas piezas de terreno para guiar agua de la montaña al mar. Un reto diario igual para todos y resultado compartible.
- **A favor:** el más barato de producir y probar.
- **En contra:** género saturado, y casi no usa combate, puertas ni biomas de tu encargo. Ya hay parecidos: River Stream y Water Connect [E][21].

### C. Caravana del Agua — reparto y mejora
Guías una caravana que crece, llevas agua a pueblos secos y cada entrega reabre caminos.
- **A favor:** progreso muy visible y cosméticos naturales.
- **En contra:** exige mucho contenido, y Pizza Ready! cae un 25,8 % en 2026 [P][1].

**Descartado:** el roguelite de farol o faro. Encontré al menos seis parecidos, uno lanzado en octubre de 2026 [E][22].

### Revisión cruzada (nadie aprueba su propio trabajo)

- **Actuando como Diseñador:** propongo A.
- **Actuando como Productor:** acepto con recorte. Primera versión: 1 mapa, 3 anillos, 3 biomas, 5 enemigos, 12 mejoras, 1 jefe. Fuera: multijugador, cuentas, ranking y iOS.
- **Actuando como QA:** no apruebo todavía. A y B están casi empatados. Exijo probar el trazo en un móvil real antes de producir arte.
- **Actuando como Analista de datos:** sabremos que funciona si ≥ 65 % de las visitas empieza a jugar y la partida media llega a 5 min, objetivos que recomienda Defold para Poki [P][14].

**Criterio de abandono:** si tras dos rondas de ajuste el trazo no divierte a 5 personas de prueba, pasamos a B.

---

## 6. Plataforma y publicación

**Web primero, Android después** [J]:

- Los portales web no cobran por entrar y permiten medir rápido. Casi la mitad de los jugadores de Poki usa móvil [P][14].
- **CrazyGames:** descarga inicial ≤ 50 MB, o ≤ 20 MB para la portada móvil [P][23].
- **Poki:** no admite compras ni otras redes de anuncios, y avisa de abandono si la carga supera 10 s [P][24]. El pase de pago no puede ir ahí.
- **Android:** alta única de **25 USD** [P][25]. Una cuenta personal creada después del 13-nov-2023 necesita **12 personas probando 14 días seguidos** [P][26].
- **iOS:** requiere un Mac o uno en la nube [P][27]. Queda fuera de la primera versión.
- **Ingresos:** no prometo ninguno. Para un primer juego web, las estimaciones van de 0 a 3.000 USD/mes según quién las publique, y son poco fiables [E][28].

---

## 7. Herramientas

**Instaladas hasta ahora: ninguna.** Estrellas, fechas y licencias leídas en GitHub y npm [D]. "Usuarios" son descargas semanales de npm, que incluyen servidores automáticos, no personas.

Ya tienes: Node 26.15.1, npm 11.21.3, Git, Python 3.12, ffmpeg, Chrome y GitHub conectado. Faltan Java y Android Studio.

### 7.1 Me la auto-instalo (tras tu "aprobado" de Fase 2)

Librerías muy conocidas de npm, instaladas solo dentro del proyecto. Ninguna pide claves ni cuenta, y ninguna declara scripts de instalación propios. No revisé los de sus dependencias internas.

| Herramienta | Para qué rol | Fuente oficial | Calificación | Última actualización | Licencia | Permisos que pide | Alternativa gratuita descartada y por qué |
|---|---|---|---|---|---|---|---|
| Phaser 4.3.0 | Jugabilidad, VFX, técnico | [GitHub](https://github.com/phaserjs/phaser) | 41.227★; 1,0 M/sem | 2026-12-10 | MIT | Ninguno | Godot (123.157★): en una prueba, 10 MB de descarga web frente a 0,35 MB [P][27] |
| TypeScript 7.1.2 | Programación | [GitHub](https://github.com/microsoft/TypeScript) | 112.269★; 477 M/sem | 2026-12-17 | Apache-2.0 | Archivos del proyecto | JavaScript puro: detecta menos errores |
| Vite 8.4.6 | Programación | [GitHub](https://github.com/vitejs/vite) | 85.126★; 316 M/sem | 2026-12-24 | MIT | Archivos y servidor local | Webpack: más configuración |
| Vitest 5.1.2 | QA | [GitHub](https://github.com/vitest-dev/vitest) | 17.706★; 210 M/sem | 2026-11-25 | MIT | Archivos del proyecto | Jest: configuración duplicada con Vite |
| Playwright 1.66.1 | QA | [GitHub](https://github.com/microsoft/playwright) | 103.804★; 202 M/sem | 2026-12-17 | Apache-2.0 | Abre tu Chrome con perfil aislado | Playwright MCP: hace lo mismo y añade un servidor |
| ESLint 10.17.0 | QA | [GitHub](https://github.com/eslint/eslint) | 27.837★; 213 M/sem | 2026-12-11 | MIT | Archivos del proyecto | Ninguno: errores más tarde |
| sharp 0.35.6 | Artista 2D, técnico | [GitHub](https://github.com/lovell/sharp) | 32.971★; 201 M/sem | 2026-11-28 | Apache-2.0 | Archivos de imagen | pngjs: sin cambios en GitHub desde 2024 |
| Capacitor 9.2.1 | Publicación Android | [GitHub](https://github.com/ionic-team/capacitor) | 17.397★; 10,7 M/sem | 2026-12-22 | MIT | App Android: internet | Cordova (3.789★): menos adoptado |
| Capacitor Preferences 9.0.3 | Guardado | [GitHub](https://github.com/ionic-team/capacitor-plugins) | 2,1 M/sem | 2026-12-21 | MIT | Almacenamiento propio de la app | localStorage solo: menos fiable en móvil |

**Hecho por mí, sin herramienta extra:** sprites y tiles generados por código, atlas, ruido del mapa, efectos y música sintetizados, textos ES/EN. Así la autoría es clara y descarto jsfxr (589★), simplex-noise (sin versión desde 2024) y free-tex-packer (152★).

### 7.2 Necesito tu aprobación

Nada de esto hace falta para el prototipo. Te lo volveré a pedir cuando toque.

| Herramienta | Para qué rol | Fuente oficial | Calificación | Última actualización | Licencia | Permisos que pide | Alternativa gratuita descartada y por qué |
|---|---|---|---|---|---|---|---|
| Capacitor AdMob 9.1.2 | Monetización Android | [GitHub](https://github.com/capacitor-community/admob) | 304★; 281 mil/sem | 2026-12-21 | MIT | Internet, identificador publicitario, **cuenta AdMob tuya** | Sin anuncios en Android: válido si prefieres |
| cordova-plugin-purchase 13.20.1 | Compras Android | [GitHub](https://github.com/j3k0/cordova-plugin-purchase) | 1.369★; 80 mil/sem | 2026-12-11 | MIT (según npm) | Facturación de Google Play | Programar la facturación a mano: más riesgo de error |
| GameAnalytics 5.1.0 | Analista de datos | [GitHub](https://github.com/GameAnalytics/GA-SDK-JAVASCRIPT) | 24★; 6,5 mil/sem | 2026-11-26 | MIT | Internet, **clave de juego**, datos de uso; exige aviso de privacidad | Métricas propias: exigen servidor. En portales basta su panel |
| SDK de CrazyGames y Poki | Publicación web | [CrazyGames](https://docs.crazygames.com/requirements/technical/), [Poki](https://developers.poki.com/) | Sin dato verificado | Sin dato verificado | Condiciones propias, por revisar | Internet, anuncios, **cuenta de desarrollador** | itch.io solo: sirve para probar, no trae anuncios |

### 7.3 Debes instalarla o crearla tú

| Herramienta | Para qué rol | Fuente oficial | Calificación | Última actualización | Licencia | Permisos que pide | Alternativa gratuita descartada y por qué |
|---|---|---|---|---|---|---|---|
| Android Studio (trae Java) | Publicación | [developer.android.com](https://developer.android.com/studio) | Sin dato verificado | Sin dato verificado | Gratuita, condiciones de Google | Instalador de Windows | Compilar en la nube: pospuesto, habría que confiarle la firma |
| Un móvil Android modesto | QA | El tuyo | — | — | — | Depuración USB | Emulador: no mide rendimiento real |
| Cuenta Google Play | Publicación | [Play Console](https://play.google.com/console/signup) | — | — | — | Identidad y **25 USD** | Solo web: gratis y va primero |
| Pixelorama *(opcional)* | Retocar sprites a mano | [GitHub](https://github.com/Orama-Interactive/Pixelorama) | 11.628★ | 2026-12-29 | MIT | Archivos | LibreSprite (GPL-2.0): válido, menos estrellas |

### 7.4 Descartadas

| Herramienta | Motivo |
|---|---|
| ElevenLabs (ya conectado) | El plan gratis **no incluye licencia comercial** [P][29] |
| [Claude Code Game Studios](https://github.com/Donchitos/Claude-Code-Game-Studios) (44.993★, MIT) | De terceros; solo leí parte de su README. Se solapa con lo que ya hago |
| Plugins oficiales de Anthropic ([lista](https://github.com/anthropics/claude-plugins-official)) | Revisé los nombres del catálogo: ninguno es específico de videojuegos. No aportan lo bastante para la primera versión |
| GitHub MCP | Pide credenciales y Git ya funciona |
| Supabase | No hay cuentas ni ranking en la primera versión |
| Aseprite | GitHub no detecta licencia abierta estándar en su repositorio |

**Reserva de recursos:** [Kenney](https://kenney.nl), CC0 según su autor [E][30]. Solo si algo propio no llega a tiempo, y anotando cada archivo.

---

## 8. Tabla final por roles

Suponiendo que elijas A. "Decidió" es una propuesta hasta tu aprobación.

| Rol | Qué investigó | Qué decidió | Qué entregará en producción |
|---|---|---|---|
| 1. Productor | Competencia y requisitos de tiendas | Web primero; alcance recortado | Cronograma, riesgos y lista de recortes |
| 2. Diseñador | Bucles de los 10 juegos | Trazar, cerrar, florecer, elegir | Reglas, 12 mejoras y curva de dificultad |
| 3. Niveles | Inicios sin tutorial | Centro seguro, 3 anillos, 1 puerta principal por zona | Mapa, biomas y tutorial jugable |
| 4. Economía | Quejas por pagos | Una moneda ganada jugando; nada de poder a la venta | Tabla de precios y recompensas |
| 5. UX | Tamaños táctiles y joystick flotante | Vertical, un dedo, zurdos y diestros; botones ≥ 48 dp [E][31] | Flujo de 30 s y opciones de accesibilidad |
| 6. Dirección de arte | Legibilidad en vídeos | Tierra apagada contra agua y flora vivas | Guía de estilo y paleta |
| 7. Artista 2D | Pixel art de Soul Knight | Sprites de 16 y 32 px | Héroe, 5 enemigos, jefe y tiles |
| 8. Artista 3D | Necesidad real | **No aplica:** 2D puro, el 3D añade peso y no diversión | Nada |
| 9. Artista UI | Pantallas de elección | Tres cartas grandes, icono más frase corta | HUD, menús, iconos y tipografía |
| 10. Animador | Claridad en escenas densas | Pocos fotogramas, siluetas claras | Reposo, caminar, correr, ataque, daño y muerte |
| 11. VFX | Exceso de efectos en Soul Knight | El peligro siempre por encima del efecto | Agua, floración, brillo y luz volumétrica |
| 12. Artista técnico | Peso web por motor | Tres niveles de calidad | Shaders, atlas, luces y presupuesto por imagen |
| 13. Jugabilidad | Motores y juegos parecidos | Phaser 4; el trazo se valida primero | Movimiento, cierre de zona, IA y guardado |
| 14. Programador UI | Reglas de los portales | Jugar en un toque | Pantallas, pausa, estados y errores |
| 15. Backend | Necesidad de cuentas | **No aplica en v1:** guardado local | Nada; se reconsidera con datos |
| 16. Redes | Coste del multijugador | **No aplica:** el diseño es individual | Nada |
| 17. Sonido | Licencia de ElevenLabs | Efectos sintetizados propios | Efectos y ambiente por bioma |
| 18. Compositor | BeepBox y licencias | Música propia por capas | Tema principal, 3 bucles y registro de licencias |
| 19. QA | Quejas por cierres y guardado | Móvil modesto como referencia | Plan de pruebas, errores y rendimiento |
| 20. Localización | Requisitos de Poki | ES/EN en archivos, nunca en imágenes | Textos y prueba de longitudes |
| 21. LiveOps | Caso Brawl Stars | Temporadas ligeras, sin castigo por faltar | Calendario de 3 meses |
| 22. Datos | Referencias GameAnalytics | D1 ≥ 30 %, D7 ≥ 6 % | Lista de eventos y embudo inicial |
| 23. Adquisición | Portales web | itch.io, luego portales, luego Android | Plan para 1.000 jugadores sin presupuesto |
| 24. Comunidad | Quejas ignoradas en reseñas | Responder y publicar cambios claros | Discord, guía y notas de parche |
| 25. ASO | Límites de Google Play | Título ≤ 30, descripción corta ≤ 80, larga ≤ 4.000 caracteres [P][32] | Nombre final, icono, capturas y textos |

**Pendiente antes de fijar el nombre:** "Cauce" es provisional. Una búsqueda no mostró un juego idéntico, pero no revisé marcas registradas.

---

## 9. Fuentes

1. [Singular / Sensor Tower, juegos de 2026](https://www.singular.net/blog/top-mobile-games/)
2. [Mobilegamer.biz, Survivor.io](https://mobilegamer.biz/two-months-in-survivor-io-passes-75m-from-37m-downloads/)
3. [Deconstructor of Fun, Habby](https://www.deconstructoroffun.com/blog/2025/7/31/habbys-hybridcasual-empire-the-template-that-built-a-powerhouse)
4. [Game Developer, mercado web](https://www.gamedeveloper.com/business/the-huge-hidden-web-game-market-no-one-talks-about-and-how-to-get-in-) (autor con interés comercial)
5. [Resourcera, descargas de 2025](https://resourcera.com/statistics/gaming/most-downloaded-mobile-games/)
6. [Mobile Marketing Reads, mercado 2026](https://www.mobilemarketingreads.com/mobile-gaming-market-revenue-downloads-2026/)
7. [Forestry Games, cifras de Poki](https://shop.forestrygames.com/blog/web-games-portal-catalogue-size-not-the-lever)
8. [CreateGame, juegos web en 2026](https://creategame.ai/blog/are-games-moving-to-the-web/) (la búsqueda no aclaraba qué artículo da los 50 M; este es el probable)
9. [Udonis / AppMagic, Block Blast!](https://www.blog.udonis.co/statistics/block-blast)
10. [Naavik, Survivor.io](https://naavik.co/deep-dives/survivorio-archeros-footsteps/)
11. [Gamigion, Capybara Go!](https://www.gamigion.com/why-do-users-keep-coming-back-for-just-15-minutes-a-day/)
12. [PocketGamer.biz, Vampire Survivors](http://www.pocketgamer.biz/news/80554/vampire-survivors-developer-takes-new-approach-to-monetisation/)
13. [Poki, Level Devil](https://poki.com/en/g/level-devil), comentado en la fuente 14
14. [Defold, buenas prácticas en Poki](https://defold.com/2026/11/03/Good-practices-for-web-games-on-Poki/)
15. [Playio, anuncios no intrusivos](https://blog.playio.co/non-intrusive-ads-mobile-games-user-experience)
16. [Deconstructor of Fun, cajas de Brawl Stars](https://www.deconstructoroffun.com/blog/why-removing-loot-boxes-in-brawlstars-failed) y [Appfigures](https://appfigures.com/resources/insights/brawl-stars-roaring-success)
17. [GameAnalytics, informe 2026](https://www.gameanalytics.com/reports/2026-mobile-pc-gaming-benchmarks)
18. [GameDev Reports, resumen de GameAnalytics](https://gamedevreports.substack.com/p/gameanalytics-mobile-and-pc-game)
19. [Loop Slayer!](https://luxiaobai007.itch.io/loop-slayer/devlog/1918599/-loop-slayer-v10-is-live-draw-plasma-loops-trigger-chain-explosions), [Loopwright](https://bonus1021.itch.io/loopwright), [Loop Lasso](https://binhtrant87.itch.io/loop-lasso/devlog/1902742/loop-lasso-is-out-draw-the-loop-catch-the-stars-mind-the-bombs), [Trail Bind](https://indietower.com/apps/android/com.kayac.TrailBind)
20. [SNIPQUAKE](https://voiden0.itch.io/snipquake)
21. [River Stream](https://mikeshin0822.itch.io/riverbloom), [Water Connect](https://wavedash.com/games/tags/nature)
22. [Last Lantern](https://play.google.com/store/apps/details?id=com.indiee.lastlantern&hl=en), [The LightHouse](https://madravengames.itch.io/the-lighthouse/devlog/1772997/the-lighthouse-is-now-on-android), [Shine in Shadows](https://shineinshadows.com/)
23. [CrazyGames, requisitos](https://docs.crazygames.com/requirements/technical/)
24. [Poki, requisitos](https://developers.poki.com/guide/requirements-quality)
25. [Google Play, alta](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en)
26. [Google Play, pruebas obligatorias](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en)
27. [Comparativa de motores 2D](https://infuscy.github.io/claude-code-2d-engines/) (una sola prueba por motor, ninguna en móvil)
28. [PixelGameCraft, ingresos HTML5](https://pixelgamecraft.com/blog/html5-game-income/) y [CreateGame](https://creategame.ai/blog/are-games-moving-to-the-web/)
29. [ElevenLabs, precios](https://elevenlabs.io/pricing)
30. [Kenney, licencia](https://twitter.com/KenneyNL/status/1363191196693237760)
31. [Egmatic, controles táctiles](https://egmatic.com/blog/mobile-game-touch-controls-design-for-thumbs)
32. [Google Play, límites de ficha](https://support.google.com/googleplay/android-developer/answer/9859152?hl=en)

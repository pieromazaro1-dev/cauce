# REESTUDIO — Fase 0, con 3D

Consultado el **2026-12-29**. Sustituye la elección de `INVESTIGACION.md`; sus datos de mercado, tiendas y licencias siguen valiendo. Mismas marcas: **[D]** dato directo, **[P]** página leída, **[E]** solo extracto de buscador, **[J]** juicio mío.

**Límites:** no jugué a los juegos. De los 3D vi una captura oficial de diez de ellos, no vídeo. Las reseñas son unas 100 recientes por juego (App Store EE. UU.), contadas por palabras clave.

---

## 1. Qué salió mal con Cauce

**¿Qué tenía de roguelite?** Muy poco. Lo etiqueté mal.

| Rasgo de un roguelite [P][1] | Cauce |
|---|---|
| Perder termina la ronda | Sí |
| Mapa distinto cada vez | A medias: solo cambian las puertas |
| Decisiones que cambian tu forma de jugar | No: 8 mejoras, casi todas pequeños aumentos |
| Algo permanente entre rondas | No |
| Muertes que enseñan | A medias |

En la práctica era captura de territorio, como Qix o Paper.io.

**Errores míos de proceso [J]**
1. Puse nota a la "diversión" sin haber jugado nada.
2. Te enseñé el juego con arte provisional dibujado por código. Se juzga lo que se ve.
3. Descarté el 3D sin compararlo.

**Qué cambia:** primero verás una **escena de muestra con el aspecto real**. Si no te gusta, se cambia antes de construir reglas.

---

## 2. Juegos 3D estudiados

| # | Juego | Popularidad verificable | Qué engancha [J] | Queja principal | Qué adaptamos |
|---|---|---|---|---|---|
| 1 | Megabonk | 1 M de copias en 2 semanas, una sola persona [E][2] | Hordas en 3D con saltos y combinaciones absurdas | Sin dato verificado | Mejoras exageradas y visibles |
| 2 | PEAK | 15,5 M de copias [P][3] | Cada paso arriesga lo avanzado | Sin dato verificado | "¿Sigo o vuelvo?" |
| 3 | Steal a Brainrot (Roblox) | Pico de ~25,4 M a la vez, oct-2025 [E][4] | Lo que consigues se ve y lo puedes perder | Cae mucho entre eventos | Botín visible y en riesgo |
| 4 | [Crossy Road](https://apps.apple.com/us/app/id924373886) | 745 mil valoraciones, 4,67 [D] | Un gesto, muerte rápida, personajes | Solo 5 negativas de 100 | Reinicio inmediato; personajes como premio |
| 5 | [My Perfect Hotel](https://apps.apple.com/us/app/id1635760774) | 720 mil valoraciones, 4,72 [D] | El dinero levanta cosas ante tus ojos | Anuncios: 26 de 40 | Base que crece a la vista |
| 6 | [Bus Fever Party!](https://apps.apple.com/us/app/id6746743297) | 5.º en descargas, nov-2026 [P][5] | 3D limpio que se lee al instante | Anuncios: 16 de 29 | Formas redondas, fondo tranquilo |
| 7 | [Archero 2](https://apps.apple.com/us/app/id6502820653) | 4,58 [D] | Un dedo, sala, elegir habilidad | Pago: 19 de 41 | Un dedo y ataque automático |
| 8 | [Gold and Goblins](https://apps.apple.com/us/app/id1529762599) | 42 mil valoraciones, 4,35 [D] | Picar, acumular, abrir zona | Anuncios: 51 de 79 | Barreras que se abren con recursos |
| 9 | [Slime Rancher](https://apps.apple.com/us/app/id6758201392) | De pago (7,99 USD), 4,83 [D] | Salir, recoger, volver a casa | Precio 4 y fallos 4, de 10 | Ciclo salida y regreso |
| 10 | [Monument Valley 3](https://apps.apple.com/us/app/id6443563379) | 4,85 [D] | Luz y color propios con geometría simple | Pago: 6 de 14 | El estilo sale de la luz y la paleta |

**Caso de fracaso: Squad Busters.** Unos 59-60 M de descargas y cerrado del todo el 14-dic-2026. Supercell admitió que no resolvió los problemas de fondo y que acortar las pruebas fue un error [E][6]. Lección: muchas descargas no arreglan un bucle flojo.

### Patrones
1. **Ver crecer lo tuyo** (3, 5, 8, 9).
2. **Arriesgar lo conseguido** (2, 3).
3. **Un dedo y nada que explicar** (4, 6, 7).
4. **Los anuncios forzados** siguen siendo la queja principal de los gratuitos casuales [D].
5. **Los grandes éxitos cooperativos** (PEAK, R.E.P.O.) dependen de jugar con amigos. Eso exige servidores: fuera de la primera versión.
6. **Simulación y granja crecen:** granja +33 % de descargas en el primer semestre de 2026 [P][7].

### Qué no copiar
Personajes, nombres o interfaz de estos juegos; azar de pago; anuncios forzados; marcas ajenas (un "Megabonk" con Pokémon es justo el riesgo a evitar).

---

## 3. ¿2D o 3D?

| | 2D pixel art | 3D de pocos polígonos |
|---|---|---|
| Arte gratuito y coherente | Tendría que dibujarlo yo, y se notó | **KayKit: CC0, comprobado en su licencia [D][8]** |
| Animación | Fotograma a fotograma | **76 animaciones por héroe ya hechas [D]**: reposo, caminar, correr, atacar, daño, muerte |
| Peso web | Muy bajo | Mayor: cada héroe ocupa 3,6 MB; hay que recortar animaciones |
| Fluidez en móvil modesto | Fácil | **Riesgo real**; el límite son las llamadas de dibujo |
| Luces, reflejos y volumen | Simulados | Naturales |

**Decisión propuesta: 3D con cámara fija desde arriba.** Resuelve lo que peor salió, el aspecto.

**Aviso honesto:** KayKit lo usan muchos juegos. Con paleta, luz y efectos propios evitamos parte del aire genérico, no todo.

**Tu PC** (GTX 750 Ti, i3-10105, 16 GB) sirve para 3D web. Descarto Unreal por exigente [J].

---

## 4. Conceptos nuevos

Mismos pesos: diversión 35, facilidad 25, retención 25, monetización 15. **Las notas son hipótesis mías**, y la anterior falló.

| Concepto | Diversión | Facilidad | Retención | Monetización | Total |
|---|---|---|---|---|---|
| **D. Codicia** (3D) | 8 | 5 | 8 | 7 | **7,10** |
| **F. Valle** (3D) | 6 | 8 | 6 | 5 | **6,35** |
| **E. Hondo** (3D) | 7 | 4 | 6 | 6 | **5,85** |

### D. Codicia — roguelite de acción de verdad *(recomendado)*
Sales de tu aldea, golpeas monstruos y el botín **se apila físicamente en tu espalda**. Cuanto más cargas, más lento vas y más enemigos atraes. Vuelves y levantas la aldea, o sigues y te arriesgas a perderlo todo.

- **30 segundos:** golpear, ver caer oro, la pila crece, "¿una sala más?".
- **Por qué sí es roguelite:** la muerte cuesta el cargamento; salas distintas cada vez; armas y mejoras que se combinan; aldea y héroes permanentes.
- **Combinaciones, no aumentos:** por ejemplo, "las monedas que se te caen explotan" más "llevas el doble pero se te caen".
- **Mapa que pediste:** aldea en el centro, tres anillos, barreras naturales, una puerta por zona, ríos de montaña a mar.
- **Monetización:** aspectos de héroe, mochila y aldea; pase cosmético; anuncio opcional. Sin poder a la venta.
- **Competencia:** Lootfall ya hace extracción contra la máquina en vertical y con un búnker como base [E][9]. Lo distinto es la pila visible que cambia cómo te mueves y te delata. No encontré ese conjunto; no prueba que no exista.
- **Riesgo:** el más caro de los tres. Primera versión con 1 héroe, 1 bioma y 3 enemigos.

### E. Hondo — cavar hacia abajo
Mina en 3D: cavas, llenas la mochila, subes y mejoras. "A Game About Digging A Hole" superó el millón de copias [E][10], pero ya tiene muchos imitadores y el terreno deformable es caro en móvil.

### F. Valle — diorama relajado
Colocas piezas hexagonales para formar un valle con ríos hasta el mar. Bonito y barato con el paquete hexagonal de KayKit (CC0 [D]). Menos emoción y sin combate. Se parece a Dorfromantik, que no investigué en esta ronda.

**Siguen guardados:** Cauce, Represa y Caravana del Agua (`IDEAS_FUTURAS.md`).

### Revisión cruzada
- **Actuando como Productor:** acepto D solo si antes se aprueba el aspecto en una escena de muestra.
- **Actuando como Artista técnico:** objetivo inicial de 60-100 llamadas de dibujo y no más de 150-350 mil triángulos; es una regla orientativa publicada, no una prueba propia [E][11]. El caballero con todos sus accesorios tiene 6.952 triángulos [D], así que limito a unos 20 enemigos animados a la vez.
- **Actuando como QA:** la muestra debe probarse en tu móvil, no solo en mi PC.
- **Actuando como Datos:** señal buscada: que pidas otra ronda sin que te lo sugiera.

---

## 5. Herramientas para 3D

No he instalado nada nuevo.

### Me la auto-instalo (tras tu aprobado)

| Herramienta | Para qué rol | Fuente oficial | Calificación | Última actualización | Licencia | Permisos que pide | Alternativa gratuita descartada y por qué |
|---|---|---|---|---|---|---|---|
| Three.js 0.188.0 | Jugabilidad, técnico | [GitHub](https://github.com/mrdoob/three.js) | 123.318★ | 2026-12-21 | MIT | Ninguno | Godot web: 20 % de sus juegos apto para móvil frente a 49 % [P][12]. Babylon (26.866★) y PlayCanvas (17.645★): válidos, menos adoptados |
| glTF-Transform 4.5.1 | Técnico | [GitHub](https://github.com/donmccurdy/glTF-Transform) | 2.253★ | 2026-09-28 | MIT | Archivos del proyecto | Blender: no está instalado y exige trabajo manual |

Se mantienen TypeScript, Vite, Vitest y Playwright. **Phaser sale:** es para 2D.

### Necesito tu aprobación (recursos de terceros, solo figuras 3D)

| Recurso | Para qué rol | Fuente oficial | Calificación | Última actualización | Licencia | Permisos que pide | Alternativa gratuita descartada y por qué |
|---|---|---|---|---|---|---|---|
| KayKit Adventurers | Artista 3D, animador | [GitHub](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0) | 84★ | 2023-09-16 | CC0 | Ninguno: figuras 3D y texturas | Quaternius: buen catálogo, formatos y licencias menos uniformes [E][13] |
| KayKit Skeletons | Artista 3D | [GitHub](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0) | 33★ | 2024-02-02 | CC0 | Ninguno | Igual |
| KayKit Dungeon Remastered | Niveles | [GitHub](https://github.com/KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0) | 44★ | 2023-09-29 | CC0 | Ninguno | Kenney: CC0, otro estilo |
| KayKit Medieval Hexagon | Aldea y biomas | [GitHub](https://github.com/KayKit-Game-Assets/KayKit-Medieval-Hexagon-Pack-1.0) | 37★ | 2024-04-26 | CC0 | Ninguno | Modelar yo: peor resultado |

Los repositorios no se actualizan desde 2023-2024. En figuras 3D importa poco: no son programas.

### Debes instalarla tú
Nada por ahora. Android Studio y Google Play, más adelante, como ya acordamos.

---

## 6. Tabla por roles (si eliges D)

| Rol | Qué investigó | Qué decidió | Qué entregará |
|---|---|---|---|
| 1. Productor | Fallo de Cauce y Squad Busters | Aspecto primero, reglas después | Alcance y recortes |
| 2. Diseñador | Rasgos de un roguelite | Riesgo por peso y combinaciones | Reglas y 15 mejoras |
| 3. Niveles | Salida y regreso | Aldea central y 3 anillos | Salas, biomas y tutorial |
| 4. Economía | Quejas por pago | El botín solo se gana jugando | Costes y recompensas |
| 5. UX | Archero 2 | Un dedo, ataque automático | Controles y accesibilidad |
| 6. Dirección de arte | Monument Valley 3 | Paleta y luz propias | Guía de estilo |
| 7. Artista 2D | Necesidad en 3D | Solo iconos | Iconos y retratos |
| 8. Artista 3D | KayKit, Quaternius y Kenney | **Ahora sí aplica:** KayKit | Figuras adaptados |
| 9. Artista UI | Capturas de los 10 juegos | Poco texto, botones grandes | HUD y menús |
| 10. Animador | 76 animaciones de KayKit | Usar unas 10 por personaje | Mezclas y tiempos de golpe |
| 11. VFX | Megabonk | Golpes que se sienten | Impactos, monedas y polvo |
| 12. Artista técnico | Límites en Android | Agrupar piezas; sombras simples en gama baja | Figuras ligeros y calidad por niveles |
| 13. Jugabilidad | Motores 3D web | Three.js | Movimiento, combate e IA |
| 14. Programador UI | Portales | HTML sobre el 3D | Pantallas y estados |
| 15. Backend | Necesidad de cuentas | No aplica en v1 | Nada |
| 16. Redes | PEAK y R.E.P.O. | No aplica en v1; cooperativo a futuro | Nada |
| 17. Sonido | Sensación de golpe | Cada golpe y moneda suena | Efectos y ambiente |
| 18. Compositor | Licencias | Música propia por capas | Tema y bucles |
| 19. QA | Emuladores frente a móvil real | Probar en tu móvil desde la muestra | Plan y mediciones |
| 20. Localización | Portales | ES/EN desde el inicio | Textos |
| 21. LiveOps | Caída de juegos de Roblox | Eventos ligeros | Calendario |
| 22. Datos | Referencias de la v1 | D1 ≥ 30 %, D7 ≥ 6 % | Eventos a medir |
| 23. Adquisición | Megabonk y vídeos virales | La pila de oro como imagen corta | Plan de 1.000 jugadores |
| 24. Comunidad | Reseñas | Responder y publicar cambios | Guía y notas |
| 25. ASO | Iconos de los 10 juegos | Héroe enterrado en oro | Nombre, icono y capturas |

"Codicia" es provisional: no he comprobado ese nombre ni marcas.

---

## 7. Fuentes

1. [Overbaked, qué hace bueno a un roguelike](https://overbaked.studio/blog/what-makes-a-good-roguelike/)
2. [GamesRadar, Megabonk](https://www.gamesradar.com/games/roguelike/out-of-nowhere-roguelike-hit-megabonk-has-sold-1-million-copies-in-2-weeks-solo-creator-says-ill-be-eating-spaghetti-with-extra-sauce-tonight/)
3. [GameDiscoverCo, enero de 2026](https://newsletter.gamediscover.co/p/january-2026s-top-selling-new-steam)
4. [ROLearn, Steal a Brainrot](https://rolearn.dev/case-studies/brainrot-game-meme-culture-25m-ccu/)
5. [Sensor Tower, noviembre de 2026](https://sensortower.com/blog/top-10-worldwide-mobile-games-by-revenue-and-downloads-in-november-2026)
6. [PocketGamer.biz](https://www.pocketgamer.biz/supercell-will-shut-down-squad-busters-next-year/) y [Game World Observer](https://gameworldobserver.com/2025/10/30/we-were-wrong-supercell-to-shut-down-squad-busters-two-years-after-games-release)
7. [GameDev Reports / AppMagic, casual 2026](https://gamedevreports.substack.com/p/appmagic-mobile-casual-games-in-h1)
8. [KayKit Adventurers, licencia](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0)
9. [Lootfall](https://play.google.com/store/apps/details?id=com.panzerdog.lootfall&hl=en) (la ficha dio error 404 al abrirla; solo vi el extracto)
10. [Steam, A Game About Digging A Hole](https://store.steampowered.com/news/app/3244220/view/537735054151909742)
11. [Mint, límites para three.js](https://docs.mint.gg/guides/webgpu-and-threejs-instancedmesh-batchedmesh-and-lod-performance-guide)
12. [Foundplay, motores en navegador](https://foundplay.io/research/browser-game-engine-benchmark) (una sola plataforma)
13. [Comparativa Kenney, Quaternius y KayKit](https://imersastudios.com/blog/posts/kenney-vs-quaternius-vs-kaykit/)

# Auditoría · `muestra-v1`

Fecha: 2026-12-29, versión 0.2.0. Esta rama ya incluye las clases, los sexos, la creación de personaje, las definitivas y los talentos que antes estaban solo en `fase-4-definitiva`.

## 1. Seguridad
| Revisión | Resultado |
|---|---|
| Claves, tokens y contraseñas, en todo el historial de todas las ramas | Ninguno. Búsqueda por patrones conocidos |
| Archivos `.env`, certificados y almacenes de claves | Ninguno, ni borrado |
| Correos personales | Ninguno; los commits usan la dirección privada de GitHub |
| Variables de entorno | El juego no usa. No se crea `.env.example` |
| Carpeta de figuras con un espacio en el nombre | **Nunca existió** en ninguna rama. La ruta siempre fue `public/modelos`. Se reescribieron textos para que la búsqueda dé cero |
| Vulnerabilidades en lo que se publica (`npm audit --omit=dev`) | 0 |

No hay nada que rotar.

## 2. Estado de cada sistema
**Hecho** = tiene archivo, prueba y captura. **Parcial** = funciona una parte. **No hecho** = no está en esta rama.

### Personajes
| Sistema | Estado | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| Guerrero | Hecho | `src/core/hero.ts` | Pulsa Guerrero en la creación | [02](docs/capturas/02-guerrero-masculino.png) |
| Guerrero masculino | Hecho | `src/view/assets.ts` | Pulsa Masculino | [02](docs/capturas/02-guerrero-masculino.png) |
| Guerrero femenino | Hecho | `src/view/assets.ts` | Pulsa Femenino | [03](docs/capturas/03-guerrero-femenino.png) |
| Mago | Hecho | `src/core/hero.ts` | Pulsa Mago en la creación | [04](docs/capturas/04-mago-masculino.png) |
| Mago masculino | Hecho | `src/view/assets.ts` | Pulsa Masculino | [04](docs/capturas/04-mago-masculino.png) |
| Mago femenino | Hecho | `src/view/assets.ts` | Pulsa Femenino | [05](docs/capturas/05-mago-femenino.png) |
| Cazador | Hecho | `src/core/hero.ts` | Pulsa Cazador en la creación | [06](docs/capturas/06-cazador-masculino.png) |
| Cazador masculino | Hecho | `src/view/assets.ts` | Pulsa Masculino | [06](docs/capturas/06-cazador-masculino.png) |
| Cazador femenino | Hecho | `src/view/assets.ts` | Pulsa Femenino | [07](docs/capturas/07-cazador-femenino.png) |
| Personalizar pelo | Hecho: 2 peinados por sexo y 7 colores | `src/core/hero.ts` | Toca un color de Pelo | [01](docs/capturas/01-creacion-personaje.png) |
| Personalizar piel | Hecho: 6 tonos | `src/core/hero.ts` | Toca un color de Piel | [01](docs/capturas/01-creacion-personaje.png) |
| Personalizar ropa | Hecho: 6 colores y sombrero; sin prendas distintas | `src/core/hero.ts` | Toca un color de Ropa | [01](docs/capturas/01-creacion-personaje.png) |

### Habilidades
| Sistema | Estado | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| Ataque básico, Guerrero | Hecho | `src/core/room.ts` | Acércate a un enemigo | [11](docs/capturas/11-combate.png) |
| 3 habilidades, Guerrero | Hecho: Giro, Embestida, Muro. Se llevan 2; la tercera, a nivel 4 | `src/core/hero.ts`, `room.ts` | Q o X en combate | [08](docs/capturas/08-habilidades.png) |
| Definitiva, Guerrero | Hecho | `src/core/talents.ts`, `room.ts` | V cuando brille | [definitivas](muestra/definitivas-y-talentos.png) |
| Pasiva, Guerrero | Parcial: 12 talentos pasivos elegibles; ninguna pasiva fija de nacimiento | `src/core/talents.ts` | Botón Héroe, desde nivel 3 | [definitivas](muestra/definitivas-y-talentos.png) |
| Ataque básico, Mago | Hecho | `src/core/room.ts` | Acércate a un enemigo | [combate](muestra/combate-b.png) |
| 3 habilidades, Mago | Hecho: Meteoro, Escarcha, Paso arcano. Se llevan 2; la tercera, a nivel 4 | `src/core/hero.ts`, `room.ts` | Q o X en combate | [04](docs/capturas/04-mago-masculino.png) |
| Definitiva, Mago | Hecho | `src/core/talents.ts`, `room.ts` | V cuando brille | [definitivas](muestra/definitivas-y-talentos.png) |
| Pasiva, Mago | Parcial: 12 talentos pasivos elegibles; ninguna pasiva fija de nacimiento | `src/core/talents.ts` | Botón Héroe, desde nivel 3 | [definitivas](muestra/definitivas-y-talentos.png) |
| Ataque básico, Cazador | Hecho | `src/core/room.ts` | Acércate a un enemigo | [combate](muestra/combate-c.png) |
| 3 habilidades, Cazador | Hecho: Andanada, Trampa, Salto atrás. Se llevan 2; la tercera, a nivel 4 | `src/core/hero.ts`, `room.ts` | Q o X en combate | [06](docs/capturas/06-cazador-masculino.png) |
| Definitiva, Cazador | Hecho | `src/core/talents.ts`, `room.ts` | V cuando brille | [definitivas](muestra/definitivas-y-talentos.png) |
| Pasiva, Cazador | Parcial: 12 talentos pasivos elegibles; ninguna pasiva fija de nacimiento | `src/core/talents.ts` | Botón Héroe, desde nivel 3 | [definitivas](muestra/definitivas-y-talentos.png) |

### Equipo
| Sistema | Estado | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| Equipo con imagen | Parcial: símbolos por tipo, no dibujos. El arma sí se ve en el héroe | `src/core/data.ts` | Botón Equipo | [09](docs/capturas/09-equipo.png) |
| Variedad por clase | Parcial: 3 armas y 1 legendaria o más por clase; armadura, amuleto y mochila comunes | `src/core/data.ts` | Mira el arma de cada clase | [02](docs/capturas/02-guerrero-masculino.png), [04](docs/capturas/04-mago-masculino.png), [06](docs/capturas/06-cazador-masculino.png) |
| Comparar | Hecho | `src/ui/ui.ts` | Toca un objeto de la mochila | [09](docs/capturas/09-equipo.png) |
| Equipar | Hecho, también en la cripta | `src/core/profile.ts` | Pulsa Equipar | [09](docs/capturas/09-equipo.png) |

### Mundo
| Sistema | Estado | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| Mapa: centro con anillos | No hecho. La aldea es el centro, pero no hay anillos ni pantalla de mapa | `src/view/places.ts` | — | [10, aldea](docs/capturas/10-mapa.png) |
| Puertas | Parcial: 1 abierta y 2 cerradas sin nada detrás | `src/view/places.ts` | Camina al norte | [10](docs/capturas/10-mapa.png) |
| Río de montaña al mar | Parcial: baja entre montañas hasta el mar, que solo asoma en el borde de la imagen | `river()` en `src/view/places.ts` | Sigue el río al sur | [10](docs/capturas/10-mapa.png), [21](docs/capturas/21-rio-y-playa.png) |
| Niveles, zona 1 (Cripta) | Hecho: 6 salas | `src/core/run.ts` | Entra por la puerta morada | [12](docs/capturas/12-zona-o-nivel.png) |
| Jefe, zona 1 (El Tesorero) | Hecho | `src/core/room.ts` | Llega a la sala 6 | [15, abierta con atajo de prueba](docs/capturas/15-jefe-atajo-de-prueba.png) |
| Zona 2 (Minas): niveles y jefe | No hecho | — | — | Pendiente |
| Zona 3 (Palacio): niveles y jefe | No hecho | — | — | Pendiente |

### Las 6 capas visuales
| Capa | Estado | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| 1. Movimiento procedural | Parcial: salto del acechador, temblor de cámara, partículas y monedas por código; los cuerpos usan animaciones grabadas | `src/view/stage.ts`, `fx.ts` | Pelea en una sala | [08](docs/capturas/08-habilidades.png) |
| 2. Materiales | Parcial: color y textura sencillos, sin metal ni rugosidad | `src/view/assets.ts` | Mira la aldea | [10](docs/capturas/10-mapa.png) |
| 3. Reflejos | No hecho | — | — | Pendiente |
| 4. Luces con brillo | Hecho: antorchas y botín con halo; sin resplandor de pantalla | `glow()` en `src/view/fx.ts` | Entra en la cripta | [12](docs/capturas/12-zona-o-nivel.png) |
| 5. Luz volumétrica 2D | Parcial: columnas de luz planas en salidas y botín | `beam()` en `src/view/fx.ts` | Mira «A casa» en una sala vencida | [12](docs/capturas/12-zona-o-nivel.png) |
| 6. Corrección de color | No hecho. Cada sala tiene su paleta, sin ajuste final de imagen | — | — | Pendiente |

### Generales
| Sistema | Estado | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| Controles móvil | Hecho; sin probar en un teléfono físico | `src/ui/input.ts` | Arrastra el dedo | [13](docs/capturas/13-movil-vertical.png), [14](docs/capturas/14-movil-horizontal.png) |
| Controles PC | Hecho; sin mando ni cambio de teclas | `src/ui/input.ts` | WASD | [10](docs/capturas/10-mapa.png) |
| Guardado y carga | Hecho | `src/ui/store.ts` | Recarga y pulsa Continuar | [17](docs/capturas/17-guardado.png) |
| Sonido | Parcial: existe y se activa; calidad no juzgada de oído, pruebas en silencio | `src/ui/audio.ts` | Juega con volumen | [18, ajuste](docs/capturas/18-ajustes.png) |
| Música | Parcial: por el mismo motivo | `src/ui/audio.ts` | Entra en la aldea | [18, ajuste](docs/capturas/18-ajustes.png) |
| Español e inglés | Hecho, con un bug (sección 6) | `src/ui/store.ts` | Pausa → Español / English | [19](docs/capturas/19-ingles.png) |
| Accesibilidad | Parcial: botones de 48 px, rareza con forma y color, quitar temblor, foco visible. También zurdos y botones grandes. Faltan texto grande y avisos para daltonismo | `src/ui/ui.css`, `ui.ts` | Pausa → Temblor | [18](docs/capturas/18-ajustes.png) |
| Monetización | No hecho | — | — | Pendiente |
| Analítica | No hecho. Hay un diario de prueba local que no se envía | `src/ui/diary.ts` | Pausa → Datos de prueba | [18](docs/capturas/18-ajustes.png) |

## 3. Capturas
Hechas sobre el juego compilado. Las de partida las consigue un piloto que solo pulsa teclas, sin tocar vida, daño ni botín. **Excepción:** la 15 abre la sala del jefe con un atajo.

| Pedida | Estado |
|---|---|
| [01-creacion-personaje](docs/capturas/01-creacion-personaje.png) | Hecha |
| [02-guerrero-masculino](docs/capturas/02-guerrero-masculino.png) | Hecha |
| [03-guerrero-femenino](docs/capturas/03-guerrero-femenino.png) | Hecha |
| [04-mago-masculino](docs/capturas/04-mago-masculino.png) | Hecha |
| [05-mago-femenino](docs/capturas/05-mago-femenino.png) | Hecha |
| [06-cazador-masculino](docs/capturas/06-cazador-masculino.png) | Hecha |
| [07-cazador-femenino](docs/capturas/07-cazador-femenino.png) | Hecha |
| [08-habilidades](docs/capturas/08-habilidades.png) | Hecha: panel de habilidades |
| [09-equipo](docs/capturas/09-equipo.png) | Hecha, con botín ganado jugando |
| [10-mapa](docs/capturas/10-mapa.png) | Hecha: la aldea. No hay pantalla de mapa |
| [11-combate](docs/capturas/11-combate.png) | Hecha |
| [12-zona-o-nivel](docs/capturas/12-zona-o-nivel.png) | Hecha: sala de tesoro |
| [13-movil-vertical](docs/capturas/13-movil-vertical.png) | Hecha, tamaño móvil simulado |
| [14-movil-horizontal](docs/capturas/14-movil-horizontal.png) | Hecha, tamaño móvil simulado |

Extra: [15 jefe](docs/capturas/15-jefe-atajo-de-prueba.png), [16 regreso](docs/capturas/16-regreso.png), [17 guardado](docs/capturas/17-guardado.png), [18 ajustes](docs/capturas/18-ajustes.png), [19 inglés](docs/capturas/19-ingles.png), [21 río y mar](docs/capturas/21-rio-y-playa.png). Las [definitivas](muestra/definitivas-y-talentos.png) y los [combates por clase](muestra/combate-b.png) son de la entrega anterior; las definitivas se tomaron con la barra llena por atajo.

## 4. Pruebas reales
| Comando | Resultado | Detalle |
|---|---|---|
| `npm run build` | Pasó | Sale idéntico al juego publicado |
| `npm run types` | Pasó | Sin errores |
| `npm test` | Pasó | 39 de 39 |
| `npm run e2e` | Pasó, con una prueba inestable | 16 de 16 superadas. La de la definitiva falló 1 vez de 10 (sección 6) y la de rendimiento depende de lo que haya abierto en el PC (sección 5) |
| `npm run equilibrio` | Terminó | Tabla en [docs/DATOS.md](docs/DATOS.md) |
| CI de GitHub (`.github/workflows/ci.yml`) | Pasó | Build y tests en cada subida; las e2e no corren ahí |

**Consola limpia**, comprobado en: creación de las tres clases, prólogo, aldea, combate, tesoro, regreso, equipar, recargar, ajustes y sala del jefe. No se comprobó cada rincón del juego.

## 5. Rendimiento
| Medida | Valor | Cómo |
|---|---|---|
| Fluidez en la aldea | 60 fps de mediana (16,7 ms); 95 % por debajo de 33,4 ms | Procesador frenado 4 veces |
| Fluidez con 12 enemigos | 60 fps de mediana (16,7 ms); 95 % por debajo de 33,4 ms: hay tirones | Procesador frenado 4 veces |
| Carga, 4G normal (9 Mb/s) | 5,1 s (primera muestra: 8,1 s) | Simulada, procesador frenado 4 veces |
| Carga, 4G lenta (1,6 Mb/s) | 12,7 s (primera muestra: 32,1 s) | Igual |
| Descarga hasta poder jugar | 2,1 a 2,6 MB | El resto llega mientras juegas |
| Tamaño del build | 4,71 MB | |
| Assets 3D | 3,85 MB en 13 archivos | |
| Código | 841 kB; 235 kB comprimido | |

Equipo: Windows 11, NVIDIA GTX 750 Ti, Chrome 159, WebKit 27.2. **Medida de fluidez poco fiable hoy:** otro juego usaba la misma tarjeta gráfica. La tabla recoge la última medición. De cinco de esta versión, dos cumplieron el límite; la versión anterior dio lo mismo (1 de 3). La mediana fue siempre de 60 fps. **Sin medir:** teléfonos reales, batería y calor.

## 6. Bugs conocidos
| Gravedad | Bug | Estado |
|---|---|---|
| Medio | Una pulsación puede perderse si el juego da un tirón de más de 140 ms justo entonces | Causa probable del fallo de la prueba de la definitiva (1 de 10); no demostrada |
| Medio | El idioma elegido en el título se olvida al recargar; el elegido en Pausa sí se guarda | Comprobado en la primera muestra; mismo código |
| Medio | Demasiado fácil: el jugador artificial «normal» gana el 98 % o más desde la 3.ª expedición | [docs/DATOS.md](docs/DATOS.md) |
| Leve | Al cambiar idioma en Pausa, el marcador queda vacío y dos botones siguen en español hasta cerrar | [Captura 19](docs/capturas/19-ingles.png) |
| Leve | En horizontal, la barra del jefe pisa la de carga | [Captura 15](docs/capturas/15-jefe-atajo-de-prueba.png) |
| Leve | En vertical, el rótulo de Tomo se encima con el precio de la taberna | [Captura 13](docs/capturas/13-movil-vertical.png) |
| Leve | El héroe puede quedar pisando el borde del río | [Captura 21](docs/capturas/21-rio-y-playa.png) |

### Corregidos en 0.2.0
| Gravedad | Bug | Arreglo |
|---|---|---|
| **Grave** | Abrir `/v1/` borraba partidas de mago o cazador | La primera muestra guarda con nombre propio. Comprobado en línea: la partida de nivel 7 sigue intacta |
| **Grave** | Una partida ilegible se sustituía sin aviso | Se guarda una copia y se avisa. Tiene prueba automática |
| Licencia | Faltaba el aviso de Three.js | Pausa → Licencias, en las dos versiones |

### Placeholders
- Iconos de salas y favores: emojis; cambian según el teléfono.
- Iconos de equipo: símbolos.
- Vecinos rescatados: la misma figura con otro color.
- Jefe: esqueleto agrandado, teñido y cargado de monedas.

### Se ve, pero no funciona
- Minas Ahogadas y Palacio del Rey: puertas cerradas sin contenido.
- El castillo del fondo es decorado.

### Funciona, pero se ve mal
- Caminos con borde en zigzag en el suelo de la aldea.
- Los obstáculos y andamios tapan al héroe en algunos puntos.
- Los objetos de un mismo tipo comparten icono; se distinguen solo por nombre y color.

### Riesgos
- Sin prueba en teléfonos reales ni con personas.
- Poco contenido: 4 enemigos, 1 jefe, 1 zona, 4 formas de sala.
- La dificultad se agota desde la 3.ª o 4.ª expedición.
- El guardado vive solo en el navegador: borrar sus datos borra la partida.
- El nombre «Valdehondo» no se ha buscado en registros de marcas.

## 7. Guardado
| Pregunta | Respuesta |
|---|---|
| Dónde | `localStorage` del navegador, solo en ese dispositivo |
| Nombres | `valdehondo.partida`, `valdehondo.ajustes`, `valdehondo.diario` y, si hizo falta, `valdehondo.partida.copia`. La primera muestra usa `valdehondo.v1.partida` |
| Formato | JSON. Esquema: `Profile` en `src/core/profile.ts` |
| Versión | `v: 1` |
| Contenido | Personaje, habilidades, nivel, atributos, talentos, equipo, mochila, monedas, hierro, pociones, edificios, nombres rescatados, conversaciones vistas y expedición en curso |
| Cuándo guarda | Al entrar en cada sala, al volver y al cambiar algo en la aldea. Cerrar a mitad de sala la reinicia |
| **¿Valdrá al actualizar?** | Sí para lo hecho hasta hoy: las partidas anteriores a las clases se abren y piden crear personaje. Si una versión futura no pudiera abrirla, se guarda copia y se avisa |
| Recuperar la copia | No hay botón; hay que hacerlo a mano |
| Nube | No existe |

## 8. Privacidad
| Dato | ¿Sí o no? |
|---|---|
| Datos personales | No. El apodo es opcional y no sale del dispositivo |
| Analítica | No. El diario de prueba queda en el dispositivo; solo sale si el jugador lo copia o comparte |
| Cuentas | No |
| Anuncios | No |
| Compras | No |
| Cookies | No; comprobado: 0 |
| Conexión a terceros | No; solo se conecta a `pieromazaro1-dev.github.io` |

El juego se sirve desde GitHub Pages: GitHub puede registrar la dirección IP de cada visita, como cualquier alojamiento.

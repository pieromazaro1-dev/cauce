# Auditoría · `muestra-v1`

Fecha: 2026-12-29. Se audita **solo esta rama**. Clases, sexos, creación de personaje, definitivas y talentos por clase existen en la rama `fase-4-definitiva` (https://pieromazaro1-dev.github.io/cauce/), pero **no aquí**: por eso figuran como no hechos.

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
| Guerrero | Parcial: es el único héroe, no una clase elegible | `src/view/stage.ts` | Pulsa Jugar | [02](docs/capturas/02-guerrero-masculino.png) |
| Mago | No hecho. Ágata lleva esa figura, pero es vecina | — | — | Pendiente |
| Cazador | No hecho. Brasa usa la figura de pícara, pero es vecina | — | — | Pendiente |
| Guerrero masculino | Parcial: figura fija, sin elección de sexo | `src/view/stage.ts` | Pulsa Jugar | [02](docs/capturas/02-guerrero-masculino.png) |
| Guerrero femenino | No hecho | — | — | Pendiente |
| Mago masculino y femenino | No hecho | — | — | Pendiente |
| Cazador masculino y femenino | No hecho | — | — | Pendiente |
| Personalizar pelo | No hecho | — | — | Pendiente |
| Personalizar piel | No hecho | — | — | Pendiente |
| Personalizar ropa | No hecho. La armadura puesta solo cambia el tono | `gear()` en `src/view/stage.ts` | — | Pendiente |

### Habilidades
| Sistema | Estado | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| Ataque básico, Guerrero | Hecho | `src/core/room.ts` | Acércate a un enemigo | [11](docs/capturas/11-combate.png) |
| 3 habilidades, Guerrero | Parcial: 1 de 3 (giro) | `src/core/room.ts` | Q en combate | [08](docs/capturas/08-habilidades.png) |
| Definitiva, Guerrero | No hecho | — | — | Pendiente |
| Pasiva, Guerrero | Parcial: 4 talentos en parejas; ninguna pasiva propia de clase | `src/core/data.ts` | Botón Héroe, desde nivel 3 | [Héroe](muestra/4-heroe.png) |
| Ataque, habilidades, definitiva y pasiva, Mago | No hecho | — | — | Pendiente |
| Ataque, habilidades, definitiva y pasiva, Cazador | No hecho | — | — | Pendiente |

### Equipo
| Sistema | Estado | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| Equipo con imagen | Parcial: símbolos por tipo, no dibujos. El arma sí se ve en el héroe | `src/core/data.ts` | Botón Equipo | [09](docs/capturas/09-equipo.png) |
| Variedad por clase | No hecho: 16 objetos comunes a todos | `src/core/data.ts` | — | Pendiente |
| Comparar | Hecho | `src/ui/ui.ts` | Toca un objeto de la mochila | [09](docs/capturas/09-equipo.png) |
| Equipar | Hecho, solo en la aldea | `src/core/profile.ts` | Pulsa Equipar | [09](docs/capturas/09-equipo.png) |

### Mundo
| Sistema | Estado | Archivo | Cómo probarlo en 1 paso | Captura |
|---|---|---|---|---|
| Mapa: centro con anillos | No hecho. La aldea es el centro, pero no hay anillos ni pantalla de mapa | `src/view/places.ts` | — | [10, aldea](docs/capturas/10-mapa.png) |
| Puertas | Parcial: 1 abierta y 2 cerradas sin nada detrás | `src/view/places.ts` | Camina al norte | [10](docs/capturas/10-mapa.png) |
| Río de montaña al mar | Parcial: baja entre montañas hasta la playa; la cámara no llega a mostrar bien el mar | `river()` en `src/view/places.ts` | Sigue el río al sur | [20](docs/capturas/20-rio-y-montanas.png), [21](docs/capturas/21-rio-y-playa.png) |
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
| Guardado y carga | Hecho, con un bug grave (sección 6) | `src/ui/store.ts` | Recarga y pulsa Continuar | [17](docs/capturas/17-guardado.png) |
| Sonido | Parcial: existe y se activa; calidad no juzgada de oído, pruebas en silencio | `src/ui/audio.ts` | Juega con volumen | [18, ajuste](docs/capturas/18-ajustes.png) |
| Música | Parcial: por el mismo motivo | `src/ui/audio.ts` | Entra en la aldea | [18, ajuste](docs/capturas/18-ajustes.png) |
| Español e inglés | Hecho, con un bug (sección 6) | `src/ui/store.ts` | Pausa → Español / English | [19](docs/capturas/19-ingles.png) |
| Accesibilidad | Parcial: botones de 48 px, rareza con forma y color, quitar temblor, foco visible. Faltan texto grande, zurdos y avisos para daltonismo | `src/ui/ui.css`, `ui.ts` | Pausa → Temblor | [18](docs/capturas/18-ajustes.png) |
| Monetización | No hecho | — | — | Pendiente |
| Analítica | No hecho | — | — | Pendiente |

## 3. Capturas
Hechas sobre el juego compilado. Las de partida las consigue un piloto que solo pulsa teclas, sin tocar vida, daño ni botín. **Única excepción:** la 15 abre la sala del jefe con un atajo.

| Pedida | Estado |
|---|---|
| 01-creacion-personaje | **Pendiente**: no existe en esta rama |
| [02-guerrero-masculino](docs/capturas/02-guerrero-masculino.png) | Hecha: el héroe único |
| 03-guerrero-femenino | **Pendiente**: no existe |
| 04-mago-masculino, 05-mago-femenino | **Pendientes**: no existen |
| 06-cazador-masculino, 07-cazador-femenino | **Pendientes**: no existen |
| [08-habilidades](docs/capturas/08-habilidades.png) | Hecha: el giro, única habilidad |
| [09-equipo](docs/capturas/09-equipo.png) | Hecha, con botín ganado jugando |
| [10-mapa](docs/capturas/10-mapa.png) | Hecha: la aldea. No hay pantalla de mapa |
| [11-combate](docs/capturas/11-combate.png) | Hecha |
| [12-zona-o-nivel](docs/capturas/12-zona-o-nivel.png) | Hecha: sala de tesoro |
| [13-movil-vertical](docs/capturas/13-movil-vertical.png), [14-movil-horizontal](docs/capturas/14-movil-horizontal.png) | Hechas en tamaño móvil simulado |

Extra: [15 jefe](docs/capturas/15-jefe-atajo-de-prueba.png), [16 regreso](docs/capturas/16-regreso.png), [17 guardado](docs/capturas/17-guardado.png), [18 ajustes](docs/capturas/18-ajustes.png), [19 inglés](docs/capturas/19-ingles.png), [20](docs/capturas/20-rio-y-montanas.png) y [21 río](docs/capturas/21-rio-y-playa.png).

## 4. Pruebas reales
| Comando | Resultado | Detalle |
|---|---|---|
| `npm run build` | Pasó | Sale idéntico al juego publicado en `/v1/` |
| `npm run types` | Pasó | Sin errores |
| `npm test` | Pasó | 16 de 16 |
| `npm run e2e` | Pasó | 5 de 5: 4 recorridos y 1 de rendimiento |
| `npm run equilibrio` | Terminó | Tabla en [docs/DATOS.md](docs/DATOS.md) |
| CI de GitHub (`.github/workflows/ci.yml`) | Pendiente de la primera ejecución | Build y tests en cada subida; las e2e no corren ahí |

**Consola limpia**, comprobado en: una expedición corta completa en Chrome (aldea, combate, tesoro, regreso, equipar y recargar), la sala del jefe, los ajustes, y el arranque del link público en Chrome y en WebKit (el motor de Safari). No se comprobó cada rincón del juego.

## 5. Rendimiento
| Medida | Valor | Cómo |
|---|---|---|
| Fluidez en la aldea | 60 fps de mediana (16,7 ms; 95 % por debajo de 16,9) | Procesador frenado 4 veces |
| Fluidez con 12 enemigos | 60 fps de mediana (16,7 ms); 95 % por debajo de 33,6 ms: hay tirones | Procesador frenado 4 veces |
| Carga, 4G normal (9 Mb/s) | 8,1 s | Simulada, procesador frenado 4 veces |
| Carga, 4G lenta (1,6 Mb/s) | **32,1 s** | Igual |
| Carga del link público | 2,7 s en Chrome; 3,9 s en WebKit | Conexión de este PC, sin frenar |
| Tamaño del build | 6,48 MB; 5,92 MB descargados | |
| Assets 3D | 5,70 MB en 13 archivos | |
| Código | 763 kB; 208 kB comprimido | |

Equipo: Windows 11, NVIDIA GTX 750 Ti, Chrome 159, WebKit 27.2. **Sin medir:** teléfonos reales, batería y calor. La tarjeta gráfica no se frenó: un móvil modesto puede ir peor.

## 6. Bugs conocidos
| Gravedad | Bug | Estado |
|---|---|---|
| **Grave** | `/cauce/` y `/cauce/v1/` guardan con el mismo nombre. Abrir la muestra con una partida de la versión nueva que lleve arma de mago o cazador la **borra** | Comprobado: nivel 7 y 99 monedas pasaron a nivel 1 y 0. Con espada no se borró |
| **Grave** | Si el guardado está dañado o no se reconoce, se sustituye por uno nuevo sin aviso ni copia | Mismo origen que el anterior |
| Medio | El idioma elegido en el título se olvida al recargar; el elegido en Pausa sí se guarda | Comprobado |
| Medio | Un botón pulsado durante un golpe se pierde pasados 140 ms | Visto en el código |
| Medio | Armas desiguales: victorias con espada 17 %, hacha 35 %, mandoble 57 % | Medido antes en `ANALISIS_TOP.md` de `fase-1-valdehondo`; no repetido hoy |
| Medio | El favor Avaricia supera claramente al resto | Igual |
| Leve | Al cambiar idioma en Pausa, el marcador del fondo queda vacío hasta cerrar | Comprobado |
| Leve | En vertical, el rótulo de Tomo se encima con el precio de la taberna | [Captura 13](docs/capturas/13-movil-vertical.png) |
| Leve | El héroe puede quedar pisando el borde del río | [Captura 21](docs/capturas/21-rio-y-playa.png) |

Ninguno se corrigió: el encargo pide no construir y estos arreglos cambian el juego. Esperan aprobación.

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
- Carga de 32 s en red lenta: parte de los jugadores se irá antes.
- Sin prueba en teléfonos reales ni con personas.
- Poco contenido: 4 enemigos, 1 jefe, 4 formas de sala.
- Desde la 4.ª expedición el jugador artificial «normal» gana el 98 %: la dificultad se agota.
- El guardado vive solo en el navegador: borrar sus datos borra la partida.
- El nombre «Valdehondo» no se ha buscado en registros de marcas.
- El juego publicado no incluye el aviso de licencia de Three.js ([LICENCIAS.md](LICENCIAS.md)).

## 7. Guardado
| Pregunta | Respuesta |
|---|---|
| Dónde | `localStorage` del navegador, solo en ese dispositivo |
| Nombres | `valdehondo.partida` (partida) y `valdehondo.ajustes` (idioma, sonido, música, temblor) |
| Formato | JSON. Esquema: `Profile` en `src/core/profile.ts` |
| Versión | `v: 1` |
| Contenido | Nivel, atributos, talentos, equipo, mochila, monedas, hierro, pociones, edificios, nombres rescatados, conversaciones vistas y expedición en curso |
| Cuándo guarda | Al entrar en cada sala, al volver y al cambiar algo en la aldea. Cerrar a mitad de sala la reinicia |
| **¿Valdrá al actualizar?** | De esta muestra a `fase-4-definitiva`: preparado para ello, con prueba propia en esa rama; no repetida hoy. **Al revés, no:** puede borrarse |
| Copia o nube | No existe |

## 8. Privacidad
| Dato | ¿Sí o no? |
|---|---|
| Datos personales | No |
| Analítica | No |
| Cuentas | No |
| Anuncios | No |
| Compras | No |
| Cookies | No; comprobado: 0 |
| Conexión a terceros | No; solo se conecta a `pieromazaro1-dev.github.io` |

El juego se sirve desde GitHub Pages: GitHub puede registrar la dirección IP de cada visita, como cualquier alojamiento.

# Valdehondo
**▶ Jugar: https://pieromazaro1-dev.github.io/valdehondo/** (PC o móvil, sin instalar)

RPG roguelite 3D para navegador: baja a mazmorras de seis salas, carga monedas que pesan y decide cuándo volver.
Con lo que traigas a casa mejoras tu equipo y reconstruyes la aldea.

![Valdehondo: aldea, combate, jefe, equipo y mapa](docs/capturas/119-m8-tienda.jpg)

> **Versión 0.29.0**, 2027-01-02. Rama oficial: `fase-rpg-9`; de ella sale la web, y `main` se iguala al publicar. Las demás ramas: [`RAMAS.md`](RAMAS.md).
> Se puede jugar de principio a fin. Probado en un teléfono Android real; falta iPhone y la prueba con personas. Estado detallado: [`AUDITORIA.md`](AUDITORIA.md).

## Qué hay hoy
**Cinco zonas**, de seis salas cada una:

| Zona | Cómo se abre | Lo suyo | Jefe |
|---|---|---|---|
| Cripta del Borde | Desde el principio | Pinchos y sarcófagos | El Tesorero y la Campanera |
| Bosque de la Umbría | Venciendo en la Cripta | Zarzas que brotan y se cortan | La Madre Zarza |
| Ruinas del Archivo | Venciendo en el Bosque | Un rayo que gira; las columnas lo tapan | El Archivista |
| Palacio del Rey | Venciendo en las Ruinas | Losas que cobran monedas | El Rey sin Nombre; dos finales |
| Minas Ahogadas, opcional | Venciendo en la Cripta | Agua que sube y arrastra | El Capataz |

**De la aldea a cada zona se va a pie.** Cada región tiene un camino seguro, otro peligroso con cofre, un atajo que se abre para siempre y un vecino con consejos. A lo que ya conoces puedes ir directo desde el mapa. El inicio enseña una cosa cada vez, y «Ya sé jugar» se lo salta. Detalle: [`PROGRESO_INICIO.md`](PROGRESO_INICIO.md).

**Tres clases.** Cada una lleva sus tres habilidades a la vez; la tercera se abre a nivel 4:

| Clase | Habilidades | Definitiva | Pasiva |
|---|---|---|---|
| Guerrero | Giro, Embestida, Muro | Terremoto | Temple |
| Mago | Meteoro, Escarcha, Paso arcano | Lluvia de estrellas | Resonancia |
| Cazador | Andanada, Trampa, Salto atrás | Tormenta de saetas | Rastro |

Hay 36 talentos, 12 por clase en dos rutas. **No hay nivel máximo:** tras la historia siguen la maestría, el renombre, los contratos y la Pesadilla, que no tiene fondo.

**Cada expedición cambia.** Las salas se generan con una semilla, que se puede compartir para jugar la misma. Las monedas pesan, hacen ruido y, si caes, tu bolsa te espera donde la dejaste.

**Suena propio.** Nueve piezas de música y casi todos los efectos están escritos en código para este juego; solo los pasos en el agua son una grabación, de uso libre. El peligro añade capas a la música.

**Equipo.** Seis huecos: arma, casco, armadura, botas, amuleto y mochila. Son 69 objetos normales y 24 legendarios, en cuatro rarezas, con seis conjuntos. Se comparan, mejoran, funden, crean, compran y venden solo con monedas y materiales del juego. Arma, armadura, casco y botas se ven en el personaje.

**Personalización.** Masculino o femenino, dos peinados por sexo, 7 colores de pelo, 6 tonos de piel, 6 colores de ropa, sombrero y apodo. El casco se puede ocultar.

**Seis capas visuales**, las seis hechas:

| Capa | Qué se ve |
|---|---|
| 1. Movimiento | Viento, agua con corriente, llamas, polvo, aves y vecinos que pasean |
| 2. Materiales | Piedra, madera, metal, tela y cuero, con acabado propio por zona |
| 3. Reflejos | Agua, hielo y mármol, con ondas |
| 4. Luces | Faroles, ventanas, antorchas, hechizos y botín con resplandor |
| 5. Luz volumétrica | Haces entre árboles y puertas, bruma baja |
| 6. Color por zona | Aldea cálida, Cripta fría, Bosque húmedo, Ruinas doradas y Palacio apagado |

**No existe todavía:** tienda con dinero real, anuncios ni publicación en Google Play. Hay un [APK de prueba](docs/ANDROID.md).

## Cómo se juega
Crea tu personaje: Guerrero, Mago o Cazador. Sal del prólogo, camina hasta la puerta morada y baja. Cada jefe abre la zona siguiente. El héroe ataca solo; tú te mueves, esquivas y usas tres habilidades y la definitiva. Círculo rojo = golpe que viene. Cuantas más monedas cargas, más lento vas. Si caes, pierdes lo que llevabas y conservas el nivel. Cada sala vencida te deja volver a casa.

| Acción | Móvil | PC |
|---|---|---|
| Moverse | Arrastrar el dedo por la pantalla | WASD o flechas |
| Atacar | Automático | Automático |
| Esquivar | Botón azul | Espacio |
| Habilidad 1 / 2 / 3 | Botones dorados | Q o J / X o K / Z. También 1, 2 y 3 |
| Definitiva | Botón que brilla al llenarse | V o L |
| Poción | Botón verde | R |
| Soltar monedas | Botón de la moneda con flecha | F |
| Hablar, abrir, entrar | Botón que aparece | E o Intro |
| Equipo / Héroe | Botones inferiores; en la cripta, 🎒 y el retrato | I / C |
| Mapa | Botón inferior en la aldea | M |
| Silencio | 🔊 | N |
| Pausa y ajustes | ❚❚ | Esc |

**Tu partida vive en tu navegador.** En «Mis partidas» puedes crear una cuenta opcional, con Google o correo, para tenerla en la nube; o copiar un código y pasarla a mano.

## Requisitos
- **Node 26.15.1** (versión probada) y npm 11.21.3.
- Google Chrome instalado, solo para las pruebas `e2e`.
- No usa claves ni variables de entorno; por eso no hay `.env.example`.

## Comandos, en orden
```bash
git clone -b fase-rpg-9 https://github.com/pieromazaro1-dev/valdehondo.git
cd cauce
npm ci                 # 1. instalar
npm run dev            # 2. correr local (abre la dirección que muestra)
npm run build          # 3. build (incluye typecheck)
npx vite preview       # 4. preview de lo compilado
npm test               # 5. tests de reglas
npm run e2e            # 6. pruebas en navegador (necesita el paso 3)
npm run types          # 7. typecheck solo
```

## Estructura breve
```text
index.html → src/main.ts   entrada y bucle del juego
src/core/                  reglas y datos, sin gráficos
src/view/                  mundo 3D, cámara, luces y efectos
src/ui/                    menús, controles y guardado
src/audio/                 música, efectos y ambiente
src/cloud/                 cuentas y partida en la nube (Firebase)
src/ads/                   enchufe para anuncios (hoy, apagado)
public/modelos/            figuras 3D y animaciones
docs/                      juego compilado + documentos y capturas
tests/  e2e/  tools/       pruebas y utilidades
tienda/                    icono, capturas y fichas ES/EN, sin publicar
```

## Documentos
| Documento | Para qué |
|---|---|
| [RAMAS.md](RAMAS.md) | Qué hay en cada rama y cuál es la oficial |
| [ARBOL.md](ARBOL.md) | Todos los archivos y la ruta de cada sistema |
| [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md) | Cómo funciona y qué tocar para cambiarlo |
| [docs/DATOS.md](docs/DATOS.md) | Números del juego |
| [AUDITORIA.md](AUDITORIA.md) | Estado real, pruebas, bugs y privacidad |
| [LICENCIAS.md](LICENCIAS.md) | Librerías, recursos y herramientas |
| [CHANGELOG.md](CHANGELOG.md) | Cambios por versión |
| [docs/ANDROID.md](docs/ANDROID.md) | La app de Android: instalar, fabricar y lo que falta para Google Play |
| [docs/ANUNCIOS.md](docs/ANUNCIOS.md) | Anuncios: apagados; reglas para cuando los haya |
| [docs/CUENTAS.md](docs/CUENTAS.md) | Cuentas: cómo funcionan, límites y configuración |
| [tienda/LEEME.md](tienda/LEEME.md) | Material de tienda y lo que falta para publicar |
| [MUESTRA.md](MUESTRA.md) | Histórico: guía y vídeo de la muestra 0.2.0 |
| [manifiesto.json](manifiesto.json) | Este resumen, para máquinas |
| [DISENO_RPG.md](DISENO_RPG.md) | Diseño previsto; no todo existe |
| [INVESTIGACION.md](INVESTIGACION.md), [INVESTIGACION_V2.md](INVESTIGACION_V2.md), [IDEAS_FUTURAS.md](IDEAS_FUTURAS.md) | Estudio previo e ideas guardadas |
| [ANALISIS_TOP.md](ANALISIS_TOP.md), [ESTUDIO_DEFINITIVA_TALENTOS.md](ESTUDIO_DEFINITIVA_TALENTOS.md) | Comparación con otros juegos |
| [PRUEBA_MOVIL.md](PRUEBA_MOVIL.md) | Guion para probar con personas |
| [HERRAMIENTAS.md](HERRAMIENTAS.md), [RESUMEN_FASE.md](RESUMEN_FASE.md) | Herramientas instaladas; el resumen es histórico |

## Licencia
Del proyecto: todos los derechos reservados ([`LICENSE`](LICENSE)). Recursos de terceros: [`LICENCIAS.md`](LICENCIAS.md).

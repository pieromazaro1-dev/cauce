# Valdehondo
RPG roguelite 3D para navegador: baja a una cripta de seis salas, carga monedas que pesan y decide cuándo volver.
Con lo que traigas a casa mejoras tu equipo y reconstruyes la aldea.

**▶ Jugar: https://pieromazaro1-dev.github.io/cauce/** (PC o móvil, sin instalar)

![Aldea de Valdehondo](docs/capturas/84-final-aldea.jpg)

> **Estado: muestra, no versión final.** Tres clases, dos sexos, cinco zonas y dos finales. Qué está hecho y qué no: [`AUDITORIA.md`](AUDITORIA.md).
> Rama `fase-rpg-9`, versión 0.10.1: es el juego principal, con la partida de siempre. La carpeta de prueba https://pieromazaro1-dev.github.io/cauce/rpg9/ usa una copia.
> La primera muestra sigue en https://pieromazaro1-dev.github.io/cauce/v1/ con su propio guardado.

## Cómo se juega
Crea tu personaje: Guerrero, Mago o Cazador. Sal del prólogo, camina hasta la puerta morada y baja. Cada jefe abre la zona siguiente: Cripta, Bosque, Ruinas y Palacio. El héroe ataca solo; tú te mueves, esquivas y usas tres habilidades y la definitiva. Círculo rojo = golpe que viene. Cuantas más monedas cargas, más lento vas. Si caes, pierdes lo que llevabas y conservas el nivel. Cada sala vencida te deja volver a casa.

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
| Pausa y ajustes | ❚❚ | Esc |

## Requisitos
- **Node 26.15.1** (versión probada) y npm 11.21.3.
- Google Chrome instalado, solo para las pruebas `e2e`.
- No usa claves ni variables de entorno; por eso no hay `.env.example`.

## Comandos, en orden
```bash
git clone -b fase-rpg-9 https://github.com/pieromazaro1-dev/cauce.git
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
src/ui/                    menús, controles, sonido y guardado
public/modelos/            figuras 3D y animaciones
docs/                      juego compilado + documentos y capturas
tests/  e2e/  tools/       pruebas y utilidades
```

## Documentos
| Documento | Para qué |
|---|---|
| [ARBOL.md](ARBOL.md) | Todos los archivos y la ruta de cada sistema |
| [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md) | Cómo funciona y qué tocar para cambiarlo |
| [docs/DATOS.md](docs/DATOS.md) | Números del juego |
| [AUDITORIA.md](AUDITORIA.md) | Estado real, pruebas, bugs y privacidad |
| [LICENCIAS.md](LICENCIAS.md) | Librerías, recursos y herramientas |
| [CHANGELOG.md](CHANGELOG.md) | Cambios por versión |
| [MUESTRA.md](MUESTRA.md) | Guía de la muestra y vídeo |
| [manifiesto.json](manifiesto.json) | Este resumen, para máquinas |
| [DISENO_RPG.md](DISENO_RPG.md) | Diseño previsto; no todo existe |
| [INVESTIGACION.md](INVESTIGACION.md), [INVESTIGACION_V2.md](INVESTIGACION_V2.md), [IDEAS_FUTURAS.md](IDEAS_FUTURAS.md) | Estudio previo e ideas guardadas |
| [ANALISIS_TOP.md](ANALISIS_TOP.md), [ESTUDIO_DEFINITIVA_TALENTOS.md](ESTUDIO_DEFINITIVA_TALENTOS.md) | Comparación con otros juegos |
| [PRUEBA_MOVIL.md](PRUEBA_MOVIL.md) | Guion para probar con personas |
| [HERRAMIENTAS.md](HERRAMIENTAS.md), [RESUMEN_FASE.md](RESUMEN_FASE.md) | Herramientas instaladas y resumen de la entrega 1 |

## Licencia
Del proyecto: pendiente de decisión. Recursos de terceros: [`LICENCIAS.md`](LICENCIAS.md).

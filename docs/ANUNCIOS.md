# Anuncios opcionales

**Apagados desde la 0.20.1.** Lo que sigue describe cómo funcionaban y cómo volverían con un proveedor real.

Hoy todos son **simulados** y así lo dice la pantalla. No hay SDK, ni claves, ni peticiones a internet.

## Reglas
- Uno cada 10 minutos, siempre a petición de quien juega. Nunca salta solo.
- Se elige el premio antes de verlo. Cerrarlo, o que no cargue, no gasta nada.
- Se pueden quitar en Pausa: «Ofrecer anuncios opcionales: no».
- Solo hay premio y espera si se ve entero.

## Experiencia extra
| Vez de hoy | 1 | 2 | 3 | 4 | 5 | 6 o más |
|---|---|---|---|---|---|---|
| Extra | +10 % | +15 % | +20 % | +25 % | +25 % | +25 % |
| Minutos | 5 | 7 | 9 | 11 | 13 | 15 |

- Cuenta en enemigos de sala y en el altar. No cuenta en jefes, en lo que aparece en su sala ni en contratos.
- El tiempo solo corre dentro de las salas donde sirve: se para en la aldea, en Pausa y ante el jefe.
- La cuenta vuelve a empezar cada día (hora UTC), salvo que quede algo activo.

## Alternativas
| Premio | Qué da | Límite |
|---|---|---|
| Levantarse | 40 % de la vida y la mitad de las monedas | Una vez por expedición. No ante jefes, ni en la Pesadilla, ni en semillas compartidas, ni en la primera caída, que ya es gratis. La expedición deja de contar para récords |
| Poción | 1 más | Hasta llevar 4 |
| Cambiar una común | Otra pieza: 2 de cada 3 veces común, 1 de cada 3 rara | Nunca épica ni legendaria |
| Descuento | 10 % en la próxima pieza de Olmo | Uno sin gastar a la vez |

## Conectar un proveedor real
Requiere aprobación del dueño del proyecto: trae SDK de terceros, cuenta, privacidad y consentimiento.

1. Escribir un objeto con la forma `AdProvider` de `src/ads/provider.ts`: `test: false`, `ready()` y `show()`, que devuelve `done`, `closed` o `failed`.
2. En `src/main.ts`, cambiar `useProvider(simulated)` por `useProvider(elNuevo)`.

La espera, los premios, las pantallas y el guardado no cambian. El rótulo «de prueba» desaparece solo. El sonido del juego se calla mientras dura.

Los números están en `AD`, en `src/core/ads.ts`. Todo vive en el aparato: quien edite su partida puede saltarse la espera. Con dinero real de por medio, el premio debería confirmarlo un servidor.

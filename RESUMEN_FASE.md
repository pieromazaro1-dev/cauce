# Valdehondo · Entrega 1

RPG roguelite 3D: bajas a la cripta, peleas, cargas monedas que fueron personas y decides cuándo volver a casa.

## Qué hay
- **Aldea** con Tomo, Brasa y Ágata (y el Cobrador tras la primera muerte), 3 edificios que reconstruir, río de la montaña al mar, una puerta abierta y dos cerradas.
- **Expedición** de 6 salas con puertas a elegir: combate, élite, tesoro, altar, mercader, historia, jefe y una sala secreta.
- **Combate**: ataque automático, esquiva, giro, 3 armas distintas, 4 enemigos, 3 tipos de élite y jefe con armadura de monedas.
- **Progresión**: 20 niveles, 3 atributos, 4 talentos, 4 huecos de equipo, 4 rarezas, 4 legendarias con regla propia, forja, 10 favores por expedición.
- **Historia**: introducción, conversaciones que cambian con lo que haces, 4 encargos, 5 vecinos que regresan y un giro al vencer al jefe.
- Español e inglés, guardado al entrar en cada sala, música y sonidos propios.

## Comprobado
| Prueba | Resultado |
|---|---|
| Reglas (`npm test`) | 16 de 16 |
| Navegador en tamaño móvil (`npm run e2e`) | 4 de 4, con una expedición entera |
| Rendimiento, procesador 4× más lento, 12 enemigos | 16,7 ms por imagen (60 fps), 101 dibujos |
| Peso total | 6,2 MB |

Dificultad según un jugador artificial (40 partidas por perfil; victorias en la 1.ª → 6.ª expedición): novato 0 % → 70 %, normal 15 % → 100 %, experto 50 % → 100 %. Es una orientación, no sustituye a personas.

## Límites conocidos
- El rendimiento se midió en este PC con tarjeta gráfica dedicada, no en un móvil real.
- La prueba de expedición completa usa ayudas (vida infinita y golpes letales): comprueba el recorrido, no la dificultad.
- El equipo encontrado se puede usar al volver a la aldea, no durante la expedición.
- Vecinos y personajes comparten figuras con distinto color. Iconos de favores y salas: emojis provisionales.
- Zonas 2 y 3 cerradas. Sin monetización ni versión Android todavía.

## Probar
`npm install`, `npm run build`, `npm run dev:movil` y abrir la dirección que aparece.
Teclado: WASD, Espacio esquiva, Q giro, E usar, R poción, F soltar monedas, Esc pausa.

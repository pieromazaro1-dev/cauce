# Fase 1: prototipo jugable

Rama `fase-1-prototipo`. Pregunta que responde: **¿es divertido trazar el río y cerrar zonas?**

## Hecho
- Trazo de río, cierre al volver al agua o al cruzar el propio trazo, y floración de lo encerrado.
- Mapa por anillos: manantial en el centro, dos barreras con una puerta cada una, mar en el borde.
- 3 enemigos: errante, cazador (busca tu trazo) y secador (seca tu agua). El agua separada del manantial se seca.
- 8 mejoras, 3 gotas de vida, victoria, derrota y reinicio inmediato.
- Joystick flotante, teclado, pausa, sonido, vibración, ES/EN y movimiento reducido.
- Arte provisional dibujado por código.

## Comprobado
- 13 pruebas de reglas y 4 en Chrome emulando un móvil, incluido el trazo con el dedo.
- Tipos limpios. JavaScript: 424 KB comprimido.
- Fluidez en el PC con CPU 4 veces más lenta: mediana 16,7 ms por imagen (60 fps). **No sustituye a un móvil real.**
- Equilibrio con bots, 24 rondas por perfil: el prudente gana 8 y sus rondas duran unos 5 min; el normal gana 1; el temerario, 0. Son bots simples: orientan, no dicen si divierte.

## Falta
- Probar en un móvil real y con personas.
- Jefe final, 2 enemigos y 4 mejoras más, semillas, espíritus y guardado a mitad de ronda.
- Arte, animación y música definitivos. ESLint.

## Riesgos
- Diversión sin validar: si no convence tras dos rondas de ajuste, pasamos a Represa.
- Dificultad quizá alta para quien empieza.
- iPhone y Safari sin probar.

## Cómo probarlo
`npm install`, `npm run build`, `npm run dev:movil`, y abrir la dirección "Network" en un móvil con la misma wifi.
Pruebas: `npm test`, `npm run e2e` (necesita `npm run build` antes), `npm run equilibrio`.

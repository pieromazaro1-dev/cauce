# FASE 7 · Tutorial con pausa activa

**Fuera de esta fase:** historia del prólogo, cinemática y lecciones de la primera expedición, salvo que choquen.

**Problema:** el tutorial es muy básico. Nadie explica los controles con calma.

## 7.1 Pausa activa
Al empezar el prólogo, antes del primer enemigo, el mundo se detiene: sin enemigos, golpes ni tiempo. Pero **el héroe sí responde**, para probar cada control sin riesgo.

- El círculo rojo de práctica **no quita vida**. El de hoy (`warn()` en `lesson.ts`) sí: cámbialo.
- Una tarjeta cada vez, con dibujo grande animado y una frase de 12 palabras como máximo.
- Pasa a la siguiente cuando el jugador **lo hace**, no con «Siguiente». Si en 8 s no lo consigue, el dibujo insiste; a los 20 s aparece «Seguir».
- Progreso visible: 2 de 5. «Ya sé jugar» siempre a mano.
- Amplía `Lesson` y usa `room.hold`. Al acabar sigue el prólogo de siempre, sin repetir lo enseñado.

## 7.2 Según dónde se juega
Manda la última entrada usada (`byKeys()`). Si cambia a mitad, la tarjeta se redibuja en el mismo paso.

| Paso | PC | Móvil y tableta |
|---|---|---|
| Moverse | Teclas W A S D dibujadas; también flechas. La tecla pulsada se ilumina | Pulgar que arrastra. «Apoya el dedo y arrastra» |
| Esquivar | Barra espaciadora. «Sal del círculo rojo» | El botón real, encendido en su sitio |
| Atacar | «Acércate: atacas solo», con un muñeco de práctica | Igual |
| Usar | E: abrir, hablar, entrar | El botón que aparece |
| Menú y pausa | I, C y Esc | El botón del menú y el de pausa, señalados en su sitio |

- Móvil: señala los botones **reales** en su posición, también en zurdo.
- Tableta: el dibujo coloca las manos en los bordes y los textos crecen. Comprueba 1180×820 y 820×1180.
- **Después de practicar, el tablero completo**, todavía en pausa y sin prisa: todos los controles del dispositivo, con su uso. Se cierra con «Empezar» cuando el jugador quiera (7.2b).
- «Atacas solo» es lo más importante: un probador buscó un botón de atacar que no existe.

### 7.2b El tablero completo
Un teclado o un teléfono dibujados, con cada control señalado. Al pasar por encima, tocar o pulsar uno, se ilumina y se lee su uso.

| Uso | PC | Móvil y tableta |
|---|---|---|
| Moverse | W A S D o flechas | Arrastrar el dedo |
| Esquivar | Espacio | Botón azul |
| Atacar | Solo, al acercarte | Solo, al acercarte |
| Habilidades 1, 2 y 3 | Q, X, Z; también 1, 2, 3 | Botones del arco |
| Definitiva | V | Botón que se llena |
| Poción | R | Botón verde |
| Soltar monedas | F | Botón de la moneda |
| Usar, hablar, abrir | E o Intro | Botón que aparece |
| Equipo y Héroe | I, C | Botón del menú |
| Mapa | M | Botón del menú |
| Diario | J, solo en la aldea; en salas es la habilidad 1 | Botón del menú |
| Silencio | N | En Pausa |
| Pausa | Esc | Botón de arriba |

- Saca las teclas del código, no de esta tabla: si cambian, cambia el tablero.
- Lo que aún no ha descubierto sale apagado: «Lo recordarás jugando». Así explica el control sin destripar la habilidad.
- Cuando descubra cada una (Fase 6), la frase incluye su tecla o su botón: «Recuerdas: Giro. Pulsa Q».

## 7.3 Volver a verlo
Ajustes → Ayuda → Ver controles: la misma información en una ficha fija, con lo ya descubierto, para PC o táctil según se juegue.

## 7.4 Cuidado con
- El muñeco no da experiencia, botín ni cuenta en el bestiario.
- Recargar a mitad no deja al jugador encerrado: retoma o repite desde el primer paso.
- Lector de pantalla y movimiento reducido: dibujo quieto y texto completo.

## Cierre
- [ ] PC, móvil y tableta, en los dos idiomas
- [ ] cada paso se supera haciendo la acción
- [ ] el tablero enseña **todas** las teclas o botones, y coincide con los que funcionan de verdad
- [ ] nada puede herir durante la pausa activa
- [ ] cambiar de teclado a dedo a mitad redibuja sin perder el paso
- [ ] saltar, recargar y repetir funcionan
- [ ] partida vieja: no vuelve a salir
- [ ] hoja de prueba para 5 personas al día en `PRUEBA_5_PERSONAS.md`

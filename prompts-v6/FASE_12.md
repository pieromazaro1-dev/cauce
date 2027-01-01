# FASE 12 · Cofres y objetos clave

**Fuera de esta fase:** qué sale de cada cofre y con qué probabilidad.

Las reglas entregan el premio en el acto, como hoy. La animación solo lo enseña: si algo la corta, no se pierde nada.

## 12.1 Cofres que se abren y desaparecen
Parte de los patrones de cofres que sacaste en 0.3 y di cuál aplicas. La tapa ya viene separada en el modelo (`chest_lid`, `chest_gold_lid`) y `part()` sabe extraerla.

| Tiempo | Qué pasa |
|---|---|
| 0,00 s | El héroe se inclina y toca el cofre. El cofre tiembla |
| 0,15 s | Salta el cierre. La tapa se abre de golpe, se pasa un poco y vuelve |
| 0,35 s | Luz desde dentro del color de la mejor rareza |
| 0,45 s | Monedas y objetos salen en arco y caen alrededor, sin meterse en muros |
| 1,60 s | Con todo fuera, el cofre se hunde y se deshace en motas |
| 2,20 s | No queda nada: ni figura, ni choque, ni rótulo |

- El jugador recupera el control a los 0,5 s como mucho. Moverse o recibir un golpe corta el gesto.
- Variantes: normal; **de la Penumbra** (Fase 1B), con las brasas avivándose; dorado, con giro de llave; maldito, con humo morado; tesoro pesado, que se vacía; y los cofres de los caminos, cada uno con su figura.
- El falso no avisa más de lo que avisa hoy.
- Al desaparecer se quita su obstáculo de `room.obstacles`, como ya hace el falso. Comprueba que el aviso «Queda un cofre sin abrir» sigue bien.
- Recargar deja la sala como hoy, desde su entrada: el cofre vuelve cerrado y lo recogido en ella no se suma dos veces.
- Sonido por capas: cierre, madera, destello según rareza.

## 12.2 Momento de hallazgo
Para objetos clave: la primera llave, cada página arrancada, cada vecino recordado, la primera legendaria de cada tipo, la primera pieza que guarda una Memoria, el primer objeto que suelta cada jefe y cualquier objeto que abra algo nuevo.

La referencia es la emoción de Zelda al abrir un cofre. **No debe ser la misma animación**: nada de alzar el objeto con los brazos mirando a cámara ni de su melodía.

La nuestra sale de la historia, donde cada moneda guarda un nombre:
1. El mundo se atenúa y la cámara baja y se acerca al héroe, desde un lado.
2. Abre la mano. Del cofre suben motas que son letras y le rodean.
3. Las letras se juntan y forman el objeto sobre su palma, que gira despacio con luz de su color.
4. Su nombre se escribe solo debajo, con una frase: qué es y **para qué sirve**.
5. El objeto se deshace en luz hacia su sitio: el menú, el mapa o el Códice, que se enciende.

- Entre 2,2 y 3 s. Se puede saltar desde los 0,6 s con cualquier botón.
- Solo sin peligro. Si quedan enemigos, espera a que la sala esté limpia.
- Una vez por objeto, anotado en `flags`. En partidas con progreso, lo que ya se tiene cuenta como visto. Las repeticiones, con un aviso corto.
- Si coinciden varios, uno detrás de otro; a partir del tercero, juntos.
- Melodía propia, breve, compuesta en `score.ts`.
- Movimiento reducido: sin cámara ni letras; objeto, nombre y frase.
- Animaciones disponibles: `Interact`, `PickUp`, `Use_Item`, `Spellcast_Raise`. Mezcla entre ellas sin cortes.

## Cierre
- [ ] todos los tipos de cofre en vídeo, PC y móvil
- [ ] el cofre desaparece y se puede pasar por donde estaba
- [ ] cortar por movimiento, golpe, caída, recarga o salida no pierde premio ni lo duplica
- [ ] mismo botín por semilla que antes
- [ ] cada objeto clave sale una vez; partida vieja no repite los que ya tiene
- [ ] nunca salta con enemigos vivos, y se puede saltar desde los 0,6 s
- [ ] fluidez con cofre y 12 enemigos

# FASE 6 · Habilidades por descubrir

**Fuera de esta fase:** talentos, maestría, definitivas nuevas y más de las 12 habilidades indicadas.

## Idea
El héroe perdió su nombre y su memoria. Cada habilidad que descubre es una **Memoria** recuperada. Se guardan en el **Códice de Memorias** (en inglés, *Codex of Memories*).

Dos cosas distintas que no se deben mezclar:
- **A.** Las habilidades de clase que ya existen aparecen poco a poco.
- **B.** Habilidades nuevas que viven dentro de un arma o pieza.

## 6.1 Trampas conocidas del código
Resuélvelas antes de añadir nada, cada una con su prueba:
1. `readProfile()` descarta cualquier habilidad que no sea de la clase. Una Memoria equipada desaparecería al recargar.
2. `skillOpen()` usa `indexOf(s) < 2`. Una habilidad ajena a la clase da −1 y **quedaría siempre abierta**.
3. `stepSkill()` termina en un `else` que es Salto atrás. Una habilidad sin su caso **haría Salto atrás**. Ponlo explícito y que lo desconocido falle en las pruebas.
4. `far()` en `tutor.ts` no conoce habilidades nuevas.
5. Cambiar de clase reescribe `p.skills`.
6. Las partidas pasan también por la nube y por el código: una versión anterior del juego no debe perder lo aprendido.

Guarda el progreso en `flags` (`mem_<id>`), como ya hace el resto del juego: no cambia el formato y las versiones antiguas lo conservan. La Memoria que enseña cada objeto va en su definición de `data.ts`, no en el objeto guardado: así las piezas que ya tiene la gente también la enseñan.

## 6.2 A · El menú de combate se va descubriendo
Partida nueva. Cada paso sucede una vez, cuando hace falta:

| Orden | Aparece | Cuándo |
|---|---|---|
| 1 | Esquivar | En el prólogo, al enseñarlo (Fase 7) |
| 2 | Habilidad 1 | Primera vez con 3 enemigos juntos, en sala o en camino |
| 3 | Poción | Vida por debajo de la mitad |
| 4 | Habilidad 2 | Ya domina la primera |
| 5 | Definitiva | La primera vez que se llena |
| 6 | Soltar | Primera carga media o pesada |
| 7 | Habilidad 3 | Nivel 4, como hoy |

- Momento de descubrimiento, de 1,2 s como mucho: destello en el héroe, «Recuerdas: Giro» y el botón nace en su hueco. Nunca tapa un golpe que viene: si hay peligro, espera.
- **Botón y tecla llegan juntos.** Hoy la tecla funciona antes de enseñarse; cambia eso a propósito y reescribe esas pruebas.
- Nadie llega a un jefe sin lo que le toca: al entrar se descubre lo pendiente, salvo la tercera si no tiene nivel.
- «Ya sé jugar» y las partidas con expediciones lo tienen todo desde el principio.
- Amplía `Tutor`. No crees otro sistema en paralelo.

## 6.3 B · Cómo funciona una Memoria

| Estado | Qué significa | Se puede usar |
|---|---|---|
| **Oculta** | No sabe que existe. No sale en el Códice | No |
| **Prestada** | Lleva puesto el objeto que la enseña. Queda apuntada en el Códice | Solo con ese objeto puesto |
| **Aprendida** | Cumplió los requisitos | Siempre, sin el objeto |

- Al ponerse el objeto por primera vez, se descubre. Se elige en cuál de los tres huecos va, sustituyendo a una de clase.
- Al quitarse el objeto sin haberla aprendido, el hueco vuelve solo a la habilidad de clase que tenía. Nunca queda vacío ni con un botón muerto.
- **Requisitos para aprenderla**, a la vista en el Códice con su barra:
  - usarla con acierto un número de veces (de partida, 40);
  - vencer 3 salas de élite o 1 jefe llevándola;
  - que el objeto tenga mejora +3 o más **y** el nivel pedido.
- Aprendida, se equipa a gusto en cualquiera de los tres huecos y el objeto queda libre. Se pueden llevar varias aprendidas a la vez.
- Es la **característica principal** del objeto que la guarda: va destacada en su ficha, por encima de las estadísticas.
- Cada clase tiene las suyas. Al cambiar de clase se conserva lo aprendido.
- Progresa por habilidad, no por objeto: dos copias no cuentan doble, y fundir el objeto no borra lo avanzado.

### Un ejemplo de principio a fin
1. Piero, Guerrero, encuentra en las Minas el **Pico de veta**. La ficha dice «Guarda una memoria».
2. Se lo pone. Destello: «Recuerdas: Quiebratierra». Aparece en el Códice como **Prestada** y elige ponerla en el hueco 2, donde estaba Embestida.
3. En la pelea la usa con su botón. El Códice marca: 12 de 40 aciertos, 1 de 3 élites, pico +1 de +3.
4. Cambia de arma sin haberla aprendido. Quiebratierra deja de funcionar y Embestida vuelve al hueco 2. Lo avanzado se conserva.
5. Vuelve a ponerse el pico, cumple los tres requisitos y la memoria pasa a **Aprendida**.
6. Vende el pico. Quiebratierra sigue suya y la lleva con la espada que quiera.

## 6.4 Las primeras doce
Cuatro por clase: dos en armas, una en armadura o accesorio y una **escondida**. Punto de partida; ajusta números y efectos si al medir no encajan, pero conserva el reparto:

| Clase | Memoria | Objeto que la guarda | Qué hace | Espera |
|---|---|---|---|---|
| Guerrero | Quiebratierra | Pico de veta (`pick`), Minas | Grieta en línea recta que rompe escudos y levanta a quien pisa | 9 s |
| Guerrero | Gancho | Alabarda de corte (`halberd`), Palacio | Arrastra hasta ti a tres enemigos y los deja expuestos | 10 s |
| Guerrero | Aullido | Piel de lobo (`wolf`) | Los cercanos retroceden 2 s y tú corres más | 14 s |
| Guerrero | *Escondida:* Campanada | Campanilla muda (`bell`) | Un tañido detiene a todos 1,5 s. Se descubre venciendo a la Campanera con ella puesta | 16 s |
| Mago | Farol errante | Farol de mina (`lantern`), Minas | Una luz te sigue y quema; también prende las antorchas de una sala oscura | 12 s |
| Mago | Raíces | Vara viva (`rootstaff`), Bosque | Sujeta a los enemigos de una zona 2,5 s | 10 s |
| Mago | Rastro de brasas | Túnica de brasas (`emberrobe`) | Durante 3 s dejas fuego por donde pasas | 11 s |
| Mago | *Escondida:* Hora quieta | Gnomon (`sundial`), Ruinas | Congela proyectiles y enemigos 1,5 s. Se descubre limpiando una sala del rayo sin que te toque, con él puesto | 16 s |
| Cazador | Cabo tenso | Arpón de pozo (`harpoon`), Minas | Te lanza hasta el enemigo o muro apuntado | 8 s |
| Cazador | Disco de ida y vuelta | Discos de bronce (`chakram`), Ruinas | Golpea al ir y al volver; si lo recoges, recarga antes | 9 s |
| Cazador | Desvanecerse | Capa de sombra (`shade`) | 2,5 s sin que te persigan; atacar lo termina | 13 s |
| Cazador | *Escondida:* Bandada | Garra de cuervo (`claw`) | Cuervos distraen y picotean. Se descubre quedándose quieto junto al cuervo del camino del Bosque, con ella puesta | 15 s |

- Algunas piezas valen para todas las clases (`bell`, `claw`): solo enseñan a la clase de la tabla, y a las demás no les prometen nada.
- Nunca en el arma inicial (`sword`, `staff`, `handbow`).
- Cada una cambia cómo se juega; ninguna es otra con más daño. Reutiliza lo que hay en `room.ts`: áreas, abanicos, trampas, empujes, hielo, escudos.
- Reparte entre zonas para que cada una tenga algo que buscar.
- La escondida no sale en ninguna lista y su objeto **no** dice «Guarda una memoria». Se insinúa en una hoja suelta, un vecino o una inscripción.
- El cuervo del Bosque se coloca en la Fase 9: hasta entonces, deja esa memoria preparada y sin forma de conseguirla.
- No repitas nombres de talentos, favores ni legendarias. «Eco» ya es un favor.

## 6.5 Ventana del Códice
En Héroe → Habilidades, y como entrada propia del menú cuando haya una Memoria.
- Enseña **solo las descubiertas**: icono, nombre, qué hace, estado, objeto que la enseña y requisitos.
- Las ocultas no tienen hueco ni cifra: una frase, «Aún hay cosas que no recuerdas».
- Arriba, los tres huecos. Equipar en dos toques. Lo que no se puede, con motivo: «Ponte el Pico de veta o termina de aprenderla».
- En la ficha del objeto: «Enseña: …» si está descubierta; si no, «Guarda una memoria».
- Aprender una tiene su celebración corta y avisa de que el objeto ya no hace falta.

## 6.6 Equilibrio
`npm run equilibrio` y `npm run equilibrio:armas` antes y después, por clase. Con cualquier combinación de Memorias, las victorias no suben más de 5 puntos sobre la combinación normal. Enseña al jugador artificial a usarlas.

## Cierre
- [ ] las seis trampas con prueba
- [ ] sin el objeto y sin aprenderla, no se puede usar: ni botón, ni tecla, ni recargando
- [ ] aprendida, funciona sin el objeto y tras recargar, por código y por nube
- [ ] quitar, vender o fundir el objeto a mitad no rompe el hueco
- [ ] cambiar de clase y volver conserva todo
- [ ] las tres escondidas: nada las delata antes de tiempo, y su pista existe
- [ ] las doce cambian cómo se juega: una frase y un vídeo corto de cada una
- [ ] partida vieja: nada desaparece
- [ ] partida nueva: cada botón aparece en su momento y en su sitio
- [ ] tabla de equilibrio dentro del límite

**PARA.**

# Datos del juego · `fase-rpg-5`

**Todo está escrito en el código (hardcodeado)**; no hay archivos de datos aparte. Cada sección dice dónde.

## Clases
Archivo: `CLASSES` en `src/core/hero.ts`; cálculo en `stats()` de `src/core/profile.ts`. El sexo no cambia ningún número.

| Clase | Vida inicial | Velocidad | Arma inicial | Regalo del prólogo |
| --- | --- | --- | --- | --- |
| Guerrero | 110 | 5,30 | Espada y escudo | Hacha de leñador |
| Mago | 95 | 5,30 | Bastón de fresno | Varita inquieta |
| Cazador | 102 | 5,62 | Ballesta de mano | Cuchillos |

La vida incluye +10 de la cota inicial. Lo común a las tres:

| Dato | Valor |
|---|---|
| Crítico | 5 % (+6 % del diente inicial); golpe ×1,8; tope 75 % |
| Carga cómoda | 24 (+6 del saco inicial = 30) |
| Daño recibido | Golpe × 100 / (100 + defensa × 2,2) |
| Velocidad mostrada | 100 % = 5,3 por segundo |
| Daño mostrado | Un ataque completo: suma sus proyectiles |
| Nivel máximo | 20. Experiencia por nivel: 40 + 26 × nivel (5.700 en total) |
| Por nivel | 1 punto de atributo y 30 % de vida recuperada |

| Atributo | Cada punto |
| --- | --- |
| Fuerza | +6 % de daño |
| Aguante | +10 de vida y +3 de carga |
| Agilidad | +1 % de velocidad y +2 de defensa |
| Astucia | +2 % de crítico y mejor botín |

## Habilidades
Texto y espera: `src/core/hero.ts`. Daño: `stepSkill()` y `stepUlt()` en `src/core/room.ts`. No hay maná: ninguna cuesta recursos. Se llevan 2 de 3; la tercera se aprende a nivel 4.

El daño de habilidad no depende del arma base, pero sí de su rareza, mejoras y tus extras. Valores con arma común sin mejorar, ±8 %.

| Clase | Habilidad | Daño | Espera | Efecto |
| --- | --- | --- | --- | --- |
| Guerrero | Giro | 25,6 | 7 s | Golpea y aturde a todo lo que te rodea. |
| Guerrero | Embestida | 19,2 | 9 s | Cruzas la sala arrollando enemigos, sin recibir daño. |
| Guerrero | Muro | Devuelve parte | 12 s | 3 segundos con un 70 % menos de daño, que devuelves. |
| Mago | Meteoro | 35,2 | 7 s | Cae sobre el enemigo cercano y revienta a su alrededor. |
| Mago | Escarcha | 12,8 | 10 s | Congela a los enemigos cercanos casi 2 segundos. |
| Mago | Paso arcano | 25,6 | 7 s | Apareces más lejos y donde estabas hay una explosión. |
| Cazador | Andanada | 8 por saeta (7) | 8 s | Siete saetas en abanico. |
| Cazador | Trampa | 25,6 | 10 s | El primero que la pisa la hace estallar y todos quedan aturdidos. |
| Cazador | Salto atrás | 11,2 por saeta (3) | 6 s | Te alejas de un salto disparando tres saetas. |

| Acción común | Efecto | Espera |
|---|---|---|
| Ataque básico | Daño del arma ±8 % | Según arma |
| Esquiva | 0,32 s sin recibir daño | 0,95 s |
| Poción | Cura 45 % de la vida | Ninguna |

### Definitivas
Se cargan peleando, de 0 a 100. El progreso pasa de sala a sala.

| Clase | Definitiva | Daño | Efecto |
| --- | --- | --- | --- |
| Guerrero | Terremoto | 25,6 por onda | Tres ondas cada vez más anchas que rompen escudos y aturden. |
| Mago | Lluvia de estrellas | 10,6 por estrella | Nueve estrellas caen sobre tus enemigos mientras te mueves. |
| Cazador | Tormenta de saetas | 6,4 por saeta, unas 8 por segundo | Tres segundos disparando a todos sin dejar de correr. |

Peso: desde 50 % de carga, velocidad ×0,88 y puede acudir una élite; desde 100 %, ×0,74 y esquiva más corta. Tras 10 s con carga pesada aparece el Cobrador, que quita el 40 % de las monedas si te toca.

### Talentos
36 en total: 12 por clase, uno de cada pareja. Reinicio gratis. Archivo: `src/core/talents.ts`.

| Clase | Nivel | Talento | Efecto |
| --- | --- | --- | --- |
| Guerrero | 3 | Vigilia | El primer golpe de cada sala te hace menos de la mitad de daño. |
| Guerrero | 3 | Embate | Esquivar a través de enemigos los golpea y aturde. |
| Guerrero | 6 | Réplica | Giro golpea una segunda vez. |
| Guerrero | 6 | Estampida | Cada enemigo que arrolla Embestida te cura 4. |
| Guerrero | 9 | Inercia | El tercer golpe seguido pega un 60 % más. |
| Guerrero | 9 | Rompescudos | Tus golpes ignoran los escudos y pegan un 10 % más. |
| Guerrero | 12 | Rencor | Tras recibir daño, tu siguiente golpe es crítico. |
| Guerrero | 12 | Bastión | Muro dura 2 segundos más. |
| Guerrero | 15 | Último aliento | Con menos del 30 % de vida, pegas un 30 % más y recibes un 20 % menos. |
| Guerrero | 15 | Pies ligeros | La carga media ya no te frena. |
| Guerrero | 18 | Falla | Terremoto lanza dos ondas más. |
| Guerrero | 18 | Juramento | Terremoto te cura un 10 % de la vida y activa Muro un momento. |
| Mago | 3 | Estela helada | Al esquivar, congelas a quien pasa cerca. |
| Mago | 3 | Pozo | Cada enemigo vencido adelanta 1 segundo tus habilidades. |
| Mago | 6 | Meteoro gemelo | Cae un segundo meteoro, a media fuerza. |
| Mago | 6 | Hielo profundo | Lo que toca Escarcha recibe un 40 % más de daño durante 3 segundos. |
| Mago | 9 | Sobrecarga | Uno de cada cinco disparos pega el doble. |
| Mago | 9 | Vista lejana | +25 % de daño a enemigos lejanos. |
| Mago | 12 | Invierno | Escarcha llega más lejos y se recarga antes. |
| Mago | 12 | Doble umbral | Paso arcano también explota donde apareces. |
| Mago | 15 | Fénix | Una vez por expedición, renaces con un cuarto de la vida. |
| Mago | 15 | Levitar | La carga media no te frena y corres un 8 % más. |
| Mago | 18 | Constelación | Caen tres estrellas más. |
| Mago | 18 | Cero absoluto | Cada estrella congela un segundo. |
| Cazador | 3 | Rodar y tirar | Al terminar de esquivar disparas una saeta. |
| Cazador | 3 | Zancada | Corres un 12 % más rápido. |
| Cazador | 6 | Andanada densa | Andanada lanza diez saetas en vez de siete. |
| Cazador | 6 | Cepo doble | Trampa deja otra a tu espalda. |
| Cazador | 9 | Punto débil | El primer golpe a un enemigo ileso es crítico. |
| Cazador | 9 | Tiro largo | +25 % de daño a enemigos lejanos. |
| Cazador | 12 | Cepo venenoso | Quien cae en la trampa recibe un 40 % más de daño durante 3 segundos. |
| Cazador | 12 | Ágil | Salto atrás se recarga un 30 % antes. |
| Cazador | 15 | Buen olfato | Los enemigos sueltan el doble de corazones. |
| Cazador | 15 | Instinto | Con menos de media vida, esquivas mucho más a menudo. |
| Cazador | 18 | Diluvio | Tormenta de saetas dura segundo y medio más. |
| Cazador | 18 | Metralla | Tormenta de saetas pega un 25 % más y aturde. |

### Favores (duran una expedición; se elige 1 de 3)
| Favor | Efecto |
| --- | --- |
| Moneda ardiente | Tus golpes queman: +25 % de daño. Las monedas que sueltas, también. |
| Bolsa rota | +20 de carga, pero al esquivar se te caen 2 monedas. |
| Eco | Uno de cada tres golpes se repite. |
| Verdugo | Rematar te cura 5 de vida. |
| Avaricia | Cuanto más cargas, más dañas: hasta +25 %. |
| Pies de sombra | Tu esquiva ignora el peso, se recarga antes y el golpe siguiente es crítico. |
| Zarzal | Quien te golpea recibe 35 de daño, y tú un 12 % menos. |
| Chispa | +20 % de crítico, y los críticos saltan a otro enemigo. |
| Buena estrella | +15 % de crítico, críticos más fuertes y más objetos. |
| Torbellino | Tus habilidades pegan más, llegan más lejos y se recargan antes. |

## Equipo
Archivo: `BASES`, `LEGENDS`, `RARITY` y `STATS` en `src/core/data.ts`; botín en `makeItem()` de `profile.ts`.

### Armas
| Clase | Arma | Daño | Alcance | Duración del golpe | Pausa | Aturde siempre | Extra |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Guerrero | Espada y escudo | 13 | 2 | 0,42 s | 0,1 s | No | +6 defensa |
| Guerrero | Mandoble | 22 | 2,7 | 0,78 s | 0,16 s | Sí | — |
| Guerrero | Hacha de leñador | 17 | 2,1 | 0,56 s | 0,1 s | No | +10% crítico |
| Mago | Bastón de fresno | 15 | 7 | 0,66 s | 0,14 s | No | +6% habilidad más rápida |
| Mago | Varita inquieta | 8,2 | 6,2 | 0,38 s | 0,08 s | No | +8% crítico |
| Mago | Grimorio | 5,4 × 3 | 5,4 | 0,64 s | 0,14 s | No | +12 vida |
| Cazador | Ballesta de mano | 8,9 | 6,6 | 0,44 s | 0,1 s | No | +6% esquiva más rápida |
| Cazador | Ballesta pesada | 15,5 | 7,8 | 0,95 s | 0,2 s | Sí | — |
| Cazador | Cuchillos | 4,2 × 3 | 4,6 | 0,5 s | 0,1 s | No | +8% crítico, +3% velocidad |
| Guerrero | Hacha de verdugo | 27 | 2,4 | 0,9 s | 0,18 s | Sí | — |
| Mago | Báculo de hueso | 13,6 | 7,4 | 0,6 s | 0,12 s | No | — |
| Cazador | Ballestas gemelas | 5,4 × 2 | 5,2 | 0,46 s | 0,1 s | No | — |
| Guerrero | Pico de veta | 18 | 2,2 | 0,6 s | 0,1 s | No | +10 vida |
| Mago | Farol de mina | 12,4 | 6 | 0,5 s | 0,1 s | No | +6% habilidad más rápida |
| Cazador | Arpón de pozo | 12,4 | 6,2 | 0,76 s | 0,14 s | Sí | +8 vida |
| Guerrero | Alabarda de corte | 21 | 3,1 | 0,76 s | 0,14 s | Sí | — |
| Mago | Cetro sin dueño | 6,7 × 2 | 6,8 | 0,54 s | 0,1 s | No | +6% crítico |
| Cazador | Colmillos de corte | 5,9 × 2 | 5,6 | 0,48 s | 0,1 s | No | +4% velocidad |

Pico, farol y arpón solo aparecen en las Minas. Alabarda, cetro y colmillos, solo en el Palacio.

### Resto del equipo
| Objeto | Hueco | Clase | Estadísticas |
| --- | --- | --- | --- |
| Cota remendada | Armadura | Todas | +8 defensa, +10 vida |
| Coraza de guardia | Armadura | Todas | +16 defensa, -4% velocidad |
| Cuero de viajero | Armadura | Todas | +4 defensa, +6% velocidad, +8% esquiva más rápida |
| Diente de plata | Amuleto | Todas | +6% crítico |
| Campanilla muda | Amuleto | Todas | +12% habilidad más rápida |
| Anillo prestado | Amuleto | Todas | +18 vida |
| Saco de grano | Mochila | Todas | +6 carga |
| Armazón de buhonero | Mochila | Todas | +14 carga, -3% velocidad |
| Zurrón ligero | Mochila | Todas | +3 carga, +4% velocidad |
| Coraza de asedio | Armadura | Guerrero | +20 defensa, +8 vida, -7% velocidad |
| Piel de lobo | Armadura | Guerrero | +7 defensa, +8% daño, +6 vida |
| Arnés dorado | Armadura | Guerrero | +10 defensa, +10% habilidad más rápida, +3% crítico |
| Toga estelar | Armadura | Mago | +3 defensa, +14% habilidad más rápida, +6 vida |
| Manto de escarcha | Armadura | Mago | +13 defensa, +8 vida |
| Túnica de brasas | Armadura | Mago | +4 defensa, +10% daño |
| Capa de sombra | Armadura | Cazador | +5 defensa, +14% esquiva más rápida, +4% velocidad |
| Coselete de escamas | Armadura | Cazador | +13 defensa, +8 vida |
| Arreos de batidor | Armadura | Cazador | +5 defensa, +8% crítico, +4 carga |
| Moneda agujereada | Amuleto | Todas | +18% monedas extra |
| Garra de cuervo | Amuleto | Todas | +2 vida al rematar |
| Pluma de lechuza | Amuleto | Todas | +10% esquiva más rápida, +3% velocidad |

### Legendarias
| Objeto | Clase | Hueco | Base | Efecto |
| --- | --- | --- | --- | --- |
| El Recaudador | Guerrero | Arma | Daño 13, +6 defensa | Cada enemigo rematado suelta una moneda más. |
| La Viuda | Guerrero | Arma | Daño 22 | Con carga media o pesada, rematar provoca una explosión. |
| Cometa | Mago | Arma | Daño 15, +6% habilidad más rápida | Tus orbes estallan en un área mucho mayor. |
| Veredicto | Cazador | Arma | Daño 15.5 | La saeta los atraviesa a todos y pega más a cada uno. |
| Corazón de plomo | Todas | Armadura | +16 defensa, -4% velocidad | Con carga pesada recibes un 35 % menos de daño. |
| Sin Nombre | Todas | Amuleto | +18 vida | Una vez por expedición, un golpe mortal te quita las monedas y no la vida. |
| Última palabra | Guerrero | Arma | Daño 27 | Pegas un 50 % más a quien tiene menos de media vida. |
| Juramento | Guerrero | Armadura | +10 defensa, +10% habilidad más rápida, +3% crítico | Usar una habilidad te cura 5 de vida. |
| Último invierno | Mago | Armadura | +13 defensa, +8 vida | Al recibir un golpe, congelas a los cercanos. Una vez cada 6 segundos. |
| Manto sin luna | Cazador | Armadura | +5 defensa, +14% esquiva más rápida, +4% velocidad | Tras esquivar, tu siguiente golpe es crítico. |
| Zurrón sin fondo | Todas | Mochila | +3 carga, +4% velocidad | La carga media no te frena. |
| Campana partida | Todas | Amuleto | +12% habilidad más rápida | Entras en cada sala con 15 más de carga de definitiva. |
| Resaca | Todas | Amuleto | +18 vida | Pegas un 8 % más. Con los pies en el agua, un 30 %, y no te frena. |
| Mecha corta | Todas | Mochila | +14 carga, -3% velocidad | Al esquivar dejas una carga que estalla. |
| Última luz | Todas | Armadura | +8 defensa, +10 vida | Cada diez golpes, un destello aturde a los cercanos. |
| Deuda saldada | Todas | Mochila | +3 carga, +4% velocidad | Cada 10 monedas que llevas, un 4 % más de daño. Hasta un 20 %. |
| Azote de reyes | Todas | Amuleto | +2 vida al rematar | Pegas un 20 % más a jefes y élites. |
| Nombre propio | Todas | Amuleto | +18% monedas extra | Empiezas cada expedición con un favor. |

### Rareza
| Rareza | Probabilidad sin suerte | Extras al azar | Daño de arma | Estadística base |
|---|---|---|---|---|
| Común | 52 % | 0 | ×1 | ×1 |
| Rara | 32 % | 1 | ×1,12 | ×1,15 |
| Épica | 13 % | 2 | ×1,24 | ×1,30 |
| Legendaria | 3 % | 3 | ×1,36 | ×1,45 |

Cada mejora (+1) suma 10 puntos porcentuales al daño del arma y 12 a la estadística base. Tope: +3, o +8 con la forja reconstruida.

### Extras posibles
| Extra | Entre |
| --- | --- |
| Daño | 5 y 14 % |
| Crítico | 3 y 9 % |
| Vida | 8 y 22 |
| Velocidad | 3 y 7 % |
| Monedas extra | 10 y 25 % |
| Vida al rematar | 1 y 3 |
| Esquiva más rápida | 6 y 14 % |
| Habilidad más rápida | 6 y 14 % |
| Defensa | 2 y 7 |
| Carga | 4 y 9 |

## Enemigos y jefes
Archivo: `ENEMIES` en `src/core/data.ts`; conducta en `src/core/room.ts`.

### Zona 1 · Cripta del Borde
| Enemigo | Vida | Daño | Velocidad | Aviso antes del golpe | Experiencia | Monedas |
| --- | --- | --- | --- | --- | --- | --- |
| Peón | 42 | 18 | 2,7 | 0,6 s | 6 | 1 a 3 |
| Guardia | 92 | 30 | 1,9 | 0,8 s | 14 | 3 a 5 |
| Acechador | 52 | 23 | 3,5 | 0,7 s | 10 | 2 a 4 |
| Hechicero | 54 | 24 | 2 | 1 s | 14 | 3 a 6 |
| El Tesorero (**jefe**) | 1160 | 32 | 2 | 0,95 s | 140 | 30 |
| Arquero | 46 | 22 | 2,1 | 0,95 s | 11 | 2 a 4 |
| Campanero | 60 | 16 | 1,9 | 1 s | 15 | 3 a 5 |
| Enterrador | 70 | 22 | 2 | 0,75 s | 15 | 3 a 6 |
| Mímico | 130 | 26 | 3 | 0,65 s | 25 | 8 a 12 |
| Coloso | 210 | 40 | 1,3 | 1,25 s | 28 | 6 a 9 |
| La Campanera (**jefe**) | 1130 | 25 | 1,5 | 1 s | 150 | 35 |

- Por sala avanzada: vida +17 % y daño +8 % de la base. El peligro suma aparte (ver «Peligro»).
- **Arquero**: línea recta que las columnas cortan. **Campanero**: a menos de 5,5 pasos los demás reciben un 55 % menos. **Enterrador**: levanta hasta 2 caídos con media vida, sin botín; un golpe lo interrumpe. **Mímico**: cofre falso desde el segundo enemigo nuevo, en el 45 % de las salas de tesoro; el cofre da un respingo. **Coloso**: tras su golpe recibe un 40 % más durante 1,9 s.
- Los nuevos entran de uno en uno: uno más por expedición desde la segunda, y como mucho dos tipos por sala.
- Los dos jefes cambian de fase a dos tercios y a un tercio de vida. El Tesorero vuelve a fundir 60 de armadura en la última. La Campanera sale al bajar en peligro 1 o más, en victorias alternas; tiene 2.090 de vida en la sala 6 en peligro 0.
- En la sala 6 el Tesorero tiene 2.146 de vida la primera vez. Su armadura de monedas (130) reduce el daño al 30 % hasta romperse.
- Élite: vida ×2,2, daño ×1,25, experiencia ×2,5, monedas ×2,2. Tipos: Veloz (×1,35), Blindado (recibe 35 % menos), Explosivo (estalla con 22 de daño), Gélido (su golpe frena un 35 % durante 1,6 s) y Gemelo (al caer deja dos copias con el 30 % de vida).
- El Cobrador no pelea: persigue a quien va cargado.

### Zona 2 · Minas Ahogadas
| Enemigo | Vida | Daño | Velocidad | Aviso antes del golpe | Experiencia | Monedas |
| --- | --- | --- | --- | --- | --- | --- |
| Minero | 68 | 28 | 2,3 | 0,6 s | 14 | 3 a 5 |
| Ahogado | 64 | 23 | 2 | 0,65 s | 13 | 2 a 5 |
| Farolero | 58 | 21 | 2,1 | 1,1 s | 16 | 3 a 6 |
| El Capataz (**jefe**) | 1200 | 28 | 1,8 | 1 s | 190 | 40 |

- La zona suma 1,7 al peligro elegido al calcular vida y daño. Su nivel de peligro es propio.
- **Agua** (`src/core/water.ts`): 11 s en seco, 2,6 s de aviso, 1 s subiendo, 8 s alta y 1,2 s bajando. Frena al héroe y arrastra las monedas del suelo hacia el desagüe. Las tarimas quedan secas.
- **Minero**: lanza cargas con mecha. **Ahogado**: rápido en el agua y lento en seco. **Farolero**: apaga la luz de la sala; un golpe mientras sopla lo impide y vencerlo la devuelve.
- **El Capataz**: tres fases. Inunda la sala, manda vagonetas y rompe tarimas.

### Zona 3 · Palacio del Rey
| Enemigo | Vida | Daño | Velocidad | Aviso antes del golpe | Experiencia | Monedas |
| --- | --- | --- | --- | --- | --- | --- |
| Alabardero | 90 | 27 | 2 | 0,9 s | 18 | 3 a 6 |
| Heraldo | 60 | 20 | 2,1 | 1,1 s | 18 | 4 a 6 |
| Ladrón de nombres | 50 | 14 | 3,6 | 0,5 s | 16 | 4 a 7 |
| El Rey sin Nombre (**jefe**) | 950 | 26 | 1,6 | 1 s | 260 | 60 |

- La zona suma 2,85 al calcular vida y daño, y su peligro propio cuenta al 55 %.
- **Losas del tributo** (`src/core/toll.ts`): 5,5 s apagadas, 1,7 s de aviso y 4,2 s encendidas. Cada 0,45 s cobran 2 monedas a quien las pisa; sin monedas, un 3 % de la vida, sin llegar a matar. Lo cobrado cura al enemigo más herido: 8 % de su vida, o 0,6 % si es un jefe.
- **Alabardero**: barrido en arco hasta 4 pasos; pegado a él no alcanza. **Heraldo**: a quien nombra no se le hiere hasta callarlo. **Ladrón de nombres**: su golpe te quita un favor, o 4 monedas si no llevas; vencerlo lo devuelve.
- **El Rey sin Nombre**: tres fases. Enciende losas, llama a Heraldos y lanza más golpes cuanta más carga lleves.

## Niveles
Archivo: `doors()` en `src/core/run.ts`; oleadas en `build()` de `room.ts`.

| Sala | Qué puede ser | Requisito | Recompensa |
|---|---|---|---|
| Prólogo | Combate guiado; no se puede perder | Crear el personaje | Un arma rara de tu clase |
| 1 | Combate | Entrar en la cripta | Favor y botín |
| 2 | Combate o tesoro | Vencer la sala 1 | Favor, o cofres |
| 3 | Élite, o combate / tesoro | Superar la sala 2 | Favor; la élite da objeto raro o mejor y quizá llave |
| 4 | Ferrán la primera vez; luego altar o mercader | Superar la sala 3 | 10 monedas, llave y hierro, o 40 % de vida; después, compra o altar |
| 5 | Élite, altar o mercader | Superar la sala 4 | Según la puerta |
| 6 | El Tesorero | Superar la sala 5 | 30 monedas (+10 de su armadura), 3 de hierro, 1 objeto épico o mejor y 1 nombre |
| Secreta | Tras un muro agrietado, en la sala 2, 3 o 4 | Encontrarlo | 10 monedas, llave, nombre y cofre dorado gratis. La primera vez en cada zona, una página arrancada |

| Zona | Requisito de desbloqueo |
|---|---|
| Cripta del Borde | Ninguno: abierta desde el inicio |
| Minas Ahogadas | Vencer una vez a cualquier jefe de la Cripta |
| Palacio del Rey | Vencer una vez al Capataz |

## Economía
Tres recursos: **monedas**, **hierro** y **plata ahogada**. La plata sale en las Minas y en el Palacio, y solo sirve para las mejoras +6, +7 y +8. No hay moneda de pago ni compras reales.

### Fuentes
| Fuente | Da | Archivo |
|---|---|---|
| Enemigos | Monedas de la tabla; hierro 16 % (60 % guardia y élite) | `room.ts` |
| Cofre | 7 monedas y 1 objeto; 50 % de llave | `room.ts` |
| Cofre dorado (1 llave) | 12 monedas y 1 objeto épico o mejor | `room.ts` |
| Cofre maldito | 80 % de tu carga en monedas (mínimo 14) y 2 objetos raros o mejores | `room.ts` |
| Fundir un objeto | 1 de hierro + rareza + mejoras | `profile.ts` |
| Encargo «hierro» (6) | Un arma épica | `quests.ts` |
| Encargo «nombres» (2) | 25 monedas y 4 de hierro | `quests.ts` |
| Tablón de Tomo, sin fin | 22 monedas; 30 y 1 de plata con las Minas abiertas; 38 y 1 de plata con el Palacio | `bounty()` en `quests.ts` |

Al caer se pierde lo cargado en esa expedición; lo de la aldea queda a salvo.

### Gastos
| Gasto | Precio | Archivo |
|---|---|---|
| Forja / taberna / botica | 40 / 30 / 35 monedas | `BUILD` en `profile.ts` |
| Mejorar un objeto | Monedas: 6 + 6 × mejora + 3 × rareza. Hierro: 1 + mejora | `profile.ts` |
| Mercader: poción / llave / objeto / favor | 8 / 14 / 20 / 26 monedas | `main.ts` |
| Altar: 60 de experiencia | 15 monedas | `main.ts` |
| Altar: un favor | 20 % de la vida máxima | `main.ts` |

Rareza en las fórmulas: común 0, rara 1, épica 2, legendaria 3.

## Peligro
Archivo: `DANGER`, `RULES`, `danger()` y `raise()` en `src/core/run.ts`.

| Dato | Valor |
|---|---|
| Niveles | 0 a 10. La primera expedición es peligro 0, igual que en 0.3.0 |
| Cómo sube | Al vencer al jefe en tu peligro más alto se abre el siguiente |
| Qué puedes elegir al bajar | El más alto, los dos anteriores y el 0 |
| Cada nivel | Vida del enemigo +80 % y daño +50 % de la base; suerte del botín +1,5 puntos. Del 6 en adelante cada nivel suma el 35 % de eso, porque ya trae reglas nuevas |
| Partidas anteriores a 0.4.0 | 0 sin victorias, 1 con una a tres, 2 con cuatro o más |

| Desde | Regla | Efecto |
| --- | --- | --- |
| 2 | Sin descanso | La siguiente oleada llega antes. |
| 4 | Multitud | Un enemigo más por oleada. |
| 6 | Suelo maldito | Los caídos estallan. Apártate. |
| 8 | Doble élite | Una élite en cada combate; dos en su sala. |

### Peligro alto, medido
`tests/extremo.ts`: nivel 20, todos los talentos y equipo épico +8. 30 partidas por casilla, así que cada una puede bailar unos 9 puntos.

| Clase | Zona | 5 normal | 5 experto | 8 normal | 8 experto | 10 normal | 10 experto |
|---|---|---|---|---|---|---|---|
| Guerrero | Cripta | 73 % | 100 % | 0 % | 50 % | 3 % | 33 % |
| Guerrero | Minas | 7 % | 53 % | 0 % | 20 % | 0 % | 10 % |
| Guerrero | Palacio | 10 % | 73 % | 0 % | 33 % | 0 % | 23 % |
| Mago | Cripta | 47 % | 100 % | 7 % | 83 % | 10 % | 53 % |
| Mago | Minas | 13 % | 87 % | 3 % | 33 % | 0 % | 33 % |
| Mago | Palacio | 17 % | 83 % | 3 % | 43 % | 0 % | 27 % |
| Cazador | Cripta | 23 % | 90 % | 0 % | 57 % | 0 % | 40 % |
| Cazador | Minas | 3 % | 47 % | 0 % | 13 % | 0 % | 7 % |
| Cazador | Palacio | 0 % | 47 % | 0 % | 23 % | 0 % | 20 % |

Hasta la 0.6.1 el peligro 8 y 10 era un muro: con ese mismo equipo el perfil experto ganaba entre 0 y 28 % (25 partidas por casilla).

## Dificultad medida
`npm run equilibrio`, 2026-12-29: 60 partidas por casilla, 6 expediciones seguidas, siempre en el peligro más alto. Es un **jugador artificial**, no personas.

| Clase | Perfil | 1.ª | 2.ª | 3.ª | 4.ª | 5.ª | 6.ª |
|---|---|---|---|---|---|---|---|
| Guerrero | Novato | 2 % | 18 % | 58 % | 58 % | 40 % | 38 % |
| Guerrero | Normal | 27 % | 70 % | 80 % | 75 % | 67 % | 57 % |
| Guerrero | Experto | 80 % | 98 % | 88 % | 100 % | 80 % | 88 % |
| Mago | Novato | 0 % | 7 % | 35 % | 58 % | 38 % | 37 % |
| Mago | Normal | 22 % | 68 % | 82 % | 77 % | 57 % | 55 % |
| Mago | Experto | 85 % | 98 % | 95 % | 87 % | 90 % | 80 % |
| Cazador | Novato | 0 % | 17 % | 43 % | 52 % | 20 % | 23 % |
| Cazador | Normal | 30 % | 78 % | 68 % | 63 % | 52 % | 42 % |
| Cazador | Experto | 93 % | 100 % | 95 % | 93 % | 90 % | 70 % |

Porcentaje de victorias sobre el jefe. Meta: perfil normal entre 60 y 80 % en la 4.ª. Con 60 partidas una casilla puede bailar unos 6 puntos.

### Minas Ahogadas
Seis expediciones seguidas a las Minas, con el nivel y el equipo que deja la Cripta. Meta: perfil normal entre 60 y 80 % en la primera. El peligro sube solo con cada victoria.

| Clase | Perfil | 1.ª | 2.ª | 3.ª | 4.ª | 5.ª | 6.ª |
|---|---|---|---|---|---|---|---|
| Guerrero | Novato | 45 % | 47 % | 40 % | 43 % | 40 % | 35 % |
| Guerrero | Normal | 83 % | 78 % | 78 % | 80 % | 53 % | 67 % |
| Guerrero | Experto | 97 % | 83 % | 88 % | 83 % | 83 % | 87 % |
| Mago | Novato | 17 % | 27 % | 38 % | 37 % | 45 % | 52 % |
| Mago | Normal | 72 % | 72 % | 78 % | 62 % | 63 % | 67 % |
| Mago | Experto | 98 % | 92 % | 92 % | 88 % | 97 % | 90 % |
| Cazador | Novato | 17 % | 20 % | 25 % | 22 % | 18 % | 27 % |
| Cazador | Normal | 67 % | 68 % | 58 % | 63 % | 63 % | 43 % |
| Cazador | Experto | 95 % | 85 % | 83 % | 78 % | 83 % | 93 % |

### Palacio del Rey
Tras la Cripta y las Minas. Meta: perfil normal entre 60 y 80 % en la primera. Medida aparte con 150 partidas, la primera entrada da 79, 82 y 61 % (guerrero, mago, cazador).

| Clase | Perfil | 1.ª | 2.ª | 3.ª | 4.ª | 5.ª | 6.ª |
|---|---|---|---|---|---|---|---|
| Guerrero | Novato | 3 % | 5 % | 7 % | 10 % | 30 % | 18 % |
| Guerrero | Normal | 83 % | 93 % | 92 % | 97 % | 93 % | 72 % |
| Guerrero | Experto | 97 % | 98 % | 100 % | 95 % | 90 % | 97 % |
| Mago | Novato | 17 % | 18 % | 25 % | 28 % | 37 % | 25 % |
| Mago | Normal | 75 % | 90 % | 93 % | 95 % | 77 % | 82 % |
| Mago | Experto | 98 % | 97 % | 95 % | 98 % | 100 % | 100 % |
| Cazador | Novato | 2 % | 3 % | 3 % | 10 % | 7 % | 7 % |
| Cazador | Normal | 75 % | 60 % | 70 % | 72 % | 65 % | 52 % |
| Cazador | Experto | 97 % | 98 % | 95 % | 90 % | 88 % | 88 % |


### Armas comunes, nivel 5, 300 partidas
| Clase | Arma 1 | Arma 2 | Arma 3 | Arma 4 | Arma de las Minas | Arma del Palacio |
|---|---|---|---|---|---|---|
| Guerrero | Espada y escudo 40 % | Mandoble 44 % | Hacha de leñador 41 % | Hacha de verdugo 42 % | Pico de veta 55 % | Alabarda de corte 47 % |
| Mago | Bastón de fresno 49 % | Varita inquieta 51 % | Grimorio 49 % | Báculo de hueso 41 % | Farol de mina 43 % | Cetro sin dueño 55 % |
| Cazador | Ballesta de mano 48 % | Ballesta pesada 57 % | Cuchillos 56 % | Ballestas gemelas 58 % | Arpón de pozo 64 % | Colmillos de corte 62 % |

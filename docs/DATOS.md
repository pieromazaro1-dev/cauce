# Datos del juego · `fase-rpg-9`

**Todo está escrito en el código (hardcodeado)**; no hay archivos de datos aparte. Cada sección dice dónde.

## Clases
Archivo: `CLASSES` en `src/core/hero.ts`; cálculo en `stats()` de `src/core/profile.ts`. El sexo no cambia ningún número.

| Clase | Vida inicial | Velocidad | Arma inicial | Regalo del prólogo |
| --- | --- | --- | --- | --- |
| Guerrero | 103 | 5,30 | Espada y escudo | Hacha de leñador |
| Mago | 102 | 5,30 | Bastón de fresno | Varita inquieta |
| Cazador | 102 | 5,62 | Ballesta de mano | Cuchillos |

La vida incluye +10 de la cota inicial. Lo común a las tres:

| Dato | Valor |
|---|---|
| Crítico | 5 % (+6 % del diente inicial); golpe ×1,8; tope 75 %. Lo que pasa del tope hace más fuerte el crítico |
| Carga cómoda | 24 (+6 del saco inicial = 30) |
| Daño recibido | Golpe × 100 / (100 + defensa × 2,2) |
| Velocidad mostrada | 100 % = 5,3 por segundo |
| Daño mostrado | Un ataque completo: suma sus proyectiles |
| Nivel máximo | No hay. Curva en [Progresión](#progresión) |
| Por nivel | 1 punto de atributo y 30 % de vida recuperada |

Atributos, curva y daño: [Progresión](#progresión).

## Habilidades
Texto y espera: `src/core/hero.ts`. Daño: `stepSkill()` y `stepUlt()` en `src/core/room.ts`. No hay maná: ninguna cuesta recursos. Cada clase lleva sus tres habilidades, una por botón; la tercera se abre a nivel 4. El botón enseña los segundos que faltan.

### Ataque básico y pasiva
| Clase | Ataque básico | Qué hace | Pasiva | Qué hace siempre |
| --- | --- | --- | --- | --- |
| Guerrero | Tajo | Golpea de cerca a todo lo que tienes delante. El tercer golpe seguido aturde. | Temple | Recibes un 5 % menos de daño por cada enemigo cercano, hasta un 20 %. |
| Mago | Descarga | Dispara energía a distancia. Según el arma estalla, atraviesa o se divide. | Resonancia | Tras usar una habilidad, tu siguiente ataque básico pega un 50 % más. |
| Cazador | Disparo | Tira a distancia sin dejar de moverte. Según el arma atraviesa o lanza varios. | Rastro | Al vencer a un enemigo corres un 15 % más durante 3 segundos. |

El ataque básico sale solo al acercarte. Su daño y ritmo dependen del arma (ver «Armas»).

### Habilidades activas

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
Dos rutas por clase, con un talento de cada una en cada escalón: 36 en total. Se elige uno por escalón y se pueden mezclar. Con 4 de la misma ruta la dominas y ganas su extra. Reinicio gratis. Archivo: `src/core/talents.ts`.

| Clase | Ruta | De qué va | Al dominarla |
| --- | --- | --- | --- |
| Guerrero | Muralla | Aguantar, curarte y romper escudos. | +12 de defensa |
| Guerrero | Furia | Golpear más y más fuerte. | +10 % de daño |
| Mago | Escarcha | Congelar y mantener la distancia. | Habilidades un 12 % más rápidas |
| Mago | Estallido | Más explosiones y más seguidas. | +10 % de daño |
| Cazador | Saetas | Disparar más, desde más lejos. | +10 % de daño |
| Cazador | Acecho | Trampas, velocidad y primer golpe. | +8 % de crítico |

| Clase | Ruta | Nivel | Talento | Efecto |
| --- | --- | --- | --- | --- |
| Guerrero | Muralla | 3 | Vigilia | El primer golpe de cada sala te hace menos de la mitad de daño. |
| Guerrero | Muralla | 6 | Estampida | Cada enemigo que arrolla Embestida te cura 4. |
| Guerrero | Muralla | 9 | Rompescudos | Tus golpes ignoran los escudos y pegan un 10 % más. |
| Guerrero | Muralla | 12 | Bastión | Muro dura 2 segundos más. |
| Guerrero | Muralla | 15 | Pies ligeros | La carga media ya no te frena. |
| Guerrero | Muralla | 18 | Juramento | Terremoto te cura un 10 % de la vida y activa Muro un momento. |
| Guerrero | Furia | 3 | Embate | Esquivar a través de enemigos los golpea y aturde. |
| Guerrero | Furia | 6 | Réplica | Giro golpea una segunda vez. |
| Guerrero | Furia | 9 | Inercia | El tercer golpe seguido pega un 60 % más. |
| Guerrero | Furia | 12 | Rencor | Tras recibir daño, tu siguiente golpe es crítico. |
| Guerrero | Furia | 15 | Último aliento | Con menos del 30 % de vida, pegas un 30 % más y recibes un 20 % menos. |
| Guerrero | Furia | 18 | Falla | Terremoto lanza dos ondas más. |
| Mago | Escarcha | 3 | Estela helada | Al esquivar, congelas a quien pasa cerca. |
| Mago | Escarcha | 6 | Hielo profundo | Lo que toca Escarcha recibe un 40 % más de daño durante 3 segundos. |
| Mago | Escarcha | 9 | Vista lejana | +25 % de daño a enemigos lejanos. |
| Mago | Escarcha | 12 | Invierno | Escarcha llega más lejos y se recarga antes. |
| Mago | Escarcha | 15 | Levitar | La carga media no te frena y corres un 8 % más. |
| Mago | Escarcha | 18 | Cero absoluto | Cada estrella congela un segundo. |
| Mago | Estallido | 3 | Pozo | Cada enemigo vencido adelanta 1 segundo tus habilidades. |
| Mago | Estallido | 6 | Meteoro gemelo | Cae un segundo meteoro, a media fuerza. |
| Mago | Estallido | 9 | Sobrecarga | Uno de cada cinco disparos pega el doble. |
| Mago | Estallido | 12 | Doble umbral | Paso arcano también explota donde apareces. |
| Mago | Estallido | 15 | Fénix | Una vez por expedición, renaces con un cuarto de la vida. |
| Mago | Estallido | 18 | Constelación | Caen tres estrellas más. |
| Cazador | Saetas | 3 | Rodar y tirar | Al terminar de esquivar disparas una saeta. |
| Cazador | Saetas | 6 | Andanada densa | Andanada lanza diez saetas en vez de siete. |
| Cazador | Saetas | 9 | Tiro largo | +25 % de daño a enemigos lejanos. |
| Cazador | Saetas | 12 | Ágil | Salto atrás se recarga un 30 % antes. |
| Cazador | Saetas | 15 | Instinto | Con menos de media vida, esquivas mucho más a menudo. |
| Cazador | Saetas | 18 | Diluvio | Tormenta de saetas dura segundo y medio más. |
| Cazador | Acecho | 3 | Zancada | Corres un 12 % más rápido. |
| Cazador | Acecho | 6 | Cepo doble | Trampa deja otra a tu espalda. |
| Cazador | Acecho | 9 | Punto débil | El primer golpe a un enemigo ileso es crítico. |
| Cazador | Acecho | 12 | Cepo venenoso | Quien cae en la trampa recibe un 40 % más de daño durante 3 segundos. |
| Cazador | Acecho | 15 | Buen olfato | Los enemigos sueltan el doble de corazones. |
| Cazador | Acecho | 18 | Metralla | Tormenta de saetas pega un 25 % más y aturde. |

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
| Guerrero | Podadera | 15,5 | 2,4 | 0,54 s | 0,1 s | No | +1 vida al rematar |
| Mago | Vara viva | 10,2 × 2 | 6,6 | 0,56 s | 0,1 s | No | +10 vida |
| Cazador | Púas de zarza | 6,6 × 2 | 5,4 | 0,46 s | 0,1 s | No | +1 vida al rematar |
| Guerrero | Mazo de cantero | 25 | 2,4 | 0,86 s | 0,16 s | Sí | +4 defensa |
| Mago | Gnomon | 13 | 7,8 | 0,62 s | 0,12 s | No | +5% crítico |
| Cazador | Discos de bronce | 10,6 | 6 | 0,6 s | 0,12 s | No | +3% velocidad |

Pico, farol y arpón solo aparecen en las Minas. Alabarda, cetro y colmillos, solo en el Palacio.

### Resto del equipo
Seis huecos: arma, casco, armadura, botas, accesorio y mochila. Arma, casco, armadura y botas se ven puestos en la figura; accesorio y mochila, solo en su icono. El casco se puede ocultar desde su ficha. La capucha y las botas de inicio no se dibujan. Cascos, botas y accesorios están hechos por código: `src/view/wear.ts` y `relics.ts`.

| Objeto | Hueco | Clase | Conjunto | Estadísticas |
| --- | --- | --- | --- | --- |
| Capucha de lana | Casco | Todas | — | +2 defensa |
| Casco de guardia | Casco | Todas | — | +7 defensa, -1% velocidad |
| Cinta de viajero | Casco | Todas | — | +4% crítico, +2% velocidad |
| Yelmo de asedio | Casco | Guerrero | Asedio | +8 defensa, +6 vida |
| Cabeza de lobo | Casco | Guerrero | Manada | +4% daño, +3 defensa |
| Diadema estelar | Casco | Mago | Firmamento | +6% habilidad más rápida |
| Corona de escarcha | Casco | Mago | Ventisca | +5 defensa, +6 vida |
| Embozo de sombra | Casco | Cazador | Crepúsculo | +6% esquiva más rápida, +2 defensa |
| Gorro de batidor | Casco | Cazador | Batida | +5% crítico |
| Cota remendada | Armadura | Todas | — | +8 defensa, +10 vida |
| Coraza de guardia | Armadura | Todas | — | +16 defensa, -4% velocidad |
| Cuero de viajero | Armadura | Todas | — | +4 defensa, +6% velocidad, +8% esquiva más rápida |
| Coraza de asedio | Armadura | Guerrero | Asedio | +20 defensa, +8 vida, -7% velocidad |
| Piel de lobo | Armadura | Guerrero | Manada | +7 defensa, +8% daño, +6 vida |
| Arnés dorado | Armadura | Guerrero | — | +10 defensa, +10% habilidad más rápida, +3% crítico |
| Toga estelar | Armadura | Mago | Firmamento | +3 defensa, +14% habilidad más rápida, +6 vida |
| Manto de escarcha | Armadura | Mago | Ventisca | +13 defensa, +8 vida |
| Túnica de brasas | Armadura | Mago | — | +4 defensa, +10% daño |
| Capa de sombra | Armadura | Cazador | Crepúsculo | +5 defensa, +14% esquiva más rápida, +4% velocidad |
| Coselete de escamas | Armadura | Cazador | — | +13 defensa, +8 vida |
| Arreos de batidor | Armadura | Cazador | Batida | +5 defensa, +8% crítico, +4 carga |
| Botas gastadas | Botas | Todas | — | +1% velocidad |
| Grebas de guardia | Botas | Todas | — | +6 defensa |
| Botas de viajero | Botas | Todas | — | +5% velocidad |
| Escarpes de asedio | Botas | Guerrero | Asedio | +7 defensa |
| Botas de piel | Botas | Guerrero | Manada | +4% velocidad, +2 defensa |
| Zapatos de noche | Botas | Mago | Firmamento | +3% velocidad, +3% habilidad más rápida |
| Botas de nieve | Botas | Mago | Ventisca | +4 defensa, +5% esquiva más rápida |
| Pasos callados | Botas | Cazador | Crepúsculo | +5% velocidad |
| Botas de monte | Botas | Cazador | Batida | +3% velocidad, +3 carga |
| Diente de plata | Accesorio | Todas | — | +6% crítico |
| Campanilla muda | Accesorio | Todas | — | +12% habilidad más rápida |
| Anillo prestado | Accesorio | Todas | — | +18 vida |
| Moneda agujereada | Accesorio | Todas | — | +18% monedas extra |
| Garra de cuervo | Accesorio | Todas | — | +2 vida al rematar |
| Pluma de lechuza | Accesorio | Todas | — | +10% esquiva más rápida, +3% velocidad |
| Sello de asedio | Accesorio | Guerrero | Asedio | +5 defensa, +8 vida |
| Colmillo de manada | Accesorio | Guerrero | Manada | +5% daño |
| Astrolabio | Accesorio | Mago | Firmamento | +8% habilidad más rápida, +3% crítico |
| Copo eterno | Accesorio | Mago | Ventisca | +14 vida |
| Luna menguante | Accesorio | Cazador | Crepúsculo | +8% esquiva más rápida |
| Brújula de cuerno | Accesorio | Cazador | Batida | +5% crítico, +3 carga |
| Saco de grano | Mochila | Todas | — | +6 carga |
| Armazón de buhonero | Mochila | Todas | — | +14 carga, -3% velocidad |
| Zurrón ligero | Mochila | Todas | — | +3 carga, +4% velocidad |

### Conjuntos
Cuatro piezas: casco, armadura, botas y accesorio. Archivo: `SETS` en `data.ts`.

| Conjunto | Clase | Piezas | Con 2 | Con 4 |
| --- | --- | --- | --- | --- |
| Asedio | Guerrero | Coraza de asedio, Yelmo de asedio, Escarpes de asedio, Sello de asedio | +10 de defensa | Quien te golpea recibe el 80 % de tu daño. |
| Manada | Guerrero | Piel de lobo, Cabeza de lobo, Botas de piel, Colmillo de manada | +8 % de daño | Vencer a un enemigo te da un 15 % más de daño y velocidad durante 3 segundos. |
| Firmamento | Mago | Toga estelar, Diadema estelar, Zapatos de noche, Astrolabio | Habilidades un 10 % más rápidas | Cada habilidad hace caer una estrella sobre el enemigo más cercano. |
| Ventisca | Mago | Manto de escarcha, Corona de escarcha, Botas de nieve, Copo eterno | +20 de vida | Pegas un 30 % más a los enemigos congelados o aturdidos. |
| Crepúsculo | Cazador | Capa de sombra, Embozo de sombra, Pasos callados, Luna menguante | Esquiva un 10 % más rápida | Durante 2 segundos tras esquivar, pegas un 30 % más. |
| Batida | Cazador | Arreos de batidor, Gorro de batidor, Botas de monte, Brújula de cuerno | +6 % de crítico | Cada crítico adelanta tus habilidades 0,4 segundos. |

Una legendaria hecha sobre una pieza de conjunto cuenta como esa pieza.

### Nivel requerido
| Rareza o zona | Pide nivel |
|---|---|
| Común | 1 |
| Rara | 3 |
| Épica | 6 |
| Legendaria | 9 |
| Pieza propia de las Minas | 7 o más |
| Pieza propia del Palacio | 10 o más |

Nunca pide más de 2 niveles por encima del tuyo al encontrarla. Lo comprado pide como mucho 1 más. Lo creado se puede llevar ya. Los objetos anteriores a la 0.8.0 no piden nivel. Archivo: `forgeItem()` en `profile.ts`.

### Legendarias
| Objeto | Clase | Hueco | Base | Efecto |
| --- | --- | --- | --- | --- |
| El Recaudador | Guerrero | Arma | Daño 13, +6 defensa | Cada enemigo rematado suelta una moneda más. |
| La Viuda | Guerrero | Arma | Daño 22 | Con carga media o pesada, rematar provoca una explosión. |
| Cometa | Mago | Arma | Daño 15, +6% habilidad más rápida | Tus orbes estallan en un área mucho mayor. |
| Veredicto | Cazador | Arma | Daño 15,5 | La saeta los atraviesa a todos y pega más a cada uno. |
| Corazón de plomo | Todas | Armadura | +16 defensa, -4% velocidad | Con carga pesada recibes un 35 % menos de daño. |
| Sin Nombre | Todas | Accesorio | +18 vida | Una vez por expedición, un golpe mortal te quita las monedas y no la vida. |
| Última palabra | Guerrero | Arma | Daño 27 | Pegas un 50 % más a quien tiene menos de media vida. |
| Juramento | Guerrero | Armadura | +10 defensa, +10% habilidad más rápida, +3% crítico | Usar una habilidad te cura 5 de vida. |
| Último invierno | Mago | Armadura | +13 defensa, +8 vida | Al recibir un golpe, congelas a los cercanos. Una vez cada 6 segundos. |
| Manto sin luna | Cazador | Armadura | +5 defensa, +14% esquiva más rápida, +4% velocidad | Tras esquivar, tu siguiente golpe es crítico. |
| Zurrón sin fondo | Todas | Mochila | +3 carga, +4% velocidad | La carga media no te frena. |
| Campana partida | Todas | Accesorio | +12% habilidad más rápida | Entras en cada sala con 15 más de carga de definitiva. |
| Resaca | Todas | Accesorio | +18 vida | Pegas un 8 % más. Con los pies en el agua, un 30 %, y no te frena. |
| Mecha corta | Todas | Mochila | +14 carga, -3% velocidad | Al esquivar dejas una carga que estalla. |
| Última luz | Todas | Armadura | +8 defensa, +10 vida | Cada diez golpes, un destello aturde a los cercanos. |
| Hoja perenne | Todas | Accesorio | +18 vida | Al limpiar una sala recuperas un 12 % de tu vida. |
| Corazón de zarza | Todas | Armadura | +4 defensa, +6% velocidad, +8% esquiva más rápida | Las zarzas no te frenan ni te hieren, y quien te golpea recibe la mitad de tu daño. |
| Disco solar | Todas | Accesorio | +6% crítico | Cada diez golpes lanzas un rayo que lo atraviesa todo. |
| Cara de piedra | Todas | Casco | +7 defensa, -1% velocidad | Si llevas casi un segundo sin moverte, recibes un 40 % menos de daño. |
| Deuda saldada | Todas | Mochila | +3 carga, +4% velocidad | Cada 10 monedas que llevas, un 4 % más de daño. Hasta un 20 %. |
| Azote de reyes | Todas | Accesorio | +2 vida al rematar | Pegas un 20 % más a jefes y élites. |
| Nombre propio | Todas | Accesorio | +18% monedas extra | Empiezas cada expedición con un favor. |
| Frente alta | Todas | Casco | +7 defensa, -1% velocidad | Con más del 80 % de vida pegas un 15 % más. |
| Camino largo | Todas | Botas | +5% velocidad | Tras esquivar corres un 25 % más durante 2 segundos. |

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

### Zona 2 · Bosque de la Umbría
| Enemigo | Vida | Daño | Velocidad | Aviso antes del golpe | Experiencia | Monedas |
| --- | --- | --- | --- | --- | --- | --- |
| Lobo de zarza | 54 | 21 | 4,3 | 0,65 s | 11 | 2 a 4 |
| Brote | 22 | 13 | 3 | 0,6 s | 4 | 1 a 2 |
| Esporón | 66 | 21 | 0 | 1,05 s | 14 | 3 a 5 |
| Ciervo hueco | 128 | 34 | 2,3 | 1,05 s | 22 | 5 a 8 |
| La Madre Zarza (**jefe**) | 1150 | 26 | 1,7 | 1,05 s | 170 | 36 |

- La zona suma 1,4 al peligro al calcular vida y daño. Su nivel de peligro es propio.
- Zarzas: avisan 1 s, frenan y pinchan cada 0,6 s, sin matar. Hasta 12 a la vez. Cualquier golpe las corta. Archivo: `src/core/wilds.ts`.

### Zona 3 · Ruinas del Archivo
| Enemigo | Vida | Daño | Velocidad | Aviso antes del golpe | Experiencia | Monedas |
| --- | --- | --- | --- | --- | --- | --- |
| Escarabajo de cuarzo | 66 | 22 | 2,1 | 0,8 s | 13 | 2 a 5 |
| Centinela | 86 | 29 | 4,4 | 0,6 s | 17 | 3 a 6 |
| Vidente | 60 | 22 | 2 | 1,05 s | 17 | 4 a 6 |
| Discóbolo | 84 | 24 | 1,9 | 0,85 s | 16 | 3 a 6 |
| El Archivista (**jefe**) | 1180 | 27 | 1,6 | 1,05 s | 220 | 45 |

- La zona suma 2,1. Su nivel de peligro es propio.
- Obelisco: avisa, y su rayo da una vuelta. Hiere 12 de base, también a los enemigos. Las columnas lo tapan y rodar lo atraviesa.

### Zona opcional · Minas Ahogadas
| Enemigo | Vida | Daño | Velocidad | Aviso antes del golpe | Experiencia | Monedas |
| --- | --- | --- | --- | --- | --- | --- |
| Minero | 68 | 28 | 2,3 | 0,6 s | 14 | 3 a 5 |
| Ahogado | 64 | 23 | 2 | 0,65 s | 13 | 2 a 5 |
| Farolero | 58 | 21 | 2,1 | 1,1 s | 16 | 3 a 6 |
| El Capataz (**jefe**) | 1200 | 28 | 1,8 | 1 s | 190 | 40 |

- La zona suma 2,1 al peligro elegido al calcular vida y daño. Su nivel de peligro es propio.
- **Agua** (`src/core/water.ts`): 11 s en seco, 2,6 s de aviso, 1 s subiendo, 8 s alta y 1,2 s bajando. Frena al héroe y arrastra las monedas del suelo hacia el desagüe. Las tarimas quedan secas.
- **Minero**: lanza cargas con mecha. **Ahogado**: rápido en el agua y lento en seco. **Farolero**: apaga la luz de la sala; un golpe mientras sopla lo impide y vencerlo la devuelve.
- **El Capataz**: tres fases. Inunda la sala, manda vagonetas y rompe tarimas.

### Zona 4 · Palacio del Rey
| Enemigo | Vida | Daño | Velocidad | Aviso antes del golpe | Experiencia | Monedas |
| --- | --- | --- | --- | --- | --- | --- |
| Alabardero | 90 | 27 | 2 | 0,9 s | 18 | 3 a 6 |
| Heraldo | 60 | 20 | 2,1 | 1,1 s | 18 | 4 a 6 |
| Ladrón de nombres | 50 | 14 | 3,6 | 0,5 s | 16 | 4 a 7 |
| El Rey sin Nombre (**jefe**) | 950 | 26 | 1,6 | 1 s | 260 | 60 |

- La zona suma 3,7 al calcular vida y daño, y su peligro propio cuenta al 55 %.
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
| Bosque de la Umbría | Vencer una vez a cualquier jefe de la Cripta |
| Minas Ahogadas (opcional) | Igual que el Bosque |
| Ruinas del Archivo | Vencer una vez a la Madre Zarza |
| Palacio del Rey | Vencer una vez al Archivista. Quien lo abrió antes de la 0.9.0 lo conserva |

## Progresión
Desde la 0.13.0. Archivos: `src/core/growth.ts`, `night.ts` y `contracts.ts`. Las tablas salen de `tests/tablas.ts`, con las mismas funciones que usa el juego.

### Curva de experiencia
Hasta el 20, igual que siempre: 40 + 26 × nivel. Después se suma 20 × (nivel − 20) + 3 × (nivel − 20)². No hay nivel máximo. Archivo: `xpNeed()` en `src/core/growth.ts`.

| Nivel | Para el siguiente | Total acumulado |
| --- | --- | --- |
| 1 | 66 | 0 |
| 5 | 170 | 420 |
| 10 | 300 | 1.530 |
| 20 | 560 | 5.700 |
| 25 | 865 | 9.050 |
| 30 | 1.320 | 14.225 |
| 40 | 2.680 | 33.050 |
| 50 | 4.640 | 68.175 |
| 75 | 12.165 | 266.675 |
| 100 | 23.440 | 698.300 |
| 200 | 106.040 | 6.631.050 |

### Atributos
| Atributo | Cada punto |
| --- | --- |
| Fuerza | Guerrero: +6 % de daño. Todos: +1 de defensa y de peso |
| Inteligencia | Mago: +6 % de daño. Todos: habilidades y definitiva antes |
| Agilidad | Cazador: +6 % de daño. Todos: velocidad y esquiva antes |
| Aguante | +10 de vida y +3 de peso |
| Astucia | +2 % de crítico, críticos más fuertes y mejor botín |

Un punto vale entero hasta el 20 de ese atributo. Desde ahí valen 20 × (puntos / 20)^0,7: siempre suman, cada vez menos.

| Puntos puestos | Cuentan como | Daño que suman |
| --- | --- | --- |
| 5 | 5 | +30 % |
| 10 | 10 | +60 % |
| 20 | 20 | +120 % |
| 30 | 26,6 | +159 % |
| 40 | 32,5 | +195 % |
| 60 | 43,2 | +259 % |
| 100 | 61,7 | +370 % |
| 200 | 100,2 | +601 % |

### Daño: arma + atributo = total
Con el arma inicial. El equipo, la maestría y los favores multiplican ese total. Es el mismo número que usa el combate.

| Puntos | Guerrero (Fuerza) | Mago (Inteligencia) | Cazador (Agilidad) |
| --- | --- | --- | --- |
| 0 | 13 + 0 = **13** | 15 + 0 = **15** | 8,9 + 0 = **8,9** |
| 5 | 13 + 3,9 = **16,9** | 15 + 4,5 = **19,5** | 8,9 + 2,7 = **11,6** |
| 10 | 13 + 7,8 = **20,8** | 15 + 9 = **24** | 8,9 + 5,3 = **14,2** |
| 20 | 13 + 15,6 = **28,6** | 15 + 18 = **33** | 8,9 + 10,7 = **19,6** |
| 40 | 13 + 25,3 = **38,3** | 15 + 29,2 = **44,2** | 8,9 + 17,3 = **26,2** |
| 80 | 13 + 41,2 = **54,2** | 15 + 47,5 = **62,5** | 8,9 + 28,2 = **37,1** |

### Maestría
Se abre al vencer al Rey. Recibe la misma experiencia que el nivel, a la vez. Cada nivel da un punto, y cada 5 de renombre, otro. Los 10 primeros puntos de cada nodo valen enteros; luego frenan igual que los atributos.

| Nodo | Cada punto |
| --- | --- |
| Filo | +3 % de daño |
| Temple | +3 % de vida |
| Guardia | +3 de defensa |
| Oficio | Habilidades y esquiva más rápidas |
| Fortuna | +3 % de monedas y mejor botín |

| Nivel de maestría | Experiencia para el siguiente |
| --- | --- |
| 0 | 900 |
| 5 | 1.625 |
| 10 | 2.500 |
| 25 | 6.025 |
| 50 | 14.900 |
| 100 | 43.900 |

### Renombre
| Vía | Cómo sube | Qué da | Tope |
| --- | --- | --- | --- |
| Zonas (5) | Bajadas, victorias ×3 y peligro abierto ×3 | Daño en esa zona | se acerca a +30 % |
| La Fragua | Mejorar equipo, tablón y contratos | Forja y tienda más baratas | se acerca a −30 % |
| Los Caminantes | Vencer jefes y contratos | Más experiencia | se acerca a +60 % |
| Los Custodios | Nombres devueltos y contratos | Mejor botín | se acerca a +10 puntos |
| Bestiario | 10, 27, 73, 197, 532… vencidos de cada enemigo | Daño contra él | se acerca a +30 % |
| Colección | Cada 8 piezas distintas | +2 % de monedas | todas las piezas |
| Pesadilla | Piso más hondo vencido | Vida máxima | se acerca a +40 % |

Ejemplo de freno: 10 puntos hacia un tope de 30 dan 7,5; 60 dan 20.

### Pesadilla
Se abre al vencer al Rey. Seis salas por piso. La zona de salida, y con ella el jefe, cambia cada lunes. Tres de cada diez enemigos vienen de otra zona. El botín sale con +5 % de daño, vida, defensa, peso y monedas por piso. Al cruzar «Más hondo» se recupera un 35 % de vida y se conserva lo cargado. Archivo: `src/core/night.ts`.

| Piso | Vida del enemigo | Daño del enemigo | Experiencia | Botín |
| --- | --- | --- | --- | --- |
| 1 | ×6,6 | ×4,5 | ×1,12 | ×1,05 |
| 3 | ×9,1 | ×5,9 | ×1,36 | ×1,15 |
| 5 | ×11,7 | ×7,5 | ×1,6 | ×1,25 |
| 10 | ×19 | ×12 | ×2,2 | ×1,5 |
| 20 | ×37 | ×23 | ×3,4 | ×2 |
| 40 | ×86,5 | ×53,3 | ×5,8 | ×3 |
| 80 | ×239,5 | ×146,8 | ×10,6 | ×5 |

| Regla (dos por piso) | Efecto |
| --- | --- |
| Vidrio | Tienen menos vida, pero pegan más fuerte. |
| Correosos | Aguantan más y pegan menos. |
| Noche cerrada | Casi todas las peleas son a oscuras. |
| Diluvio | Casi todas las peleas son con agua. |
| Gentío | Un enemigo más por oleada. |
| Bolsa estrecha | Cargas un tercio menos. |

Para comparar, la defensa 100 deja pasar un 31 % del golpe.

### Contratos y marcas
Se abren al vencer al primer jefe. Tres al día y dos a la semana, con hora universal. Cuentan desde que salen y se cobran solos al volver. No cambian a media expedición y faltar un día no quita nada.

| Contrato | Pide | Da |
| --- | --- | --- |
| Diario: enemigo | 14 pequeños o 6 grandes de un tipo ya conocido | 19 a 39 monedas, 20 % de un nivel, 8 de reputación |
| Diario: camino | Un jefe, o dos salas de un suceso | Igual |
| Diario: peso | Monedas a casa, o 4 salas con carga media o pesada | Igual |
| Semanal: semilla | Terminar la semilla de la semana, igual para todo el mundo | 60 monedas, 4 de esencia, 60 % de un nivel, 25 de reputación |
| Semanal: jefe | El jefe de la semana en la Pesadilla. Antes de vencer al Rey, 12 élites | 60 a 80 monedas, 3 a 6 de esencia, 60 % de un nivel, 25 a 30 de reputación |

Marcas guardadas: piso más hondo, monedas traídas de una vez, enemigos en una expedición y tiempo por zona. El tiempo solo cuenta con la expedición entera, sin atajo.

### Subida medida tras la historia
`tests/subida.ts`: jugador artificial de acierto 0,8, que empieza a nivel 18 recién vencido el Rey. Dos partidas por clase; donde no coinciden se dan las dos cifras. **Es una simulación, no personas.** Gana entre el 56 y el 70 % de los pisos que intenta.

| Expediciones | Clase | Piso más hondo | Nivel | Maestría | Renombre |
|---|---|---|---|---|---|
| 5 | Guerrero | 4 a 5 | 28 a 29 | 8 a 9 | 14 a 15 |
| 5 | Mago | 3 a 4 | 28 a 29 | 8 | 11 a 14 |
| 5 | Cazador | 3 a 5 | 28 a 29 | 8 a 9 | 10 a 14 |
| 10 | Guerrero | 7 a 9 | 33 a 34 | 11 | 19 a 25 |
| 10 | Mago | 7 | 33 | 11 | 22 a 23 |
| 10 | Cazador | 7 a 8 | 33 | 11 | 22 a 23 |
| 20 | Guerrero | 16 a 18 | 42 a 43 | 17 a 18 | 37 a 38 |
| 20 | Mago | 15 | 42 | 17 | 36 a 38 |
| 20 | Cazador | 12 a 13 | 40 a 41 | 15 a 16 | 33 |
| 40 | Guerrero | 26 a 27 | 55 a 56 | 27 a 29 | 53 a 54 |
| 40 | Mago | 18 a 25 | 52 a 53 | 25 a 26 | 46 a 51 |
| 40 | Cazador | 22 a 23 | 52 a 53 | 25 a 26 | 49 |

## Economía
Cinco recursos: **monedas**, **hierro**, **retales**, **esencia** y **plata ahogada**. Solo las monedas pesan al cargarlas. Los retales y la esencia sirven para crear equipo. La plata sale en las Minas y en el Palacio, y solo sirve para las mejoras +6, +7 y +8. No hay moneda de pago ni compras reales.

### Fuentes
| Fuente | Da | Archivo |
|---|---|---|
| Enemigos | Monedas de la tabla; hierro 16 % (60 % guardia y élite) | `room.ts` |
| Retales | 24 % por enemigo | `room.ts` |
| Esencia | 1 el 60 % de las élites, 3 los jefes; al fundir: rara 1, épica 3, legendaria 6 | `room.ts` y `profile.ts` |
| Cofre | 7 monedas y 1 objeto; 50 % de llave | `room.ts` |
| Cofre dorado (1 llave) | 12 monedas y 1 objeto épico o mejor | `room.ts` |
| Cofre maldito | 80 % de tu carga en monedas (mínimo 14) y 2 objetos raros o mejores | `room.ts` |
| Fundir un objeto | 1 de hierro + rareza + mejoras | `profile.ts` |
| Primera victoria sobre la Madre Zarza / el Archivista | Una legendaria de su zona | `room.ts` |
| Misión «hierro» (6) | Un arma épica | `quests.ts` |
| Misión «nombres» (2) | 25 monedas y 4 de hierro | `quests.ts` |
| Las otras 16 misiones | Su premio está escrito en cada una | `QUESTS` en `quests.ts` |
| Tablón de Tomo, sin fin | 22 monedas; 30 y 1 de plata con las Minas abiertas; 38 y 1 de plata con el Palacio | `bounty()` en `quests.ts` |

Al caer se pierde lo cargado en esa expedición; lo de la aldea queda a salvo.

### Puesto de Olmo, en la aldea
Cuatro piezas de tu clase, nuevas tras cada expedición. Nunca vende legendarias. Solo acepta monedas del juego: no hay compra con dinero real. Archivo: `PRICE` y `stock()` en `profile.ts`.

| Rareza | Comprar | Vender |
|---|---|---|
| Común | 10 monedas | 3 monedas |
| Rara | 22 monedas | 7 monedas |
| Épica | 55 monedas | 16 monedas |
| Legendaria | No se vende | 40 monedas |

Al vender, cada mejora suma 4 monedas. Lo bloqueado no se puede vender.

| Material | Precio | Límite |
|---|---|---|
| Hierro | 5 monedas | 5 por expedición |
| Retales | 4 monedas | 5 por expedición |
| Poción | 12 monedas | Hasta llevar 4 |

### Crear en la forja de Brasa
Eliges la pieza exacta. Sale rara; la de conjunto sale épica. No se crean legendarias ni piezas propias de una zona.

| Hueco | Pieza normal (rara) | Pieza de conjunto (épica) |
| --- | --- | --- |
| Arma | 24 monedas, 5 hierro, 2 retales | — |
| Armadura | 20 monedas, 4 hierro, 5 retales | 36 monedas, 4 hierro, 5 retales, 4 esencia |
| Casco | 14 monedas, 3 hierro, 3 retales | 30 monedas, 3 hierro, 3 retales, 4 esencia |
| Botas | 14 monedas, 1 hierro, 5 retales | 30 monedas, 1 hierro, 5 retales, 4 esencia |
| Accesorio | 16 monedas, 2 hierro, 1 retal | 32 monedas, 2 hierro, 1 retal, 4 esencia |
| Mochila | 12 monedas, 6 retales | — |

### Gastos
| Gasto | Precio | Archivo |
|---|---|---|
| Forja / taberna / botica | 40 / 30 / 35 monedas | `BUILD` en `profile.ts` |
| Torre / mercado / capilla | 60 y 6 de hierro / 50 y 6 retales / 80 y 4 de esencia | Igual |
| Renovar la tienda, con el mercado | 15 monedas | `PRICE` en `profile.ts` |
| Remedios de Ágata | Vendas 6 y 2 retales; tónico 10 y 1 de esencia; bálsamo 8 y 3 retales | `REMEDIES` en `profile.ts` |
| Mejorar un objeto | Monedas: 6 + 6 × mejora + 3 × rareza. Hierro: 1 + mejora | `profile.ts` |
| Mercader: poción / llave / objeto / favor | 8 / 14 / 20 / 26 monedas | `main.ts` |
| Altar: 60 de experiencia, o el 15 % del nivel si es más | 15 monedas | `main.ts` |
| Altar: un favor | 20 % de la vida máxima | `main.ts` |

Rareza en las fórmulas: común 0, rara 1, épica 2, legendaria 3.

### Ingreso medido (0.18.0)
180 partidas simuladas de 24 expediciones: `tests/economia.ts`. El simulador solo reconstruye y mejora; no compra ni crea.

| Expediciones | Monedas por expedición | Ahorradas |
|---|---|---|
| 1 a 3 | 91 | 5 |
| 4 a 6 | 77 | 77 |
| 7 a 12 | 158 | 291 |
| 13 a 18 | 185 | 1.084 |
| 19 a 24 | 181 | 1.995 |

## Peligro
Archivo: `DANGER`, `RULES`, `danger()` y `raise()` en `src/core/run.ts`.

| Dato | Valor |
|---|---|
| Niveles | 0 a 10. La primera expedición es peligro 0, igual que en 0.3.0 |
| Cómo sube | Al vencer al jefe en tu peligro más alto se abre el siguiente |
| Qué puedes elegir al bajar | El más alto, los dos anteriores y el 0 |
| Cada nivel | Vida del enemigo +90 % y daño +55 % de la base; suerte del botín +1,5 puntos. Del 6 en adelante cada nivel suma el 35 % de eso, porque ya trae reglas nuevas |
| Partidas anteriores a 0.4.0 | 0 sin victorias, 1 con una a tres, 2 con cuatro o más |

| Desde | Regla | Efecto |
| --- | --- | --- |
| 2 | Sin descanso | La siguiente oleada llega antes. |
| 4 | Multitud | Un enemigo más por oleada. |
| 6 | Suelo maldito | Los caídos estallan. Apártate. |
| 8 | Doble élite | Una élite en cada combate; dos en su sala. |

### Peligro alto, medido
`tests/extremo.ts`: nivel 20, todos los talentos y equipo épico +8. **Medido en la 0.8.0**, no repetido. 30 partidas por casilla, así que cada una puede bailar unos 9 puntos.

| Clase | Zona | 5 normal | 5 experto | 8 normal | 8 experto | 10 normal | 10 experto |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Guerrero | Cripta | 73 % | 97 % | 13 % | 77 % | 3 % | 57 % |
| Guerrero | Minas | 20 % | 57 % | 0 % | 33 % | 0 % | 23 % |
| Guerrero | Palacio | 3 % | 40 % | 0 % | 27 % | 0 % | 10 % |
| Mago | Cripta | 70 % | 100 % | 33 % | 93 % | 13 % | 70 % |
| Mago | Minas | 33 % | 83 % | 3 % | 47 % | 0 % | 30 % |
| Mago | Palacio | 23 % | 70 % | 3 % | 33 % | 0 % | 27 % |
| Cazador | Cripta | 27 % | 93 % | 0 % | 60 % | 3 % | 33 % |
| Cazador | Minas | 3 % | 43 % | 0 % | 13 % | 0 % | 10 % |
| Cazador | Palacio | 7 % | 30 % | 0 % | 17 % | 0 % | 0 % |

## Dificultad medida

### 0.18.0, primera vez en cada zona
Jugador normal simulado, 400 partidas por casilla; cada cifra baila unos 5 puntos. Es la medida vigente.

| Clase | Cripta | Bosque | Minas | Ruinas | Palacio |
|---|---|---|---|---|---|
| Guerrero | 61 % | 75 % | 75 % | 64 % | 64 % |
| Mago | 56 % | 65 % | 68 % | 65 % | 66 % |
| Cazador | 72 % | 76 % | 74 % | 67 % | 64 % |

Base de dificultad de las Minas: 2,75 (antes 2,1), en `ZONES` de `src/core/run.ts`.

### 0.13.0, primera vez en cada zona
Jugador normal simulado, 60 partidas por casilla; cada cifra baila unos 12 puntos. Antes (0.12.0) → ahora.

| Clase | Cripta | Bosque | Minas | Ruinas | Palacio |
|---|---|---|---|---|---|
| Guerrero | 40 → 48 % | 77 → 72 % | 90 → 92 % | 66 → 65 % | 55 → 63 % |
| Mago | 32 → 53 % | 40 → 60 % | 67 → 90 % | 23 → 62 % | 38 → 63 % |
| Cazador | 69 → 58 % | 67 → 72 % | 83 → 93 % | 47 → 68 % | 45 → 70 % |

### Mediciones anteriores, históricas
`npm run equilibrio`, 2026-12-29: 60 partidas por casilla, 6 expediciones seguidas, siempre en el peligro más alto. Es un **jugador artificial**, no personas. Equipa y mejora lo que encuentra, pero no usa la tienda ni crea piezas: quien lo haga irá algo mejor.

| Clase | Perfil | 1.ª | 2.ª | 3.ª | 4.ª | 5.ª | 6.ª |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Guerrero | Novato | 8 % | 60 % | 47 % | 68 % | 48 % | 45 % |
| Guerrero | Normal | 52 % | 72 % | 78 % | 80 % | 70 % | 78 % |
| Guerrero | Experto | 90 % | 98 % | 90 % | 97 % | 93 % | 82 % |
| Mago | Novato | 7 % | 40 % | 55 % | 45 % | 53 % | 48 % |
| Mago | Normal | 47 % | 63 % | 78 % | 82 % | 60 % | 63 % |
| Mago | Experto | 92 % | 100 % | 95 % | 97 % | 93 % | 92 % |
| Cazador | Novato | 15 % | 50 % | 53 % | 58 % | 42 % | 47 % |
| Cazador | Normal | 75 % | 78 % | 68 % | 67 % | 57 % | 55 % |
| Cazador | Experto | 98 % | 98 % | 98 % | 95 % | 93 % | 93 % |

Porcentaje de victorias sobre el jefe. Meta: perfil normal entre 60 y 80 % en la 4.ª. Con 60 partidas una casilla puede bailar unos 6 puntos.

### Primera entrada a cada zona
Perfil normal, 80 partidas por casilla, con el nivel y el equipo que dejan las zonas anteriores. Meta: entre 60 y 80 %. Las Minas, opcionales, quedan fáciles.

| Zona | Guerrero | Mago | Cazador |
| --- | --- | --- | --- |
| Bosque | 78 % | 65 % | 81 % |
| Minas | 89 % | 90 % | 88 % |
| Ruinas | 65 % | 61 % | 56 % |
| Palacio | 63 % | 73 % | 63 % |

### Armas comunes, nivel 5, 300 partidas, medido en la 0.8.0
| Clase | Arma 1 | Arma 2 | Arma 3 | Arma 4 | Arma de las Minas | Arma del Palacio |
| --- | --- | --- | --- | --- | --- | --- |
| Guerrero | Espada y escudo 78 % | Mandoble 69 % | Hacha de leñador 75 % | Hacha de verdugo 68 % | Pico de veta 85 % | Alabarda de corte 76 % |
| Mago | Bastón de fresno 73 % | Varita inquieta 69 % | Grimorio 80 % | Báculo de hueso 75 % | Farol de mina 79 % | Cetro sin dueño 82 % |
| Cazador | Ballesta de mano 93 % | Ballesta pesada 93 % | Cuchillos 90 % | Ballestas gemelas 92 % | Arpón de pozo 94 % | Colmillos de corte 93 % |

## Peso y aldea
Desde la 0.14.0. Archivos: `src/core/bags.ts` y `src/core/today.ts`.

| Carga | Golpe | Experiencia | Esquiva | Ruido por segundo andando | Ruido por esquiva |
| --- | --- | --- | --- | --- | --- |
| Ligera | igual | igual | entera | 0 | 0 |
| Media | +3 % | +4 % | 86 % | 5,5 % | 7 % |
| Pesada | +8 % | +10 % | 68 % | 11 % | 14 % |

Al llegar al 100 % acude un enemigo, dos por sala como mucho. Parado, el ruido baja un 16 % por segundo. Bolsas a la vez: 3. Al caer se guarda el 60 % de las monedas; la primera vez, todo.

| Precio del día | Lo bueno | Lo malo |
| --- | --- | --- |
| Comprar equipo, hierro, retales o pociones | −25 % | +25 % |
| Vender | +25 % | −15 % |

Con el trato roto, comprar cuesta un 8 % menos. Con la corona, 25 monedas de tributo al día.

## Tiempo que hace
Desde la 0.15.0. Archivo: `src/core/sky.ts`. De cada cien ratos:

| Lugar | Despejado | Nublado | Lluvia | Bruma | Viento |
|---|---|---|---|---|---|
| Aldea | 48 | 18 | 16 | 8 | 10 |
| Bosque | 36 | 14 | 24 | 20 | 6 |
| Ruinas | 52 | 14 | 0 | 4 | 30 |

Horas: las mismas que las rutinas de los vecinos. Solo cambia lo que se ve.

## Ajustes de sonido
Desde la 0.16.0, en `valdehondo.ajustes`: `vol: { music, fx, amb }`, de 0 a 10, y `mute`. Sustituyen a `sound` y `music`; si solo existen los viejos, un «no» pasa a volumen 0.

## Anuncios opcionales
Desde la 0.23.0, en `valdehondo.ajustes`: `text` (texto grande) y `marks` (avisos con rayas), sí o no. Si faltan, no.

Desde la 0.17.0, en la partida: `ads: { next, step, day, pct, left, sale?, seen }`. Falta hasta ver el primero. `next` es la hora del siguiente en milisegundos; `left`, los segundos de experiencia extra que quedan. Al leer se recorta a los topes. En la expedición, `helped` indica que ya se levantó una vez. En los ajustes, `ads` dice si se ofrecen.

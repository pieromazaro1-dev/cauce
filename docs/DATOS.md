# Datos del juego · `muestra-v1`

**Todo está escrito en el código (hardcodeado)**; no hay archivos de datos aparte. Cada sección dice dónde.

## Clases
Solo hay un héroe. Mago y Cazador: **NO IMPLEMENTADO** en esta rama. Archivo: `stats()` en `src/core/profile.ts`.

| Dato | Valor inicial |
|---|---|
| Vida | 100 (+10 de la cota inicial = 110) |
| Velocidad | 5,3 |
| Crítico | 5 % (+6 % del diente inicial = 11 %); golpe ×1,8; tope 75 % |
| Carga cómoda | 24 (+6 del saco inicial = 30) |
| Armadura | 14 con el equipo inicial. Daño recibido = golpe × 100 / (100 + armadura × 2,2) |
| Nivel máximo | 20. Experiencia por nivel: 40 + 26 × nivel (5.700 en total) |
| Por nivel | 1 punto de atributo y 30 % de vida recuperada |

| Atributo | Cada punto |
| --- | --- |
| Fuerza | +6 % de daño |
| Aguante | +10 de vida y +3 de carga |
| Astucia | +2 % de crítico y mejor botín |

## Habilidades
Archivo: `src/core/room.ts`. No hay maná: ninguna habilidad cuesta recursos.

| Acción | Daño | Espera | Coste |
|---|---|---|---|
| Ataque básico | Daño del arma ±8 %; el tercer golpe aturde | Según arma | Ninguno |
| Giro | ×1,9 alrededor, alcance 3,1; rompe el escudo | 6 s | Ninguno |
| Esquiva | Ninguno; 0,32 s sin recibir daño | 0,95 s | Ninguno |
| Poción | Cura 45 % de la vida | Ninguna | 1 poción |
| Habilidades 2 y 3, definitiva | NO IMPLEMENTADO | — | — |

Peso: desde 50 % de carga, velocidad ×0,88; desde 100 %, ×0,74 y esquiva más corta. Tras 10 s con carga pesada aparece el Cobrador, que quita el 40 % de las monedas si te toca.

### Talentos (uno por nivel de desbloqueo)
| Nivel | Talento | Efecto |
| --- | --- | --- |
| 3 | Embate | Esquivar a través de enemigos los golpea y aturde. |
| 3 | Vigilia | Bloqueas el primer golpe de cada sala. |
| 6 | Pies ligeros | La carga media ya no te frena. |
| 6 | Rencor | Tras recibir daño, tu siguiente golpe es crítico. |

### Favores (duran una expedición; se elige 1 de 3)
| Favor | Efecto |
| --- | --- |
| Moneda ardiente | Las monedas que sueltas queman a los enemigos. |
| Bolsa rota | +20 de carga, pero al esquivar se te caen 2 monedas. |
| Eco | Uno de cada tres golpes se repite. |
| Verdugo | Rematar te cura 4 de vida. |
| Avaricia | Cuanto más cargas, más dañas: hasta +60 %. |
| Pies de sombra | Tu esquiva ignora el peso y se recarga antes. |
| Zarzal | Quien te golpea recibe 20 de daño. |
| Chispa | Los críticos saltan a otro enemigo cercano. |
| Buena estrella | +12 % de crítico y más objetos. |
| Torbellino | Tu habilidad alcanza más lejos y atrae monedas. |

## Equipo
Archivo: `BASES`, `LEGENDS`, `RARITY` y `STATS` en `src/core/data.ts`; botín en `makeItem()` de `profile.ts`.

### Armas
| Arma | Daño | Alcance | Duración del golpe | Pausa | Aturde siempre | Extra |
| --- | --- | --- | --- | --- | --- | --- |
| Espada y escudo | 11 | 2 | 0,42 s | 0,1 s | No | +6 armadura |
| Mandoble | 23 | 2,7 | 0,78 s | 0,16 s | Sí | — |
| Hacha de leñador | 16 | 2,1 | 0,56 s | 0,1 s | No | +10% crítico |

### Resto del equipo
| Objeto | Hueco | Estadísticas |
| --- | --- | --- |
| Cota remendada | Armadura | +8 armadura, +10 vida |
| Coraza de guardia | Armadura | +16 armadura, -4% velocidad |
| Cuero de viajero | Armadura | +4 armadura, +6% velocidad, +8% esquiva más rápida |
| Diente de plata | Amuleto | +6% crítico |
| Campanilla muda | Amuleto | +12% habilidad más rápida |
| Anillo prestado | Amuleto | +18 vida |
| Saco de grano | Mochila | +6 carga |
| Armazón de buhonero | Mochila | +14 carga, -3% velocidad |
| Zurrón ligero | Mochila | +3 carga, +4% velocidad |

### Legendarias
| Objeto | Hueco | Base | Efecto |
| --- | --- | --- | --- |
| El Recaudador | Arma | Daño 11, +6 armadura | Cada enemigo rematado suelta una moneda más. |
| La Viuda | Arma | Daño 23 | Con carga media o pesada, rematar provoca una explosión. |
| Corazón de plomo | Armadura | +16 armadura, -4% velocidad | Con carga pesada recibes un 35 % menos de daño. |
| Sin Nombre | Amuleto | +18 vida | Una vez por expedición, un golpe mortal te quita las monedas y no la vida. |

### Rareza
| Rareza | Probabilidad sin suerte | Extras al azar | Daño de arma | Estadística base |
|---|---|---|---|---|
| Común | 52 % | 0 | ×1 | ×1 |
| Rara | 32 % | 1 | ×1,12 | ×1,15 |
| Épica | 13 % | 2 | ×1,24 | ×1,30 |
| Legendaria | 3 % | 3 | ×1,36 | ×1,45 |

Cada mejora (+1) suma 10 puntos porcentuales al daño del arma y 12 a la estadística base. Tope: +3, o +6 con la forja reconstruida.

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
| Armadura | 2 y 7 |
| Carga | 4 y 9 |

## Enemigos y jefes
Archivo: `ENEMIES` en `src/core/data.ts`; conducta en `src/core/room.ts`.

### Zona 1 · Cripta del Borde
| Enemigo | Vida | Daño | Velocidad | Aviso antes del golpe | Experiencia | Monedas |
| --- | --- | --- | --- | --- | --- | --- |
| Peón | 32 | 14 | 2,7 | 0,6 s | 6 | 1 a 3 |
| Guardia | 70 | 24 | 1,9 | 0,8 s | 14 | 3 a 5 |
| Acechador | 40 | 19 | 3,5 | 0,7 s | 10 | 2 a 4 |
| Hechicero | 42 | 20 | 2 | 1 s | 14 | 3 a 6 |
| El Tesorero (**jefe**) | 820 | 26 | 2 | 0,95 s | 140 | 30 |

- Por sala avanzada: vida +17 % y daño +8 % de la base. Por cada victoria sobre el jefe: vida +25 % de la base.
- En la sala 6 el Tesorero tiene 1.517 de vida la primera vez. Su armadura de monedas (130) reduce el daño al 30 % hasta romperse.
- Élite: vida ×2,2, daño ×1,25, experiencia ×2,5, monedas ×2,2. Tipos: Veloz (×1,35), Blindado (recibe 35 % menos), Explosivo (estalla con 22 de daño).
- El Cobrador no pelea: persigue a quien va cargado.

### Zonas 2 y 3 · Minas Ahogadas y Palacio del Rey
**NO IMPLEMENTADO.** Sin enemigos, jefes ni números.

## Niveles
Archivo: `doors()` en `src/core/run.ts`; oleadas en `build()` de `room.ts`.

| Sala | Qué puede ser | Requisito | Recompensa |
|---|---|---|---|
| 1 | Combate | Entrar en la cripta | Favor y botín |
| 2 | Combate o tesoro | Vencer la sala 1 | Favor, o cofres |
| 3 | Élite, o combate / tesoro | Superar la sala 2 | Favor; la élite da objeto raro o mejor y quizá llave |
| 4 | Ferrán la primera vez; luego altar o mercader | Superar la sala 3 | 10 monedas, llave y hierro, o 40 % de vida; después, compra o altar |
| 5 | Élite, altar o mercader | Superar la sala 4 | Según la puerta |
| 6 | El Tesorero | Superar la sala 5 | 30 monedas (+10 de su armadura), 3 de hierro, 1 objeto épico o mejor y 1 nombre |
| Secreta | Tras un muro agrietado, en la sala 2, 3 o 4 | Encontrarlo | 10 monedas, llave, nombre y cofre dorado gratis |

| Zona | Requisito de desbloqueo |
|---|---|
| Cripta del Borde | Ninguno: abierta desde el inicio |
| Minas, Palacio | Ninguno programado: siempre cerradas |

## Economía
Dos recursos: **monedas** y **hierro**. No hay moneda de pago ni compras reales.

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

## Dificultad medida
`npm run equilibrio`, 2026-12-29: 40 partidas por perfil, 6 expediciones seguidas. Es un **jugador artificial**, no personas.

| Perfil | 1.ª | 2.ª | 3.ª | 4.ª | 5.ª | 6.ª |
|---|---|---|---|---|---|---|
| Novato | 0 % | 8 % | 10 % | 43 % | 50 % | 70 % |
| Normal | 15 % | 35 % | 65 % | 98 % | 98 % | 100 % |
| Experto | 50 % | 95 % | 100 % | 100 % | 100 % | 100 % |

Porcentaje de victorias sobre el jefe. Una expedición dura entre 2 y 4 minutos.

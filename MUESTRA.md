# Valdehondo · muestra v1

**Jugar:** https://pieromazaro1-dev.github.io/cauce/v1/ (PC o móvil, sin instalar nada)

Contenido del repositorio, archivo por archivo: [`ARBOL.md`](ARBOL.md).

Vídeo: [`muestra/gameplay.mp4`](muestra/gameplay.mp4). Capturas en [`muestra/`](muestra/). Lo juega un piloto automático que solo pulsa teclas en una partida nueva, sin vida infinita ni daño alterado.

![Combate](muestra/6-combate.png)

## Abrirla en tu PC sin internet
1. `git clone -b muestra-v1 https://github.com/pieromazaro1-dev/cauce.git` y entra en la carpeta `cauce`.
2. `npm install`
3. `npx vite preview --outDir docs --host --port 4180` y abre http://localhost:4180. En el móvil, con el mismo wifi, la dirección "Network" que aparece.

## Funciona de verdad
- Aldea, 3 vecinos con conversación, el Cobrador, 3 edificios que reconstruir, 4 encargos.
- Expedición de 6 salas, 4 enemigos, élites, jefe, cofres, sala secreta.
- 1 héroe (caballero), 3 armas, 4 huecos de equipo, 4 rarezas, forja.
- 20 niveles, 3 atributos, 4 talentos, 10 favores, esquiva y giro.
- Guardado en el navegador, español e inglés.

## Provisional
- Iconos de favores, salas y equipo: emojis y símbolos.
- Vecinos rescatados: mismas figuras con otro color.
- Sonido y música: generados por código.
- Minas y Palacio: puertas cerradas, sin contenido detrás.

## No existe todavía
- Creación de personaje.
- Clases Guerrero, Mago y Cazador. Hay una maga y una pícara en la aldea, pero son vecinas: no se juegan.
- Elegir masculino o femenino.
- Habilidades por clase: hay una sola habilidad activa, el giro.

## Probar habilidades y equipo
| Qué | Cómo |
|---|---|
| Atacar | Solo: acércate a un enemigo |
| Esquivar | Botón azul o Espacio |
| Giro | Botón dorado o Q; rompe el escudo del guardia |
| Poción / soltar monedas | R / F, o sus botones |
| Atributos y talentos | Retrato o botón Héroe; primer talento a nivel 3 |
| Cambiar equipo | Vuelve a la aldea con botín y pulsa Equipo |
| Mejorar o fundir | Habla con Brasa tras tu primera expedición |

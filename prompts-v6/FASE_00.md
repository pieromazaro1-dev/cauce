# FASE 0 · Investigación top 100 y auditoría

**Fuera de esta fase:** cualquier cambio en `src/`, `public/`, `docs/` o las pruebas que ya existen.

## 0.1 Línea base
- `npm run build`, `npm test` y `npm run e2e`. Anota resultados y tiempos.
- Fluidez, llamadas de dibujo, triángulos y memoria del navegador en aldea, los cinco caminos, cada zona con 12 enemigos y un jefe. Tres vueltas.
- Peso de la descarga inicial.
- Capturas de «antes» de todas las pantallas en los tamaños del maestro.
- Crea una partida de la 0.26.0 avanzada y otra recién empezada, y guárdalas en `tests/`. Es lo único que se añade ahí.

## 0.2 Investigación de juegos
Ya existen `ANALISIS_TOP.md`, `INVESTIGACION.md` e `INVESTIGACION_V2.md`. Léelos y no repitas lo que ya dicen.

Investiga al menos los 100 juegos top del momento relevantes: roguelites, RPG de acción, juegos móviles y de navegador más jugados o descargados y mejor valorados. Fuentes públicas y verificables, con fecha de consulta.

- Reparto orientativo: 35 RPG de acción y roguelites, 30 móviles, 15 de navegador, 20 de otros géneros con interfaz muy valorada. Cada juego cuenta una vez.
- De dónde sale «top»: listas de más jugados, descargados o mejor valorados (Steam, App Store, Google Play, portales de navegador). Anota lista, puesto, enlace y fecha.
- Dónde ver menús: Game UI Database, Interface In Game, páginas de tienda, vídeos de partida y webs oficiales.
- Trabaja en tandas de 20 y guarda cada tanda.

Tabla en `INVESTIGACION_MENUS_TOP100.md`: nombre, plataforma, género, fuente del puesto, enlace de lo visto, nivel de evidencia, y solo lo observable de su menú de pausa e inventario: distribución, jerarquía, tipografía, iconos, color, fondo, animación de apertura, cómo se cierra, cómo se ve en móvil.

Nivel de evidencia:
- **A:** viste captura o vídeo, con enlace. Al menos 40 filas.
- **B:** descripción escrita fiable, con enlace.
- **C:** sin evidencia. Se lista, pero no cuenta para los 100.

Prohibido rellenar de memoria. Lo que no se ve es «no observado»; lo que no existe, «no aplica». Si no llegas a 100 con A o B, da la cifra real, deja la casilla en rojo y decido yo. Prefiero 70 verdaderos.

No copies arte, iconos, nombres ni diseños protegidos. Extrae patrones: qué se repite y por qué funciona. Guarda enlaces, no capturas ajenas.

## 0.3 Estudio de cerca: los sistemas de este encargo
De entre los de nivel A, mira con detalle al menos 5 juegos por tema. Estos son puntos de partida, no una lista cerrada ni un modelo que copiar:

| Tema | Mira | Pregunta que debes contestar |
|---|---|---|
| Botones de acción en móvil | Diablo Immortal, Wild Rift, Archero 2, Genshin Impact | ¿Cómo se ordenan por importancia? ¿Cómo se ve listo, en espera y bloqueado? ¿Dónde está el menú? |
| Habilidades ligadas al equipo | Final Fantasy IX, Elden Ring, Hades II | ¿Cómo se aprende algo para siempre usando un objeto? |
| Caminos con personalidad | Zelda, Tunic, Death's Door | ¿Qué hace reconocible un lugar sin texto? |
| Mapa y minimapa | Zelda, Hollow Knight, Genshin Impact, Diablo IV | ¿Qué enseña el pequeño y qué se reserva al grande? |
| Puertas que se eligen | Hades II, Slay the Spire 2, Dead Cells | ¿Cómo dicen qué hay detrás sin texto? |
| Oscuridad y antorchas | Zelda, Darkest Dungeon, Dead Cells | ¿Qué se deja ver a oscuras para que sea difícil y justo? |
| Pasos y esquiva, de oído | Hades II, Dead Cells, Diablo IV | ¿Cuánto pesan, cuánto duran y cuánto destacan? |
| Cofres y hallazgos | Zelda, Diablo IV, Genshin Impact | ¿Cuánto dura, cuándo se salta, cómo se distingue lo importante? |
| Tutorial de controles | Hades II, Archero 2 | ¿Qué enseña antes y qué durante el juego? |

## 0.4 Síntesis
- 10 patrones de pausa, 10 de inventario, 5 errores comunes a evitar.
- 5 patrones por cada tema de 0.3.
- 10 patrones visuales de mundo y personajes: luz, color, silueta, profundidad. Son la vara de medir de las Fases 13 y 14.
- Cada patrón: en cuántos juegos se vio, ejemplos, por qué funciona, si aplica a Valdehondo y en qué fase.

## 0.5 Auditoría, en `AUDITORIA_V6.md`
- Confirma o corrige la tabla del apartado 5 del maestro.
- Todas las pantallas: pausa, equipo, héroe, diario, misiones, colección, renombre, mapa, gráficos, título, crear personaje, puesto de Olmo, botica, forja, mis partidas, cuenta, encuesta, datos de prueba, final de expedición, hojas, diálogos, avisos y confirmaciones. De cada una: archivo, cómo se abre, cómo se cierra, problemas.
- Mapa de teclas y gestos, con choques.
- Pruebas que fijan comportamientos que este encargo cambia. Ya se sabe de `tests/region.test.ts`, `e2e/region.spec.ts`, `tests/tutor.test.ts`, `e2e/tutor.spec.ts`, `tests/aldea.test.ts`, `e2e/mandos.spec.ts`, `tests/semillas.test.ts`, `e2e/semillas.spec.ts`, `tests/audio.test.ts` y `e2e/audio.spec.ts` (este último exige Silencio a la vista en las salas), `e2e/inicio.spec.ts`, `e2e/objetivo.spec.ts` y `e2e/peso.spec.ts` (rótulos). Completa la lista buscando, no de memoria.
- Causa de cada punto de las Fases 1 y 1B. Para las causas, y solo para eso, puedes leer esos dos archivos.

## Cierre
- [ ] 100 juegos revisados con fuente
- [ ] patrones extraídos
- [ ] inventario completo de menús actuales
- [ ] skills declaradas
- [ ] nivel de evidencia en cada fila y al menos 40 de nivel A
- [ ] línea base y capturas guardadas
- [ ] cero cambios en el juego

Entrega además: riesgos, archivos que tocará cada fase y decisiones que necesitas de mí. **PARA.**

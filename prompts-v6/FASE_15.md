# FASE 15 · Pulido y validación final

**Fuera de esta fase:** cualquier función nueva.

Recorre: título, crear personaje, aldea, pausa, inventario, héroe, Códice, diario, mapa, ajustes, los cinco caminos, cripta, jefe, victoria, mercado. En PC y móvil, ventana pequeña y completa. Corrige TODO error volviendo a su fase si hace falta.

## Recorridos
1. **Jugador nuevo:** título → crear → controles → prólogo → aldea → camino → Cripta → jefe → victoria → equipar → Códice → salir → continuar.
2. **Jugador que vuelve:** partidas de la 0.25.0 y la 0.26.0, por navegador, código y nube.
3. **Tres clases, dos sexos, dos idiomas,** todos los tamaños y modos.
4. **Mazmorras:** en las cinco, elegir puerta, sala oscura entera y pasos en cada suelo, con sonido.
5. **Maltrato:** abrir y cerrar menús 50 veces, girar el teléfono con un menú abierto, cambiar de pestaña, pausar a mitad de golpe, recargar en camino, sala y hallazgo, quitarse el objeto de una Memoria en todos los estados.
6. **Solo teclado,** y solo dedos.
7. **20 minutos seguidos:** el consumo de memoria del navegador no crece sin parar.
8. **App de Android:** la ejecución de GitHub en verde, con el botón Atrás.
9. **Teléfono real y 5 personas:** dame enlace de prueba y hoja. Esto lo hago yo; hasta entonces consta como «sin probar».

Compara contra la línea base: fluidez, carga, memoria, peso y equilibrio. Repasa los puntos de la Fase 1: que nada posterior los rompiera.

## Nota visual
Pausa, Equipo, botones de combate, mapa, caminos y hallazgo, de 1 a 5 frente a 5 juegos de nivel A de la Fase 0. Justifica cada nota con lo que se ve:
jerarquía · aire y alineación · letra en móvil · coherencia · movimiento y respuesta · integración con el mundo.
Mínimo 4 en todo. Con un 3, vuelve a su fase. La nota final la pongo yo.

## Documentos
Actualiza README solo con lo realmente hecho. También `CHANGELOG.md`, `AUDITORIA.md`, `RAMAS.md`, `ARBOL.md`, `docs/ARQUITECTURA.md` y `docs/DATOS.md` (estos dos últimos, en la rama de trabajo), `LICENCIAS.md` y `manifiesto.json`. Propón número de versión.

Resumen por fases sin mezclar: investigación, skills, cambios, errores corregidos, cómo probarlo y pendientes con motivo.

## Criterio final
- [ ] Pausa e inventario se ven premium al lado de un juego top sin copiarlo
- [ ] ningún menú con estilo viejo ni scrollbar
- [ ] lo que quedó a medias está cerrado
- [ ] el menú nunca se abre sin querer en combate
- [ ] las habilidades se descubren, se prestan y se aprenden
- [ ] quien empieza entiende los controles en su dispositivo
- [ ] cinco caminos distintos, con un pequeño reto cada uno
- [ ] aldea amplia y con cosas que encontrar
- [ ] mapa nítido que dice dónde estás
- [ ] puertas que se entienden sin carteles
- [ ] sala oscura negra de verdad, con un premio que compensa
- [ ] pasos y esquiva que suenan a lo que son, aprobados por mí
- [ ] las 33 filas de `PEDIDOS_DEL_DUENO.md`, cumplidas
- [ ] cofres que se abren y desaparecen, hallazgos con momento propio
- [ ] el mundo y los personajes se ven mejor capa a capa sin caer los FPS
- [ ] todo asset externo tiene licencia registrada
- [ ] partidas antiguas intactas

Si un punto falla, NO está terminado: vuelve a su fase y corrige.

**PARA**: publica la fase cerrada, da el enlace con la lista de lo que hay que probar y espera respuesta.

> Regla cambiada por el dueño el 2027-01-01: queda anulado el «no publiques hasta PUBLICA». Ver «Publicación» en `00_MAESTRO.md`.

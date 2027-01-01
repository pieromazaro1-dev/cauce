# FASE 14 · Personajes y paquetes de arte

**Fuera de esta fase:** alcance, velocidad, daño y zonas de golpe. Cambiar una figura no cambia una regla.

## 14.1 Auditoría
Audita diseño actual: héroe por clase y sexo, NPC, enemigos, jefes y fauna. Qué se ve pobre, repetido o fuera de estilo. Tabla con captura y nota de silueta, detalle, color, animación y coherencia.

Lo que ya se sabe: todo es KayKit (CC0) y criaturas propias hechas por código. Vecinos y personajes comparten figuras con otro color. Quaternius se descartó por sus proporciones realistas, pero **comparando solo imágenes**: si lo reconsideras, pruébalo dentro del juego.

## 14.2 Norma de estilo
Una página: proporción de cabeza y cuerpo, detalle, material, paleta y luz. Todo candidato se mide contra ella. Mejor un conjunto sencillo y coherente que piezas espectaculares de estilos distintos.

## 14.3 Candidatos
Investiga paquetes/assets existentes populares en juegos: modelos, animaciones, texturas, iconos y efectos, priorizando calidad y popularidad comprobable, SOLO con licencia libre o comercial compatible con publicar el juego. Registra fuente, licencia y costo en `LICENCIAS.md`. Nada robado ni de otros juegos.

| Punto de partida | Para | Licencia, según consulta del 2027-01-01 |
|---|---|---|
| KayKit, otros paquetes | Ampliar sin romper el estilo | CC0 |
| Quaternius | Figuras y animaciones | CC0 en sus fichas; confirma cada paquete |
| Kenney | Objetos e interfaz | CC0 |
| Poly Haven, ambientCG | Texturas y luz | CC0 |
| game-icons.net | Iconos | CC BY 3.0: hay que citar al autor |
| Mixamo | Animaciones | Gratis en juegos, sin repartir los archivos sueltos. En una web pública quedan descargables: evítalo o consulta antes |

- Confirma la licencia en la página oficial el día de la descarga. Descarta «no comercial», «sin derivados» y «solo editorial».
- El repositorio es público y Firebase, la app y la web reparten los archivos: la licencia debe permitirlo.
- Por cada paquete candidato: qué mejora, peso, costo, licencia, rendimiento en navegador/móvil y si armoniza con el estilo. Popularidad con enlace: descargas, valoraciones o juegos que lo usan.
- Máximo 3 finalistas. Prueba aislada con un héroe, un enemigo y un vecino, en aldea y Cripta, con medidas.

**PARA.** Te digo cuáles. Aplica solo los aprobados. «Ninguno» es una respuesta válida: entonces se mejora lo que hay.

## 14.4 Aplicar
- Si un paquete nuevo rompe la armonía, se ajusta TODO el conjunto afectado para que exista un solo estilo: personajes, NPC, enemigos e ítems deben parecer del mismo juego.
- Orden: héroe, enemigos, vecinos, jefes, fauna, objetos. Un grupo cerrado antes del siguiente.
- El esqueleto es el de KayKit: armas, cascos, botas, capas y física dependen de él. Otro esqueleto obliga a adaptarlo todo; valóralo antes.
- Cada clase se reconoce en silueta negra. Los dos sexos, con la misma calidad.
- No borres ni renombres un `id` de objeto. Rehaz retratos e iconos con lo nuevo.
- Conserva lo anterior recuperable hasta cerrar.
- Una figura o animación nueva puede estropear lo ya cerrado. Repite: pisadas al compás del pie y sala oscura (1B), iconos y retratos (4 y 5), momento de hallazgo (12).

## 14.5 Animaciones
Animaciones mínimas dignas: idle, caminar, correr, atacar, recibir daño, morir, esquivar, con transiciones suaves.
- Mezcla de 100 a 200 ms; esquivar y recibir golpe entran casi al instante.
- El golpe visual coincide con el daño. Los pies no patinan.
- Cada enemigo se prepara a la vista antes de atacar.
- Dos reposos distintos para que la aldea no parezca sincronizada.

## Cierre
- [ ] auditoría hecha
- [ ] paquetes con licencia registrada
- [ ] armonía visual total: foto de familia, misma luz
- [ ] animaciones sin cortes robóticos
- [ ] `npm run equilibrio` sin cambios
- [ ] fluidez y descarga dentro del presupuesto

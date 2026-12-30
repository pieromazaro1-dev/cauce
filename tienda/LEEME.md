# Material para tiendas

Preparado, **sin publicar**. Publicar necesita la decisión y la cuenta del dueño del proyecto.

| Archivo | Qué es | Tamaño |
|---|---|---|
| `icono-512.png`, `icono-1024.png`, `icono.svg` | Icono propio: una moneda con cara | 512, 1024 y vectorial |
| `portada-1024x500.jpg` | Imagen destacada, sin texto para que valga en los dos idiomas | 1024 × 500 |
| `capturas/es-movil-*`, `en-movil-*` | Seis en vertical por idioma | 1080 × 1920 |
| `capturas/es-ancha-*`, `en-ancha-*` | Seis en horizontal por idioma | 1920 × 1080 |
| `FICHA_ES.md`, `FICHA_EN.md` | Título, descripciones, novedades y categoría | Dentro de los límites de Google Play |

Las capturas son del juego real, sin retocar. La partida estaba preparada: personaje de nivel 14 con equipo, colocado en cada zona.

## Antes de publicar en cualquier tienda
- [ ] Probar en teléfonos reales y con personas.
- [ ] Elegir la licencia del proyecto.
- [x] Buscar «Valdehondo» en las tiendas (2026-12-30).
- [ ] Buscar «Valdehondo» en registros de marcas.
- [ ] Decidir qué pasa con los anuncios: hoy son **simulados**. Lo más limpio es quitarlos de la versión publicada o conectar un proveedor real y declararlo.
- [ ] Escuchar la música entera y comprobar que ninguna melodía recuerda a otra conocida.

## itch.io
- Tipo de proyecto: HTML. Subir el contenido de `dist/` con `index.html` en la raíz. Son unos 5 MB y menos de 1.000 archivos, dentro de sus límites.
- **Declarar uso de IA generativa:** código, textos, música y sonido se hicieron con Claude. Las figuras 3D son de KayKit, CC0.

## Google Play
- Hace falta cuenta de desarrollador (de pago), un paquete Android firmado y una política de privacidad con dirección pública. La política ya existe (`privacidad.html`); lo demás no.
- Datos: sin cuenta, ninguno. Con cuenta, correo y partida; hay que declararlo. Borrado: desde el juego y en `privacidad.html#borrar`.
- Edad: violencia fantástica sin sangre. La clasificación la da el cuestionario de la tienda.
- No existe una skill de posicionamiento en tiendas (ASO) para juegos. Los textos siguen los límites de longitud; las palabras de búsqueda son una propuesta sin datos detrás.

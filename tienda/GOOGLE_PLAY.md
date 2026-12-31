# Google Play: respuestas preparadas

Para copiar en Play Console cuando exista la cuenta. **Nada de esto está enviado.** Requisitos consultados el 2026-12-30 en la ayuda oficial; conviene releerlos ese día.

## Antes de empezar
| Requisito | Situación |
|---|---|
| Cuenta de desarrollador: [25 USD, un solo pago](https://support.google.com/googleplay/android-developer/answer/6112435), 18 años o más, identidad verificada y un teléfono Android | Del dueño |
| **[12 personas probando 14 días seguidos](https://support.google.com/googleplay/android-developer/answer/14151465)** antes de publicar, si la cuenta es personal y nueva | Del dueño: conviene reunirlas ya. Quien sale antes no cuenta |
| [Nivel de API 36 o más](https://support.google.com/googleplay/android-developer/answer/11926878) | Cumplido: la app apunta al 37 |
| Correo de contacto público | Falta la dirección |
| Paquete `.aab` | Se fabrica solo, **sin firmar**, en cada subida: Actions → Android → `apk` |

## Firmar
La clave la crea y la guarda el dueño. No va en el repositorio, en un chat ni en un correo. Hace falta Java, que viene con Android Studio.

1. Crear la clave, una sola vez. Pedirá una contraseña:
   `keytool -genkeypair -keystore valdehondo.p12 -storetype PKCS12 -alias valdehondo -keyalg RSA -keysize 4096 -validity 10000`
2. Guardar `valdehondo.p12` y su contraseña en dos sitios seguros.
3. Firmar el paquete. Volverá a pedir la contraseña:
   `jarsigner -keystore valdehondo.p12 valdehondo-sin-firmar.aab valdehondo`
   Usar siempre `valdehondo-sin-firmar.aab`. **`valdehondo-tienda.apk` es solo para la prueba automática: deja mirar dentro de la app y no se reparte.**
4. Subirlo y aceptar «Firma de apps de Google Play»: Google guarda la clave final y, si se pierde la de subida, se puede pedir otra.

## Seguridad de los datos
| Pregunta | Respuesta | Por qué |
|---|---|---|
| ¿Recoge o comparte datos? | Sí, recoge | Solo si se crea cuenta |
| ¿Se cifran en tránsito? | Sí | Todo va por HTTPS |
| ¿Se puede pedir el borrado? | Sí | En el juego y en `privacidad.html#borrar` |
| Correo electrónico | Recogido, opcional. Gestión de la cuenta | Entrar en la cuenta |
| ID de usuario | Recogido, opcional. Gestión de la cuenta | Lo crea Firebase |
| Nombre | Recogido, opcional. Funciones de la app | Apodo del personaje; con Google, también el nombre de la cuenta |
| Fotos | No | La app no entra con Google |
| Actividad en la app: otras acciones | Recogido, opcional. Funciones de la app | La partida guardada. Es la categoría más cercana: Google no nombra las partidas |
| ¿Se comparten? | No | Firebase trabaja por encargo: es proveedor, no tercero |
| Ubicación, contactos, anuncios, analítica | No | No existen en el juego |

Direcciones: privacidad, `https://pieromazaro1-dev.github.io/valdehondo/privacidad.html`; borrar cuenta, la misma con `#borrar`.

## Contenido de la app
| Apartado | Respuesta |
|---|---|
| Anuncios | No contiene |
| Acceso | Todo se puede usar sin cuenta |
| Público | 16–17 y 18 o más. Elegir edades menores añade requisitos, y las cuentas del juego son desde los 14 |
| App de noticias, salud, finanzas o gobierno | No |
| ID de publicidad | No se usa |

## Clasificación por edad
Categoría: juego. La calificación la decide el cuestionario, no esta tabla.

| Pregunta | Respuesta |
|---|---|
| Violencia | Sí, fantástica: figuras de juguete contra esqueletos y criaturas. Sin sangre |
| Miedo | Leve: criptas y esqueletos. La historia trata de personas convertidas en monedas |
| Sexo, drogas, lenguaje ofensivo | No |
| Alcohol | Hay una taberna como edificio; revisar la pregunta exacta |
| Apuestas o azar con dinero | No. El botín es aleatorio, pero nada se paga |
| Compras | No |
| Hablar con otras personas | No. Compartir una semilla usa el menú del teléfono |

## Ficha
Textos en [español](FICHA_ES.md) e [inglés](FICHA_EN.md), [icono](icono-512.png), [imagen destacada](portada-1024x500.jpg) y seis capturas por idioma en `capturas/`.

## Orden recomendado
1. Probar el APK en teléfonos propios.
2. Decidir el correo y ponerlo en `privacidad.html`.
3. Abrir la cuenta y verificar la identidad.
4. Crear la clave, firmar y subir a «prueba cerrada».
5. Invitar a 12 personas o más y esperar 14 días.
6. Pedir el paso a producción. Google dice que suele tardar siete días o menos.

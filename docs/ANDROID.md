# Valdehondo en Android

La app es el mismo juego de la web dentro de una ventana propia ([Capacitor](https://capacitorjs.com), MIT). Lleva el juego entero dentro: funciona sin conexión, salvo la cuenta.

## Probarla en tu teléfono
1. Abre [las descargas del proyecto](https://github.com/pieromazaro1-dev/valdehondo/releases) desde el teléfono y toca el archivo `.apk` más reciente.
2. Android avisará de que no viene de Google Play. Acepta instalar desde el navegador solo para esto; luego puedes retirar ese permiso.
3. Necesita Android 8 o superior.

**Antes de instalar una versión nueva,** entra en tu cuenta o copia tu código de partida: el APK de prueba no se actualiza encima del anterior. Hay que desinstalar, y eso borra la partida del teléfono.

La partida de la web y la de la app van por separado. Se unen con la cuenta: en la app se entra con correo y contraseña, no con Google.

## Qué cambia respecto a la web
| | Web | App |
|---|---|---|
| Botón Atrás | El del navegador | Cierra ventanas, pausa y, en la portada, sale |
| Compartir | El del navegador | El de Android |
| Entrar con Google | Sí | Todavía no |
| Guardar el código en un archivo | Sí | No: copiar o compartir |

## Cómo se fabrica
`.github/workflows/android.yml` la compila en GitHub con cada subida a `app-android`, `google-play` o `main` y la prueba en un Android 15 emulado con `herramientas/probar-apk.mjs`: abrir, tocar, sonido, Atrás, segundo plano y partida guardada tras cerrar.

En un PC con Android Studio: `npm ci`, `npm run app` y abrir la carpeta `android`.

La versión sale de `package.json`. El identificador es `com.valdehondo.juego`: puede cambiarse hasta el día en que se publique en Google Play; después, nunca.

## Lo que falta para Google Play
- [ ] Cuenta de desarrollador de Google Play (de pago; decisión del dueño).
- [ ] Clave de firma definitiva. **Nunca en el repositorio.** Si se pierde, complica actualizar el juego.
- [ ] Firmar el paquete `.aab`. Ya se fabrica, sin firmar, en cada subida; el APK de prueba no sirve.
- [ ] Correo de contacto público.
- [ ] Entrar con Google desde la app: necesita registrar la huella de la clave en Firebase.
- [ ] Enviar los formularios de Play. Las respuestas están en [GOOGLE_PLAY.md](../tienda/GOOGLE_PLAY.md).
- [ ] Doce personas probando 14 días seguidos, si la cuenta es personal y nueva.
- [ ] Probar en varios teléfonos reales: el emulador no dice nada de fluidez ni de batería.

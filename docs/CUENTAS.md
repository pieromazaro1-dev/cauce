# Cuentas y partida en la nube

Estado: **código hecho y probado con una nube simulada. Falta el proyecto de Firebase.** Mientras `src/cloud/config.ts` tenga `null`, no aparecen en el juego.

## Crear el proyecto (lo hace el dueño, unos minutos)
1. Entra en https://console.firebase.google.com con tu cuenta de Google y pulsa **Crear proyecto**. Nombre: `valdehondo`. **Google Analytics: no.** Plan Spark, gratis, sin tarjeta.
2. **Authentication → Comenzar → Método de acceso.** Activa **Google** (elige tu correo de asistencia) y **Correo electrónico/contraseña** (deja apagado «vínculo del correo»).
3. **Authentication → Configuración → Dominios autorizados → Agregar:** `pieromazaro1-dev.github.io`
4. **Firestore Database → Crear base de datos.** Edición Standard, **modo de producción** (cerrado). La ubicación no se puede cambiar después: elige la más cercana a tus jugadores.
5. **Firestore → Reglas.** Borra lo que haya, pega entero [`firestore.rules`](../firestore.rules) y pulsa **Publicar**.
6. **Configuración del proyecto (rueda) → Tus apps → `</>` Web.** Nombre: `Valdehondo`. Sin Hosting. Copia el bloque `firebaseConfig` y pásalo.

El correo de asistencia lo ve quien entra con Google: usa uno que no te importe enseñar.

**`firebaseConfig` no es secreto:** identifica el proyecto y viaja en la página, [según Firebase](https://firebase.google.com/docs/projects/api-keys). Lo que **nunca** hay que compartir: contraseñas y archivos de «cuenta de servicio» o «clave privada».

## Cómo funciona
| Situación | Qué hace |
|---|---|
| Sin cuenta | Todo igual. No se descarga nada de Firebase |
| Solo hay partida en un sitio | Se copia al otro |
| Cambió solo una | Sigue la que cambió |
| Cambiaron las dos | Pregunta. La descartada en el aparato queda en «Mis partidas» |
| Se empezó de cero aquí | Pregunta antes de pisar la avanzada |
| Sin conexión | Se juega; sube al volver |

Se guarda como mucho una vez por minuto y al salir. Código: decisión en `src/core/sync.ts`, unión en `src/cloud/account.ts`, Firebase en `src/cloud/firebase.ts`, pantallas en `src/ui/account.ts`.

## Límites gratis
3.000 usuarios al día; 20.000 guardados y 50.000 lecturas al día. Fuentes: [Authentication](https://firebase.google.com/docs/auth/limits), [Firestore](https://firebase.google.com/docs/firestore/quotas). Pasado el límite, se sigue jugando con la partida del aparato.

## Después
Play Juegos entra con la versión Android y Game Center con la de iPhone. Los dos se unirán a la misma cuenta por `src/cloud/cloud.ts`. Entrar con Apple exige su programa de desarrolladores.

## Sin comprobar
- Las reglas de Firestore: su simulador pide Java, que no está instalado. Se probarán en el proyecto real antes de publicar.
- Entrar con Google en un iPhone real.

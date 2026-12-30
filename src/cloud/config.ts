import type { FirebaseOptions } from 'firebase/app';
/**
 * Datos del proyecto de Firebase, de Consola → Configuración del proyecto → Tus apps → Web.
 * No son secretos: identifican el proyecto y viajan en la página de cualquier juego web. Lo que protege las partidas es `firestore.rules`.
 * Con `null` las cuentas no aparecen y el juego no carga nada de Firebase.
 */
export const CLOUD: FirebaseOptions | null = null;

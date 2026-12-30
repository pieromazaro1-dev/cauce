import type { FirebaseOptions } from 'firebase/app';
/**
 * Datos del proyecto de Firebase, de Consola → Configuración del proyecto → Tus apps → Web.
 * No son secretos: identifican el proyecto y viajan en la página de cualquier juego web. Lo que protege las partidas es `firestore.rules`.
 * Con `null` las cuentas no aparecen y el juego no carga nada de Firebase.
 * Sin `measurementId`: el juego no usa Google Analytics.
 */
export const CLOUD: FirebaseOptions | null = {
  apiKey: 'AIzaSyDr0ijUEhVkkfvpmNXKwnrrWJgTpXZxnLI', authDomain: 'valdehondo.firebaseapp.com', projectId: 'valdehondo',
  storageBucket: 'valdehondo.firebasestorage.app', messagingSenderId: '594308118658', appId: '1:594308118658:web:a56ad6ce1137ffe2e01c9b',
};

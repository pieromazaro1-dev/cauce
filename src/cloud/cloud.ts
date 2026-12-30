/** Lo que el juego necesita de una cuenta. Firebase lo cumple hoy; Play Juegos y Game Center entrarán por aquí. */
import type { CloudSave } from '../core/sync';
export interface User { uid: string; email: string; verified: boolean; google: boolean }
/** Motivos que la pantalla sabe explicar. */
export type Trouble = 'cancel' | 'net' | 'bad' | 'used' | 'weak' | 'many' | 'popup' | 'taken' | 'other';
export class CloudError extends Error { constructor(readonly why: Trouble, detail = '') { super(detail || why); } }
export interface Cloud {
  /** Espera a saber si hay sesión guardada. */
  ready(): Promise<User | null>;
  google(): Promise<User>;
  enter(email: string, pass: string): Promise<User>;
  join(email: string, pass: string): Promise<User>;
  forgot(email: string): Promise<void>;
  verify(): Promise<void>;
  leave(): Promise<void>;
  read(): Promise<CloudSave | null>;
  /** Guarda solo si la cuenta sigue en `expect`. Si otro aparato guardó antes, falla con `taken`. */
  write(expect: number, id: string, raw: string, level: number): Promise<number>;
  /** Borra la partida de la nube y la cuenta. Pide identificarse otra vez. */
  erase(pass: string): Promise<void>;
}

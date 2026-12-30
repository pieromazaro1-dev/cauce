/** Cuentas y partidas en Firebase. Este archivo se descarga aparte, y solo si alguien usa una cuenta. */
import { initializeApp, type FirebaseOptions } from 'firebase/app';
import { browserLocalPersistence, browserPopupRedirectResolver, createUserWithEmailAndPassword, deleteUser, EmailAuthProvider, GoogleAuthProvider, indexedDBLocalPersistence, initializeAuth, reauthenticateWithCredential, reauthenticateWithPopup, sendEmailVerification, sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut, type User as FbUser } from 'firebase/auth';
import { deleteDoc, doc, getDoc, getFirestore, runTransaction, serverTimestamp } from 'firebase/firestore/lite';
import { openProfile } from '../core/profile';
import { pack, unpack } from '../core/transfer';
import { CloudError, type Cloud, type Trouble, type User } from './cloud';

const WHY: Record<string, Trouble> = { 'popup-closed-by-user': 'cancel', 'cancelled-popup-request': 'cancel', 'user-cancelled': 'cancel', 'popup-blocked': 'popup', 'operation-not-supported-in-this-environment': 'popup', 'web-storage-unsupported': 'popup', 'network-request-failed': 'net', unavailable: 'net', 'deadline-exceeded': 'net', 'invalid-credential': 'bad', 'wrong-password': 'bad', 'user-not-found': 'bad', 'invalid-email': 'bad', 'user-mismatch': 'bad', 'missing-password': 'bad', 'email-already-in-use': 'used', 'weak-password': 'weak', 'password-does-not-meet-requirements': 'weak', 'too-many-requests': 'many', 'quota-exceeded': 'many', 'resource-exhausted': 'many' };
const fail = (e: unknown): never => { if (e instanceof CloudError) throw e; const c = String((e as { code?: string })?.code ?? '').replace(/^\w+\//, ''); throw new CloudError(WHY[c] ?? (navigator.onLine ? 'other' : 'net'), c); };
const run = <T>(p: Promise<T>): Promise<T> => p.catch(fail);
const shape = (u: FbUser): User => ({ uid: u.uid, email: u.email ?? '', verified: u.emailVerified, google: u.providerData.some(p => p.providerId === 'google.com') });

export function connect(options: FirebaseOptions): Cloud {
  const app = initializeApp(options), auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver }), db = getFirestore(app);
  auth.languageCode = document.documentElement.lang || 'es';
  const me = () => { if (!auth.currentUser) throw new CloudError('bad'); return auth.currentUser; }, spot = () => doc(db, 'saves', me().uid);
  return {
    ready: async () => { await auth.authStateReady(); return auth.currentUser ? shape(auth.currentUser) : null; },
    google: () => run(signInWithPopup(auth, new GoogleAuthProvider()).then(r => shape(r.user))),
    enter: (email, pass) => run(signInWithEmailAndPassword(auth, email, pass).then(r => shape(r.user))),
    join: (email, pass) => run(createUserWithEmailAndPassword(auth, email, pass).then(async r => { await sendEmailVerification(r.user).catch(() => {}); return shape(r.user); })),
    forgot: email => run(sendPasswordResetEmail(auth, email)),
    verify: async () => run(sendEmailVerification(me())),
    leave: () => run(signOut(auth)),
    read: async () => { const s = await run(getDoc(spot())); if (!s.exists()) return null; const d = s.data(), raw = await unpack(String(d.code)); if (!raw) throw new CloudError('other', 'partida-ilegible'); return { rev: Number(d.rev), id: String(d.id), raw, level: openProfile(raw)!.level }; },
    write: async (expect, id, raw, level) => { const code = await pack(raw), at = spot(); return run(runTransaction(db, async t => { const s = await t.get(at), d = s.exists() ? s.data() : null, rev = d ? Number(d.rev) : 0; if (d && d.id === id) return rev; if (rev !== expect) throw new CloudError('taken'); t.set(at, { rev: rev + 1, id, code, level, at: serverTimestamp() }); return rev + 1; })); },
    erase: async pass => { const u = me(); await run(u.providerData.some(p => p.providerId === 'google.com') ? reauthenticateWithPopup(u, new GoogleAuthProvider()) : reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email ?? '', pass))); await run(deleteDoc(spot())); await run(deleteUser(u)); },
  };
}

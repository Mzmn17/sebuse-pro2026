import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported, type Analytics } from 'firebase/analytics';
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBjJOyqeVfGiD0-32n6eBSu91RlV5vo_P0',
  authDomain: 'sebusepro2026-81b3c.firebaseapp.com',
  projectId: 'sebusepro2026-81b3c',
  storageBucket: 'sebusepro2026-81b3c.firebasestorage.app',
  messagingSenderId: '739196739937',
  appId: '1:739196739937:web:f5a0ccc3f201f235de2520',
  measurementId: 'G-100CB4900Z',
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export let analytics: Analytics | null = null;
if (typeof window !== 'undefined') {
  void isSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch(() => {
      analytics = null;
    });
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    return true;
  }
}

export interface ParsedAuthError {
  code: string;
  message: string;
  needsAuthorizedDomain: boolean;
  hostname: string;
}

export function parseFirebaseAuthError(error: unknown): ParsedAuthError {
  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';

  switch (code) {
    case 'auth/unauthorized-domain':
      return {
        code,
        needsAuthorizedDomain: true,
        hostname,
        message: `Domain "${hostname}" belum diizinkan di Firebase (${firebaseConfig.projectId}). Tambahkan domain ini ke Firebase Console → Authentication → Settings → Authorized domains, atau gunakan login Email & Kata Sandi di bawah.`,
      };
    case 'auth/operation-not-allowed':
      return {
        code,
        needsAuthorizedDomain: false,
        hostname,
        message: `Metode login belum diaktifkan di proyek Firebase (${firebaseConfig.projectId}). Aktifkan Google dan/atau Email/Password di Firebase Console → Authentication → Sign-in method.`,
      };
    case 'auth/popup-blocked':
      return {
        code,
        needsAuthorizedDomain: false,
        hostname,
        message:
          'Pop-up login Google diblokir oleh browser/iframe. Izinkan pop-up atau gunakan formulir Email & Kata Sandi di bawah.',
      };
    case 'auth/popup-closed-by-user':
      return {
        code,
        needsAuthorizedDomain: false,
        hostname,
        message: 'Jendela login Google ditutup sebelum selesai. Silakan coba lagi.',
      };
    case 'auth/cancelled-popup-request':
      return {
        code,
        needsAuthorizedDomain: false,
        hostname,
        message: 'Permintaan login dibatalkan karena jendela lain terbuka. Coba klik lagi.',
      };
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return {
        code,
        needsAuthorizedDomain: false,
        hostname,
        message: 'Email atau kata sandi tidak sesuai.',
      };
    case 'auth/email-already-in-use':
      return {
        code,
        needsAuthorizedDomain: false,
        hostname,
        message: 'Email ini sudah terdaftar. Gunakan tab Masuk dengan Email untuk login.',
      };
    case 'auth/weak-password':
      return {
        code,
        needsAuthorizedDomain: false,
        hostname,
        message: 'Kata sandi terlalu lemah. Gunakan minimal 6 karakter.',
      };
    case 'auth/invalid-email':
      return {
        code,
        needsAuthorizedDomain: false,
        hostname,
        message: 'Format alamat email tidak valid.',
      };
    case 'auth/too-many-requests':
      return {
        code,
        needsAuthorizedDomain: false,
        hostname,
        message: 'Terlalu banyak percobaan login. Tunggu sebentar lalu coba lagi.',
      };
    case 'auth/network-request-failed':
      return {
        code,
        needsAuthorizedDomain: false,
        hostname,
        message: 'Gagal terhubung ke server Firebase. Periksa koneksi internet Anda.',
      };
    default:
      return {
        code,
        needsAuthorizedDomain: false,
        hostname,
        message:
          error instanceof Error
            ? error.message
            : 'Gagal menghubungkan akun Firebase.',
      };
  }
}

export async function signInWithGoogle(): Promise<void> {
  await signInWithPopup(auth, googleProvider);
}

export async function signInWithEmail(email: string, password: string): Promise<void> {
  await signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function signUpWithEmail(email: string, password: string): Promise<void> {
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  if (credential.user && !credential.user.emailVerified) {
    await sendEmailVerification(credential.user).catch(() => {});
  }
}

export async function resendVerificationEmail(): Promise<void> {
  if (!auth.currentUser) {
    throw new Error('Tidak ada akun yang sedang masuk.');
  }
  await sendEmailVerification(auth.currentUser);
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}

export { firebaseConfig };

import { FIREBASE_CONFIG } from '../config';
import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';

export const CLOUD = Boolean(FIREBASE_CONFIG.projectId && FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.appId);

export interface CloudUser {
  uid: string;
  email: string;
  name: string;
  photo: string;
}

export interface FirebaseBundle {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  authMod: typeof import('firebase/auth');
  dbMod: typeof import('firebase/firestore');
}

let bundleP: Promise<FirebaseBundle> | null = null;

export function getFirebase(): Promise<FirebaseBundle> {
  if (!bundleP) {
    bundleP = (async () => {
      const [appMod, authMod, dbMod] = await Promise.all([
        import('firebase/app'),
        import('firebase/auth'),
        import('firebase/firestore'),
      ]);
      const app = appMod.initializeApp(FIREBASE_CONFIG);
      const auth = authMod.getAuth(app);
      const db = dbMod.getFirestore(app);
      return { app, auth, db, authMod, dbMod };
    })();
  }
  return bundleP;
}

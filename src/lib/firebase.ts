import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  collection,
  doc,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

export const FAMILY_KEY: string = import.meta.env.VITE_FAMILY_KEY || '';

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.appId &&
    FAMILY_KEY.length >= 24
);

let app: FirebaseApp | null = null;
let db: Firestore | null = null;

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig);
  db = initializeFirestore(app, {
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager(),
    }),
  });
}

export { app, db };

export function getConfigDocRef(database: Firestore) {
  return doc(database, 'families', FAMILY_KEY, 'meta', 'config');
}

export function getMedicationsColRef(database: Firestore) {
  return collection(database, 'families', FAMILY_KEY, 'medications');
}

export function getMedicationDocRef(database: Firestore, medId: string) {
  return doc(database, 'families', FAMILY_KEY, 'medications', medId);
}

export function getLogsColRef(database: Firestore) {
  return collection(database, 'families', FAMILY_KEY, 'logs');
}

export function getLogDocRef(database: Firestore, logId: string) {
  return doc(database, 'families', FAMILY_KEY, 'logs', logId);
}

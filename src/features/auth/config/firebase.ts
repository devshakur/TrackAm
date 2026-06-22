import AsyncStorage from '@react-native-async-storage/async-storage';
import { getAuth as getFirebaseAuth, initializeAuth, type Auth, type Persistence } from '@firebase/auth';
import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';

const FIREBASE_ENV_KEYS = [
  'EXPO_PUBLIC_FIREBASE_API_KEY',
  'EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN',
  'EXPO_PUBLIC_FIREBASE_PROJECT_ID',
  'EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET',
  'EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
  'EXPO_PUBLIC_FIREBASE_APP_ID',
] as const;

function trimEnv(value: string | undefined): string | undefined {
  if (!value) return undefined;
  return value.trim().replace(/^["']+/, '').replace(/["';]+$/, '');
}

function requireEnv(value: string | undefined, name: string): string {
  const trimmed = trimEnv(value);
  if (!trimmed) {
    throw new Error(`Missing environment variable: ${name}. Copy .env.example to .env and add your Firebase keys.`);
  }
  return trimmed;
}

export function isFirebaseConfigured(): boolean {
  return FIREBASE_ENV_KEYS.every((key) => Boolean(trimEnv(process.env[key])));
}

function getFirebaseConfig() {
  return {
    apiKey: requireEnv(process.env.EXPO_PUBLIC_FIREBASE_API_KEY, 'EXPO_PUBLIC_FIREBASE_API_KEY'),
    authDomain: requireEnv(
      process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
      'EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN',
    ),
    projectId: requireEnv(process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID, 'EXPO_PUBLIC_FIREBASE_PROJECT_ID'),
    storageBucket: requireEnv(
      process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
      'EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET',
    ),
    messagingSenderId: requireEnv(
      process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
      'EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
    ),
    appId: requireEnv(process.env.EXPO_PUBLIC_FIREBASE_APP_ID, 'EXPO_PUBLIC_FIREBASE_APP_ID'),
  };
}

// Metro resolves @firebase/auth to the React Native build where this export exists.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { getReactNativePersistence } = require('@firebase/auth') as {
  getReactNativePersistence: (storage: typeof AsyncStorage) => Persistence;
};

let app: FirebaseApp | undefined;
let authInstance: Auth | undefined;

function getFirebaseApp(): FirebaseApp {
  if (!isFirebaseConfigured()) {
    throw new Error('Firebase is not configured. Copy .env.example to .env and add your Firebase keys.');
  }

  if (app) {
    return app;
  }

  if (getApps().length > 0) {
    app = getApp();
    return app;
  }

  app = initializeApp(getFirebaseConfig());
  return app;
}

export function getAuth(): Auth {
  if (authInstance) {
    return authInstance;
  }

  const firebaseApp = getFirebaseApp();

  try {
    authInstance = initializeAuth(firebaseApp, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === 'auth/already-initialized') {
      authInstance = getFirebaseAuth(firebaseApp);
    } else {
      throw error;
    }
  }

  return authInstance;
}

export default getFirebaseApp;

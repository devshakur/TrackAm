import * as Google from 'expo-auth-session/providers/google';
import { makeRedirectUri } from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Platform } from 'react-native';

import { getAuth, isFirebaseConfigured } from '@/features/auth/config/firebase';
import {
  registerWithEmail,
  signInWithApple,
  signInWithEmail,
  signInWithGoogleTokens,
  signOut as authSignOut,
} from '@/features/auth/services/auth-service';

WebBrowser.maybeCompleteAuthSession();

type AuthContextValue = {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isAppleSignInAvailable: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithApple: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

function trimEnv(value: string | undefined): string | undefined {
  if (!value) return undefined;
  return value.trim().replace(/^["']+/, '').replace(/["';]+$/, '');
}

const googleWebClientId = trimEnv(process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID);
const googleIosClientId = trimEnv(process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID);
const googleAndroidClientId = trimEnv(process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID);

const googleRedirectUri = makeRedirectUri({
  scheme: 'trackam',
  path: 'oauthredirect',
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAppleSignInAvailable, setIsAppleSignInAvailable] = useState(false);

  const [googleRequest, , promptGoogleAsync] = Google.useIdTokenAuthRequest({
    webClientId: googleWebClientId,
    iosClientId: googleIosClientId,
    androidClientId: googleAndroidClientId ?? googleWebClientId,
    redirectUri: googleRedirectUri,
  });

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      setIsLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(getAuth(), (nextUser) => {
      setUser(nextUser);
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    async function checkAppleAvailability() {
      if (Platform.OS !== 'ios') {
        setIsAppleSignInAvailable(false);
        return;
      }

      const AppleAuthentication = await import('expo-apple-authentication');
      const available = await AppleAuthentication.isAvailableAsync();
      setIsAppleSignInAvailable(available);
    }

    checkAppleAvailability();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    await signInWithEmail(email, password);
  }, []);

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    await registerWithEmail(name, email, password);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (isExpoGo) {
      throw new Error(
        'Google Sign-In does not work in Expo Go. Run a development build instead: npx expo run:android',
      );
    }

    if (Platform.OS === 'android' && !googleAndroidClientId) {
      throw new Error(
        'Missing Android OAuth client. Add your app SHA-1 in Firebase Console, re-download google-services.json, then set EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID in .env.',
      );
    }

    if (!googleRequest) {
      throw new Error('Google Sign-In is not ready yet. Please try again.');
    }

    const result = await promptGoogleAsync();
    if (result.type === 'cancel' || result.type === 'dismiss') {
      throw new Error('Sign-in was cancelled.');
    }
    if (result.type !== 'success') {
      throw new Error('Google Sign-In failed.');
    }

    const idToken = result.authentication?.idToken;
    if (!idToken) {
      throw new Error('Google Sign-In failed. No ID token returned.');
    }

    await signInWithGoogleTokens(idToken, result.authentication?.accessToken);
  }, [googleRequest, promptGoogleAsync]);

  const signInWithAppleHandler = useCallback(async () => {
    await signInWithApple();
  }, []);

  const signOut = useCallback(async () => {
    await authSignOut();
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      isAppleSignInAvailable,
      signIn,
      signUp,
      signInWithGoogle,
      signInWithApple: signInWithAppleHandler,
      signOut,
    }),
    [
      user,
      isLoading,
      isAppleSignInAvailable,
      signIn,
      signUp,
      signInWithGoogle,
      signInWithAppleHandler,
      signOut,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

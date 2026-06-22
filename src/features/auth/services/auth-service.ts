import * as AppleAuthentication from 'expo-apple-authentication';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  OAuthProvider,
  signInWithCredential,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  type User,
} from 'firebase/auth';

import { getAuth } from '@/features/auth/config/firebase';
import { getAuthErrorMessage } from '@/features/auth/utils/auth-errors';

export async function registerWithEmail(
  name: string,
  email: string,
  password: string,
): Promise<User> {
  const trimmedName = name.trim();
  const trimmedEmail = email.trim();

  if (!trimmedName || !trimmedEmail || !password.trim()) {
    throw new Error('All fields are required.');
  }

  try {
    const credential = await createUserWithEmailAndPassword(getAuth(), trimmedEmail, password);
    await updateProfile(credential.user, { displayName: trimmedName });
    return credential.user;
  } catch (error) {
    throw new Error(getAuthErrorMessage(error));
  }
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const trimmedEmail = email.trim();

  if (!trimmedEmail || !password.trim()) {
    throw new Error('Email and password are required.');
  }

  try {
    const credential = await signInWithEmailAndPassword(getAuth(), trimmedEmail, password);
    return credential.user;
  } catch (error) {
    throw new Error(getAuthErrorMessage(error));
  }
}

export async function signInWithGoogleTokens(
  idToken: string,
  accessToken?: string | null,
): Promise<User> {
  try {
    const credential = GoogleAuthProvider.credential(idToken, accessToken ?? undefined);
    const result = await signInWithCredential(getAuth(), credential);
    return result.user;
  } catch (error) {
    throw new Error(getAuthErrorMessage(error));
  }
}

export async function signInWithApple(): Promise<User> {
  const isAvailable = await AppleAuthentication.isAvailableAsync();
  if (!isAvailable) {
    throw new Error('Apple Sign-In is not available on this device.');
  }

  try {
    const appleCredential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });

    if (!appleCredential.identityToken) {
      throw new Error('Apple Sign-In failed. No identity token returned.');
    }

    const provider = new OAuthProvider('apple.com');
    const credential = provider.credential({
      idToken: appleCredential.identityToken,
    });

    const result = await signInWithCredential(getAuth(), credential);

    if (appleCredential.fullName?.givenName && !result.user.displayName) {
      const displayName = [appleCredential.fullName.givenName, appleCredential.fullName.familyName]
        .filter(Boolean)
        .join(' ');
      if (displayName) {
        await updateProfile(result.user, { displayName });
      }
    }

    return result.user;
  } catch (error) {
    if (
      error instanceof Error &&
      'code' in error &&
      (error as { code?: string }).code === 'ERR_REQUEST_CANCELED'
    ) {
      throw new Error('Sign-in was cancelled.');
    }
    throw new Error(getAuthErrorMessage(error));
  }
}

export async function signOut(): Promise<void> {
  try {
    await firebaseSignOut(getAuth());
  } catch (error) {
    throw new Error(getAuthErrorMessage(error));
  }
}

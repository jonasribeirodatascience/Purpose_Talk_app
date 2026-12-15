import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { UserLevel } from '../types';

export interface SimpleSignUpInput {
  displayName: string;
  email: string;
  password: string;
  phone?: string;
  userLevel?: UserLevel;
}

export interface PendingRegistrationProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  userLevel?: UserLevel;
}

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  isSigningIn: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<User | null>;
  signInWithEmail: (email: string, password: string) => Promise<User | null>;
  signUpWithEmail: (input: SimpleSignUpInput) => Promise<User | null>;
  sendPasswordReset: (email: string) => Promise<boolean>;
  resendVerificationEmail: () => Promise<boolean>;
  consumePendingRegistration: (uid: string) => PendingRegistrationProfile | null;
  signOutUser: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | undefined>(undefined);

function mapFirebaseAuthError(error: unknown, fallback: string): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Login cancelado antes da conclusão.';
    case 'auth/popup-blocked':
      return 'O pop-up de login foi bloqueado pelo navegador. Libere os pop-ups e tente novamente.';
    case 'auth/email-already-in-use':
      return 'Este e-mail já possui cadastro. Use a aba "Entrar" ou recupere sua senha.';
    case 'auth/invalid-email':
      return 'Informe um endereço de e-mail válido.';
    case 'auth/weak-password':
      return 'A senha precisa ter pelo menos 6 caracteres.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-mail ou senha incorretos. Confira seus dados e tente novamente.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas seguidas. Aguarde alguns instantes e tente novamente.';
    case 'auth/user-disabled':
      return 'Esta conta foi desativada. Entre em contato com o suporte.';
    case 'auth/operation-not-allowed':
      return 'O provedor E-mail/Senha ainda não foi habilitado no Firebase Console (Authentication → Sign-in method → E-mail/senha).';
    case 'auth/network-request-failed':
      return 'Falha de conexão. Verifique sua internet e tente novamente.';
    default:
      return fallback;
  }
}

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [isSigningIn, setIsSigningIn] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const suppressAuthObserverRef = useRef<boolean>(false);
  const pendingRegistrationRef = useRef<PendingRegistrationProfile | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (suppressAuthObserverRef.current) {
        return;
      }
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async (): Promise<User | null> => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      return credential.user;
    } catch (error: unknown) {
      setAuthError(
        mapFirebaseAuthError(error, 'Não foi possível conectar com o Google. Tente novamente em instantes.')
      );
      return null;
    } finally {
      setIsSigningIn(false);
    }
  };

  const signInWithEmail = async (email: string, password: string): Promise<User | null> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setAuthError('Informe seu e-mail e sua senha.');
      return null;
    }
    setAuthError(null);
    setIsSigningIn(true);
    try {
      const credential = await signInWithEmailAndPassword(auth, cleanEmail, password);
      return credential.user;
    } catch (error: unknown) {
      setAuthError(
        mapFirebaseAuthError(error, 'Não foi possível entrar com este e-mail. Tente novamente.')
      );
      return null;
    } finally {
      setIsSigningIn(false);
    }
  };

  const signUpWithEmail = async (input: SimpleSignUpInput): Promise<User | null> => {
    const cleanName = input.displayName.trim().replace(/\s+/g, ' ').slice(0, 120);
    const cleanEmail = input.email.trim().toLowerCase();
    const cleanPhone = (input.phone || '').trim().slice(0, 24);
    const password = input.password;

    if (cleanName.length < 2) {
      setAuthError('Informe seu nome completo (mínimo 2 caracteres).');
      return null;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setAuthError('Informe um endereço de e-mail válido.');
      return null;
    }
    if (password.length < 6) {
      setAuthError('A senha deve ter pelo menos 6 caracteres.');
      return null;
    }

    setAuthError(null);
    setIsSigningIn(true);
    suppressAuthObserverRef.current = true;

    try {
      const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);

      try {
        await updateProfile(credential.user, {
          displayName: cleanName,
        });
      } catch (profileErr) {
        console.warn('Aviso ao atualizar displayName do perfil:', profileErr);
      }

      if (input.userLevel && typeof window !== 'undefined') {
        localStorage.setItem('faith_tech_level', input.userLevel);
      }

      pendingRegistrationRef.current = {
        uid: credential.user.uid,
        displayName: cleanName,
        email: cleanEmail,
        phone: cleanPhone || undefined,
        userLevel: input.userLevel,
      };

      // Dispara e-mail de verificação em segundo plano sem travar o fluxo de planos e assinatura
      sendEmailVerification(credential.user).catch(() => {
        // Ignora erro silencioso de envio inicial
      });

      suppressAuthObserverRef.current = false;
      setUser(auth.currentUser || credential.user);
      setAuthReady(true);
      return auth.currentUser || credential.user;
    } catch (error: unknown) {
      suppressAuthObserverRef.current = false;
      setAuthError(
        mapFirebaseAuthError(error, 'Não foi possível concluir seu cadastro. Tente novamente.')
      );
      return null;
    } finally {
      suppressAuthObserverRef.current = false;
      setIsSigningIn(false);
    }
  };

  const sendPasswordReset = async (email: string): Promise<boolean> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setAuthError('Informe o e-mail da sua conta para receber o link de redefinição.');
      return false;
    }
    setAuthError(null);
    setIsSigningIn(true);
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      return true;
    } catch (error: unknown) {
      setAuthError(
        mapFirebaseAuthError(error, 'Não foi possível enviar o e-mail de redefinição de senha.')
      );
      return false;
    } finally {
      setIsSigningIn(false);
    }
  };

  const resendVerificationEmail = async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    try {
      await sendEmailVerification(auth.currentUser);
      return true;
    } catch (error: unknown) {
      setAuthError(
        mapFirebaseAuthError(error, 'Não foi possível reenviar o e-mail de verificação.')
      );
      return false;
    }
  };

  const consumePendingRegistration = (uid: string): PendingRegistrationProfile | null => {
    const pending = pendingRegistrationRef.current;
    if (pending && pending.uid === uid) {
      pendingRegistrationRef.current = null;
      return pending;
    }
    return null;
  };

  const signOutUser = async (): Promise<void> => {
    setAuthError(null);
    pendingRegistrationRef.current = null;
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Erro ao encerrar a sessão:', error);
      setAuthError('Não foi possível encerrar a sessão.');
    }
  };

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        isSigningIn,
        authError,
        clearAuthError: () => setAuthError(null),
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        sendPasswordReset,
        resendVerificationEmail,
        consumePendingRegistration,
        signOutUser,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase deve ser usado dentro de um FirebaseProvider');
  }
  return ctx;
}

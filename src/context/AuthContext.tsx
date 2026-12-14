import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import {
  checkIsAdminByUid,
  fetchAuthorizedUserByEmail,
  isBootstrappedAdminEmail,
  recordUserLogin,
  type AppUserRecord,
} from '../services/userDirectory';

export type AccessStatus =
  | 'guest'
  | 'loading'
  | 'authorized'
  | 'suspended'
  | 'unauthorized';

interface AuthContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  userRecord: AppUserRecord | null;
  isAdmin: boolean;
  accessStatus: AccessStatus;
  authError: string | null;
  signingIn: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  refreshAuthorization: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userRecord, setUserRecord] = useState<AppUserRecord | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [accessStatus, setAccessStatus] = useState<AccessStatus>('loading');
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const recordedLoginRef = useRef<string | null>(null);

  const evaluateAccess = useCallback(async (user: User | null) => {
    if (!user) {
      setUserRecord(null);
      setIsAdmin(false);
      setAccessStatus('guest');
      setAuthReady(true);
      recordedLoginRef.current = null;
      return;
    }

    setAccessStatus('loading');
    setAuthError(null);

    try {
      const email = user.email ?? '';
      const bootstrappedAdmin =
        user.emailVerified && isBootstrappedAdminEmail(email);

      let adminFlag = bootstrappedAdmin;
      if (!adminFlag && user.emailVerified) {
        try {
          adminFlag = await checkIsAdminByUid(user.uid);
        } catch {
          adminFlag = false;
        }
      }

      let record: AppUserRecord | null = null;
      if (email && user.emailVerified) {
        record = await fetchAuthorizedUserByEmail(email);
      }

      if (record && record.role === 'admin' && record.status === 'active') {
        adminFlag = true;
      }

      setUserRecord(record);
      setIsAdmin(adminFlag);

      if (adminFlag) {
        setAccessStatus('authorized');
      } else if (record) {
        if (record.status === 'suspended') {
          setAccessStatus('suspended');
        } else {
          setAccessStatus('authorized');
          if (recordedLoginRef.current !== `${record.id}:${user.uid}`) {
            recordedLoginRef.current = `${record.id}:${user.uid}`;
            try {
              await recordUserLogin(record.id, user.uid);
            } catch {
              // Non-blocking audit update
            }
          }
        }
      } else {
        setAccessStatus('unauthorized');
      }
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : 'No pudimos verificar tu acceso.';
      setAuthError(msg);
      setAccessStatus('unauthorized');
    } finally {
      setAuthReady(true);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      void evaluateAccess(user);
    });
    return unsubscribe;
  }, [evaluateAccess]);

  const signInWithGoogle = useCallback(async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const errCode = (error as { code?: string })?.code ?? '';
      if (errCode === 'auth/popup-closed-by-user') {
        setAuthError('Cerraste la ventana antes de completar el inicio de sesión.');
      } else if (errCode === 'auth/popup-blocked') {
        setAuthError(
          'Tu navegador bloqueó la ventana de Google. Permití pop-ups e intentá de nuevo.'
        );
      } else {
        setAuthError(
          'No se pudo iniciar sesión con Google. Intentá nuevamente.'
        );
      }
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const refreshAuthorization = useCallback(async () => {
    await evaluateAccess(auth.currentUser);
  }, [evaluateAccess]);

  return (
    <AuthContext.Provider
      value={{
        authReady,
        firebaseUser,
        userRecord,
        isAdmin,
        accessStatus,
        authError,
        signingIn,
        signInWithGoogle,
        signOutUser,
        refreshAuthorization,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return ctx;
}

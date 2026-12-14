import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  browserPopupRedirectResolver,
  getRedirectResult,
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
import { formatFirebaseAuthError } from '../utils/authErrors';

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
  suggestNewTab: boolean;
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
  const [suggestNewTab, setSuggestNewTab] = useState(false);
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
    void getRedirectResult(auth, browserPopupRedirectResolver).catch(() => {
      // Ignore redirect checks when no redirect flow is active
    });

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      void evaluateAccess(user);
    });
    return unsubscribe;
  }, [evaluateAccess]);

  const signInWithGoogle = useCallback(async () => {
    setSigningIn(true);
    setAuthError(null);
    setSuggestNewTab(false);
    try {
      await signInWithPopup(auth, googleProvider, browserPopupRedirectResolver);
    } catch (error) {
      console.error('Firebase Google Sign-In Error:', error);
      const formatted = formatFirebaseAuthError(
        error,
        typeof window !== 'undefined' ? window.location.hostname : ''
      );
      setAuthError(formatted.message);
      setSuggestNewTab(formatted.suggestNewTab);
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    setSuggestNewTab(false);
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
        suggestNewTab,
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

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, BOOTSTRAP_ADMIN_EMAIL, db, logOut, signInWithGoogle } from '../lib/firebase';
import type { UserRoleType } from '../types/cms';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  role: UserRoleType | null;
  isAdmin: boolean;
  isEditor: boolean;
  isStaff: boolean;
  signIn: () => Promise<void>;
  signOutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRoleType | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setRole(null);
        setAuthReady(true);
        return;
      }

      if (nextUser.emailVerified && nextUser.email === BOOTSTRAP_ADMIN_EMAIL) {
        setRole('admin');
        setAuthReady(true);
        return;
      }

      try {
        const snap = await getDoc(doc(db, 'users', nextUser.uid));
        if (snap.exists() && snap.data().active === true) {
          const r = snap.data().role as UserRoleType;
          setRole(['admin', 'editor', 'viewer'].includes(r) ? r : null);
        } else {
          setRole(null);
        }
      } catch {
        setRole(null);
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  const signIn = async () => {
    await signInWithGoogle();
  };

  const signOutUser = async () => {
    await logOut();
    setRole(null);
  };

  const value: AuthContextValue = {
    user,
    authReady,
    role,
    isAdmin: role === 'admin',
    isEditor: role === 'admin' || role === 'editor',
    isStaff: role === 'admin' || role === 'editor' || role === 'viewer',
    signIn,
    signOutUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ADMIN } from '../config';
import { CLOUD, getFirebase, type CloudUser } from './firebase';
import { toast } from './toast';

interface AuthValue {
  cloud: boolean;
  ready: boolean;
  user: CloudUser | null;
  isAdmin: boolean;
  busy: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthValue>({
  cloud: CLOUD,
  ready: true,
  user: null,
  isAdmin: false,
  busy: false,
  signIn: async () => {},
  signOut: async () => {},
});

const ADMIN_EMAILS = ADMIN.emails.map((e) => e.trim().toLowerCase()).filter(Boolean);

export function isAdminEmail(email: string | null | undefined): boolean {
  return Boolean(email && ADMIN_EMAILS.includes(email.trim().toLowerCase()));
}

function authErrorText(code: string): string {
  switch (code) {
    case 'auth/unauthorized-domain':
      return 'This website domain is not authorised for Google sign-in yet.';
    case 'auth/operation-not-allowed':
      return 'Google sign-in is not enabled for this project yet.';
    case 'auth/network-request-failed':
      return 'Network problem — check your connection and try again.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return '';
    default:
      return 'Google sign-in failed. Please try again.';
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CloudUser | null>(null);
  const [ready, setReady] = useState<boolean>(!CLOUD);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!CLOUD) return;
    let unsub: (() => void) | null = null;
    let dead = false;
    getFirebase()
      .then(({ auth, authMod }) => {
        if (dead) return;
        unsub = authMod.onAuthStateChanged(auth, (u) => {
          setUser(
            u
              ? {
                  uid: u.uid,
                  email: u.email ?? '',
                  name: u.displayName ?? (u.email ?? '').split('@')[0],
                  photo: u.photoURL ?? '',
                }
              : null,
          );
          setReady(true);
        });
      })
      .catch(() => setReady(true));
    return () => {
      dead = true;
      unsub?.();
    };
  }, []);

  const signIn = useCallback(async () => {
    if (!CLOUD) {
      toast('Google sign-in is available once the cloud backend is configured.', 'info');
      return;
    }
    setBusy(true);
    try {
      const { auth, authMod } = await getFirebase();
      const provider = new authMod.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      try {
        await authMod.signInWithPopup(auth, provider);
      } catch (e) {
        const code = (e as { code?: string })?.code ?? '';
        if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
          await authMod.signInWithRedirect(auth, provider);
        } else {
          const msg = authErrorText(code);
          if (msg) toast(msg, 'error');
        }
      }
    } catch {
      toast('Google sign-in failed. Please try again.', 'error');
    } finally {
      setBusy(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    if (!CLOUD) return;
    try {
      const { auth, authMod } = await getFirebase();
      await authMod.signOut(auth);
      toast('Signed out.', 'info');
    } catch {
      toast('Could not sign out. Try again.', 'error');
    }
  }, []);

  const value = useMemo<AuthValue>(
    () => ({
      cloud: CLOUD,
      ready,
      user,
      isAdmin: isAdminEmail(user?.email),
      busy,
      signIn,
      signOut,
    }),
    [ready, user, busy, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  return useContext(AuthContext);
}

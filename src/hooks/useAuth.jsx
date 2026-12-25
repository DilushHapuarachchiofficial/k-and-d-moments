import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../services/supabaseClient.js';

const AuthContext = createContext(null);
const PREVIEW_SESSION_KEY = 'kd_moments_admin_preview_session';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authMode] = useState(isSupabaseConfigured ? 'supabase' : 'preview');

  const fetchAdminProfile = useCallback(async (userId) => {
    if (!supabase || !userId) return null;
    const { data, error } = await supabase
      .from('admin_profiles')
      .select('id, email, full_name, role, is_active')
      .eq('id', userId)
      .maybeSingle();

    if (error || !data || !data.is_active || !['owner', 'admin'].includes(data.role)) {
      return null;
    }
    return data;
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      if (isSupabaseConfigured && supabase) {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session?.user) {
          const adminProf = await fetchAdminProfile(session.user.id);
          if (active) {
            if (adminProf) {
              setUser(session.user);
              setProfile(adminProf);
            } else {
              await supabase.auth.signOut();
              setUser(null);
              setProfile(null);
            }
          }
        }

        const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
          if (!active) return;
          if (session?.user) {
            const adminProf = await fetchAdminProfile(session.user.id);
            if (adminProf) {
              setUser(session.user);
              setProfile(adminProf);
            } else {
              setUser(null);
              setProfile(null);
            }
          } else {
            setUser(null);
            setProfile(null);
          }
        });

        if (active) setLoading(false);
        return () => listener?.subscription?.unsubscribe();
      }

      // Local Preview Mode (only active when Supabase env vars are not yet configured)
      try {
        const stored = sessionStorage.getItem(PREVIEW_SESSION_KEY);
        if (stored && active) {
          const parsed = JSON.parse(stored);
          setUser({ id: 'preview-admin', email: parsed.email });
          setProfile(parsed);
        }
      } catch {
        sessionStorage.removeItem(PREVIEW_SESSION_KEY);
      }
      if (active) setLoading(false);
    }

    init();
    return () => {
      active = false;
    };
  }, [fetchAdminProfile]);

  const signIn = useCallback(
    async ({ email, password }) => {
      const cleanEmail = String(email || '').trim().toLowerCase();
      if (!cleanEmail) {
        return { error: 'Please enter your studio email address.' };
      }

      if (isSupabaseConfigured && supabase) {
        if (!password) return { error: 'Please enter your password.' };

        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) {
          return { error: 'Invalid email or password. Please try again.' };
        }

        const adminProf = await fetchAdminProfile(data.user.id);
        if (!adminProf) {
          await supabase.auth.signOut();
          return { error: 'This account does not have active administrator access.' };
        }

        setUser(data.user);
        setProfile(adminProf);
        return { error: null };
      }

      return {
        error:
          'Supabase Auth is not connected yet. Use "Enter Local Preview Mode" below to test the dashboard locally.',
      };
    },
    [fetchAdminProfile]
  );

  const enterPreviewMode = useCallback(() => {
    if (isSupabaseConfigured) return;
    const previewProfile = {
      id: 'preview-admin',
      email: 'kd123dvlps@gmail.com',
      full_name: 'Studio Owner (Preview)',
      role: 'owner',
      is_active: true,
    };
    sessionStorage.setItem(PREVIEW_SESSION_KEY, JSON.stringify(previewProfile));
    setUser({ id: previewProfile.id, email: previewProfile.email });
    setProfile(previewProfile);
  }, []);

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    } else {
      sessionStorage.removeItem(PREVIEW_SESSION_KEY);
    }
    setUser(null);
    setProfile(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        authMode,
        isAuthenticated: Boolean(user && profile),
        isSupabaseConfigured,
        signIn,
        enterPreviewMode,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

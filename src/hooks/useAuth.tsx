import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

type AppRole = "admin" | "trainer" | "member";

interface AuthContextType {
  session: Session | null;
  user: User | null;
  role: AppRole | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  session: null,
  user: null,
  role: null,
  loading: true,
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<AppRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionLoaded, setSessionLoaded] = useState(false);

  // Step 1: Listen for auth state changes (no awaiting inside callback)
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        if (!session?.user) {
          setRole(null);
        }
        setSessionLoaded(true);
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (!session?.user) {
        setRole(null);
      }
      setSessionLoaded(true);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Step 2: Fetch role whenever session user changes (separate effect, safe to await)
  useEffect(() => {
    if (!sessionLoaded) return;

    const userId = session?.user?.id;
    if (!userId) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .limit(1)
      .single()
      .then(({ data }) => {
        if (!cancelled) {
          setRole((data?.role as AppRole) ?? "member");
          setLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, [session?.user?.id, sessionLoaded]);

  const signOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider value={{ session, user: session?.user ?? null, role, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

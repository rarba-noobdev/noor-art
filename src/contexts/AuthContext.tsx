import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export interface LocalUser {
  id: string;
  email: string;
  user_metadata: { full_name?: string };
}

interface AuthContextType {
  user: LocalUser | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AUTH_KEY = "tijet-local-user";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<LocalUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(AUTH_KEY);
      if (stored) setUser(JSON.parse(stored));
    } catch {
      /* ignore */
    }
    setLoading(false);
  }, []);

  const signUp = async (email: string, _password: string, fullName: string) => {
    const newUser: LocalUser = {
      id: crypto.randomUUID(),
      email,
      user_metadata: { full_name: fullName },
    };
    localStorage.setItem(AUTH_KEY, JSON.stringify(newUser));
    setUser(newUser);
    return { error: null };
  };

  const signIn = async (email: string, _password: string) => {
    // Accept any credentials — look up existing or create a session user
    let existingUser: LocalUser | null = null;
    try {
      const stored = localStorage.getItem(AUTH_KEY);
      if (stored) {
        const parsed: LocalUser = JSON.parse(stored);
        if (parsed.email === email) existingUser = parsed;
      }
    } catch {
      /* ignore */
    }
    const activeUser: LocalUser = existingUser ?? {
      id: crypto.randomUUID(),
      email,
      user_metadata: {},
    };
    localStorage.setItem(AUTH_KEY, JSON.stringify(activeUser));
    setUser(activeUser);
    return { error: null };
  };

  const signOut = async () => {
    localStorage.removeItem(AUTH_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

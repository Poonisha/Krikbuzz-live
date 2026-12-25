
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';

import axios from 'axios';
import { api } from '@/services/api';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'fan' | 'admin';
}

interface AuthResponse {
  token: string;
  user: {
    id: number | string;
    email: string;
    name: string;
    role: string;
  };
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  signup: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const USER_KEY = 'krikbuzz.user';
const TOKEN_KEY = 'krikbuzz.token';

function avatarFor(name: string): string {
  const emojis = ['🌟', '🔥', '🏏', '⚡', '🎯', '👑', '🚀', '🌀'];

  let hash = 0;

  for (const char of name) {
    hash = (hash * 31 + char.charCodeAt(0)) % 997;
  }

  return emojis[hash % emojis.length];
}

function mapUser(data: AuthResponse['user']): User {
  return {
    id: String(data.id),
    name: data.name,
    email: data.email,
    avatar: avatarFor(data.name),
    role: data.role?.toUpperCase() === 'ADMIN' ? 'admin' : 'fan',
  };
}

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem(USER_KEY);
      const savedToken = localStorage.getItem(TOKEN_KEY);

      if (savedUser && savedToken) {
        setUser(JSON.parse(savedUser) as User);
        api.defaults.headers.common.Authorization =
          `Bearer ${savedToken}`;
      } else {
        localStorage.removeItem(USER_KEY);
        localStorage.removeItem(TOKEN_KEY);
      }
    } catch {
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(TOKEN_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  const persist = useCallback((response: AuthResponse) => {
    const mappedUser = mapUser(response.user);

    localStorage.setItem(USER_KEY, JSON.stringify(mappedUser));
    localStorage.setItem(TOKEN_KEY, response.token);

    api.defaults.headers.common.Authorization =
      `Bearer ${response.token}`;

    setUser(mappedUser);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        const response = await api.post<AuthResponse>(
          '/auth/login',
          { email, password }
        );

        if (!response.data?.token || !response.data?.user) {
          return {
            ok: false,
            error: 'Invalid login response from server.',
          };
        }

        persist(response.data);
        return { ok: true };
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          const status = error.response?.status;

          if (status === 401) {
            return {
              ok: false,
              error: 'Wrong email or password.',
            };
          }

          if (status === 429) {
            return {
              ok: false,
              error: 'Too many attempts. Try again later.',
            };
          }

          return {
            ok: false,
            error:
              error.response?.data?.error ??
              'Unable to connect to login service.',
          };
        }

        return {
          ok: false,
          error: 'Login failed. Please try again.',
        };
      }
    },
    [persist]
  );

  const signup = useCallback(
    async (name: string, email: string, password: string) => {
      try {
        const response = await api.post<AuthResponse>(
          '/auth/signup',
          { name, email, password }
        );

        if (!response.data?.token || !response.data?.user) {
          return {
            ok: false,
            error: 'Invalid signup response from server.',
          };
        }

        persist(response.data);
        return { ok: true };
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          const status = error.response?.status;

          if (status === 409) {
            return {
              ok: false,
              error: 'Email already registered. Please log in.',
            };
          }

          if (status === 429) {
            return {
              ok: false,
              error: 'Too many attempts. Try again later.',
            };
          }

          return {
            ok: false,
            error:
              error.response?.data?.error ??
              'Unable to connect to registration service.',
          };
        }

        return {
          ok: false,
          error: 'Registration failed. Please try again.',
        };
      }
    },
    [persist]
  );

  const signOut = useCallback(() => {
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);

    delete api.defaults.headers.common.Authorization;

    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}

import React, { createContext, useContext, useState, useEffect } from 'react';

export type UserRole = 'admin' | 'counsellor' | 'student';

export interface AuthUser {
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: AuthUser | null;
  role: UserRole | null;
  login: (email: string, password: string) => boolean;
  logout: () => void;
}

const DEMO_USERS: Record<string, { password: string; user: AuthUser }> = {
  'admin@gmail.com': {
    password: 'admin123',
    user: { name: 'Aarav Kumar', email: 'admin@gmail.com', role: 'admin', avatar: 'AK' },
  },
  'counsellor@gmail.com': {
    password: 'counsel123',
    user: { name: 'Priya Sharma', email: 'counsellor@gmail.com', role: 'counsellor', avatar: 'PS' },
  },
  'student@gmail.com': {
    password: 'student123',
    user: { name: 'Aarav Sharma', email: 'student@gmail.com', role: 'student', avatar: 'AS' },
  },
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('isAuthenticated') === 'true';
  });

  const [user, setUser] = useState<AuthUser | null>(() => {
    const stored = localStorage.getItem('authUser');
    return stored ? JSON.parse(stored) : null;
  });

  useEffect(() => {
    localStorage.setItem('isAuthenticated', String(isAuthenticated));
    if (user) {
      localStorage.setItem('authUser', JSON.stringify(user));
    } else {
      localStorage.removeItem('authUser');
    }
  }, [isAuthenticated, user]);

  const login = (email: string, password: string): boolean => {
    const entry = DEMO_USERS[email.toLowerCase().trim()];
    if (entry && entry.password === password) {
      setIsAuthenticated(true);
      setUser(entry.user);
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUser(null);
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('authUser');
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, role: user?.role ?? null, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

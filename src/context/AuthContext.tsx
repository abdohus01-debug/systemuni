import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { dataService } from '../services/dataService';
import type { PublicUser, ServiceResult, SignupInput } from '../types/domain';

interface AuthContextValue {
  user: PublicUser | null;
  isHydrating: boolean;
  login: (email: string, password: string) => ServiceResult<PublicUser>;
  signupStudent: (input: SignupInput) => ServiceResult<PublicUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [isHydrating, setIsHydrating] = useState<boolean>(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const current = dataService.getCurrentUser();
      setUser(current);
      setIsHydrating(false);
    }, 180);
    return () => window.clearTimeout(timer);
  }, []);

  const login = useCallback((email: string, password: string): ServiceResult<PublicUser> => {
    const result = dataService.login(email, password);
    if (result.ok && result.data) {
      setUser(result.data);
    }
    return result;
  }, []);

  const signupStudent = useCallback((input: SignupInput): ServiceResult<PublicUser> => {
    const result = dataService.signupStudent(input);
    if (result.ok && result.data) {
      setUser(result.data);
    }
    return result;
  }, []);

  const logout = useCallback(() => {
    dataService.logout();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isHydrating, login, signupStudent, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

import React, { createContext, useContext, useEffect, useState } from 'react';
import { StudentProfile } from '@/types/profile.types';
import { authService } from '@/services/auth.service';
import { profileService } from '@/services/profile.service';

interface AuthContextType {
  user: StudentProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: { username: string; password: string }) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  updateUser: (updatedData: Partial<StudentProfile>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<StudentProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  const checkAuth = async () => {
    setIsLoading(true);
    const token = authService.getStoredAccessToken();
    if (token) {
      setIsAuthenticated(true);
      try {
        const profile = await profileService.getProfile();
        setUser(profile);
      } catch (err: any) {
        if (err?.response?.status === 401 || err?.response?.status === 403) {
          // Token invalid or expired — log out
          authService.logout();
          setIsAuthenticated(false);
          setUser(null);
        }
        // If network error, keep authenticated but user will be null
        // Pages will show loading/empty state until reconnected
      }
    } else {
      setIsAuthenticated(false);
      setUser(null);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const login = async (credentials: { username: string; password: string }) => {
    setIsLoading(true);
    try {
      await authService.login(credentials);
      setIsAuthenticated(true);
      try {
        const profile = await profileService.getProfile();
        setUser(profile);
      } catch {
        // profile fetch failed but login succeeded — keep authenticated
      }
    } catch (err) {
      setIsAuthenticated(false);
      setUser(null);
      throw err; // re-throw so LoginPage can catch and show error message
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    setIsAuthenticated(false);
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const profile = await profileService.getProfile();
      setUser(profile);
    } catch {
      // ignore
    }
  };

  const updateUser = (updatedData: Partial<StudentProfile>) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, ...updatedData };
      return updated;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        logout,
        refreshUser,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

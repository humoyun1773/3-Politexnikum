import React, { createContext, useContext, useEffect, useState } from 'react';
import { StudentProfile, UserInfo } from '@/types/profile.types';
import { authService } from '@/services/auth.service';
import { mapStudentToProfile, profileService } from '@/services/profile.service';

interface AuthContextType {
  user: StudentProfile | null;
  userInfo: UserInfo | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: { login: string; password: string }) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  updateUser: (updatedData: Partial<StudentProfile>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const isStudentRole = (info?: UserInfo | null): boolean =>
  Boolean(info && (info.role === 'student' || info.roles?.includes('student')));

const buildProfileFromUserInfo = (info: UserInfo): StudentProfile =>
  mapStudentToProfile(
    {
      id: info.id,
      full_name: info.username,
      group: info.role === 'admin' ? 'Administrator' : info.role === 'teacher' ? "O'qituvchi" : '',
      direction: info.role === 'admin' ? 'Tizim boshqaruvi' : info.role === 'teacher' ? "O'quv bo'limi" : '',
    },
    info
  );

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<StudentProfile | null>(null);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  const loadUserDetails = async (info: UserInfo): Promise<StudentProfile> => {
    if (isStudentRole(info)) {
      try {
        return await profileService.getProfile(info);
      } catch {
        return buildProfileFromUserInfo(info);
      }
    }
    return buildProfileFromUserInfo(info);
  };

  const checkAuth = async () => {
    setIsLoading(true);
    const token = authService.getStoredAccessToken();
    if (token) {
      try {
        const info = await authService.getMe();
        setUserInfo(info);
        setIsAuthenticated(true);
        const profile = await loadUserDetails(info);
        setUser(profile);
      } catch (err: any) {
        if (err?.response?.status === 401) {
          authService.logout();
          setIsAuthenticated(false);
          setUser(null);
          setUserInfo(null);
        } else {
          // Network or temporary server error: keep token state
          setIsAuthenticated(true);
        }
      }
    } else {
      setIsAuthenticated(false);
      setUser(null);
      setUserInfo(null);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const login = async (credentials: { login: string; password: string }) => {
    setIsLoading(true);
    try {
      const res = await authService.login(credentials);
      const info = res.user || (await authService.getMe());
      setUserInfo(info);
      setIsAuthenticated(true);
      const profile = await loadUserDetails(info);
      setUser(profile);
    } catch (err) {
      setIsAuthenticated(false);
      setUser(null);
      setUserInfo(null);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    setIsAuthenticated(false);
    setUser(null);
    setUserInfo(null);
  };

  const refreshUser = async () => {
    try {
      const info = await authService.getMe();
      setUserInfo(info);
      const profile = await loadUserDetails(info);
      setUser(profile);
    } catch {
      // ignore
    }
  };

  const updateUser = (updatedData: Partial<StudentProfile>) => {
    setUser((prev) => {
      if (!prev) return null;
      return { ...prev, ...updatedData };
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userInfo,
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

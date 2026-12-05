import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { StudentProfile, UserInfo } from '@/types/profile.types';
import { authService } from '@/services/auth.service';
import { mapStudentToProfile } from '@/services/profile.service';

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

const getUserFromAccessToken = (token: string, fallbackUsername: string): UserInfo => {
  try {
    const payload = token.split('.')[1];
    const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    const roles = Array.isArray(decoded.roles) ? decoded.roles : [];
    const role = decoded.role || roles[0] || 'student';
    return {
      id: Number(decoded.user_id ?? decoded.id ?? 0),
      username: decoded.username || fallbackUsername,
      role,
      roles: roles.length ? roles : [role],
    };
  } catch {
    return { id: 0, username: fallbackUsername, role: 'student', roles: ['student'] };
  }
};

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
  const didInitRef = useRef(false);

  const checkAuth = async () => {
    setIsLoading(true);
    const token = authService.getStoredAccessToken();
    if (token) {
      try {
        const info = await authService.getMe();
        setUserInfo(info);
        setIsAuthenticated(true);
        // /api/profile/ identifies the current session and returns its role.
        // Do not request a second profile endpoint during auth restoration.
        setUser(buildProfileFromUserInfo(info));
      } catch (err: any) {
        if (err?.response?.status === 401) {
          authService.logout();
          setIsAuthenticated(false);
          setUser(null);
          setUserInfo(null);
        } else {
          // Keep the session usable during a temporary identity endpoint error.
          setIsAuthenticated(true);
          setUserInfo(getUserFromAccessToken(token, 'user'));
          setUser(buildProfileFromUserInfo(getUserFromAccessToken(token, 'user')));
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
    if (didInitRef.current) return;
    didInitRef.current = true;
    checkAuth();
  }, []);

  const login = async (credentials: { login: string; password: string }) => {
    setIsLoading(true);
    try {
      const res = await authService.login(credentials);
      // Swagger returns tokens only. Try the role endpoint, but never block
      // login/dashboard access if that endpoint is temporarily unavailable.
      let info: UserInfo;
      try {
        info = res.user || (await authService.getMe());
      } catch {
        info = getUserFromAccessToken(res.access, credentials.login);
      }
      setUserInfo(info);
      setIsAuthenticated(true);
      setUser(buildProfileFromUserInfo(info));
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
      setUser(buildProfileFromUserInfo(info));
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

"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authApi } from '@/services/api';

export interface User {
  id: string;
  username: string;
  email: string;
  name: string;
  handle: string;
  bio: string;
  location: string;
  website: string;
  joinedDate: string;
  avatarColor: string;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  dob?: string;
  gender?: string;
  interests?: string;
  avatarUrl?: string;
  bannerUrl?: string;
}

interface AuthContextType {
  user: User | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  login: (token: string, userData: User) => void;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session on mount
  useEffect(() => {
    const token = localStorage.getItem('bulletin_token');
    const storedUser = localStorage.getItem('bulletin_user');
    if (token && storedUser) {
      try {
        setUser(JSON.parse(storedUser));
        // Verify token with backend silently
        authApi.getMe()
          .then((data: any) => {
            setUser(data.user);
            localStorage.setItem('bulletin_user', JSON.stringify(data.user));
          })
          .catch(() => {
            // Token expired — clear session
            localStorage.removeItem('bulletin_token');
            localStorage.removeItem('bulletin_user');
            setUser(null);
          })
          .finally(() => setIsLoading(false));
      } catch {
        setIsLoading(false);
      }
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = (token: string, userData: User) => {
    localStorage.setItem('bulletin_token', token);
    localStorage.setItem('bulletin_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('bulletin_token');
    localStorage.removeItem('bulletin_user');
    setUser(null);
  };

  const updateUser = (updates: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    setUser(updated);
    localStorage.setItem('bulletin_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, isLoggedIn: !!user, isLoading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

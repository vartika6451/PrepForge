"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
  onboardingCompleted: boolean;
}

export interface Profile {
  full_name?: string;
  headline?: string;
  target_role?: string;
  target_companies?: string[];
  education_level?: string;
  experience_level?: string;
  target_date?: string;
  daily_study_hours?: number;
  preferred_days?: string[];
  focus_areas?: string[];
  preferred_language?: string;
  onboarding_completed?: boolean;
  bio?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  link_url?: string;
  created_at: string;
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  isLoading: boolean;
  theme: "dark" | "light";
  toggleTheme: () => void;
  notifications: AppNotification[];
  unreadCount: number;
  refreshUser: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  isLoading: true,
  theme: "dark",
  toggleTheme: () => {},
  notifications: [],
  unreadCount: 0,
  refreshUser: async () => {},
  refreshNotifications: async () => {},
  markAllNotificationsRead: async () => {},
  logout: async () => {}
});

const THEME_KEY = "prepforge_theme";
const THEME_EVENT = "prepforge-theme-change";

// The theme lives in localStorage, so it is read through an external store.
// The server snapshot is "dark", which avoids a hydration mismatch.
function subscribeTheme(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(THEME_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(THEME_EVENT, onChange);
  };
}

function getThemeSnapshot(): "dark" | "light" {
  return localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark";
}

function getServerThemeSnapshot(): "dark" | "light" {
  return "dark";
}

async function fetchSession(): Promise<{ user: User | null; profile: Profile | null }> {
  try {
    const res = await fetch("/api/auth/me");
    if (res.ok) {
      const data = await res.json();
      return { user: data.user, profile: data.profile };
    }
  } catch {
    // Treated as signed out.
  }
  return { user: null, profile: null };
}

async function fetchNotifications(): Promise<{ notifications: AppNotification[]; unreadCount: number } | null> {
  try {
    const res = await fetch("/api/notifications");
    if (res.ok) {
      const data = await res.json();
      return { notifications: data.notifications || [], unreadCount: data.unreadCount || 0 };
    }
  } catch (err) {
    console.error("Failed to fetch notifications:", err);
  }
  return null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const router = useRouter();

  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerThemeSnapshot);

  // Apply a saved theme preference to the document.
  useEffect(() => {
    if (localStorage.getItem(THEME_KEY)) {
      document.documentElement.classList.remove("dark", "light");
      document.documentElement.classList.add(theme);
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const next = getThemeSnapshot() === "dark" ? "light" : "dark";
    localStorage.setItem(THEME_KEY, next);
    window.dispatchEvent(new Event(THEME_EVENT));
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setProfile(data.profile);
      } else {
        setUser(null);
        setProfile(null);
      }
    } catch {
      setUser(null);
      setProfile(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    }
  }, [user]);

  const markAllNotificationsRead = useCallback(async () => {
    try {
      await fetch("/api/notifications", { method: "POST" });
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error("Failed to mark notifications read:", err);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      setProfile(null);
      setNotifications([]);
      setUnreadCount(0);
      router.push("/login");
      router.refresh();
    } catch (err) {
      console.error("Logout error:", err);
    }
  }, [router]);

  useEffect(() => {
    let cancelled = false;
    fetchSession().then(session => {
      if (cancelled) return;
      setUser(session.user);
      setProfile(session.profile);
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    fetchNotifications().then(result => {
      if (cancelled || !result) return;
      setNotifications(result.notifications);
      setUnreadCount(result.unreadCount);
    });
    return () => {
      cancelled = true;
    };
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isLoading,
        theme,
        toggleTheme,
        notifications,
        unreadCount,
        refreshUser,
        refreshNotifications,
        markAllNotificationsRead,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

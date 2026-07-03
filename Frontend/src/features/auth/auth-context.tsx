"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";

interface User {
  id: number;
  full_name: string;
  email: string;
  role: string;
  profile_picture_url?: string;
}

interface AuthContextType {
  user: User | null;
  role: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string, role: string) => Promise<void>;
  logout: () => void;
  updateProfilePicture: (file: File) => Promise<void>;
  fetchCurrentUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const fetchCurrentUser = async () => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      setIsLoading(false);
      return;
    }
    try {
      const data = await apiRequest("/users/me");
      setUser(data);
      localStorage.setItem("user_role", data.role);
    } catch (error) {
      console.error("Failed to load user profile:", error);
      // Clear stale tokens silently without showing toast
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user_role");
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const tokens = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
        skipAuth: true,
      });

      localStorage.setItem("access_token", tokens.access_token);
      localStorage.setItem("refresh_token", tokens.refresh_token);
      localStorage.setItem("user_role", tokens.role);

      await fetchCurrentUser();
      toast.success("Welcome back! Logging in...");
      router.push("/dashboard");
    } catch (error: any) {
      toast.error(error.message || "Failed to log in.");
      throw error;
    }
  };

  const register = async (fullName: string, email: string, password: string, role: string) => {
    try {
      await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          full_name: fullName,
          email,
          password,
          role: role.toUpperCase(),
        }),
        skipAuth: true,
      });

      toast.success("Account created successfully! Please sign in.");
      router.push("/login");
    } catch (error: any) {
      toast.error(error.message || "Failed to register.");
      throw error;
    }
  };

  const logout = async () => {
    // Server-side token invalidation
    const refreshToken = localStorage.getItem("refresh_token");
    if (refreshToken) {
      try {
        await apiRequest("/auth/logout", {
          method: "POST",
          body: JSON.stringify({ refresh_token: refreshToken }),
        });
      } catch (error) {
        // Even if server-side logout fails, proceed with client-side cleanup
        console.warn("Server-side logout failed:", error);
      }
    }

    // Client-side cleanup
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user_role");
    setUser(null);
    toast.success("Signed out successfully.");
    router.push("/login");
  };

  const updateProfilePicture = async (file: File) => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      
      const updatedUser = await apiRequest("/users/profile-picture", {
        method: "POST",
        body: formData,
      });
      
      setUser(updatedUser);
      toast.success("Profile picture updated!");
    } catch (error: any) {
      toast.error(error.message || "Failed to upload image.");
      throw error;
    }
  };

  const role = user ? user.role : null;
  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAuthenticated,
        isLoading,
        login,
        register,
        logout,
        updateProfilePicture,
        fetchCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

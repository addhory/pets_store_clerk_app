import { API } from "@/services/api";
import React, { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

export interface IUser {
  id?: number;
  email?: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  photoUrl?: string;
  userStatus?: number;
  phone?: string;
}

interface AuthContextType {
  user: IUser | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<IUser | null>(null);
  const [loading, setLoading] = useState(false);

  const login = async (
    username: string,
    password: string
  ): Promise<boolean> => {
    setLoading(true);
    try {
      const res = await API.login(username, password);
      if (res.status === 200) {
        const userData = await API.getProfilebyUsername(username);
        console.log("data", userData.data);
        setUser(userData.data);
        localStorage.setItem("user", JSON.stringify(userData.data));
        return true;
      }
      return false;
    } catch (error) {
      console.error("Login error:", error);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setUser(null);
    try {
      const res = await API.logout();
      if (res.status === 200) {
        localStorage.removeItem("user");
      }
    } catch (error) {
      console.error("Logout error:", error);
    }

    localStorage.removeItem("user");
  };

  // Check if user is logged in on initial load
  React.useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error("Error parsing saved user:", error);
        localStorage.removeItem("user");
      }
    }
  }, []);

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    login,
    logout,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

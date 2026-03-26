import React, { createContext, useContext, useState } from "react";

export type UserRole = "owner" | "member" | "viewer";

export interface User {
  id: string;
  username: string;
  email: string;
  employeeId?: string;
  role: UserRole;
  avatarUrl?: string;
  isVerified: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (data: SignupData) => Promise<void>;
  logout: () => void;
  verifyOtp: (otp: string) => Promise<boolean>;
}

interface SignupData {
  username: string;
  email: string;
  password: string;
  employeeId?: string;
  role: UserRole;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  const login = async (email: string, _password: string) => {
    // Placeholder: replace with real auth
    setUser({
      id: crypto.randomUUID(),
      username: email.split("@")[0],
      email,
      role: "owner",
      isVerified: true,
    });
  };

  const signup = async (data: SignupData) => {
    // Placeholder: replace with real auth
    setUser({
      id: crypto.randomUUID(),
      username: data.username,
      email: data.email,
      employeeId: data.employeeId,
      role: data.role,
      isVerified: false,
    });
  };

  const logout = () => setUser(null);

  const verifyOtp = async (_otp: string) => {
    if (user) {
      setUser({ ...user, isVerified: true });
      return true;
    }
    return false;
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, signup, logout, verifyOtp }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

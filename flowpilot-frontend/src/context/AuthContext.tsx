import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";
import type { ReactNode } from "react";

import { login as loginService } from "../services/authService";
import type { LoginResponse } from "../services/authService";
interface AuthContextType {
  user: LoginResponse | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<LoginResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("flowpilot_token");
    const storedUser = localStorage.getItem("flowpilot_user");

    if (token && storedUser) {
      try {
        setUser(JSON.parse(storedUser) as LoginResponse);
      } catch {
        localStorage.removeItem("flowpilot_token");
        localStorage.removeItem("flowpilot_user");
      }
    }

    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const response = await loginService({ email, password });

    localStorage.setItem("flowpilot_token", response.token);
    localStorage.setItem("flowpilot_user", JSON.stringify(response));

    setUser(response);
  };

  const logout = () => {
    localStorage.removeItem("flowpilot_token");
    localStorage.removeItem("flowpilot_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};

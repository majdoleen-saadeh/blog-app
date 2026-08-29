import React, { createContext, useContext, useState, useEffect } from "react";
import * as SecureStore from "expo-secure-store";
import { authService } from "../services/authServices";

interface AuthContextType {
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  loginAsGuest: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  token: null,
  isLoading: true,
  login: async () => false,
  loginAsGuest: async () => {},
  logout: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // check if there's a token in SecureStore when the app starts
  useEffect(() => {
    const bootstrapAsync = async () => {
      try {
        const storedToken = await SecureStore.getItemAsync("user_token");
        if (storedToken) {
          setToken(storedToken);
        }
      } catch (e) {
        console.error("Failed to load token from storage", e);
      } finally {
        setIsLoading(false);
      }
    };

    bootstrapAsync();
  }, []);

  // login function that uses the authService to authenticate and store the token
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await authService.login({ email, password });

      // Check if the response contains a token in either the root or data object
      const accessToken = response.token || response.data?.token;

      if (accessToken) {
        await SecureStore.setItemAsync("user_token", accessToken);
        setToken(accessToken);
        return true;
      }
      return false;
    } catch (error) {
      // console.error("Login error:", error);
      return false;
    }
  };
  const loginAsGuest = async () => {
    try {
      await SecureStore.setItemAsync("user_token", "GUEST");
      setToken("GUEST");
    } catch (error) {
      console.error("Failed to set guest token", error);
    }
  };

  // logout function that clears the token from SecureStore and state
  const logout = async () => {
    try {
      if (token && token !== "GUEST") {
        await authService.logout();
      }
    } catch (e) {
      // console.error("Logout API error", e);
    } finally {
      await SecureStore.deleteItemAsync("user_token");
      setToken(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{ token, isLoading, login, loginAsGuest, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

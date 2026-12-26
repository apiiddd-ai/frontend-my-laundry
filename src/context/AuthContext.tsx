import { authApi } from "@/api/endpoint";
import * as SecureStore from "expo-secure-store";
import React, { createContext, useContext, useEffect, useState } from "react";
import { setOnUnauthorized, TOKEN_KEY } from "../api/client";
import { queryClient } from "../api/queryClient";
import type { UserDTO } from "../types/api";

const USER_KEY = "mylaundry_user_profile";

interface AuthContextValue {
  user: UserDTO | null;
  token: string | null;
  isLoading: boolean;
  login: (
    phone_number: string,
    password: string,
    expo_push_token?: string,
  ) => Promise<void>;
  register: (
    name: string,
    phone_number: string,
    password: string,
    expo_push_token?: string,
  ) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserDTO | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Fungsi bersih-bersih sesi lokal (dipakai saat logout maupun error 401)
  const clearSession = async () => {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(USER_KEY);
    setToken(null);
    setUser(null);
    queryClient.clear();
  };

  // Cek sesi tersimpan saat cold start & daftarkan handler 401 Axios
  useEffect(() => {
    setOnUnauthorized(() => {
      clearSession();
    });

    const restoreSession = async () => {
      try {
        const storedToken = await SecureStore.getItemAsync(TOKEN_KEY);
        const storedUser = await SecureStore.getItemAsync(USER_KEY);

        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser) as UserDTO);
        }
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

  const persistSession = async (newToken: string, newUser: UserDTO) => {
    await SecureStore.setItemAsync(TOKEN_KEY, newToken);
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const login = async (
    phone_number: string,
    password: string,
    expo_push_token?: string,
  ) => {
    const res = await authApi.login({
      phone_number,
      password,
      expo_push_token,
    });
    await persistSession(res.data.token, res.data.user);
  };

  const register = async (
    name: string,
    phone_number: string,
    password: string,
    expo_push_token?: string,
  ) => {
    const res = await authApi.register({
      name,
      phone_number,
      password,
      expo_push_token,
    });
    await persistSession(res.data.token, res.data.user);
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Tetap hapus sesi lokal meskipun server sedang tidak terjangkau
    } finally {
      await clearSession();
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, token, isLoading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider");
  }
  return ctx;
}

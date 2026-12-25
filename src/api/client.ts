// src/api/client.ts
import axios, { AxiosError } from "axios";
import * as SecureStore from "expo-secure-store";
import { ApiResponse } from "../types/api";

export const TOKEN_KEY = "mylaundry_auth_token";

// Callback yang akan didaftarkan oleh AuthContext untuk redirect otomatis saat 401
let onUnauthorizedCallback: (() => void) | null = null;
export const setOnUnauthorized = (cb: () => void) => {
  onUnauthorizedCallback = cb;
};

export interface NormalizedApiError {
  status?: number;
  message: string;
  validationErrors?: Record<string, string[]>;
  isNetworkError: boolean;
}

export const apiClient = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL || "http://127.0.0.1:8000/api",
  timeout: 10000, // NFR-01: Maksimal 10 detik
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

// Request Interceptor: Sisipkan Bearer Token secara asinkron
apiClient.interceptors.request.use(
  async (config) => {
    const token = await SecureStore.getItemAsync(TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response Interceptor: Tangani 401, 422, 500/503, dan timeout secara terpusat
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiResponse<null>>) => {
    const status = error.response?.status;
    const responseData = error.response?.data;

    if (status === 401) {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      if (onUnauthorizedCallback) {
        onUnauthorizedCallback();
      }
      return Promise.reject<NormalizedApiError>({
        status: 401,
        message: "Sesi Anda telah berakhir. Silakan masuk kembali.",
        isNetworkError: false,
      });
    }

    if (status === 422) {
      return Promise.reject<NormalizedApiError>({
        status: 422,
        message: responseData?.message || "Data yang dimasukkan tidak valid.",
        validationErrors: responseData?.errors || {},
        isNetworkError: false,
      });
    }

    if (status === 500 || status === 503) {
      return Promise.reject<NormalizedApiError>({
        status,
        message: "Terjadi gangguan pada server. Silakan coba muat ulang.",
        isNetworkError: false,
      });
    }

    if (error.code === "ECONNABORTED" || !error.response) {
      return Promise.reject<NormalizedApiError>({
        status,
        message:
          "Koneksi bermasalah atau waktu tunggu habis. Periksa internet Anda.",
        isNetworkError: true,
      });
    }

    return Promise.reject<NormalizedApiError>({
      status,
      message: responseData?.message || "Terjadi kesalahan. Silakan coba lagi.",
      isNetworkError: false,
    });
  },
);

import * as SecureStore from "expo-secure-store";
import { apiClient } from "./client";

export interface AuthUser {
  id: number;
  name: string;
  phone_number: string;
  role: "customer" | "admin";
}

export interface AuthResponse {
  status: string;
  message: string;
  data: {
    user: AuthUser;
    token: string;
  };
}

export async function loginApi(phone_number: string, password: string) {
  const res = await apiClient.post<AuthResponse>("/auth/login", {
    phone_number,
    password,
  });
  const { token, user } = res.data.data;

  await SecureStore.setItemAsync("auth_token", token);
  await SecureStore.setItemAsync("user_role", user.role);
  await SecureStore.setItemAsync("user_name", user.name);

  return user;
}

export async function registerApi(
  name: string,
  phone_number: string,
  password: string,
) {
  const res = await apiClient.post<AuthResponse>("/auth/register", {
    name,
    phone_number,
    password,
  });
  const { token, user } = res.data.data;

  await SecureStore.setItemAsync("auth_token", token);
  await SecureStore.setItemAsync("user_role", user.role);
  await SecureStore.setItemAsync("user_name", user.name);

  return user;
}

export async function updatePushTokenApi(expo_push_token: string) {
  await apiClient.put("/auth/push-token", { expo_push_token });
}

export async function logoutApi() {
  try {
    await apiClient.post("/auth/logout");
  } finally {
    await SecureStore.deleteItemAsync("auth_token");
    await SecureStore.deleteItemAsync("user_role");
    await SecureStore.deleteItemAsync("user_name");
  }
}

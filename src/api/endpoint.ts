import type {
    ApiResponse,
    AuthResponseDTO,
    CreateOrderPayload,
    OrderDTO,
    OrderStatus,
    ServiceDTO,
} from "../types/api";
import { apiClient } from "./client";

// --- AUTH ---
export const authApi = {
  register: (payload: {
    name: string;
    phone_number: string;
    password: string;
    expo_push_token?: string;
  }) =>
    apiClient
      .post<ApiResponse<AuthResponseDTO>>("/auth/register", payload)
      .then((r) => r.data),

  login: (payload: {
    phone_number: string;
    password: string;
    expo_push_token?: string;
  }) =>
    apiClient
      .post<ApiResponse<AuthResponseDTO>>("/auth/login", payload)
      .then((r) => r.data),

  updatePushToken: (expo_push_token: string) =>
    apiClient
      .put<ApiResponse<null>>("/auth/push-token", { expo_push_token })
      .then((r) => r.data),

  logout: () =>
    apiClient.post<ApiResponse<null>>("/auth/logout").then((r) => r.data),
};

// --- SERVICES ---
export const servicesApi = {
  getAll: () =>
    apiClient
      .get<ApiResponse<ServiceDTO[]>>("/services")
      .then((r) => r.data.data),

  create: (payload: Omit<ServiceDTO, "id" | "created_at" | "updated_at">) =>
    apiClient
      .post<ApiResponse<ServiceDTO>>("/services", payload)
      .then((r) => r.data.data),

  update: (id: number, payload: Partial<Omit<ServiceDTO, "id">>) =>
    apiClient
      .put<ApiResponse<ServiceDTO>>(`/services/${id}`, payload)
      .then((r) => r.data.data),

  remove: (id: number) =>
    apiClient.delete<ApiResponse<null>>(`/services/${id}`).then((r) => r.data),
};

// --- ORDERS ---
export const ordersApi = {
  getAll: (status?: OrderStatus) =>
    apiClient
      .get<
        ApiResponse<OrderDTO[]>
      >("/orders", { params: status ? { status } : undefined })
      .then((r) => r.data.data),

  getById: (id: number) =>
    apiClient
      .get<ApiResponse<OrderDTO>>(`/orders/${id}`)
      .then((r) => r.data.data),

  create: (payload: CreateOrderPayload) =>
    apiClient
      .post<ApiResponse<OrderDTO>>("/orders", payload)
      .then((r) => r.data.data),

  updateStatus: (id: number, status: OrderStatus) =>
    apiClient
      .patch<ApiResponse<OrderDTO>>(`/orders/${id}/status`, { status })
      .then((r) => r.data.data),
};

export type UserRole = "customer" | "admin";
export type OrderStatus = "queued" | "processing" | "ready" | "completed";
export type ServiceUnit = "kg" | "pcs";

export interface ApiResponse<T> {
  status: "success" | "error";
  message: string;
  data: T;
  errors?: Record<string, string[]>;
}

export interface UserDTO {
  id: number;
  name: string;
  phone_number: string;
  role: UserRole;
}

export interface AuthResponseDTO {
  user: UserDTO;
  token: string;
}

export interface ServiceDTO {
  id: number;
  service_name: string;
  unit: ServiceUnit;
  price_per_unit: number;
  estimated_hours: number;
  created_at?: string;
  updated_at?: string;
}

export interface StatusLogDTO {
  id: number;
  status: OrderStatus;
  changed_by?: number;
  created_at: string;
}

export interface OrderDTO {
  id: number;
  order_code: string;
  customer_id: number;
  customer?: Pick<UserDTO, "id" | "name" | "phone_number">;
  service_id: number;
  service?: ServiceDTO;
  weight_or_qty: number;
  total_price: number;
  status: OrderStatus;
  is_delivery: boolean;
  pickup_latitude: number | null;
  pickup_longitude: number | null;
  address_notes: string | null;
  status_logs?: StatusLogDTO[];
  created_at: string;
  updated_at: string;
}

export interface CreateOrderPayload {
  service_id: number;
  weight_or_qty: number;
  is_delivery: boolean;
  pickup_latitude?: number | null;
  pickup_longitude?: number | null;
  address_notes?: string | null;
}

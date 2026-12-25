// src/types/api.ts

export type UserRole = "customer" | "admin";

export type OrderStatus = "queued" | "processing" | "ready" | "completed";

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
  expo_push_token?: string | null;
}

export interface AuthResponseDTO {
  user: UserDTO;
  token: string;
}

export interface ServiceDTO {
  id: number;
  service_name: string;
  unit: "kg" | "pcs";
  price_per_unit: number;
  estimated_hours: number;
  created_at?: string;
  updated_at?: string;
}

export interface StatusLogDTO {
  id: number;
  status: OrderStatus;
  changed_by: number;
  changed_by_name?: string | null;
  created_at: string;
}

export interface OrderDTO {
  id: number;
  order_code: string;
  customer_id: number;
  service_id: number;
  weight_or_qty: number;
  total_price: number;
  status: OrderStatus;
  is_delivery: boolean;
  pickup_latitude: number | null;
  pickup_longitude: number | null;
  address_notes: string | null;
  created_at: string;
  updated_at: string;
  customer?: Pick<UserDTO, "id" | "name" | "phone_number">;
  service?: Pick<ServiceDTO, "id" | "service_name" | "unit" | "price_per_unit">;
  status_logs?: StatusLogDTO[];
}

export interface CreateOrderPayload {
  service_id: number;
  weight_or_qty: number;
  is_delivery: boolean;
  pickup_latitude?: number | null;
  pickup_longitude?: number | null;
  address_notes?: string | null;
}

// Mapper: Pastikan numerik PostgreSQL terkonversi menjadi number JS
export const mapService = (raw: any): ServiceDTO => ({
  id: Number(raw.id),
  service_name: String(raw.service_name),
  unit: raw.unit === "pcs" ? "pcs" : "kg",
  price_per_unit: Number(raw.price_per_unit),
  estimated_hours: Number(raw.estimated_hours),
  created_at: raw.created_at,
  updated_at: raw.updated_at,
});

export const mapOrder = (raw: any): OrderDTO => ({
  id: Number(raw.id),
  order_code: String(raw.order_code),
  customer_id: Number(raw.customer_id),
  service_id: Number(raw.service_id),
  weight_or_qty: Number(raw.weight_or_qty),
  total_price: Number(raw.total_price),
  status: raw.status as OrderStatus,
  is_delivery: Boolean(raw.is_delivery),
  pickup_latitude:
    raw.pickup_latitude != null ? Number(raw.pickup_latitude) : null,
  pickup_longitude:
    raw.pickup_longitude != null ? Number(raw.pickup_longitude) : null,
  address_notes: raw.address_notes ?? null,
  created_at: raw.created_at,
  updated_at: raw.updated_at,
  customer: raw.customer,
  service: raw.service ? mapService(raw.service) : undefined,
  status_logs: Array.isArray(raw.status_logs)
    ? raw.status_logs.map((log: any) => ({
        id: Number(log.id),
        status: log.status as OrderStatus,
        changed_by: Number(log.changed_by),
        changed_by_name: log.changed_by_name ?? null,
        created_at: log.created_at,
      }))
    : [],
});

export const formatRupiah = (amount: number): string =>
  `Rp ${Math.round(amount).toLocaleString("id-ID")}`;

export const formatWIB = (isoDate: string): string => {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return (
    new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta",
    }).format(date) + " WIB"
  );
};

export type Role = "customer" | "admin";
export type UserStatus = "active" | "disabled";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "ready"
  | "completed"
  | "cancelled";

export type PaymentStatus = "unpaid" | "paid";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  status: UserStatus;
  csrfToken: string;
};

export type UserRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  status: UserStatus;
  created_at: string;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  is_active: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type ProductOption = {
  id: string;
  product_id: string;
  option_type: "size" | "temperature" | "sugar";
  option_name: string;
  price_delta: number;
  is_default: number;
  is_active: number;
  sort_order: number;
};

export type Product = {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string;
  base_price: number;
  image_url: string | null;
  availability_status: "available" | "sold_out";
  is_active: number;
  is_featured: number;
  has_size: number;
  has_temperature: number;
  has_sugar: number;
  created_at: string;
  updated_at: string;
  category_name?: string;
  category_slug?: string;
  options?: ProductOption[];
};

export type CartItemDetailed = {
  id: string;
  product_id: string;
  quantity: number;
  size: string | null;
  temperature: string | null;
  sugar: string | null;
  created_at: string;
  name: string;
  slug: string;
  base_price: number;
  image_url: string | null;
  availability_status: "available" | "sold_out";
  is_active: number;
  category_name: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  options_summary: string;
  unit_price: number;
  quantity: number;
  line_total: number;
};

export type OrderRow = {
  id: string;
  order_number: string;
  user_id: string;
  pickup_date: string;
  pickup_time: string;
  order_status: OrderStatus;
  subtotal: number;
  total: number;
  customer_note: string | null;
  contact_name: string;
  contact_phone: string;
  created_at: string;
  updated_at: string;
  cancelled_at: string | null;
  cancel_reason: string | null;
  customer_name?: string;
  customer_email?: string;
};

export type PaymentRow = {
  id: string;
  order_id: string;
  method: "QRIS";
  payment_status: PaymentStatus;
  amount: number;
  paid_at: string | null;
  recorded_by: string | null;
  recorded_by_label?: string | null;
  created_at: string;
  updated_at: string;
};

export type AuditLogRow = {
  id: string;
  actor_user_id: string | null;
  actor_label: string;
  action: string;
  target_type: string | null;
  target_id: string | null;
  result: "success" | "failure";
  safe_metadata: string | null;
  ip: string | null;
  created_at: string;
};

export type BackupRecord = {
  id: string;
  backup_time: string;
  status: "success" | "failed";
  storage_reference: string | null;
  size_bytes: number | null;
  initiated_by: string | null;
  initiated_by_label: string | null;
  notes: string | null;
  created_at: string;
};

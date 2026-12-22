import { queryAll, queryOne } from "./db";
import type {
  AuditLogRow,
  BackupRecord,
  CartItemDetailed,
  Category,
  OrderItem,
  OrderRow,
  OrderStatus,
  PaymentRow,
  Product,
  ProductOption,
  UserRow,
} from "./types";
import { isPickupInPast, jakartaTodayISO } from "./pickup";
import { ACTIVE_ORDER_STATUSES } from "./format";

export type ProductWithCategory = Product & {
  category_name: string;
  category_slug: string;
  options?: ProductOption[];
};

export type OrderWithPayment = OrderRow & {
  payment_status: "unpaid" | "paid";
  paid_at: string | null;
  item_count: number;
};

export type OrderDetail = OrderWithPayment & {
  customer_name: string;
  customer_email: string;
};

export type CartLine = CartItemDetailed & {
  unit_price: number;
  line_total: number;
  options_label: string;
  is_available: boolean;
  unavailable_reason: string | null;
};

export type CartSummary = {
  items: CartLine[];
  subtotal: number;
  itemCount: number;
  hasUnavailable: boolean;
};

function likePattern(value: string): string {
  return `%${value.replace(/[\\%_]/g, (match) => `\\${match}`)}%`;
}

export async function getActiveCategories(): Promise<Category[]> {
  return await queryAll<Category>(
    "SELECT * FROM categories WHERE is_active = 1 ORDER BY sort_order ASC, name ASC",
  );
}

export async function getAllCategories(): Promise<Array<Category & { product_count: number }>> {
  return await queryAll<Category & { product_count: number }>(
    `SELECT c.*,
            (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.is_active = 1) AS product_count
       FROM categories c
      ORDER BY c.sort_order ASC, c.name ASC`,
  );
}

export async function getCategoryBySlug(slug: string): Promise<Category | undefined> {
  return await queryOne<Category>("SELECT * FROM categories WHERE slug = ?", slug);
}

export async function getMenuProducts(params: { q?: string; category?: string } = {}): Promise<ProductWithCategory[]> {
  const q = (params.q ?? "").trim();
  const category = (params.category ?? "").trim();
  return await queryAll<ProductWithCategory>(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
      WHERE p.is_active = 1
        AND c.is_active = 1
        AND (? = '' OR c.slug = ?)
        AND (? = '' OR p.name LIKE ? ESCAPE '\\' OR p.description LIKE ? ESCAPE '\\')
      ORDER BY c.sort_order ASC, p.is_featured DESC, p.name ASC`,
    category,
    category,
    q,
    likePattern(q),
    likePattern(q),
  );
}

export async function getFeaturedProducts(limit = 4): Promise<ProductWithCategory[]> {
  return await queryAll<ProductWithCategory>(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
      WHERE p.is_active = 1 AND p.is_featured = 1 AND c.is_active = 1
      ORDER BY p.name ASC
      LIMIT ?`,
    limit,
  );
}

export async function getProductBySlug(slug: string): Promise<ProductWithCategory | undefined> {
  const product = await queryOne<ProductWithCategory>(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
      WHERE p.slug = ? AND p.is_active = 1 AND c.is_active = 1`,
    slug,
  );
  if (!product) return undefined;
  product.options = await queryAll<ProductOption>(
    "SELECT * FROM product_options WHERE product_id = ? AND is_active = 1 ORDER BY sort_order ASC",
    product.id,
  );
  return product;
}

export async function getProductById(id: string): Promise<ProductWithCategory | undefined> {
  const product = await queryOne<ProductWithCategory>(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
      WHERE p.id = ?`,
    id,
  );
  if (!product) return undefined;
  product.options = await queryAll<ProductOption>(
    "SELECT * FROM product_options WHERE product_id = ? ORDER BY sort_order ASC",
    id,
  );
  return product;
}

export async function getProductOptions(productId: string): Promise<ProductOption[]> {
  return await queryAll<ProductOption>(
    "SELECT * FROM product_options WHERE product_id = ? AND is_active = 1 ORDER BY sort_order ASC",
    productId,
  );
}

export async function getAdminProducts(q = ""): Promise<ProductWithCategory[]> {
  const term = q.trim();
  return await queryAll<ProductWithCategory>(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
      WHERE (? = '' OR p.name LIKE ? ESCAPE '\\' OR c.name LIKE ? ESCAPE '\\')
      ORDER BY p.is_active DESC, c.sort_order ASC, p.name ASC`,
    term,
    likePattern(term),
    likePattern(term),
  );
}

export async function getCartCount(userId: string): Promise<number> {
  const row = await queryOne<{ count: number }>(
    "SELECT COALESCE(SUM(quantity), 0) AS count FROM cart_items WHERE user_id = ?",
    userId,
  );
  return Number(row?.count ?? 0);
}

export async function getCartRows(userId: string): Promise<CartItemDetailed[]> {
  return await queryAll<CartItemDetailed>(
    `SELECT ci.*, p.name, p.slug, p.base_price, p.image_url, p.availability_status, p.is_active,
            c.name AS category_name
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       JOIN categories c ON c.id = p.category_id
      WHERE ci.user_id = ?
      ORDER BY ci.created_at ASC`,
    userId,
  );
}

export async function getUserOrders(userId: string, scope: "active" | "history" | "all" = "all"): Promise<OrderWithPayment[]> {
  const activePlaceholders = ACTIVE_ORDER_STATUSES.map(() => "?").join(",");
  let scopeSql = "";
  if (scope === "active") scopeSql = `AND o.order_status IN (${activePlaceholders})`;
  if (scope === "history") scopeSql = `AND o.order_status NOT IN (${activePlaceholders})`;

  return await queryAll<OrderWithPayment>(
    `SELECT o.*, pay.payment_status, pay.paid_at,
            (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS item_count
       FROM orders o
       JOIN payments pay ON pay.order_id = o.id
      WHERE o.user_id = ?
        ${scopeSql}
      ORDER BY o.created_at DESC`,
    userId,
    ...(scope === "all" ? [] : ACTIVE_ORDER_STATUSES),
  );
}

export async function getUserOrder(userId: string, orderNumber: string): Promise<OrderDetail | undefined> {
  return await queryOne<OrderDetail>(
    `SELECT o.*, pay.payment_status, pay.paid_at,
            (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS item_count,
            u.name AS customer_name, u.email AS customer_email
       FROM orders o
       JOIN payments pay ON pay.order_id = o.id
       JOIN users u ON u.id = o.user_id
      WHERE o.order_number = ? AND o.user_id = ?`,
    orderNumber,
    userId,
  );
}

export async function getOrderItems(orderId: string): Promise<OrderItem[]> {
  return await queryAll<OrderItem>(
    "SELECT * FROM order_items WHERE order_id = ? ORDER BY rowid ASC",
    orderId,
  );
}

export async function getPayment(orderId: string): Promise<PaymentRow | undefined> {
  return await queryOne<PaymentRow>(
    `SELECT pay.*, u.name AS recorded_by_label
       FROM payments pay
       LEFT JOIN users u ON u.id = pay.recorded_by
      WHERE pay.order_id = ?`,
    orderId,
  );
}

export type OrderHistoryRow = {
  id: string;
  order_id: string;
  from_status: OrderStatus | null;
  to_status: OrderStatus;
  changed_by: string | null;
  changed_by_label: string | null;
  note: string | null;
  created_at: string;
};

export async function getOrderHistory(orderId: string): Promise<OrderHistoryRow[]> {
  return await queryAll<OrderHistoryRow>(
    "SELECT * FROM order_status_history WHERE order_id = ? ORDER BY created_at ASC, rowid ASC",
    orderId,
  );
}

export async function getAdminOrder(orderNumber: string): Promise<OrderDetail | undefined> {
  return await queryOne<OrderDetail>(
    `SELECT o.*, pay.payment_status, pay.paid_at,
            (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS item_count,
            u.name AS customer_name, u.email AS customer_email
       FROM orders o
       JOIN payments pay ON pay.order_id = o.id
       JOIN users u ON u.id = o.user_id
      WHERE o.order_number = ?`,
    orderNumber,
  );
}

export async function getAdminOrders(filters: {
  q?: string;
  status?: string;
  payment?: string;
  date?: string;
}): Promise<OrderWithPayment[]> {
  const q = (filters.q ?? "").trim();
  const status = (filters.status ?? "").trim();
  const payment = (filters.payment ?? "").trim();
  const date = (filters.date ?? "").trim();

  return await queryAll<OrderWithPayment>(
    `SELECT o.*, pay.payment_status, pay.paid_at,
            (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS item_count,
            u.name AS customer_name, u.email AS customer_email
       FROM orders o
       JOIN payments pay ON pay.order_id = o.id
       JOIN users u ON u.id = o.user_id
      WHERE (? = '' OR o.order_status = ?)
        AND (? = '' OR pay.payment_status = ?)
        AND (? = '' OR o.pickup_date = ?)
        AND (? = '' OR o.order_number LIKE ? ESCAPE '\\' OR u.name LIKE ? ESCAPE '\\' OR u.email LIKE ? ESCAPE '\\')
      ORDER BY o.created_at DESC
      LIMIT 200`,
    status,
    status,
    payment,
    payment,
    date,
    date,
    q,
    likePattern(q),
    likePattern(q),
    likePattern(q),
  );
}

export type DashboardStats = {
  ordersToday: number;
  pending: number;
  preparing: number;
  ready: number;
  completed: number;
  revenueToday: number;
  activeCustomers: number;
  activeProducts: number;
};

function jakartaDayRangeISO(): { start: string; end: string } {
  const today = jakartaTodayISO();
  const start = new Date(`${today}T00:00:00+07:00`);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  return { start: start.toISOString(), end: end.toISOString() };
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const { start, end } = jakartaDayRangeISO();
  const count = async (sql: string, ...params: unknown[]) =>
    Number((await queryOne<{ count: number | string }>(sql, ...params))?.count ?? 0);

  return {
    ordersToday: await count("SELECT COUNT(*) AS count FROM orders WHERE created_at >= ? AND created_at < ?", start, end),
    pending: await count("SELECT COUNT(*) AS count FROM orders WHERE order_status = 'pending'"),
    preparing: await count("SELECT COUNT(*) AS count FROM orders WHERE order_status = 'preparing'"),
    ready: await count("SELECT COUNT(*) AS count FROM orders WHERE order_status = 'ready'"),
    completed: await count(
      "SELECT COUNT(*) AS count FROM orders WHERE order_status = 'completed' AND created_at >= ? AND created_at < ?",
      start,
      end,
    ),
    revenueToday: Number(
      (await queryOne<{ total: number | string }>(
        `SELECT COALESCE(SUM(pay.amount), 0) AS total
           FROM payments pay
           JOIN orders o ON o.id = pay.order_id
          WHERE pay.payment_status = 'paid' AND pay.paid_at >= ? AND pay.paid_at < ?`,
        start,
        end,
      ))?.total ?? 0,
    ),
    activeCustomers: await count("SELECT COUNT(*) AS count FROM users WHERE role = 'customer' AND status = 'active'"),
    activeProducts: await count("SELECT COUNT(*) AS count FROM products WHERE is_active = 1"),
  };
}

export async function getRecentOrders(limit = 8): Promise<Array<OrderWithPayment & { customer_name: string }>> {
  return await queryAll<OrderWithPayment & { customer_name: string }>(
    `SELECT o.*, pay.payment_status, pay.paid_at,
            (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS item_count,
            u.name AS customer_name
       FROM orders o
       JOIN payments pay ON pay.order_id = o.id
       JOIN users u ON u.id = o.user_id
      ORDER BY o.created_at DESC
      LIMIT ?`,
    limit,
  );
}

export type CustomerWithStats = UserRow & { order_count: number; paid_total: number; last_order_at: string | null };

export async function getCustomers(q = ""): Promise<CustomerWithStats[]> {
  const term = q.trim();
  return await queryAll<CustomerWithStats>(
    `SELECT u.id, u.name, u.email, u.phone, u.role, u.status, u.created_at,
            (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS order_count,
            (SELECT COALESCE(SUM(pay.amount), 0)
               FROM payments pay JOIN orders o2 ON o2.id = pay.order_id
              WHERE o2.user_id = u.id AND pay.payment_status = 'paid') AS paid_total,
            (SELECT MAX(o3.created_at) FROM orders o3 WHERE o3.user_id = u.id) AS last_order_at
       FROM users u
      WHERE u.role = 'customer'
        AND (? = '' OR u.name LIKE ? ESCAPE '\\' OR u.email LIKE ? ESCAPE '\\' OR u.phone LIKE ? ESCAPE '\\')
      ORDER BY u.created_at DESC`,
    term,
    likePattern(term),
    likePattern(term),
    likePattern(term),
  );
}

export async function getCustomerById(id: string): Promise<CustomerWithStats | undefined> {
  return await queryOne<CustomerWithStats>(
    `SELECT u.id, u.name, u.email, u.phone, u.role, u.status, u.created_at,
            (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS order_count,
            (SELECT COALESCE(SUM(pay.amount), 0)
               FROM payments pay JOIN orders o2 ON o2.id = pay.order_id
              WHERE o2.user_id = u.id AND pay.payment_status = 'paid') AS paid_total,
            (SELECT MAX(o3.created_at) FROM orders o3 WHERE o3.user_id = u.id) AS last_order_at
       FROM users u
      WHERE u.id = ? AND u.role = 'customer'`,
    id,
  );
}

export async function getAuditLogs(filters: {
  q?: string;
  action?: string;
  result?: string;
  from?: string;
  to?: string;
  limit?: number;
  offset?: number;
}): Promise<{ rows: AuditLogRow[]; total: number }> {
  const q = (filters.q ?? "").trim();
  const action = (filters.action ?? "").trim();
  const result = (filters.result ?? "").trim();
  const from = (filters.from ?? "").trim();
  const to = (filters.to ?? "").trim();
  const limit = Math.min(100, Math.max(10, filters.limit ?? 30));
  const offset = Math.max(0, filters.offset ?? 0);

  const where = `WHERE (? = '' OR l.action = ?)
      AND (? = '' OR l.result = ?)
      AND (? = '' OR l.actor_label LIKE ? ESCAPE '\\' OR l.target_id LIKE ? ESCAPE '\\')
      AND (? = '' OR l.created_at >= ?)
      AND (? = '' OR l.created_at <= ?)`;

  const params = [
    action, action,
    result, result,
    q, likePattern(q), likePattern(q),
    from, from ? new Date(`${from}T00:00:00+07:00`).toISOString() : "",
    to, to ? new Date(`${to}T23:59:59+07:00`).toISOString() : "",
  ];

  const totalRow = await queryOne<{ count: number | string }>(
    `SELECT COUNT(*) AS count FROM audit_logs l ${where}`,
    ...params,
  );
  const total = Number(totalRow?.count ?? 0);

  const rows = await queryAll<AuditLogRow>(
    `SELECT l.* FROM audit_logs l ${where} ORDER BY l.created_at DESC LIMIT ? OFFSET ?`,
    ...params,
    limit,
    offset,
  );

  return { rows, total };
}

export async function getAuditActions(): Promise<string[]> {
  const rows = await queryAll<{ action: string }>(
    "SELECT DISTINCT action FROM audit_logs ORDER BY action ASC",
  );
  return rows.map((row) => row.action);
}

export async function getBackupRecords(limit = 20): Promise<BackupRecord[]> {
  return await queryAll<BackupRecord>(
    "SELECT * FROM backup_records ORDER BY backup_time DESC LIMIT ?",
    limit,
  );
}

export type PickupSlotAvailability = {
  time: string;
  capacity: number;
  booked: number;
  remaining: number;
  isPast: boolean;
  isAvailable: boolean;
};

export async function getPickupSlotAvailability(date: string): Promise<PickupSlotAvailability[]> {
  const slots = await queryAll<{ time: string; capacity: number }>(
    "SELECT time, capacity FROM pickup_slots WHERE is_active = 1 ORDER BY sort_order ASC",
  );

  const result: PickupSlotAvailability[] = [];
  for (const slot of slots) {
    const bookedRow = await queryOne<{ count: number | string }>(
      `SELECT COUNT(*) AS count FROM orders
        WHERE pickup_date = ? AND pickup_time = ? AND order_status <> 'cancelled'`,
      date,
      slot.time,
    );
    const booked = Number(bookedRow?.count ?? 0);
    const past = isPickupInPast(date, slot.time);
    const remaining = Math.max(0, Number(slot.capacity) - booked);
    result.push({
      time: slot.time,
      capacity: Number(slot.capacity),
      booked,
      remaining,
      isPast: past,
      isAvailable: !past && remaining > 0,
    });
  }
  return result;
}

export async function getOrderCountForSlot(date: string, time: string): Promise<number> {
  const row = await queryOne<{ count: number | string }>(
    `SELECT COUNT(*) AS count FROM orders
      WHERE pickup_date = ? AND pickup_time = ? AND order_status <> 'cancelled'`,
    date,
    time,
  );
  return Number(row?.count ?? 0);
}

export async function getSlotCapacity(time: string): Promise<number | null> {
  const row = await queryOne<{ capacity: number }>(
    "SELECT capacity FROM pickup_slots WHERE time = ? AND is_active = 1",
    time,
  );
  return row ? Number(row.capacity) : null;
}

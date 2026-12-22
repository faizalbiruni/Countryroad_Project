/**
 * Skema database COUNTRY ROAD (Postgres / Neon).
 *
 * Semua akses data wajib melalui prepared statement (lihat lib/db.ts).
 * Kolom status dibatasi dengan CHECK constraint agar integritas data terjaga
 * walaupun ada bug pada lapisan aplikasi.
 */
export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  username      TEXT,
  email         TEXT NOT NULL UNIQUE,
  phone         TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  status        TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

CREATE TABLE IF NOT EXISTS sessions (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash  TEXT NOT NULL UNIQUE,
  csrf_token  TEXT NOT NULL,
  ip          TEXT,
  user_agent  TEXT,
  created_at  TEXT NOT NULL,
  expires_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS login_attempts (
  id           INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email        TEXT NOT NULL,
  ip           TEXT,
  success      INTEGER NOT NULL DEFAULT 0,
  attempted_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_login_attempts_email ON login_attempts(email, attempted_at);
CREATE INDEX IF NOT EXISTS idx_login_attempts_ip ON login_attempts(ip, attempted_at);

CREATE TABLE IF NOT EXISTS categories (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  slug        TEXT NOT NULL UNIQUE,
  description TEXT,
  icon        TEXT,
  is_active   INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
  id                  TEXT PRIMARY KEY,
  category_id         TEXT NOT NULL REFERENCES categories(id),
  name                TEXT NOT NULL,
  slug                TEXT NOT NULL UNIQUE,
  description         TEXT NOT NULL,
  base_price          INTEGER NOT NULL CHECK (base_price >= 0),
  image_url           TEXT,
  availability_status TEXT NOT NULL DEFAULT 'available'
                        CHECK (availability_status IN ('available', 'sold_out')),
  is_active           INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  is_featured         INTEGER NOT NULL DEFAULT 0 CHECK (is_featured IN (0, 1)),
  has_size            INTEGER NOT NULL DEFAULT 0 CHECK (has_size IN (0, 1)),
  has_temperature     INTEGER NOT NULL DEFAULT 0 CHECK (has_temperature IN (0, 1)),
  has_sugar           INTEGER NOT NULL DEFAULT 0 CHECK (has_sugar IN (0, 1)),
  created_at          TEXT NOT NULL,
  updated_at          TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active);

CREATE TABLE IF NOT EXISTS product_options (
  id           TEXT PRIMARY KEY,
  product_id   TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  option_type  TEXT NOT NULL CHECK (option_type IN ('size', 'temperature', 'sugar')),
  option_name  TEXT NOT NULL,
  price_delta  INTEGER NOT NULL DEFAULT 0,
  is_default   INTEGER NOT NULL DEFAULT 0 CHECK (is_default IN (0, 1)),
  is_active    INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  sort_order   INTEGER NOT NULL DEFAULT 0,
  UNIQUE (product_id, option_type, option_name)
);
CREATE INDEX IF NOT EXISTS idx_product_options_product ON product_options(product_id);

CREATE TABLE IF NOT EXISTS cart_items (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id  TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  size        TEXT,
  temperature TEXT,
  sugar       TEXT,
  quantity    INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 20),
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  UNIQUE (user_id, product_id, size, temperature, sugar)
);
CREATE INDEX IF NOT EXISTS idx_cart_user ON cart_items(user_id);

CREATE TABLE IF NOT EXISTS orders (
  id             TEXT PRIMARY KEY,
  order_number   TEXT NOT NULL UNIQUE,
  user_id        TEXT NOT NULL REFERENCES users(id),
  pickup_date    TEXT NOT NULL,
  pickup_time    TEXT NOT NULL,
  order_status   TEXT NOT NULL DEFAULT 'pending'
                   CHECK (order_status IN ('pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled')),
  subtotal       INTEGER NOT NULL CHECK (subtotal >= 0),
  total          INTEGER NOT NULL CHECK (total >= 0),
  customer_note  TEXT,
  contact_name   TEXT NOT NULL,
  contact_phone  TEXT NOT NULL,
  created_at     TEXT NOT NULL,
  updated_at     TEXT NOT NULL,
  cancelled_at   TEXT,
  cancel_reason  TEXT
);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(order_status);
CREATE INDEX IF NOT EXISTS idx_orders_pickup ON orders(pickup_date, pickup_time);

CREATE TABLE IF NOT EXISTS order_items (
  id               TEXT PRIMARY KEY,
  order_id         TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id       TEXT,
  product_name     TEXT NOT NULL,
  options_summary  TEXT NOT NULL DEFAULT '',
  unit_price       INTEGER NOT NULL CHECK (unit_price >= 0),
  quantity         INTEGER NOT NULL CHECK (quantity > 0),
  line_total       INTEGER NOT NULL CHECK (line_total >= 0)
);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);

CREATE TABLE IF NOT EXISTS payments (
  id             TEXT PRIMARY KEY,
  order_id       TEXT NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
  method         TEXT NOT NULL DEFAULT 'QRIS' CHECK (method = 'QRIS'),
  payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'paid')),
  amount         INTEGER NOT NULL CHECK (amount >= 0),
  paid_at        TEXT,
  recorded_by    TEXT REFERENCES users(id),
  created_at     TEXT NOT NULL,
  updated_at     TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS order_status_history (
  id               TEXT PRIMARY KEY,
  order_id         TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  from_status      TEXT,
  to_status        TEXT NOT NULL,
  changed_by       TEXT,
  changed_by_label TEXT,
  note             TEXT,
  created_at       TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_order_history_order ON order_status_history(order_id);

CREATE TABLE IF NOT EXISTS audit_logs (
  id            TEXT PRIMARY KEY,
  actor_user_id TEXT,
  actor_label   TEXT NOT NULL,
  action        TEXT NOT NULL,
  target_type   TEXT,
  target_id     TEXT,
  result        TEXT NOT NULL CHECK (result IN ('success', 'failure')),
  safe_metadata TEXT,
  ip            TEXT,
  created_at    TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_logs(action);

CREATE TABLE IF NOT EXISTS backup_records (
  id                 TEXT PRIMARY KEY,
  backup_time        TEXT NOT NULL,
  status             TEXT NOT NULL CHECK (status IN ('success', 'failed')),
  storage_reference  TEXT,
  size_bytes         INTEGER,
  initiated_by       TEXT,
  initiated_by_label TEXT,
  notes              TEXT,
  created_at         TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS pickup_slots (
  time       TEXT PRIMARY KEY,
  capacity   INTEGER NOT NULL DEFAULT 5 CHECK (capacity >= 0),
  is_active  INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  sort_order INTEGER NOT NULL DEFAULT 0
);
`;

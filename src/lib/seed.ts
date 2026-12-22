import { getDbPool } from "./db";
import { hashPassword } from "./password";
import { newId, slugify } from "./ids";

/**
 * Seed data demo (dummy). Semua harga, alamat, dan jam operasional adalah
 * contoh yang dapat diubah admin — bukan data bisnis nyata.
 */

const U = (id: string, w = 1000) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

type SeedOptionType = "size" | "temperature" | "sugar";

type SeedProduct = {
  name: string;
  category: string;
  description: string;
  price: number;
  image: string;
  featured?: boolean;
  soldOut?: boolean;
  options?: SeedOptionType[];
  largeDelta?: number;
};

const CATEGORIES = [
  { name: "Coffee", slug: "coffee", description: "Kopi seduh hangat dengan biji pilihan.", icon: "coffee", sort: 1 },
  { name: "Non-Coffee", slug: "non-coffee", description: "Minuman lembut tanpa kopi untuk variasi hari.", icon: "leaf", sort: 2 },
  { name: "Pastry", slug: "pastry", description: "Roti dan kue yang dipanggang setiap pagi.", icon: "croissant", sort: 3 },
  { name: "Snacks", slug: "snacks", description: "Camilan gurih untuk menemani perjalanan.", icon: "fries", sort: 4 },
];

const PRODUCTS: SeedProduct[] = [
  {
    name: "Espresso",
    category: "coffee",
    description: "Satu shot pekat dari biji arabika sangrai medium. Pahit yang jujur, dengan aroma karamel tipis.",
    price: 18000,
    image: U("photo-1510707577719-ae7c14805e3a"),
    featured: true,
    options: ["size", "temperature", "sugar"],
    largeDelta: 6000,
  },
  {
    name: "Americano",
    category: "coffee",
    description: "Espresso yang dilembutkan air panas atau es. Ringan, bersih, dan menemani percakapan panjang.",
    price: 20000,
    image: U("photo-1495474472287-4d71bcdd2085"),
    options: ["size", "temperature", "sugar"],
    largeDelta: 6000,
  },
  {
    name: "Café Latte",
    category: "coffee",
    description: "Espresso dengan susu steamed yang lembut dan lapisan foam halus. Salah satu favorit di gerai.",
    price: 28000,
    image: U("photo-1572442388796-11668a67e53d"),
    featured: true,
    options: ["size", "temperature", "sugar"],
    largeDelta: 6000,
  },
  {
    name: "Caramel Macchiato",
    category: "coffee",
    description: "Latte manis dengan saus karamel dan sentuhan vanila. Hangat, lembut, dan sedikit manja.",
    price: 32000,
    image: U("photo-1485808191679-5f86510681a2"),
    options: ["size", "temperature", "sugar"],
    largeDelta: 7000,
  },
  {
    name: "Cold Brew",
    category: "coffee",
    description: "Kopi yang diseduh dingin selama 16 jam. Kesegaran rendah asam dengan rasa cokelat yang dalam.",
    price: 30000,
    image: U("photo-1517701604599-bb29b565090c"),
    options: ["size", "sugar"],
    largeDelta: 6000,
  },
  {
    name: "Kopi Susu Gula Aren",
    category: "coffee",
    description: "Kopi susu dengan gula aren cair. Manis yang membumi, disajikan dingin dengan es batu.",
    price: 26000,
    image: U("photo-1461023058943-07fcbe16d735"),
    featured: true,
    options: ["size", "temperature", "sugar"],
    largeDelta: 6000,
  },
  {
    name: "Kopi Susu Country",
    category: "coffee",
    description: "Signature COUNTRY ROAD: espresso dengan susu segar dan es batu. Rasa kopi yang tegas berpadu kelembutan susu.",
    price: 28000,
    image: "/uploads/kopi-susu-country.jpg",
    options: ["size", "temperature", "sugar"],
    largeDelta: 6000,
  },
  {
    name: "Matcha Latte",
    category: "non-coffee",
    description: "Matcha Jepang dengan susu segar. Rasa teh hijau yang tenang dan tidak berlebihan.",
    price: 30000,
    image: U("photo-1515823064-d6e0c04616a7"),
    featured: true,
    options: ["size", "temperature", "sugar"],
    largeDelta: 5000,
  },
  {
    name: "Chocolate",
    category: "non-coffee",
    description: "Cokelat pekat yang dipadukan susu hangat. Menenangkan di sore yang sejuk.",
    price: 28000,
    image: U("photo-1542990253-a781e04c0082"),
    options: ["size", "temperature", "sugar"],
    largeDelta: 5000,
  },
  {
    name: "Lemon Tea",
    category: "non-coffee",
    description: "Teh hitam dengan perasan lemon segar dan es. Ringan dan menyegarkan.",
    price: 22000,
    image: U("photo-1556679343-c7306c1976bc"),
    options: ["size", "sugar"],
    largeDelta: 4000,
  },
  {
    name: "Air Mineral",
    category: "non-coffee",
    description: "Air mineral kemasan botol yang disajikan dingin. Praktis dan menyegarkan untuk menemani pesanan Anda.",
    price: 5000,
    image: "/uploads/air-mineral-2.jpg",
  },
  {
    name: "Butter Croissant",
    category: "pastry",
    description: "Croissant berlapis dengan mentega berkualitas, dipanggang hingga renyah keemasan.",
    price: 25000,
    image: U("photo-1555507036-ab1f4038808a"),
    featured: true,
  },
  {
    name: "Cinnamon Roll",
    category: "pastry",
    description: "Roti gulung kayu manis dengan glasir tipis. Hangat, lembut, dan wangi rempah.",
    price: 27000,
    image: U("photo-1509365465985-25d11c17e812"),
  },
  {
    name: "Banana Bread",
    category: "pastry",
    description: "Roti pisang lembut dengan kacang panggang. Manis alami, cocok dengan kopi hitam.",
    price: 24000,
    image: U("photo-1509440159596-0249088772ff"),
  },
  {
    name: "French Fries",
    category: "snacks",
    description: "Kentang goreng renyah dengan taburan garam laut, disajikan hangat.",
    price: 22000,
    image: U("photo-1573080496219-bb080dd4f877"),
  },
  {
    name: "Mix Platter",
    category: "snacks",
    description: "Satu piring berisi kentang goreng, ayam goreng crispy, onion rings, dan tiga pilihan saus. Cocok untuk dinikmati bersama teman.",
    price: 35000,
    image: "/uploads/mix-platter.jpg",
  },
];

const DEFAULT_OPTIONS: Record<SeedOptionType, Array<{ name: string; delta: number; isDefault: boolean }>> = {
  size: [
    { name: "Regular", delta: 0, isDefault: true },
    { name: "Large", delta: 0, isDefault: false },
  ],
  temperature: [
    { name: "Hot", delta: 0, isDefault: true },
    { name: "Iced", delta: 0, isDefault: false },
  ],
  sugar: [
    { name: "Normal", delta: 0, isDefault: true },
    { name: "Less Sugar", delta: 0, isDefault: false },
    { name: "No Sugar", delta: 0, isDefault: false },
  ],
};

function isoDaysFromNow(days: number, hour = 10, minute = 0): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  d.setUTCHours(hour - 7, minute, 0, 0);
  return d.toISOString();
}

function jakartaDate(daysFromNow = 0): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + daysFromNow);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

const ORDER_SEED = [
  {
    numberSuffix: "A1B2",
    status: "pending",
    pickupDay: 0,
    pickupTime: "15:00",
    items: [
      { name: "Café Latte", options: "Large · Iced · Normal", unit: 34000, qty: 2 },
      { name: "Butter Croissant", options: "", unit: 25000, qty: 1 },
    ],
    paid: false,
    note: "Tolong espresso-nya tidak terlalu pahit.",
    createdDays: 0,
    createdHour: 9,
  },
  {
    numberSuffix: "C3D4",
    status: "preparing",
    pickupDay: 1,
    pickupTime: "11:00",
    items: [
      { name: "Matcha Latte", options: "Regular · Iced · Less Sugar", unit: 30000, qty: 1 },
      { name: "French Fries", options: "", unit: 22000, qty: 1 },
    ],
    paid: false,
    note: "",
    createdDays: 0,
    createdHour: 8,
  },
  {
    numberSuffix: "E5F6",
    status: "ready",
    pickupDay: 0,
    pickupTime: "13:00",
    items: [
      { name: "Americano", options: "Regular · Hot · No Sugar", unit: 20000, qty: 1 },
      { name: "Cinnamon Roll", options: "", unit: 27000, qty: 1 },
    ],
    paid: true,
    note: "",
    createdDays: -1,
    createdHour: 16,
  },
  {
    numberSuffix: "G7H8",
    status: "completed",
    pickupDay: -1,
    pickupTime: "14:00",
    items: [
      { name: "Cold Brew", options: "Large", unit: 36000, qty: 1 },
      { name: "Butter Croissant", options: "", unit: 25000, qty: 1 },
    ],
    paid: true,
    note: "",
    createdDays: -2,
    createdHour: 11,
  },
];

export async function seedDatabase(): Promise<void> {
  const pool = getDbPool();
  const q = (sql: string) => {
    let i = 0;
    const pg = sql.replace(/\?/g, () => `$${++i}`);
    return {
      get: async (...params: unknown[]) => (await pool.query(pg, params)).rows[0],
      run: async (...params: unknown[]) => { await pool.query(pg, params); },
      all: async (...params: unknown[]) => (await pool.query(pg, params)).rows,
    };
  };
  const db = { prepare: (sql: string) => q(sql) };
  const existing = (await db.prepare("SELECT COUNT(*) AS count FROM users").get()) as { count: number | string };
  if (Number(existing.count) > 0) return;

  const now = new Date().toISOString();
  const adminId = newId();
  const customerId = newId();

  const insertUser = db.prepare(
    `INSERT INTO users (id, name, username, email, phone, password_hash, role, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)`,
  );

  await insertUser.run(
    adminId,
    "Admin Country Road",
    "adminlog123",
    "admin@countryroad.demo",
    "0812-0000-0001",
    hashPassword("login123"),
    "admin",
    isoDaysFromNow(-30, 9),
    now,
  );
  await insertUser.run(
    customerId,
    "Budi Santoso",
    null,
    "customer@countryroad.demo",
    "0812-3456-7890",
    hashPassword("Customer#12345"),
    "customer",
    isoDaysFromNow(-14, 10),
    now,
  );

  const insertCategory = db.prepare(
    `INSERT INTO categories (id, name, slug, description, icon, is_active, sort_order, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?)`,
  );
  const categoryIds = new Map<string, string>();
  for (const category of CATEGORIES) {
    const id = newId();
    categoryIds.set(category.slug, id);
    await insertCategory.run(id, category.name, category.slug, category.description, category.icon, category.sort, now, now);
  }

  const insertProduct = db.prepare(
    `INSERT INTO products
      (id, category_id, name, slug, description, base_price, image_url, availability_status,
       is_active, is_featured, has_size, has_temperature, has_sugar, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?)`,
  );
  const insertOption = db.prepare(
    `INSERT INTO product_options (id, product_id, option_type, option_name, price_delta, is_default, is_active, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?)`,
  );

  const productIds = new Map<string, string>();
  for (const product of PRODUCTS) {
    const id = newId();
    productIds.set(product.name, id);
    const options = product.options ?? [];
    await insertProduct.run(
      id,
      categoryIds.get(product.category)!,
      product.name,
      slugify(product.name),
      product.description,
      product.price,
      product.image,
      product.soldOut ? "sold_out" : "available",
      product.featured ? 1 : 0,
      options.includes("size") ? 1 : 0,
      options.includes("temperature") ? 1 : 0,
      options.includes("sugar") ? 1 : 0,
      now,
      now,
    );

    for (const optionType of options) {
      const rows = DEFAULT_OPTIONS[optionType];
      for (let index = 0; index < rows.length; index++) {
        const row = rows[index];
        let delta = row.delta;
        if (optionType === "size" && row.name === "Large") {
          delta = product.largeDelta ?? 5000;
        }
        await insertOption.run(newId(), id, optionType, row.name, delta, row.isDefault ? 1 : 0, index);
      }
    }
  }

  const slots = ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"];
  const insertSlot = db.prepare(
    "INSERT INTO pickup_slots (time, capacity, is_active, sort_order) VALUES (?, 5, 1, ?)",
  );
  for (let index = 0; index < slots.length; index++) {
    await insertSlot.run(slots[index], index);
  }

  const insertOrder = db.prepare(
    `INSERT INTO orders
      (id, order_number, user_id, pickup_date, pickup_time, order_status, subtotal, total,
       customer_note, contact_name, contact_phone, created_at, updated_at, cancelled_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
  );
  const insertOrderItem = db.prepare(
    `INSERT INTO order_items (id, order_id, product_id, product_name, options_summary, unit_price, quantity, line_total)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  const insertPayment = db.prepare(
    `INSERT INTO payments (id, order_id, method, payment_status, amount, paid_at, recorded_by, created_at, updated_at)
     VALUES (?, ?, 'QRIS', ?, ?, ?, ?, ?, ?)`,
  );
  const insertHistory = db.prepare(
    `INSERT INTO order_status_history (id, order_id, from_status, to_status, changed_by, changed_by_label, note, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  const insertAudit = db.prepare(
    `INSERT INTO audit_logs (id, actor_user_id, actor_label, action, target_type, target_id, result, safe_metadata, ip, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );

  for (let index = 0; index < ORDER_SEED.length; index++) {
    const seed = ORDER_SEED[index];
    const orderId = newId();
    const orderNumber = `CR-DEMO-${seed.numberSuffix}`;
    const subtotal = seed.items.reduce((sum, item) => sum + item.unit * item.qty, 0);
    const createdAt = isoDaysFromNow(seed.createdDays, seed.createdHour, 15);
    await insertOrder.run(
      orderId,
      orderNumber,
      customerId,
      jakartaDate(seed.pickupDay),
      seed.pickupTime,
      seed.status,
      subtotal,
      subtotal,
      seed.note,
      "Budi Santoso",
      "0812-3456-7890",
      createdAt,
      createdAt,
    );

    for (const item of seed.items) {
      await insertOrderItem.run(
        newId(),
        orderId,
        productIds.get(item.name) ?? null,
        item.name,
        item.options,
        item.unit,
        item.qty,
        item.unit * item.qty,
      );
    }

    await insertPayment.run(
      newId(),
      orderId,
      seed.paid ? "paid" : "unpaid",
      subtotal,
      seed.paid ? isoDaysFromNow(seed.createdDays, seed.createdHour + 2, 0) : null,
      seed.paid ? adminId : null,
      createdAt,
      createdAt,
    );

    const historySteps: Array<[string | null, string]> = [["pending", "confirmed"], ["confirmed", "preparing"]];
    if (seed.status === "pending") {
      await insertHistory.run(newId(), orderId, null, "pending", customerId, "Budi Santoso", "Pesanan dibuat.", createdAt);
    } else {
      await insertHistory.run(newId(), orderId, null, "pending", customerId, "Budi Santoso", "Pesanan dibuat.", createdAt);
      await insertHistory.run(newId(), orderId, "pending", "confirmed", adminId, "Admin Country Road", "Pesanan dikonfirmasi.", createdAt);
      if (seed.status !== "confirmed") {
        await insertHistory.run(newId(), orderId, "confirmed", "preparing", adminId, "Admin Country Road", "Pesanan mulai disiapkan.", createdAt);
      }
      if (seed.status === "ready" || seed.status === "completed") {
        await insertHistory.run(newId(), orderId, "preparing", "ready", adminId, "Admin Country Road", "Pesanan siap diambil.", createdAt);
      }
      if (seed.status === "completed") {
        await insertHistory.run(newId(), orderId, "ready", "completed", adminId, "Admin Country Road", "Pesanan diambil pelanggan.", createdAt);
      }
    }

    await insertAudit.run(
      newId(),
      adminId,
      "Admin Country Road",
      "order_status_updated",
      "order",
      orderNumber,
      "success",
      JSON.stringify({ to: seed.status }),
      "127.0.0.1",
      createdAt,
    );

    if (seed.paid) {
      await insertAudit.run(
        newId(),
        adminId,
        "Admin Country Road",
        "payment_recorded",
        "order",
        orderNumber,
        "success",
        JSON.stringify({ payment_status: "paid" }),
        "127.0.0.1",
        createdAt,
      );
    }

    void historySteps;
    void index;
    }

  // Contoh log audit keamanan
  await insertAudit.run(
    newId(),
    adminId,
    "Admin Country Road",
    "login_success",
    "session",
    null,
    "success",
    JSON.stringify({ role: "admin" }),
    "127.0.0.1",
    isoDaysFromNow(-1, 8, 0),
  );
  await insertAudit.run(
    newId(),
    null,
    "Tidak dikenal",
    "login_failure",
    "session",
    null,
    "failure",
    JSON.stringify({ reason: "invalid_credentials" }),
    "127.0.0.1",
    isoDaysFromNow(-1, 7, 45),
  );
  await insertAudit.run(
    newId(),
    adminId,
    "Admin Country Road",
    "product_updated",
    "product",
    "Café Latte",
    "success",
    JSON.stringify({ fields: ["base_price"] }),
    "127.0.0.1",
    isoDaysFromNow(-2, 10, 0),
  );

  const insertBackup = db.prepare(
    `INSERT INTO backup_records (id, backup_time, status, storage_reference, size_bytes, initiated_by, initiated_by_label, notes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  await insertBackup.run(
    newId(),
    isoDaysFromNow(-1, 2, 0),
    "success",
    "data/backups/countryroad-demo-backup.db",
    245760,
    adminId,
    "Admin Country Road",
    "Backup harian otomatis (simulasi demo).",
    isoDaysFromNow(-1, 2, 0),
  );
  await insertBackup.run(
    newId(),
    isoDaysFromNow(-2, 2, 0),
    "success",
    "data/backups/countryroad-demo-backup-2.db",
    233472,
    adminId,
    "Admin Country Road",
    "Backup harian otomatis (simulasi demo).",
    isoDaysFromNow(-2, 2, 0),
  );
}

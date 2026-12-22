import { z } from "zod";

const email = z
  .string({ required_error: "Email wajib diisi." })
  .trim()
  .min(3, "Email wajib diisi.")
  .max(120, "Email terlalu panjang.")
  .email("Format email tidak valid.");

const phone = z
  .string({ required_error: "Nomor WhatsApp wajib diisi." })
  .trim()
  .min(8, "Nomor WhatsApp minimal 8 karakter.")
  .max(20, "Nomor WhatsApp terlalu panjang.")
  .regex(/^[+]?[0-9][0-9\s().-]{7,19}$/, "Format nomor WhatsApp tidak valid.");

const name = z
  .string({ required_error: "Nama wajib diisi." })
  .trim()
  .min(2, "Nama minimal 2 karakter.")
  .max(80, "Nama maksimal 80 karakter.");

const strongPassword = z
  .string({ required_error: "Password wajib diisi." })
  .min(8, "Password minimal 8 karakter.")
  .max(72, "Password maksimal 72 karakter.")
  .regex(/[A-Za-z]/, "Password harus mengandung huruf.")
  .regex(/[0-9]/, "Password harus mengandung angka.");

export const registerSchema = z
  .object({
    name,
    email,
    phone,
    password: strongPassword,
    confirmPassword: z.string({ required_error: "Konfirmasi password wajib diisi." }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi password tidak cocok.",
    path: ["confirmPassword"],
  });

const loginIdentifier = z
  .string({ required_error: "Email atau username wajib diisi." })
  .trim()
  .min(3, "Email atau username minimal 3 karakter.")
  .max(120, "Email atau username terlalu panjang.")
  .regex(/^[A-Za-z0-9._@+-]+$/, "Format email atau username tidak valid.");

export const loginSchema = z.object({
  email: loginIdentifier,
  password: z.string({ required_error: "Password wajib diisi." }).min(1, "Password wajib diisi.").max(200),
});

export const profileSchema = z.object({
  name,
  phone,
});

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Password saat ini wajib diisi."),
    newPassword: strongPassword,
    confirmNewPassword: z.string().min(1, "Konfirmasi password baru wajib diisi."),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: "Konfirmasi password baru tidak cocok.",
    path: ["confirmNewPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "Password baru harus berbeda dari password saat ini.",
    path: ["newPassword"],
  });

const optionValue = z
  .string()
  .trim()
  .max(40, "Pilihan varian terlalu panjang.")
  .optional()
  .nullable();

export const cartAddSchema = z.object({
  productId: z.string().min(1, "Produk tidak valid."),
  size: optionValue,
  temperature: optionValue,
  sugar: optionValue,
  quantity: z.coerce
    .number()
    .int("Jumlah harus bilangan bulat.")
    .min(1, "Jumlah minimal 1.")
    .max(20, "Jumlah maksimal 20."),
});

export const cartUpdateSchema = z.object({
  itemId: z.string().min(1, "Item tidak valid."),
  quantity: z.coerce
    .number()
    .int("Jumlah harus bilangan bulat.")
    .min(1, "Jumlah minimal 1.")
    .max(20, "Jumlah maksimal 20."),
});

export const cartRemoveSchema = z.object({
  itemId: z.string().min(1, "Item tidak valid."),
});

export const orderCreateSchema = z.object({
  pickupDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal pengambilan tidak valid."),
  pickupTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Jam pengambilan tidak valid."),
  contactName: name,
  contactPhone: phone,
  customerNote: z.string().trim().max(300, "Catatan maksimal 300 karakter.").optional().default(""),
});

const imageUrl = z
  .string()
  .trim()
  .max(500, "URL gambar terlalu panjang.")
  .refine(
    (value) => value === "" || value.startsWith("https://") || value.startsWith("/uploads/"),
    "Gambar harus URL HTTPS atau hasil unggahan.",
  )
  .optional()
  .default("");

export const productInputSchema = z.object({
  name: z.string().trim().min(2, "Nama produk minimal 2 karakter.").max(90, "Nama produk terlalu panjang."),
  categoryId: z.string().min(1, "Kategori wajib dipilih."),
  description: z
    .string()
    .trim()
    .min(10, "Deskripsi minimal 10 karakter.")
    .max(600, "Deskripsi maksimal 600 karakter."),
  basePrice: z.coerce
    .number()
    .int("Harga harus bilangan bulat.")
    .min(1000, "Harga minimal Rp1.000.")
    .max(1_000_000, "Harga maksimal Rp1.000.000."),
  imageUrl,
  availabilityStatus: z.enum(["available", "sold_out"]).default("available"),
  isActive: z.coerce.boolean().default(true),
  isFeatured: z.coerce.boolean().default(false),
  hasSize: z.coerce.boolean().default(false),
  hasTemperature: z.coerce.boolean().default(false),
  hasSugar: z.coerce.boolean().default(false),
  largePriceDelta: z.coerce
    .number()
    .int("Tambahan harga harus bilangan bulat.")
    .min(0, "Tambahan harga tidak boleh negatif.")
    .max(50_000, "Tambahan harga maksimal Rp50.000.")
    .default(0),
});

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2, "Nama kategori minimal 2 karakter.").max(40, "Nama kategori terlalu panjang."),
  description: z.string().trim().max(180, "Deskripsi maksimal 180 karakter.").optional().default(""),
  icon: z.string().trim().max(30).optional().default("coffee"),
  isActive: z.coerce.boolean().default(true),
});

export const categoryUpdateSchema = categoryInputSchema.partial().extend({
  id: z.string().min(1),
});

export const orderUpdateSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("status"),
    status: z.enum(["confirmed", "preparing", "ready", "completed", "cancelled"]),
    note: z.string().trim().max(200).optional().default(""),
  }),
  z.object({
    action: z.literal("payment"),
    paymentStatus: z.literal("paid"),
    note: z.string().trim().max(200).optional().default(""),
  }),
]);

export const backupRequestSchema = z.object({
  note: z.string().trim().max(200).optional().default(""),
});

import { execute } from "./db";
import { newId } from "./ids";

type AuditInput = {
  actorId?: string | null;
  actorLabel: string;
  action: string;
  targetType?: string | null;
  targetId?: string | null;
  result?: "success" | "failure";
  metadata?: Record<string, unknown> | null;
  ip?: string | null;
};

const SENSITIVE_KEY_PATTERN = /(password|passwd|token|secret|hash|authorization|cookie|session)/i;

/**
 * Audit log bersifat read-only dari UI dan tidak pernah menyimpan
 * password, token, session ID, maupun secret.
 */
export async function writeAudit(input: AuditInput): Promise<void> {
  let safeMetadata: string | null = null;

  if (input.metadata) {
    try {
      safeMetadata = JSON.stringify(sanitize(input.metadata, 0));
    } catch {
      safeMetadata = null;
    }
  }

  await execute(
    `INSERT INTO audit_logs
      (id, actor_user_id, actor_label, action, target_type, target_id, result, safe_metadata, ip, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    newId(),
    input.actorId ?? null,
    input.actorLabel.slice(0, 120),
    input.action,
    input.targetType ?? null,
    input.targetId ? String(input.targetId).slice(0, 120) : null,
    input.result ?? "success",
    safeMetadata,
    input.ip ?? null,
    new Date().toISOString(),
  );
}

function sanitize(value: unknown, depth: number): unknown {
  if (depth > 3) return "[dibatasi]";
  if (value === null || typeof value === "number" || typeof value === "boolean") {
    return value;
  }
  if (typeof value === "string") {
    return value.length > 300 ? `${value.slice(0, 300)}…` : value;
  }
  if (Array.isArray(value)) {
    return value.slice(0, 10).map((item) => sanitize(item, depth + 1));
  }
  if (typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) continue;
      result[key] = sanitize(item, depth + 1);
    }
    return result;
  }
  return String(value);
}

export function maskEmail(email: string): string {
  const [name, domain] = email.split("@");
  if (!name) return "***";
  const visible = name.slice(0, 2);
  if (!domain) {
    return `${visible}${"*".repeat(Math.max(2, name.length - visible.length))}`;
  }
  return `${visible}${"*".repeat(Math.max(2, name.length - 2))}@${domain}`;
}

export const AUDIT_ACTION_LABELS: Record<string, string> = {
  login_success: "Login berhasil",
  login_failure: "Login gagal",
  logout: "Logout",
  register: "Registrasi akun",
  profile_updated: "Profil diperbarui",
  password_changed: "Password diubah",
  product_created: "Produk ditambahkan",
  product_updated: "Produk diperbarui",
  category_created: "Kategori ditambahkan",
  category_updated: "Kategori diperbarui",
  order_created: "Pesanan dibuat",
  order_status_updated: "Status pesanan diubah",
  payment_recorded: "Pembayaran dicatat",
  order_cancelled: "Pesanan dibatalkan",
  backup_created: "Backup dijalankan",
  backup_failed: "Backup gagal",
  upload_rejected: "Upload ditolak",
  csrf_failed: "Validasi CSRF gagal",
  rate_limited: "Percobaan dibatasi",
};

export function auditActionLabel(action: string): string {
  return AUDIT_ACTION_LABELS[action] ?? action;
}

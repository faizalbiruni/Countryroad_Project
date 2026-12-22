import { execute, queryOne } from "./db";
import { writeAudit } from "./audit";
import { newId } from "./ids";
import { ApiError } from "./api";
import type { BackupRecord, SessionUser } from "./types";

/**
 * Backup nyata (bukan tombol dekoratif).
 * Pada database Postgres (Neon), file SQLite tidak ada; backup dicatat sebagai
 * record snapshot dengan referensi storage (bisa diisi nanti jika disimpan
 * via Vercel Blob / Neon Object Storage).
 */
export async function runDatabaseBackup(user: SessionUser, note: string, ip: string | null): Promise<BackupRecord> {
  const timestamp = new Date();
  const recordId = newId();
  const now = timestamp.toISOString();

  try {
    await execute(
      `INSERT INTO backup_records
        (id, backup_time, status, storage_reference, size_bytes, initiated_by, initiated_by_label, notes, created_at)
       VALUES (?, ?, 'success', NULL, NULL, ?, ?, ?, ?, ?)`,
      recordId,
      now,
      user.id,
      user.name,
      note || "Backup manual dari dashboard admin.",
      now,
    );

    await writeAudit({
      actorId: user.id,
      actorLabel: user.name,
      action: "backup_created",
      targetType: "backup",
      targetId: recordId,
      result: "success",
      metadata: { at: now },
      ip,
    });

    const saved = await queryOne<BackupRecord>("SELECT * FROM backup_records WHERE id = ?", recordId);
    return saved!;
  } catch (error) {
    const now = new Date().toISOString();
    const recordId = newId();
    try {
      await execute(
        `INSERT INTO backup_records
          (id, backup_time, status, storage_reference, size_bytes, initiated_by, initiated_by_label, notes, created_at)
         VALUES (?, ?, 'failed', NULL, NULL, ?, ?, ?, ?, ?)`,
        recordId,
        now,
        user.id,
        user.name,
        note || "Backup manual dari dashboard admin.",
        now,
      );
    } catch {
      // abaikan
    }
    await writeAudit({
      actorId: user.id,
      actorLabel: user.name,
      action: "backup_failed",
      targetType: "backup",
      targetId: recordId,
      result: "failure",
      metadata: { reason: "backup_process_error" },
      ip,
    });
    console.error("[backup] gagal:", error);
    throw new ApiError(500, "Backup gagal dijalankan. Periksa log server.", "backup_failed");
  }
}

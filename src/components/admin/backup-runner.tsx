"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DatabaseBackup, ShieldAlert } from "lucide-react";
import { apiRequest } from "@/lib/client-api";
import { formatDateTime } from "@/lib/format";
import { Alert, FormError } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/field";
import { ConfirmDialog } from "@/components/ui/modal";

export function BackupRunner({ lastBackupTime }: { lastBackupTime: string | null }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ message: string; time: string } | null>(null);

  async function runBackup() {
    setLoading(true);
    setError("");
    const response = await apiRequest<{ message: string; record: { backup_time: string } }>(
      "/api/admin/backup",
      { method: "POST", body: { note: note.trim() } },
    );
    setLoading(false);

    if (!response.ok) {
      setError(response.error);
      return;
    }

    setOpen(false);
    setNote("");
    setResult({
      message: response.data.message ?? "Backup berhasil dijalankan.",
      time: response.data.record?.backup_time ?? new Date().toISOString(),
    });
    router.refresh();
  }

  return (
    <div className="rounded-2xl border border-border bg-paper p-5">
      <div className="flex items-center gap-2">
        <DatabaseBackup className="h-4.5 w-4.5 text-coffee" aria-hidden="true" />
        <h2 className="text-lg">Jalankan Backup Manual</h2>
      </div>
      <p className="mt-1 text-[0.8rem] leading-relaxed text-coffee">
        Backup membuat salinan file SQLite ke <code className="rounded bg-cream px-1 py-0.5 text-[0.72rem]">data/backups/</code>{" "}
        setelah checkpoint WAL. Dibatasi maksimal 3 kali per jam per akun admin.
      </p>
      <p className="mt-2 text-[0.72rem] text-coffee">
        Backup terakhir: {lastBackupTime ? `${formatDateTime(lastBackupTime)} WIB` : "belum ada"}.
      </p>

      {error && <FormError message={error} className="mt-3" />}
      {result && (
        <Alert variant="success" title={result.message} className="mt-3">
          Dibuat {formatDateTime(result.time)} WIB. Unduhan langsung tidak disediakan demi keamanan;
          file tersimpan di server.
        </Alert>
      )}

      <div className="mt-4">
        <TextInput
          label="Catatan backup (opsional)"
          name="backupNote"
          placeholder="Contoh: sebelum pembaruan menu bulanan"
          maxLength={200}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </div>

      <Button
        className="mt-4 w-full"
        onClick={() => {
          setError("");
          setOpen(true);
        }}
        icon={<DatabaseBackup className="h-4 w-4" aria-hidden="true" />}
      >
        Buat Backup Sekarang
      </Button>

      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={runBackup}
        title="Jalankan backup database?"
        description="Proses ini menyalin seluruh database ke folder backup di server dan dicatat pada audit log."
        confirmLabel="Ya, jalankan backup"
        loading={loading}
      >
        <p className="flex items-start gap-2 text-[0.8rem] leading-relaxed text-coffee">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Backup berisi data pribadi pelanggan. Jangan menyalin file backup ke tempat publik atau
          membagikannya lewat kanal tidak aman.
        </p>
      </ConfirmDialog>
    </div>
  );
}

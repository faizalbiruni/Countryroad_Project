import type { Metadata } from "next";
import {
  CheckCircle2,
  Database,
  FolderLock,
  HardDriveDownload,
  RotateCcw,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { getBackupRecords } from "@/lib/queries";
import { formatDateTime } from "@/lib/format";
import { AdminPageHeader } from "@/components/admin/page-header";
import { BackupRunner } from "@/components/admin/backup-runner";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Backup & Recovery" };

function formatBytes(bytes: number | null): string {
  if (!bytes || bytes <= 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default async function AdminBackupPage() {
  const records = await getBackupRecords(20);
  const lastSuccessful = records.find((record) => record.status === "success");

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Keamanan data"
        title="Backup & Recovery"
        description="Jalankan backup nyata dan pelajari prosedur pemulihan database. Backup tidak dapat diunduh dari browser."
        actions={
          <Badge tone={lastSuccessful ? "success" : "warning"}>
            {lastSuccessful ? "Ada backup berhasil" : "Belum ada backup"}
          </Badge>
        }
      />

      <div className="grid gap-5 xl:grid-cols-12 xl:items-start">
        <div className="space-y-5 xl:col-span-7">
          <BackupRunner lastBackupTime={lastSuccessful?.backup_time ?? null} />

          <section className="overflow-hidden rounded-2xl border border-border bg-paper">
            <div className="flex items-center justify-between gap-2 border-b border-border px-5 py-4">
              <div className="flex items-center gap-2">
                <Database className="h-4.5 w-4.5 text-coffee" aria-hidden="true" />
                <h2 className="text-lg">Riwayat Backup</h2>
              </div>
              <span className="text-[0.72rem] text-coffee">20 catatan terakhir</span>
            </div>

            {records.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-coffee">Belum ada catatan backup.</p>
            ) : (
              <div className="table-scroll">
                <table className="w-full min-w-[620px] text-sm">
                  <thead className="bg-cream/50 text-left text-[0.66rem] uppercase tracking-wider text-coffee">
                    <tr>
                      <th scope="col" className="px-5 py-2.5 font-semibold">Waktu</th>
                      <th scope="col" className="px-3 py-2.5 font-semibold">Status</th>
                      <th scope="col" className="px-3 py-2.5 font-semibold">Ukuran</th>
                      <th scope="col" className="px-3 py-2.5 font-semibold">Oleh</th>
                      <th scope="col" className="px-5 py-2.5 font-semibold">Referensi / catatan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {records.map((record) => (
                      <tr key={record.id} className="align-top hover:bg-cream/25">
                        <td className="whitespace-nowrap px-5 py-3 text-[0.76rem] text-coffee">
                          {formatDateTime(record.backup_time)}
                        </td>
                        <td className="px-3 py-3">
                          <Badge tone={record.status === "success" ? "success" : "danger"}>
                            {record.status === "success" ? "Berhasil" : "Gagal"}
                          </Badge>
                        </td>
                        <td className="px-3 py-3 text-[0.76rem] tabular-nums">{formatBytes(record.size_bytes)}</td>
                        <td className="px-3 py-3 text-[0.76rem]">{record.initiated_by_label ?? "—"}</td>
                        <td className="px-5 py-3">
                          {record.storage_reference && (
                            <p className="break-all font-mono text-[0.68rem] text-espresso">
                              {record.storage_reference}
                            </p>
                          )}
                          <p className="mt-0.5 text-[0.7rem] text-coffee">{record.notes ?? "—"}</p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        <div className="space-y-5 xl:col-span-5">
          <section className="rounded-2xl border border-border bg-paper p-5">
            <div className="flex items-center gap-2">
              <FolderLock className="h-4.5 w-4.5 text-coffee" aria-hidden="true" />
              <h2 className="text-lg">Kebijakan Backup</h2>
            </div>
            <ul className="mt-3 space-y-2.5 text-[0.8rem] leading-relaxed text-coffee">
              <li className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                Backup berisi seluruh database: pengguna, menu, pesanan, pembayaran, dan audit log.
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                File disimpan di folder server terpisah dari file publik.
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                Setiap backup dicatat pada audit log beserta ukuran dan pelakunya.
              </li>
              <li className="flex gap-2">
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                Pada produksi, folder backup wajib memakai storage terlindungi dan terenkripsi.
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-border bg-paper p-5">
            <div className="flex items-center gap-2">
              <RotateCcw className="h-4.5 w-4.5 text-coffee" aria-hidden="true" />
              <h2 className="text-lg">Prosedur Restore</h2>
            </div>
            <p className="mt-1 text-[0.78rem] leading-relaxed text-coffee">
              Restore hanya dilakukan oleh operator server, bukan dari antarmuka web.
            </p>
            <ol className="mt-3 space-y-3 text-[0.78rem] leading-relaxed text-coffee">
              <li>
                <span className="font-semibold text-espresso">1. Hentikan aplikasi.</span> Pastikan
                tidak ada proses yang menulis ke database.
              </li>
              <li>
                <span className="font-semibold text-espresso">2. Simpan database saat ini.</span>{" "}
                Salin <code className="rounded bg-cream px-1">data/countryroad.db</code> ke lokasi aman
                sebelum menimpa.
              </li>
              <li>
                <span className="font-semibold text-espresso">3. Salin file backup.</span> Contoh:{" "}
                <code className="break-all rounded bg-cream px-1">
                  Copy-Item data/backups/nama-file.db data/countryroad.db
                </code>
              </li>
              <li>
                <span className="font-semibold text-espresso">4. Jalankan ulang aplikasi.</span>{" "}
                Periksa menu, pesanan, dan login admin.
              </li>
              <li>
                <span className="font-semibold text-espresso">5. Catat pemulihan.</span> Tambahkan
                catatan pada log operasional internal.
              </li>
            </ol>
          </section>

          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-[0.74rem] leading-relaxed text-amber-950">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Jangan commit file <code className="rounded bg-amber-100 px-1">.db</code> ke repositori.
              File backup dan database lokal sudah dikecualikan pada <code className="rounded bg-amber-100 px-1">.gitignore</code>.
            </span>
          </div>

          <p className="flex items-center gap-1.5 text-[0.7rem] text-coffee">
            <HardDriveDownload className="h-3.5 w-3.5" aria-hidden="true" />
            Unduhan file backup lewat browser sengaja tidak disediakan.
          </p>
        </div>
      </div>
    </div>
  );
}

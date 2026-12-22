import type { Metadata } from "next";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  ScrollText,
  ShieldCheck,
  X,
} from "lucide-react";
import { getAuditActions, getAuditLogs } from "@/lib/queries";
import { auditActionLabel } from "@/lib/audit";
import { formatDateTime } from "@/lib/format";
import { AdminPageHeader } from "@/components/admin/page-header";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Audit Log" };

type SearchParams = Promise<{
  q?: string;
  action?: string;
  result?: string;
  from?: string;
  to?: string;
  page?: string;
}>;

const PAGE_SIZE = 30;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function buildHref(filters: Record<string, string>, page: number): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value) search.set(key, value);
  }
  if (page > 1) search.set("page", String(page));
  const query = search.toString();
  return query ? `/admin/audit?${query}` : "/admin/audit";
}

function parseMetadata(raw: string | null): string {
  if (!raw) return "—";
  try {
    return JSON.stringify(JSON.parse(raw), null, 2);
  } catch {
    return raw;
  }
}

export default async function AdminAuditPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const actions = await getAuditActions();

  const filters = {
    q: (params.q ?? "").trim().slice(0, 80),
    action: params.action && actions.includes(params.action) ? params.action : "",
    result: params.result === "success" || params.result === "failure" ? params.result : "",
    from: params.from && DATE_PATTERN.test(params.from) ? params.from : "",
    to: params.to && DATE_PATTERN.test(params.to) ? params.to : "",
  };

  const requestedPage = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const limit = PAGE_SIZE;
  const offset = (page - 1) * limit;

  const { rows, total } = await getAuditLogs({ ...filters, limit, offset });
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const currentPage = Math.min(page, totalPages);
  const hasFilters = Boolean(filters.q || filters.action || filters.result || filters.from || filters.to);

  const activeFilters = Object.entries(filters)
    .filter(([, value]) => value)
    .map(([key, value]) => ({ key, value }));
  function withoutFilter(key: string): string {
    const next: Record<string, string> = { ...filters };
    delete next[key];
    return buildHref(next, 1);
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Keamanan"
        title="Audit Log"
        description="Catatan aktivitas penting sistem. Log bersifat read-only dan tidak pernah menyimpan password, token, atau secret."
        actions={<Badge tone="coffee">{total} catatan</Badge>}
      />

      <form action="/admin/audit" method="get" className="rounded-2xl border border-border bg-paper p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[170px] flex-1">
            <label htmlFor="audit-q" className="sr-only">Cari aktor atau target</label>
            <input
              id="audit-q"
              name="q"
              defaultValue={filters.q}
              placeholder="Aktor / target"
              className="h-10 w-full rounded-lg border border-border bg-cream/30 px-3 text-sm focus:border-coffee focus:outline-none focus:ring-2 focus:ring-coffee/15"
            />
          </div>
          <div className="min-w-[150px] flex-1 sm:flex-none sm:w-44">
            <label htmlFor="audit-action" className="sr-only">Jenis aksi</label>
            <select
              id="audit-action"
              name="action"
              defaultValue={filters.action}
              className="h-10 w-full rounded-lg border border-border bg-cream/30 px-2.5 text-sm focus:border-coffee focus:outline-none"
            >
              <option value="">Semua aksi</option>
              {actions.map((action) => (
                <option key={action} value={action}>{auditActionLabel(action)}</option>
              ))}
            </select>
          </div>
          <div className="min-w-[130px] flex-1 sm:flex-none sm:w-36">
            <label htmlFor="audit-result" className="sr-only">Hasil</label>
            <select
              id="audit-result"
              name="result"
              defaultValue={filters.result}
              className="h-10 w-full rounded-lg border border-border bg-cream/30 px-2.5 text-sm focus:border-coffee focus:outline-none"
            >
              <option value="">Semua hasil</option>
              <option value="success">Berhasil</option>
              <option value="failure">Gagal</option>
            </select>
          </div>
          <div className="flex min-w-[260px] flex-1 gap-2">
            <div className="min-w-0 flex-1">
              <label htmlFor="audit-from" className="sr-only">Dari tanggal</label>
              <input
                id="audit-from"
                type="date"
                name="from"
                defaultValue={filters.from}
                className="h-10 w-full rounded-lg border border-border bg-cream/30 px-2 text-[0.74rem] focus:border-coffee focus:outline-none"
              />
            </div>
            <div className="min-w-0 flex-1">
              <label htmlFor="audit-to" className="sr-only">Sampai tanggal</label>
              <input
                id="audit-to"
                type="date"
                name="to"
                defaultValue={filters.to}
                className="h-10 w-full rounded-lg border border-border bg-cream/30 px-2 text-[0.74rem] focus:border-coffee focus:outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-1.5 rounded-lg bg-espresso px-4 text-sm font-medium text-cream hover:bg-[#2c201a] sm:w-auto"
          >
            <Filter className="h-3.5 w-3.5" aria-hidden="true" /> Terapkan
          </button>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-2">
          {activeFilters.length > 0 ? (
            activeFilters.map((filter) => (
              <Link
                key={filter.key}
                href={withoutFilter(filter.key)}
                className="inline-flex items-center gap-1 rounded-full border border-border bg-cream/60 px-2.5 py-1 text-[0.68rem] font-medium text-coffee hover:border-coffee/50"
              >
                {filter.key === "from" ? "Dari" : filter.key === "to" ? "Sampai" : filter.key}: {filter.value}
                <X className="h-3 w-3" aria-hidden="true" />
              </Link>
            ))
          ) : (
            <p className="text-[0.72rem] text-coffee">Menampilkan semua aktivitas terbaru.</p>
          )}
          {hasFilters && (
            <Link href="/admin/audit" className="ml-auto text-[0.72rem] text-coffee hover:text-espresso">
              Reset semua filter
            </Link>
          )}
        </div>
      </form>

      {rows.length === 0 ? (
        <EmptyState
          icon={<ScrollText className="h-6 w-6" aria-hidden="true" />}
          title="Tidak ada catatan audit"
          description={hasFilters ? "Tidak ada aktivitas yang cocok dengan filter saat ini." : "Aktivitas akan dicatat otomatis saat pengguna berinteraksi dengan sistem."}
        />
      ) : (
        <div className="table-scroll overflow-hidden rounded-2xl border border-border bg-paper">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="bg-cream/60 text-left text-[0.66rem] uppercase tracking-wider text-coffee">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Waktu</th>
                <th scope="col" className="px-3 py-3 font-semibold">Aktor</th>
                <th scope="col" className="px-3 py-3 font-semibold">Aksi</th>
                <th scope="col" className="px-3 py-3 font-semibold">Target</th>
                <th scope="col" className="px-3 py-3 font-semibold">Hasil</th>
                <th scope="col" className="px-3 py-3 font-semibold">IP</th>
                <th scope="col" className="px-4 py-3 font-semibold">Metadata</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {rows.map((row) => (
                <tr key={row.id} className="align-top hover:bg-cream/25">
                  <td className="whitespace-nowrap px-4 py-3 text-[0.74rem] text-coffee">
                    {formatDateTime(row.created_at)}
                  </td>
                  <td className="px-3 py-3">
                    <p className="font-medium">{row.actor_label}</p>
                    <p className="text-[0.66rem] text-coffee/70">{row.actor_user_id ? "Akun terdaftar" : "Sistem / tamu"}</p>
                  </td>
                  <td className="px-3 py-3">
                    <p className="font-medium">{auditActionLabel(row.action)}</p>
                    <p className="text-[0.66rem] text-coffee/70">{row.action}</p>
                  </td>
                  <td className="px-3 py-3 text-[0.76rem] text-coffee">
                    {row.target_type && <span className="block text-[0.66rem] uppercase tracking-wider">{row.target_type}</span>}
                    {row.target_id ?? "—"}
                  </td>
                  <td className="px-3 py-3">
                    <Badge tone={row.result === "success" ? "success" : "danger"}>
                      {row.result === "success" ? "Berhasil" : "Gagal"}
                    </Badge>
                  </td>
                  <td className="px-3 py-3 text-[0.72rem] text-coffee">{row.ip ?? "—"}</td>
                  <td className="px-4 py-3">
                    {row.safe_metadata ? (
                      <details>
                        <summary className="cursor-pointer text-[0.72rem] font-medium text-coffee">Lihat data</summary>
                        <pre className="mt-1 max-w-xs overflow-x-auto rounded-lg bg-cream/60 p-2 text-[0.66rem] leading-relaxed text-espresso">
                          {parseMetadata(row.safe_metadata)}
                        </pre>
                      </details>
                    ) : (
                      <span className="text-[0.72rem] text-coffee/70">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
        <p className="text-[0.74rem] text-coffee">
          Menampilkan {rows.length} dari {total} catatan · halaman {currentPage} dari {totalPages}
        </p>
        <div className="flex items-center gap-2">
          <Link
            href={buildHref(filters, Math.max(1, currentPage - 1))}
            aria-disabled={currentPage <= 1}
            className={cn(
              "inline-flex h-9 items-center gap-1 rounded-full border border-border px-3 text-[0.76rem] font-medium",
              currentPage <= 1 ? "pointer-events-none opacity-40" : "hover:border-coffee/50",
            )}
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" /> Sebelumnya
          </Link>
          <Link
            href={buildHref(filters, Math.min(totalPages, currentPage + 1))}
            aria-disabled={currentPage >= totalPages}
            className={cn(
              "inline-flex h-9 items-center gap-1 rounded-full border border-border px-3 text-[0.76rem] font-medium",
              currentPage >= totalPages ? "pointer-events-none opacity-40" : "hover:border-coffee/50",
            )}
          >
            Berikutnya <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-border bg-cream/60 p-4 text-[0.74rem] leading-relaxed text-coffee">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          Audit log tidak dapat diubah dari antarmuka. Metadata disanitasi di server: kunci yang
          mengandung kata password, token, secret, hash, cookie, atau session tidak pernah disimpan.
        </span>
      </div>
    </div>
  );
}

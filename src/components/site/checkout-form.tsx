"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  QrCode,
  ShieldCheck,
  Store,
} from "lucide-react";
import type { CartSummary } from "@/lib/queries";
import { apiRequest } from "@/lib/client-api";
import { formatDateLong, formatIDR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Alert, FormError } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FieldShell, TextInput, TextareaField } from "@/components/ui/field";
import { ConfirmDialog } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/empty-state";

type Slot = {
  time: string;
  capacity: number;
  booked: number;
  remaining: number;
  isPast: boolean;
  isAvailable: boolean;
};

type DateOption = { iso: string; label: string; isToday: boolean };

export function CheckoutForm({
  cart,
  customer,
  dates,
  defaultDate,
}: {
  cart: CartSummary;
  customer: { name: string; email: string; phone: string };
  dates: DateOption[];
  defaultDate: string;
}) {
  const router = useRouter();
  const [pickupDate, setPickupDate] = useState(defaultDate);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(true);
  const [slotsError, setSlotsError] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [contactName, setContactName] = useState(customer.name);
  const [contactPhone, setContactPhone] = useState(customer.phone);
  const [note, setNote] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadSlots = useCallback(async (date: string) => {
    setSlotsLoading(true);
    setSlotsError("");
    const result = await apiRequest<{ slots: Slot[] }>(`/api/pickup-slots?date=${encodeURIComponent(date)}`);
    setSlotsLoading(false);
    if (!result.ok) {
      setSlots([]);
      setSlotsError(result.error);
      return;
    }
    setSlots(result.data.slots);
  }, []);

  useEffect(() => {
    setPickupTime("");
    void loadSlots(pickupDate);
  }, [pickupDate, loadSlots]);

  const selectedDateLabel = dates.find((date) => date.iso === pickupDate)?.label ?? pickupDate;

  function validate(): boolean {
    const errors: Record<string, string> = {};
    if (!pickupTime) errors.pickupTime = "Silakan pilih jam pengambilan.";
    if (!contactName.trim()) errors.contactName = "Nama penerima wajib diisi.";
    if (!contactPhone.trim()) errors.contactPhone = "Nomor WhatsApp wajib diisi.";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function handleOpenConfirm(event: React.FormEvent) {
    event.preventDefault();
    setFormError("");
    if (!validate()) return;
    setConfirmOpen(true);
  }

  async function handlePlaceOrder() {
    setSubmitting(true);
    setFormError("");

    const result = await apiRequest<{ orderNumber: string }>("/api/orders", {
      method: "POST",
      body: {
        pickupDate,
        pickupTime,
        contactName: contactName.trim(),
        contactPhone: contactPhone.trim(),
        customerNote: note.trim(),
      },
    });

    setSubmitting(false);

    if (!result.ok) {
      setFormError(result.error);
      setConfirmOpen(false);
      if (result.code === "slot_full" || result.code === "slot_past") {
        void loadSlots(pickupDate);
        setPickupTime("");
      }
      return;
    }

    router.push(`/orders/${result.data.orderNumber}?created=1`);
    router.refresh();
  }

  return (
    <form onSubmit={handleOpenConfirm} className="grid gap-6 lg:grid-cols-12 lg:items-start" noValidate>
      <div className="space-y-4 lg:col-span-7">
        {formError && <FormError message={formError} />}

        {/* Metode */}
        <section className="rounded-2xl border border-border bg-paper p-5">
          <div className="flex items-center gap-2">
            <Store className="h-4.5 w-4.5 text-coffee" aria-hidden="true" />
            <h2 className="text-lg">Metode Pengambilan</h2>
          </div>
          <div className="mt-3 flex items-start gap-3 rounded-xl border border-olive/30 bg-olive/[0.06] p-3.5">
            <span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-olive text-cream">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold">Ambil Sendiri di Gerai (Self-Pickup)</p>
              <p className="mt-0.5 text-[0.78rem] leading-relaxed text-coffee">
                Tidak tersedia pengiriman. Pesanan diambil di gerai COUNTRY ROAD sesuai jadwal yang
                kamu pilih.
              </p>
            </div>
          </div>
          <p className="mt-3 flex items-start gap-1.5 text-[0.72rem] text-coffee">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Alamat gerai masih berupa placeholder demo dan akan diperbarui pemilik proyek.
          </p>
        </section>

        {/* Jadwal */}
        <section className="rounded-2xl border border-border bg-paper p-5">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4.5 w-4.5 text-coffee" aria-hidden="true" />
            <h2 className="text-lg">Jadwal Pengambilan</h2>
          </div>
          <p className="mt-1 text-[0.78rem] text-coffee">
            Pilih tanggal, lalu pilih jam yang masih tersedia. Slot lewat atau penuh tidak dapat dipilih.
          </p>

          <div className="mt-4">
            <p className="text-[0.82rem] font-semibold">Tanggal</p>
            <div className="mt-2 flex gap-2 overflow-x-auto pb-1 thin-scrollbar" role="group" aria-label="Pilih tanggal pengambilan">
              {dates.map((date) => (
                <button
                  key={date.iso}
                  type="button"
                  onClick={() => setPickupDate(date.iso)}
                  className={cn(
                    "min-w-[5.2rem] shrink-0 rounded-xl border px-2.5 py-2 text-center text-[0.74rem] font-medium transition-colors",
                    pickupDate === date.iso
                      ? "border-espresso bg-espresso text-cream"
                      : "border-border bg-paper text-espresso hover:border-coffee/50",
                  )}
                  aria-pressed={pickupDate === date.iso}
                >
                  <span className="block text-[0.64rem] uppercase tracking-wider opacity-70">
                    {date.isToday ? "Hari ini" : "Pickup"}
                  </span>
                  <span className="mt-0.5 block">{date.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between">
              <p className="text-[0.82rem] font-semibold">Jam tersedia</p>
              <p className="text-[0.7rem] text-coffee">Waktu Indonesia Barat</p>
            </div>

            {slotsLoading ? (
              <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
                  <Skeleton key={index} className="h-14" />
                ))}
              </div>
            ) : slotsError ? (
              <Alert variant="error" className="mt-2">
                {slotsError}
              </Alert>
            ) : (
              <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
                {slots.map((slot) => {
                  const active = pickupTime === slot.time;
                  const disabled = !slot.isAvailable;
                  return (
                    <button
                      key={slot.time}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        setPickupTime(slot.time);
                        setFieldErrors((previous) => ({ ...previous, pickupTime: "" }));
                      }}
                      className={cn(
                        "rounded-xl border px-2 py-2 text-center transition-colors",
                        active
                          ? "border-espresso bg-espresso text-cream"
                          : disabled
                            ? "cursor-not-allowed border-border bg-cream/60 text-coffee/45"
                            : "border-border bg-paper text-espresso hover:border-coffee/60",
                      )}
                      aria-pressed={active}
                    >
                      <span className="flex items-center justify-center gap-1 text-sm font-semibold tabular-nums">
                        <Clock3 className={cn("h-3.5 w-3.5", active ? "text-cream/80" : "text-coffee/70")} aria-hidden="true" />
                        {slot.time}
                      </span>
                      <span className="mt-0.5 block text-[0.62rem]">
                        {slot.isPast ? "Sudah lewat" : slot.remaining <= 0 ? "Penuh" : `Sisa ${slot.remaining}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
            {fieldErrors.pickupTime && (
              <p role="alert" className="mt-2 text-[0.76rem] font-medium text-danger">
                {fieldErrors.pickupTime}
              </p>
            )}
            {!slotsLoading && slots.length > 0 && slots.every((slot) => !slot.isAvailable) && (
              <p className="mt-2 text-[0.76rem] text-coffee">
                Semua slot pada tanggal ini tidak tersedia. Silakan pilih tanggal lain.
              </p>
            )}
          </div>
        </section>

        {/* Kontak */}
        <section className="rounded-2xl border border-border bg-paper p-5">
          <h2 className="text-lg">Informasi Kontak</h2>
          <p className="mt-1 text-[0.78rem] text-coffee">
            Digunakan admin untuk menghubungi kamu apabila ada kendala pesanan.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Nama penerima"
              name="contactName"
              autoComplete="name"
              value={contactName}
              onChange={(event) => setContactName(event.target.value)}
              error={fieldErrors.contactName}
              required
            />
            <TextInput
              label="Nomor WhatsApp"
              name="contactPhone"
              type="tel"
              autoComplete="tel"
              value={contactPhone}
              onChange={(event) => setContactPhone(event.target.value)}
              error={fieldErrors.contactPhone}
              required
            />
          </div>
          <div className="mt-4 rounded-xl bg-cream/60 px-3.5 py-2.5">
            <p className="text-[0.7rem] uppercase tracking-wider text-coffee">Email akun</p>
            <p className="text-sm font-medium">{customer.email}</p>
          </div>
          <div className="mt-4">
            <TextareaField
              label="Catatan untuk gerai (opsional)"
              name="customerNote"
              placeholder="Contoh: tanpa sedotan, pesanan diambil oleh teman."
              maxLength={300}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              hint={`${note.length}/300 karakter. Jangan menuliskan data sensitif seperti password.`}
            />
          </div>
        </section>
      </div>

      {/* Ringkasan */}
      <aside className="lg:col-span-5 lg:sticky lg:top-28">
        <section className="rounded-2xl border border-border bg-paper p-5">
          <h2 className="text-lg">Ringkasan Pesanan</h2>

          <ul className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1 thin-scrollbar">
            {cart.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium">
                    <span className="text-coffee">{item.quantity}×</span> {item.name}
                  </p>
                  {item.options_label && <p className="text-[0.72rem] text-coffee">{item.options_label}</p>}
                </div>
                <p className="shrink-0 tabular-nums">{formatIDR(item.line_total)}</p>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-2 border-t border-border pt-3 text-sm">
            <div className="flex justify-between text-coffee">
              <dt>Subtotal</dt>
              <dd className="tabular-nums">{formatIDR(cart.subtotal)}</dd>
            </div>
            <div className="flex justify-between font-semibold">
              <dt>Total pembayaran</dt>
              <dd className="text-lg tabular-nums">{formatIDR(cart.subtotal)}</dd>
            </div>
          </dl>

          <div className="mt-4 rounded-xl border border-border bg-cream/50 p-3.5">
            <p className="flex items-center gap-1.5 text-[0.78rem] font-semibold">
              <QrCode className="h-4 w-4 text-coffee" aria-hidden="true" /> Pembayaran QRIS di Kasir
            </p>
            <p className="mt-1 text-[0.72rem] leading-relaxed text-coffee">
              Website tidak memproses pembayaran online. Status awal pembayaran adalah{" "}
              <strong>Belum Dibayar</strong> dan akan dicatat admin setelah kamu membayar QRIS di kasir.
            </p>
          </div>

          <div className="mt-4 space-y-2 rounded-xl bg-cream/50 p-3.5 text-[0.74rem] text-coffee">
            <p className="flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              {formatDateLong(pickupDate)}
            </p>
            <p className="flex items-center gap-1.5">
              <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
              {pickupTime ? `${pickupTime} WIB` : "Belum dipilih"}
            </p>
          </div>

          <Button
            type="submit"
            size="lg"
            className="mt-4 w-full"
            disabled={slotsLoading || cart.hasUnavailable}
            icon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
          >
            Buat Pesanan
          </Button>

          <Link
            href="/cart"
            className="mt-3 flex items-center justify-center gap-1.5 text-[0.78rem] text-coffee hover:text-espresso"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Kembali ke keranjang
          </Link>

          <p className="mt-4 flex items-start gap-1.5 text-[0.68rem] leading-relaxed text-coffee/85">
            <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
            Pesanan diproses dengan validasi server. Harga dan ketersediaan slot diperiksa ulang
            saat pesanan dibuat.
          </p>
        </section>
      </aside>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handlePlaceOrder}
        title="Konfirmasi pesanan"
        description="Periksa kembali detail sebelum pesanan dikirim ke gerai."
        confirmLabel="Ya, buat pesanan"
        loading={submitting}
      >
        <div className="space-y-2 text-sm">
          <div className="flex justify-between gap-3">
            <span className="text-coffee">Tanggal</span>
            <span className="font-medium">{formatDateLong(pickupDate)}</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-coffee">Jam</span>
            <span className="font-medium">{pickupTime} WIB</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-coffee">Metode</span>
            <span className="font-medium">Self-pickup</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-coffee">Pembayaran</span>
            <span className="font-medium">QRIS di kasir</span>
          </div>
          <div className="flex justify-between gap-3 border-t border-border pt-2">
            <span className="text-coffee">Total</span>
            <span className="font-semibold">{formatIDR(cart.subtotal)}</span>
          </div>
          {formError && <FormError message={formError} />}
        </div>
      </ConfirmDialog>
    </form>
  );
}

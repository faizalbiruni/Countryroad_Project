/** Utility tanggal/waktu dengan zona operasional Asia/Jakarta (WIB, UTC+7). */

function jakartaDateParts(date: Date): { year: string; month: string; day: string } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "01";
  return { year: get("year"), month: get("month"), day: get("day") };
}

export function jakartaTodayISO(now = new Date()): string {
  const { year, month, day } = jakartaDateParts(now);
  return `${year}-${month}-${day}`;
}

export function jakartaNowHHMM(now = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);
}

export function addDaysISO(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function maxPickupDateISO(daysAhead = 14, now = new Date()): string {
  return addDaysISO(jakartaTodayISO(now), daysAhead);
}

/** Slot dianggap lewat jika waktu pickup < sekarang + 30 menit. */
export function isPickupInPast(pickupDate: string, pickupTime: string, now = new Date()): boolean {
  const pickup = new Date(`${pickupDate}T${pickupTime}:00+07:00`);
  if (Number.isNaN(pickup.getTime())) return true;
  return pickup.getTime() < now.getTime() + 30 * 60 * 1000;
}

export function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function isValidTimeHM(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

/** Daftar tanggal pickup yang bisa dipilih (hari ini s/d N hari ke depan). */
export function pickupDateOptions(daysAhead = 14, now = new Date()) {
  const today = jakartaTodayISO(now);
  return Array.from({ length: daysAhead + 1 }, (_, index) => {
    const iso = addDaysISO(today, index);
    return {
      iso,
      label: new Intl.DateTimeFormat("id-ID", {
        weekday: "short",
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      }).format(new Date(`${iso}T00:00:00Z`)),
      isToday: index === 0,
    };
  });
}

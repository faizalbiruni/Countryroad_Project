import { NextResponse } from "next/server";
import { ApiError, jsonError } from "@/lib/api";
import { requireCustomer } from "@/lib/auth";
import { isValidISODate, jakartaTodayISO, maxPickupDateISO } from "@/lib/pickup";
import { getPickupSlotAvailability } from "@/lib/queries";

export async function GET(request: Request) {
  try {
    await requireCustomer();
    const url = new URL(request.url);
    const date = url.searchParams.get("date") ?? jakartaTodayISO();

    if (!isValidISODate(date)) {
      throw new ApiError(422, "Format tanggal tidak valid.", "invalid_date");
    }
    if (date < jakartaTodayISO()) {
      throw new ApiError(422, "Tanggal pengambilan sudah lewat.", "pickup_in_past");
    }
    if (date > maxPickupDateISO(14)) {
      throw new ApiError(422, "Tanggal pengambilan maksimal 14 hari ke depan.", "pickup_too_far");
    }

    return NextResponse.json(
      {
        date,
        today: jakartaTodayISO(),
        maxDate: maxPickupDateISO(14),
        slots: await getPickupSlotAvailability(date),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return jsonError(error);
  }
}

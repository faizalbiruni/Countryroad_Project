import {
  Ban,
  Check,
  CheckCircle2,
  Clock3,
  Coffee,
  PackageCheck,
  Timer,
} from "lucide-react";
import { ORDER_STATUS_FLOW, ORDER_STATUS_META, formatDateTime } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";
import type { OrderHistoryRow } from "@/lib/queries";
import { cn } from "@/lib/utils";

const stepIcons: Record<OrderStatus, React.ReactNode> = {
  pending: <Clock3 className="h-4 w-4" aria-hidden="true" />,
  confirmed: <CheckCircle2 className="h-4 w-4" aria-hidden="true" />,
  preparing: <Timer className="h-4 w-4" aria-hidden="true" />,
  ready: <PackageCheck className="h-4 w-4" aria-hidden="true" />,
  completed: <Coffee className="h-4 w-4" aria-hidden="true" />,
  cancelled: <Ban className="h-4 w-4" aria-hidden="true" />,
};

export function OrderTimeline({
  status,
  history,
}: {
  status: OrderStatus;
  history: OrderHistoryRow[];
}) {
  const cancelled = status === "cancelled";
  const currentIndex = ORDER_STATUS_FLOW.indexOf(status);
  const cancelledAt = history.find((entry) => entry.to_status === "cancelled")?.created_at;
  const cancelledNote = history.find((entry) => entry.to_status === "cancelled")?.note;

  return (
    <ol className="space-y-0">
      {ORDER_STATUS_FLOW.map((step, index) => {
        const meta = ORDER_STATUS_META[step];
        const reached = !cancelled && index <= currentIndex;
        const isCurrent = !cancelled && index === currentIndex;
        const timestamp = history.find((entry) => entry.to_status === step)?.created_at;
        const isLast = index === ORDER_STATUS_FLOW.length - 1;

        return (
          <li key={step} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors",
                  reached
                    ? "border-success bg-success text-white"
                    : "border-border bg-cream text-coffee/50",
                  isCurrent && "ring-4 ring-success/15",
                )}
              >
                {reached && index < currentIndex ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  stepIcons[step]
                )}
              </span>
              {!isLast && (
                <span
                  className={cn("w-px flex-1", reached && index < currentIndex ? "bg-success/50" : "bg-border")}
                  aria-hidden="true"
                />
              )}
            </div>
            <div className={cn("pb-5", isLast && "pb-0")}>
              <p
                className={cn(
                  "text-sm font-semibold",
                  reached ? "text-espresso" : "text-coffee/60",
                  isCurrent && "text-success",
                )}
              >
                {meta.label}
              </p>
              <p className="mt-0.5 text-[0.76rem] leading-relaxed text-coffee">{meta.description}</p>
              {timestamp && reached && (
                <p className="mt-0.5 text-[0.68rem] text-coffee/75">{formatDateTime(timestamp)} WIB</p>
              )}
            </div>
          </li>
        );
      })}

      {cancelled && (
        <li className="flex gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-red-300 bg-red-50 text-danger">
            {stepIcons.cancelled}
          </span>
          <div>
            <p className="text-sm font-semibold text-danger">{ORDER_STATUS_META.cancelled.label}</p>
            <p className="mt-0.5 text-[0.76rem] leading-relaxed text-coffee">
              {cancelledNote ?? ORDER_STATUS_META.cancelled.description}
            </p>
            {cancelledAt && (
              <p className="mt-0.5 text-[0.68rem] text-coffee/75">{formatDateTime(cancelledAt)} WIB</p>
            )}
          </div>
        </li>
      )}
    </ol>
  );
}

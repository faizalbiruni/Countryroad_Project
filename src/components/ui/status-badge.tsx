import {
  Ban,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  Coffee,
  PackageCheck,
  Timer,
} from "lucide-react";
import { ORDER_STATUS_META, PAYMENT_STATUS_META } from "@/lib/format";
import type { OrderStatus, PaymentStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Badge, Dot } from "./badge";

const orderIcons: Record<OrderStatus, React.ReactNode> = {
  pending: <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />,
  confirmed: <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />,
  preparing: <Timer className="h-3.5 w-3.5" aria-hidden="true" />,
  ready: <PackageCheck className="h-3.5 w-3.5" aria-hidden="true" />,
  completed: <Coffee className="h-3.5 w-3.5" aria-hidden="true" />,
  cancelled: <Ban className="h-3.5 w-3.5" aria-hidden="true" />,
};

export function OrderStatusBadge({
  status,
  className,
  showIcon = true,
}: {
  status: OrderStatus;
  className?: string;
  showIcon?: boolean;
}) {
  const meta = ORDER_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[0.72rem] font-semibold leading-5 whitespace-nowrap",
        meta.tone,
        className,
      )}
    >
      {showIcon ? orderIcons[status] : <Dot />}
      {meta.label}
    </span>
  );
}

export function PaymentStatusBadge({
  status,
  className,
}: {
  status: PaymentStatus;
  className?: string;
}) {
  const meta = PAYMENT_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[0.72rem] font-semibold leading-5 whitespace-nowrap",
        meta.tone,
        className,
      )}
    >
      <CircleDollarSign className="h-3.5 w-3.5" aria-hidden="true" />
      {meta.label}
    </span>
  );
}

export function DemoBadge({ className }: { className?: string }) {
  return (
    <Badge tone="coffee" className={className}>
      Data demo
    </Badge>
  );
}

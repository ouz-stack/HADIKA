import { AVAILABILITY_META } from "@/lib/availability";
import { cn } from "@/lib/utils";
import type { AvailabilityStatus } from "@/types/database";

interface AvailabilityBadgeProps {
  status: AvailabilityStatus;
  className?: string;
}

export function AvailabilityBadge({ status, className }: AvailabilityBadgeProps) {
  const meta = AVAILABILITY_META[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        meta.badgeClassName,
        className
      )}
    >
      <span
        className={cn("h-1.5 w-1.5 rounded-full", meta.dotClassName)}
        aria-hidden="true"
      />
      {meta.label}
    </span>
  );
}

import { MessageCircle } from "lucide-react";
import { AVAILABILITY_META } from "@/lib/availability";
import {
  buildProductWhatsAppMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import type { AvailabilityStatus } from "@/types/database";

interface WhatsAppOrderButtonProps {
  whatsappNumber: string;
  productName: string;
  brand?: string | null;
  availabilityStatus: AvailabilityStatus;
  className?: string;
}

export function WhatsAppOrderButton({
  whatsappNumber,
  productName,
  brand,
  availabilityStatus,
  className,
}: WhatsAppOrderButtonProps) {
  const meta = AVAILABILITY_META[availabilityStatus];
  const message = buildProductWhatsAppMessage({
    productName,
    brand,
    availabilityStatus,
  });
  const href = buildWhatsAppUrl({ phone: whatsappNumber, message });

  return (
    <div className={className}>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold shadow-sm transition sm:w-auto",
          meta.whatsappButtonClassName
        )}
      >
        <MessageCircle className="h-5 w-5" aria-hidden="true" />
        {meta.whatsappButtonLabel}
      </a>
      <p className="mt-2.5 text-xs leading-relaxed text-hadika-muted">
        {meta.helperText}
      </p>
    </div>
  );
}

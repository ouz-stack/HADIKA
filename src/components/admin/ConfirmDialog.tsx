"use client";

import { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning" | "default";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirmer",
  cancelLabel = "Annuler",
  variant = "danger",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) {
        onCancel();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-hadika-ink/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-desc"
    >
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl ring-1 ring-hadika-green/10">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                variant === "danger"
                  ? "bg-red-100 text-red-700"
                  : variant === "warning"
                    ? "bg-amber-100 text-amber-800"
                    : "bg-hadika-green/10 text-hadika-green"
              )}
            >
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2
              id="confirm-dialog-title"
              className="font-display text-xl font-bold text-hadika-ink"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            aria-label="Fermer"
            className="rounded-full p-1 text-hadika-muted transition hover:bg-hadika-cream disabled:opacity-50"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p
          id="confirm-dialog-desc"
          className="mt-4 text-sm leading-relaxed text-hadika-muted"
        >
          {description}
        </p>

        <div className="mt-6 flex flex-wrap justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-full border border-hadika-green/20 px-4 py-2 text-sm font-semibold text-hadika-ink transition hover:bg-hadika-cream disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={cn(
              "rounded-full px-5 py-2 text-sm font-semibold text-white transition disabled:opacity-60",
              variant === "danger"
                ? "bg-red-700 hover:bg-red-800"
                : variant === "warning"
                  ? "bg-amber-700 hover:bg-amber-800"
                  : "bg-hadika-green hover:bg-hadika-green-dark"
            )}
          >
            {loading ? "En cours..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

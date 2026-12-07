import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import type { ToastMessage } from "../../types/cms";

export interface ToastViewportProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

const VARIANT_STYLES: Record<
  ToastMessage["variant"],
  { container: string; icon: typeof CheckCircle2 }
> = {
  success: {
    container: "border-[#15803D]/30 bg-[#F0FDF4] text-[#14532D]",
    icon: CheckCircle2,
  },
  error: {
    container: "border-[#B91C1C]/30 bg-[#FEF2F2] text-[#7F1D1D]",
    icon: XCircle,
  },
  warning: {
    container: "border-[#B45309]/30 bg-[#FFFBEB] text-[#78350F]",
    icon: AlertTriangle,
  },
  info: {
    container: "border-[#0369A1]/30 bg-[#F0F9FF] text-[#0C4A6E]",
    icon: Info,
  },
};

export function ToastViewport({ toasts, onDismiss }: ToastViewportProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-relevant="additions text"
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom,1rem))] end-4 z-[95] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2.5 pointer-events-none"
    >
      {toasts.slice(-5).map((toast) => {
        const style = VARIANT_STYLES[toast.variant];
        const Icon = style.icon;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-xl ${style.container}`}
          >
            <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold leading-snug">{toast.title}</div>
              {toast.description && (
                <p className="mt-0.5 text-xs opacity-90 leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="shrink-0 inline-flex h-10 w-10 items-center justify-center rounded-xl hover:bg-black/5 transition-colors"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

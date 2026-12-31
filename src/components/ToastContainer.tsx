import { Check, Copy, Info, AlertTriangle, X } from 'lucide-react';
import { ToastItem } from '../types';
import { useState } from 'react';

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
  copyLabel: string;
  copiedLabel: string;
}

export function ToastContainer({
  toasts,
  onDismiss,
  copyLabel,
  copiedLabel,
}: ToastContainerProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (toasts.length === 0) return null;

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div
      className="fixed bottom-20 md:bottom-6 left-4 z-[90] flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      role="region"
      aria-label="Notifications"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const toneStyles =
          toast.tone === 'success'
            ? 'bg-[#0F5C4D] text-white border-[#0A463A]'
            : toast.tone === 'error'
              ? 'bg-[#991B1B] text-white border-[#7F1D1D]'
              : toast.tone === 'warning'
                ? 'bg-[#111827] text-white border-[#374151]'
                : 'bg-white text-[#111827] border-[#D0D5DD]';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto rounded-xl border px-4 py-3 shadow-lg flex items-start gap-3 animate-modal-in ${toneStyles}`}
          >
            <div className="mt-0.5 shrink-0">
              {toast.tone === 'success' ? (
                <Check className="w-4 h-4" aria-hidden="true" />
              ) : toast.tone === 'error' || toast.tone === 'warning' ? (
                <AlertTriangle className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Info className="w-4 h-4 text-[#0F5C4D]" aria-hidden="true" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold leading-snug">{toast.title}</p>
              {toast.description && (
                <p className="text-xs opacity-90 mt-1 leading-relaxed break-words">
                  {toast.description}
                </p>
              )}
              {toast.copyValue && (
                <button
                  type="button"
                  onClick={() => handleCopy(toast.id, toast.copyValue!)}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-white/15 hover:bg-white/25 px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer"
                >
                  {copiedId === toast.id ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      {copiedLabel}
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      {copyLabel}: <span className="tabular-nums font-bold">{toast.copyValue}</span>
                    </>
                  )}
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="shrink-0 opacity-75 hover:opacity-100 p-1 rounded-md cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

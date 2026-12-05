import React from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ToastStack: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed top-16 right-0 left-0 z-50 mx-auto flex max-w-md flex-col gap-2 px-3">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-start justify-between gap-2.5 rounded-2xl border bg-white/95 p-3 shadow-lg backdrop-blur-md transition-all ${
            toast.variant === 'success'
              ? 'border-emerald-200'
              : toast.variant === 'warning'
              ? 'border-amber-200'
              : 'border-blue-200'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {toast.variant === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            ) : toast.variant === 'warning' ? (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            ) : (
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
            )}
            <div>
              <p className="text-xs font-bold text-slate-900">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-[11px] text-slate-600">{toast.description}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};

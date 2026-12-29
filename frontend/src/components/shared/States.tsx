import React from "react";
import { AlertCircle, AlertTriangle, Inbox, Loader2, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export function LoadingState({
  message = "Loading financial data...",
  className,
}: {
  message?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-12 text-center text-zinc-500 animate-fade-in",
        className
      )}
    >
      <div className="mb-3.5">
        <Loader2 className="w-7 h-7 animate-spin text-[#0A0A0B]" />
      </div>
      <p className="text-xs sm:text-sm font-semibold tracking-wide text-zinc-600">{message}</p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  actionLabel,
  onAction,
  icon,
  className,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-8 sm:p-12 text-center border border-dashed border-zinc-300 rounded-2xl bg-white/80",
        className
      )}
    >
      <div className="p-3.5 bg-[#FBFBFA] border border-[#E4E4E7] rounded-2xl mb-3.5 text-[#0A0A0B]">
        {icon || <Inbox className="w-6 h-6" />}
      </div>
      <h4 className="text-sm sm:text-base font-bold text-[#0A0A0B]">{title}</h4>
      <p className="text-xs text-zinc-500 max-w-sm mt-1 mb-5 leading-relaxed">{description}</p>
      {action && <div>{action}</div>}
      {!action && actionLabel && (
        <button
          onClick={onAction}
          className="inline-flex items-center justify-center px-5 py-2 text-xs font-semibold text-white bg-[#0A0A0B] rounded-full hover:bg-zinc-800 transition-all shadow-xs"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function ErrorBanner({
  title = "Error loading data",
  message,
  onRetry,
  onDismiss,
  variant = "light",
  className,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
  variant?: "dark" | "light";
  className?: string;
}) {
  const isDark = variant === "dark";

  return (
    <div
      className={cn(
        "p-4 rounded-xl border flex items-start justify-between gap-3 shadow-xs animate-fade-in",
        isDark
          ? "border-rose-800/80 bg-rose-950/40 text-rose-200"
          : "border-rose-200 bg-rose-50 text-rose-800",
        className
      )}
    >
      <div className="flex items-start gap-3 flex-1">
        <AlertCircle
          className={cn(
            "w-5 h-5 shrink-0 mt-0.5",
            isDark ? "text-rose-400" : "text-rose-600"
          )}
        />
        <div className="flex-1 text-xs">
          <strong className={cn("font-bold block", isDark ? "text-white" : "text-rose-950")}>
            {title}
          </strong>
          <p className="mt-0.5 opacity-95 leading-relaxed">{message}</p>
          {onRetry && (
            <button
              onClick={onRetry}
              className={cn(
                "mt-2 inline-flex items-center gap-1 font-bold underline transition-colors",
                isDark ? "text-rose-300 hover:text-white" : "text-rose-700 hover:text-rose-950"
              )}
            >
              Retry request
            </button>
          )}
        </div>
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className={cn(
            "font-bold p-1 text-xs rounded transition-colors",
            isDark ? "text-rose-400 hover:text-white" : "text-rose-500 hover:text-rose-900"
          )}
          aria-label="Dismiss"
        >
          ✕
        </button>
      )}
    </div>
  );
}

export function WarningBanner({
  message,
  className,
}: {
  message: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "p-3.5 rounded-xl border border-amber-200 bg-amber-50 text-amber-900 flex items-center gap-2.5 text-xs shadow-xs",
        className
      )}
    >
      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
      <span className="font-medium leading-relaxed">{message}</span>
    </div>
  );
}

export function RegulatoryDisclaimer({
  text = "Decision-support only: The financial analytics, projections, optimization algorithms, and AI responses provided by this platform are for informational and educational purposes only. They do not constitute fiduciary financial advice, investment recommendations, or automated trading instructions.",
  className,
}: {
  text?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "p-4 sm:p-5 rounded-2xl bg-white border border-[#E4E4E7] text-[11px] sm:text-xs text-zinc-500 leading-relaxed font-normal",
        className
      )}
    >
      <div className="flex items-center gap-2 mb-1 text-[#0A0A0B] font-bold uppercase tracking-wider text-[10px]">
        <ShieldAlert className="w-3.5 h-3.5 text-zinc-700" />
        <span>Regulatory & Analytical Disclaimer</span>
      </div>
      {text}
    </div>
  );
}

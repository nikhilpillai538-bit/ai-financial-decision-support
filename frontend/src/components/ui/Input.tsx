import React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, type = "text", id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-[11px] font-bold text-zinc-600 uppercase tracking-wider mb-1.5"
          >
            {label}
          </label>
        )}
        <input
          id={inputId}
          type={type}
          ref={ref}
          className={cn(
            "w-full px-3.5 py-2.5 text-xs sm:text-sm bg-white border rounded-xl transition-all duration-150 placeholder:text-zinc-400 text-[#0A0A0B] focus:outline-none focus:ring-2 focus:ring-[#0A0A0B]/10 focus:border-[#0A0A0B] disabled:bg-zinc-100 disabled:text-zinc-400 disabled:cursor-not-allowed",
            error
              ? "border-rose-400 text-rose-900 focus:ring-rose-500/15 focus:border-rose-600"
              : "border-zinc-300 hover:border-zinc-400",
            className
          )}
          {...props}
        />
        {error && <p className="text-xs font-semibold text-rose-600 mt-1.5">{error}</p>}
        {helperText && !error && (
          <p className="text-xs text-zinc-500 mt-1.5">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const variants = {
      primary:
        "bg-[#0A0A0B] hover:bg-zinc-800 active:bg-black text-white font-semibold shadow-xs focus-visible:ring-[#0A0A0B]",
      secondary:
        "bg-zinc-100 text-[#0A0A0B] hover:bg-zinc-200 active:bg-zinc-300 border border-[#E4E4E7] focus-visible:ring-zinc-400 font-semibold",
      outline:
        "bg-white border border-[#E4E4E7] text-zinc-700 hover:border-zinc-400 hover:text-[#0A0A0B] hover:bg-zinc-50 focus-visible:ring-zinc-400 font-semibold",
      danger:
        "bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-semibold shadow-xs focus-visible:ring-rose-500",
      ghost:
        "text-zinc-600 hover:bg-zinc-100 hover:text-[#0A0A0B] focus-visible:ring-zinc-400 font-semibold",
    };

    const sizes = {
      sm: "px-3.5 py-1.5 text-xs font-semibold rounded-full gap-1.5",
      md: "px-4.5 py-2 text-xs sm:text-sm font-semibold rounded-full gap-2",
      lg: "px-6 py-3 text-sm sm:text-base font-bold rounded-full gap-2",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          "inline-flex items-center justify-center transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBFBFA] disabled:opacity-50 disabled:pointer-events-none select-none cursor-pointer active:scale-[0.98] whitespace-nowrap shrink-0",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {isLoading && <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

import React from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/Card";

export interface MetricCardProps {
  title: string;
  value: React.ReactNode;
  subtitle?: string;
  icon?: React.ReactNode;
  variant?: "default" | "success" | "danger" | "warning" | "brand" | "cyan";
  trend?: {
    value: string;
    isPositive?: boolean;
    label?: string;
  };
  className?: string;
}

export function MetricCard({
  title,
  value,
  subtitle,
  icon,
  variant = "default",
  trend,
  className,
}: MetricCardProps) {
  const iconBg: Record<string, string> = {
    default: "bg-zinc-100 text-zinc-700 border border-zinc-200",
    success: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    danger: "bg-rose-50 text-rose-700 border border-rose-200",
    warning: "bg-amber-50 text-amber-700 border border-amber-200",
    brand: "bg-[#0A0A0B] text-white border border-[#0A0A0B]",
    cyan: "bg-[#0A0A0B] text-white border border-[#0A0A0B]",
  };

  const topBorderGlow: Record<string, string> = {
    default: "before:bg-zinc-200",
    success: "before:bg-emerald-500",
    danger: "before:bg-rose-500",
    warning: "before:bg-amber-500",
    brand: "before:bg-[#0A0A0B]",
    cyan: "before:bg-[#0A0A0B]",
  };

  return (
    <Card
      className={cn(
        "relative transition-all duration-200 hover:border-zinc-300 overflow-hidden",
        "before:content-[''] before:absolute before:top-0 before:left-0 before:right-0 before:h-[2px]",
        topBorderGlow[variant],
        className
      )}
    >
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5 flex-1 min-w-0">
            <p className="text-[11px] font-bold text-zinc-500 tracking-wider uppercase">
              {title}
            </p>
            <div className="text-xl sm:text-[22px] font-mono font-bold tracking-tight text-[#0A0A0B] tabular-nums whitespace-nowrap">
              {value}
            </div>
          </div>
          {icon && (
            <div className={cn("p-2.5 rounded-xl flex items-center justify-center shrink-0", iconBg[variant])}>
              {icon}
            </div>
          )}
        </div>

        {(subtitle || trend) && (
          <div className="mt-3 pt-3 border-t border-[#E4E4E7] flex items-center text-xs text-zinc-500 gap-2 flex-wrap">
            {trend && (
              <span
                className={cn(
                  "font-bold px-2 py-0.5 rounded-full text-[10px] inline-flex items-center border",
                  trend.isPositive
                    ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                    : "text-rose-700 bg-rose-50 border-rose-200"
                )}
              >
                {trend.value}
              </span>
            )}
            {trend?.label && <span className="font-medium text-zinc-600">{trend.label}</span>}
            {trend && subtitle && <span className="text-zinc-300">•</span>}
            {subtitle && <span className="font-normal text-zinc-500 truncate">{subtitle}</span>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

import React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: boolean;
}

export function Card({
  className,
  children,
  glow = false,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "bg-white border border-[#E4E4E7] rounded-2xl shadow-[0_1px_2px_rgba(10,10,11,0.03),0_8px_24px_-12px_rgba(10,10,11,0.05)] transition-all duration-200 overflow-hidden relative",
        glow && "hover:border-zinc-300 hover:shadow-[0_4px_20px_-8px_rgba(10,10,11,0.09)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "px-5 py-4 sm:px-6 border-b border-[#E4E4E7] bg-white flex flex-col justify-between gap-1",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardTitle({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn(
        "text-sm sm:text-base font-bold tracking-tight text-[#0A0A0B] flex items-center gap-2",
        className
      )}
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardDescription({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn(
        "text-xs text-zinc-500 font-normal leading-relaxed",
        className
      )}
      {...props}
    >
      {children}
    </p>
  );
}

export function CardContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("p-5 sm:p-6", className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "px-5 py-3.5 sm:px-6 border-t border-[#E4E4E7] flex items-center bg-[#FBFBFA]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

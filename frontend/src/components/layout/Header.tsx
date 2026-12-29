"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import { LogOut, Menu, ShieldCheck } from "lucide-react";

const PAGE_TITLES: Record<string, string> = {
  "/overview": "Executive Overview",
  "/transactions": "Transactions Ledger",
  "/cash-flow": "Cash Flow Forecast",
  "/emergency-fund": "Emergency Runway",
  "/portfolio": "Portfolios & Holdings",
  "/optimization": "MPT Optimization",
  "/simulations": "Stress & Monte Carlo",
  "/goals": "Financial Goals & SIP",
  "/news": "FinBERT Market News",
  "/assistant": "AI Decision Assistant",
  "/settings": "Settings & Diagnostics",
};

export function Header({ onMenuClick }: { onMenuClick?: () => void }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [currentTime, setCurrentTime] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
          timeZone: "UTC",
        }) + " UTC"
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const matchedTitle =
    Object.entries(PAGE_TITLES).find(
      ([path]) => pathname === path || (path !== "/overview" && pathname.startsWith(path))
    )?.[1] || "Wealth Command";

  return (
    <header className="h-14 md:h-16 bg-[#FBFBFA]/95 backdrop-blur-md border-b border-[#E4E4E7] px-4 md:px-7 flex items-center justify-between gap-4 shrink-0 sticky top-0 z-10">
      {/* Left: Mobile toggle + Route title + Status pill */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onMenuClick}
          className="md:hidden p-2 rounded-full text-zinc-600 hover:text-[#0A0A0B] hover:bg-zinc-100 transition-colors"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <span className="text-base sm:text-lg font-extrabold tracking-tight text-[#0A0A0B] whitespace-nowrap truncate">
          {matchedTitle}
        </span>

        <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Real-time Ingest
        </span>

        {currentTime && (
          <span className="text-xs text-zinc-400 font-mono hidden xl:inline whitespace-nowrap tabular-nums">
            {currentTime}
          </span>
        )}
      </div>

      {/* Right: Non-custodial badge + Sign out pill */}
      <div className="flex items-center gap-2.5 shrink-0">
        <span className="hidden lg:inline-flex items-center gap-1.5 text-xs text-zinc-500 font-medium pr-2">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          Deterministic · Non-Custodial
        </span>

        {user ? (
          <button
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-rose-50 border border-[#E4E4E7] hover:border-rose-200 text-xs font-semibold text-zinc-700 hover:text-rose-700 whitespace-nowrap transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        ) : (
          <span className="text-xs text-zinc-400 font-medium">Session Terminated</span>
        )}
      </div>
    </header>
  );
}

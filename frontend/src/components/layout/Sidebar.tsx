"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Receipt,
  TrendingUp,
  ShieldCheck,
  Target,
  Briefcase,
  Sliders,
  Activity,
  Newspaper,
  Bot,
  Settings,
} from "lucide-react";

export interface NavGroup {
  label: string;
  items: Array<{
    name: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
    badgeVariant?: "neutral" | "emerald";
    dotVariant?: "amber";
  }>;
}

export const NAVIGATION_GROUPS: NavGroup[] = [
  {
    label: "Executive & Cash Flow",
    items: [
      { name: "Overview", href: "/overview", icon: LayoutDashboard },
      { name: "Transactions Ledger", href: "/transactions", icon: Receipt },
      { name: "Cash Flow Forecast", href: "/cash-flow", icon: TrendingUp },
      { name: "Emergency Runway", href: "/emergency-fund", icon: ShieldCheck, dotVariant: "amber" },
    ],
  },
  {
    label: "Portfolio & Quantitative Risk",
    items: [
      { name: "Portfolios & Holdings", href: "/portfolio", icon: Briefcase },
      { name: "MPT Optimization", href: "/optimization", icon: Sliders },
      { name: "Stress & Monte Carlo", href: "/simulations", icon: Activity, badge: "PRO", badgeVariant: "neutral" },
      { name: "Financial Goals & SIP", href: "/goals", icon: Target },
    ],
  },
  {
    label: "Intelligence & Platform",
    items: [
      { name: "FinBERT Market News", href: "/news", icon: Newspaper },
      { name: "AI Decision Assistant", href: "/assistant", icon: Bot, badge: "AI", badgeVariant: "emerald" },
      { name: "Settings & Diagnostics", href: "/settings", icon: Settings },
    ],
  },
];

export function Sidebar({ className, onClose }: { className?: string; onClose?: () => void }) {
  const pathname = usePathname();
  const { user } = useAuth();

  return (
    <aside
      className={cn(
        "flex flex-col justify-between w-[248px] bg-white text-[#0A0A0B] border-r border-[#E4E4E7] shrink-0 select-none z-20 transition-all",
        className
      )}
    >
      <div className="flex flex-col min-h-0 flex-1">
        {/* Brand Wordmark */}
        <div className="h-14 md:h-16 px-5 flex items-center justify-between border-b border-[#E4E4E7] shrink-0">
          <Link href="/overview" onClick={onClose} className="flex items-center gap-2.5 group">
            <div className="w-7 h-7 rounded-full bg-[#0A0A0B] flex items-center justify-center text-white font-bold text-xs tracking-tighter group-hover:scale-105 transition-transform">
              F.
            </div>
            <div>
              <span className="text-sm font-extrabold tracking-tight text-[#0A0A0B] block leading-tight">
                Fin<span className="text-zinc-400 font-normal">Dash</span>
              </span>
              <p className="text-[10px] text-zinc-400 font-mono leading-tight">Wealth OS · v11.0</p>
            </div>
          </Link>
        </div>

        {/* Navigation Sections */}
        <nav className="flex-1 px-3 py-4 space-y-4 overflow-y-auto">
          {NAVIGATION_GROUPS.map((group, gIdx) => (
            <div key={gIdx}>
              <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                {group.label}
              </p>
              <ul className="space-y-0.5 text-[12.5px]">
                {group.items.map((item) => {
                  const isActive =
                    pathname === item.href || (item.href !== "/overview" && pathname.startsWith(item.href));
                  const Icon = item.icon;

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onClose}
                        className={cn(
                          "flex items-center justify-between px-3 py-1.5 rounded-full transition-all duration-150 group",
                          isActive
                            ? "bg-[#0A0A0B] text-white font-semibold shadow-xs"
                            : "text-zinc-600 hover:text-[#0A0A0B] hover:bg-zinc-100 font-medium"
                        )}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={cn(
                              "w-3.5 h-3.5 shrink-0 transition-colors",
                              isActive ? "text-white" : "text-zinc-400 group-hover:text-[#0A0A0B]"
                            )}
                          />
                          <span className="truncate">{item.name}</span>
                        </span>

                        {item.badge && (
                          <span
                            className={cn(
                              "text-[9px] font-bold px-1.5 py-0.5 rounded-full border shrink-0",
                              isActive
                                ? "bg-white/15 text-white border-white/25"
                                : item.badgeVariant === "emerald"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-zinc-100 text-zinc-700 border-zinc-200"
                            )}
                          >
                            {item.badge}
                          </span>
                        )}

                        {item.dotVariant === "amber" && !isActive && (
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      {/* Identity & Engine Footer */}
      <div className="p-4 border-t border-[#E4E4E7] space-y-3 bg-white shrink-0">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-zinc-500">Engine</span>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold text-[10px]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Grounded Active
          </span>
        </div>

        {user && (
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-bold shrink-0">
              {user.email ? user.email.charAt(0).toUpperCase() : "U"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11.5px] font-semibold text-[#0A0A0B] truncate">{user.email}</p>
              <p className="text-[10px] text-zinc-500">Verified · Non-Custodial</p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

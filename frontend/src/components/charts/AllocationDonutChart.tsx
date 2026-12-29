"use client";

import React, { useState, useEffect } from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { formatPercentage } from "@/lib/formatters";

const ASSET_COLORS: Record<string, string> = {
  equity: "#0A0A0B", // Editorial Obsidian Ink
  debt: "#10B981", // Emerald
  mutual_fund: "#52525B", // Zinc 600
  etf: "#0D9488", // Teal
  cash: "#A1A1AA", // Zinc 400
  commodities_gold: "#F59E0B", // Amber Gold
  other: "#D4D4D8", // Zinc 300
};

export interface AllocationSlice {
  name: string;
  value: number;
  asset_class: string;
}

export function AllocationDonutChart({
  data,
  height = 220,
}: {
  data: AllocationSlice[];
  height?: number;
}) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!data || data.length === 0 || data.every((d) => d.value === 0)) {
    return (
      <div className="flex flex-col items-center justify-center h-44 text-xs text-zinc-500 border border-dashed border-zinc-300 rounded-xl bg-[#FBFBFA] p-4">
        <span className="font-semibold text-[#0A0A0B] mb-1">No Allocation Distribution</span>
        <span className="text-[11px] text-zinc-500">Add active portfolio positions to compute weights</span>
      </div>
    );
  }

  if (!isMounted) {
    return (
      <div
        style={{ width: "100%", height }}
        className="flex items-center justify-center bg-[#FBFBFA] rounded-xl animate-pulse text-xs text-zinc-500"
      >
        Rendering allocation...
      </div>
    );
  }

  const sorted = [...data].sort((a, b) => b.value - a.value);
  const topSlice = sorted[0];

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div style={{ width: 164, height: 164 }} className="relative shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={sorted}
              innerRadius={52}
              outerRadius={74}
              paddingAngle={2}
              dataKey="value"
              nameKey="name"
              stroke="#FFFFFF"
              strokeWidth={2}
            >
              {sorted.map((entry, index) => {
                const key = entry.asset_class?.toLowerCase() || "other";
                const fill = ASSET_COLORS[key] || "#71717A";
                return <Cell key={`cell-${index}`} fill={fill} />;
              })}
            </Pie>
            <Tooltip
              formatter={(value: any) => [formatPercentage(Number(value)), "Weight"]}
              contentStyle={{
                backgroundColor: "#FFFFFF",
                borderColor: "#E4E4E7",
                borderRadius: "0.75rem",
                color: "#0A0A0B",
                fontSize: "0.75rem",
                boxShadow: "0 10px 25px -5px rgba(10, 10, 11, 0.1)",
                padding: "6px 10px",
              }}
              itemStyle={{ color: "#0A0A0B", fontWeight: 700 }}
            />
          </PieChart>
        </ResponsiveContainer>
        {topSlice && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-[10px] uppercase tracking-wider text-zinc-400 font-semibold truncate max-w-[80px]">
              {topSlice.name.replace(/_/g, " ")}
            </span>
            <span className="font-mono text-base font-bold text-[#0A0A0B] tabular-nums">
              {Math.round(topSlice.value)}%
            </span>
          </div>
        )}
      </div>

      <div className="flex-1 w-full space-y-2.5 text-xs">
        {sorted.map((slice, idx) => {
          const key = slice.asset_class?.toLowerCase() || "other";
          const color = ASSET_COLORS[key] || "#71717A";
          return (
            <div key={idx} className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 font-medium text-zinc-800 capitalize truncate">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: color }}
                />
                <span className="truncate">{slice.name.replace(/_/g, " ")}</span>
              </span>
              <span className="font-mono font-bold text-[#0A0A0B] tabular-nums shrink-0">
                {slice.value.toFixed(1).replace(/\.0$/, "")}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

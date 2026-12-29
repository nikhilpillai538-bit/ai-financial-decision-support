"use client";

import React, { useState, useEffect } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import { DailyProjection } from "@/types";
import { formatCurrency, formatDate } from "@/lib/formatters";

export function CashFlowForecastChart({
  data,
  height = 240,
  currency = "INR",
}: {
  data: DailyProjection[];
  height?: number;
  currency?: string;
}) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!data || data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-44 text-xs text-zinc-500 border border-dashed border-zinc-300 rounded-xl bg-[#FBFBFA] p-4">
        <span className="font-semibold text-[#0A0A0B] mb-1">No Forecast Timeline Data</span>
        <span className="text-[11px] text-zinc-500">Add ledger transactions to project forward liquidity</span>
      </div>
    );
  }

  const chartData = data.map((d) => ({
    date: d.date,
    displayDate: formatDate(d.date),
    balance: parseFloat(d.closing_balance || d.projected_balance || "0") || 0,
    inflow: parseFloat(d.projected_income || d.inflow || "0") || 0,
    outflow: parseFloat(d.projected_expenses || d.outflow || "0") || 0,
  }));

  const minBalance = Math.min(...chartData.map((d) => d.balance));

  if (!isMounted) {
    return (
      <div
        style={{ width: "100%", height }}
        className="flex items-center justify-center bg-[#FBFBFA] rounded-xl animate-pulse text-xs text-zinc-500"
      >
        Projecting liquidity curve...
      </div>
    );
  }

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="inkAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0A0A0B" stopOpacity={0.12} />
              <stop offset="95%" stopColor="#0A0A0B" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E4E7" />
          <XAxis
            dataKey="date"
            tickFormatter={(val) => {
              const d = new Date(val);
              return `${d.getDate()}/${d.getMonth() + 1}`;
            }}
            tick={{ fontSize: 10.5, fill: "#71717A" }}
            axisLine={{ stroke: "#E4E4E7" }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(val) => {
              if (Math.abs(val) >= 10000000) return `${(val / 10000000).toFixed(1)}Cr`;
              if (Math.abs(val) >= 100000) return `${(val / 100000).toFixed(1)}L`;
              if (Math.abs(val) >= 1000) return `${(val / 1000).toFixed(0)}k`;
              return String(val);
            }}
            tick={{ fontSize: 10.5, fill: "#71717A" }}
            axisLine={false}
            tickLine={false}
            width={48}
          />
          <Tooltip
            formatter={(val: any) => [formatCurrency(Number(val), currency), "Projected Balance"]}
            labelFormatter={(label) => formatDate(String(label))}
            contentStyle={{
              backgroundColor: "#FFFFFF",
              borderColor: "#E4E4E7",
              borderRadius: "0.75rem",
              color: "#0A0A0B",
              fontSize: "0.75rem",
              boxShadow: "0 10px 25px -5px rgba(10, 10, 11, 0.1)",
              padding: "8px 12px",
            }}
          />
          {minBalance < 0 && (
            <ReferenceLine
              y={0}
              stroke="#E11D48"
              strokeDasharray="4 4"
              label={{ value: "Zero Balance", fill: "#E11D48", fontSize: 10, position: "top" }}
            />
          )}
          <Area
            type="monotone"
            dataKey="balance"
            stroke="#0A0A0B"
            strokeWidth={2.25}
            fillOpacity={1}
            fill="url(#inkAreaGradient)"
            activeDot={{ r: 5, fill: "#10B981", stroke: "#0A0A0B", strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

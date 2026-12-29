"use client";

import React from "react";
import { formatPercentage } from "@/lib/formatters";

export function SentimentDistributionChart({
  positive,
  negative,
  neutral,
  total,
  overallLabel = "neutral",
}: {
  positive: number;
  negative: number;
  neutral: number;
  total: number;
  overallLabel?: string;
}) {
  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-6 text-xs text-zinc-500 border border-dashed border-zinc-300 rounded-xl bg-[#FBFBFA] p-4">
        <span className="font-semibold text-[#0A0A0B] mb-1">No FinBERT Sentiment Ingested</span>
        <span className="text-[11px] text-zinc-500">Fetch live RSS feeds on Market News to score articles</span>
      </div>
    );
  }

  const labelColors = {
    bullish: "text-emerald-700 bg-emerald-50 border-emerald-200",
    bearish: "text-rose-700 bg-rose-50 border-rose-200",
    neutral: "text-zinc-700 bg-zinc-100 border-zinc-200",
  };

  const badgeColor =
    labelColors[overallLabel.toLowerCase() as keyof typeof labelColors] || labelColors.neutral;

  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between">
        <span className="text-xs text-zinc-500 font-medium">
          Market FinBERT Stance:
        </span>
        <span
          className={`text-[10.5px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider border ${badgeColor}`}
        >
          {overallLabel}
        </span>
      </div>

      {/* Segmented Bar */}
      <div className="h-3 w-full rounded-full overflow-hidden flex bg-zinc-100 p-0.5 border border-[#E4E4E7]">
        {positive > 0 && (
          <div
            style={{ width: `${positive}%` }}
            className="bg-emerald-500 h-full rounded-l-full transition-all"
            title={`Positive: ${positive}%`}
          />
        )}
        {neutral > 0 && (
          <div
            style={{ width: `${neutral}%` }}
            className="bg-zinc-400 h-full transition-all"
            title={`Neutral: ${neutral}%`}
          />
        )}
        {negative > 0 && (
          <div
            style={{ width: `${negative}%` }}
            className="bg-rose-500 h-full rounded-r-full transition-all"
            title={`Negative: ${negative}%`}
          />
        )}
      </div>

      {/* Legend & Percentages */}
      <div className="flex items-center justify-between text-xs text-zinc-700 pt-1 flex-wrap gap-2">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
          <span className="font-medium font-mono">Positive: {formatPercentage(positive)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-zinc-400 inline-block" />
          <span className="font-medium font-mono">Neutral: {formatPercentage(neutral)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
          <span className="font-medium font-mono">Negative: {formatPercentage(negative)}</span>
        </div>
      </div>
    </div>
  );
}

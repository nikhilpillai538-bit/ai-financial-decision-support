"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Plus,
  RefreshCw,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { AllocationDonutChart } from "@/components/charts/AllocationDonutChart";
import { CashFlowForecastChart } from "@/components/charts/CashFlowForecastChart";
import { LoadingState, ErrorBanner, RegulatoryDisclaimer } from "@/components/shared/States";
import { formatCurrency, formatDate, formatPercentage } from "@/lib/formatters";
import { transactionsApi } from "@/lib/api/transactions";
import { portfolioApi } from "@/lib/api/portfolio";
import { analysisApi } from "@/lib/api/analysis";
import { newsApi } from "@/lib/api/news";
import { goalsApi } from "@/lib/api/goals";
import {
  DailyProjection,
  EmergencyFundAnalysis,
  FinancialSummary,
  Portfolio,
  PortfolioValuation,
  SentimentSummary,
  Transaction,
  InvestmentGoal,
} from "@/types";

export default function OverviewPage() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [summary, setSummary] = useState<FinancialSummary | null>(null);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [valuation, setValuation] = useState<PortfolioValuation | null>(null);
  const [allocationData, setAllocationData] = useState<any[]>([]);
  const [emergencyFund, setEmergencyFund] = useState<EmergencyFundAnalysis | null>(null);
  const [forecastDays, setForecastDays] = useState<7 | 14 | 30>(30);
  const [forecastSeries, setForecastSeries] = useState<DailyProjection[]>([]);
  const [newsRelevance, setNewsRelevance] = useState<any[]>([]);
  const [sentimentSummary, setSentimentSummary] = useState<SentimentSummary | null>(null);
  const [goals, setGoals] = useState<InvestmentGoal[]>([]);
  const [liquidityWarning, setLiquidityWarning] = useState<string | null>(null);

  const fetchData = async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const [sumRes, txListRes] = await Promise.allSettled([
        transactionsApi.getFinancialSummary(),
        transactionsApi.listTransactions({ limit: 5 }),
      ]);

      if (sumRes.status === "fulfilled") setSummary(sumRes.value);
      if (txListRes.status === "fulfilled") {
        const val = txListRes.value;
        const items = Array.isArray(val) ? val : val?.items || [];
        setRecentTransactions(items.slice(0, 5));
      }

      try {
        const portList = await portfolioApi.listPortfolios();
        setPortfolios(portList || []);
        if (portList && portList.length > 0) {
          const primaryPort = portList[0];
          const [valRes, allocRes] = await Promise.allSettled([
            portfolioApi.getPortfolioValuation(primaryPort.id),
            portfolioApi.getPortfolioAllocation(primaryPort.id),
          ]);
          if (valRes.status === "fulfilled") setValuation(valRes.value);
          if (
            allocRes.status === "fulfilled" &&
            allocRes.value.allocations &&
            allocRes.value.allocations.length > 0
          ) {
            setAllocationData(
              allocRes.value.allocations.map((a) => ({
                name: a.asset_class,
                asset_class: a.asset_class,
                value: parseFloat(a.actual_weight) * 100,
              }))
            );
          } else if (valRes.status === "fulfilled" && (valRes.value as any)?.asset_class_breakdown) {
            setAllocationData(
              (valRes.value as any).asset_class_breakdown.map((b: any) => ({
                name: b.asset_class,
                asset_class: b.asset_class,
                value: parseFloat(b.allocation_percentage) || 0,
              }))
            );
          }
        }
      } catch {}

      try {
        const [efRes, cfRes] = await Promise.allSettled([
          analysisApi.getEmergencyFundAnalysis(),
          analysisApi.getCashFlowForecast(30),
        ]);
        if (efRes.status === "fulfilled") setEmergencyFund(efRes.value);
        if (cfRes.status === "fulfilled") {
          setLiquidityWarning(cfRes.value.liquidity_warning || null);
          const daily = cfRes.value.daily_forecasts || cfRes.value.daily_projections || [];
          setForecastSeries(daily);
        }
      } catch {}

      try {
        const [relRes, sentRes] = await Promise.allSettled([
          newsApi.getPortfolioRelevance({ min_confidence: 0.65 }),
          newsApi.getSentimentSummary("7d"),
        ]);
        if (relRes.status === "fulfilled") setNewsRelevance(relRes.value.matches || []);
        if (sentRes.status === "fulfilled") setSentimentSummary(sentRes.value);
      } catch {}

      try {
        const goalsList = await goalsApi.listGoals();
        setGoals(Array.isArray(goalsList) ? goalsList.slice(0, 3) : []);
      } catch {}
    } catch (err: any) {
      setError(err?.message || "Failed to load dashboard overview.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return <LoadingState message="Aggregating portfolio valuation & cash-flow telemetry..." />;
  }

  const netSavingsNum = summary ? parseFloat(summary.net_savings) || 0 : 0;
  const gainNum = valuation ? parseFloat(valuation.unrealized_gain_loss || "0") || 0 : 0;
  const runwayMonths = parseFloat(
    emergencyFund?.months_of_coverage || emergencyFund?.current_coverage_months || "0"
  );
  const reserveBalance =
    emergencyFund?.emergency_fund_balance ?? emergencyFund?.available_liquid_savings;

  const visibleForecast = forecastSeries.slice(0, forecastDays);

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Page Intro & Single-Line Pill Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0A0A0B]">
            Executive Overview
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            {portfolios.length > 0 ? portfolios[0].name : "Primary Wealth Workspace"} · Unified valuation, liquidity velocity &amp; risk intelligence
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchData(true)}
            disabled={refreshing}
          >
            <RefreshCw className={`w-3.5 h-3.5 text-zinc-500 ${refreshing ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </Button>

          <Link href="/transactions">
            <Button variant="outline" size="sm" className="text-[#0A0A0B]">
              <Plus className="w-3.5 h-3.5" />
              <span>Record Txn</span>
            </Button>
          </Link>

          <Link href="/assistant">
            <Button variant="primary" size="sm">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ask AI Copilot</span>
            </Button>
          </Link>
        </div>
      </div>

      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      {liquidityWarning && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-2.5 text-xs">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong className="font-bold text-amber-950">Cash-Flow Liquidity Warning: </strong>
            <span>{liquidityWarning}</span>
          </div>
        </div>
      )}

      {/* 1. Unified 5-Column Editorial KPI Strip (No duplicate cards, Zero number truncation) */}
      <section className="editorial-card rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 lg:gap-0 lg:divide-x lg:divide-[#E4E4E7]">
        {/* Portfolio Valuation */}
        <div className="lg:pr-4 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Portfolio Valuation
            </span>
            {valuation && (
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold border whitespace-nowrap ${
                  gainNum >= 0
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-rose-50 text-rose-700 border-rose-200"
                }`}
              >
                {formatPercentage(valuation.unrealized_gain_loss_percentage, { showPlusSign: true })}
              </span>
            )}
          </div>
          <p className="font-mono text-xl font-bold text-[#0A0A0B] tabular-nums whitespace-nowrap tracking-tight">
            {valuation ? formatCurrency(valuation.total_value, valuation.currency) : "₹0.00"}
          </p>
          <p
            className={`mt-1 font-mono text-[11px] tabular-nums whitespace-nowrap ${
              gainNum >= 0 ? "text-emerald-700" : "text-rose-600"
            }`}
          >
            {valuation
              ? `${formatCurrency(valuation.unrealized_gain_loss, valuation.currency, { showPlusSign: true })} unrealized`
              : "No active holdings"}
          </p>
        </div>

        {/* Monthly Inflow */}
        <div className="lg:px-4 min-w-0">
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
            Monthly Inflow
          </span>
          <p className="font-mono text-xl font-bold text-[#0A0A0B] tabular-nums whitespace-nowrap tracking-tight">
            {summary ? formatCurrency(summary.total_income, "INR") : "₹0.00"}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500 whitespace-nowrap">Verified credits</p>
        </div>

        {/* Monthly Outflow */}
        <div className="lg:px-4 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Monthly Outflow
            </span>
            <span className="text-[10.5px] font-mono text-zinc-400 whitespace-nowrap">
              {summary ? `${summary.transaction_count} txns` : "0 txns"}
            </span>
          </div>
          <p className="font-mono text-xl font-bold text-rose-600 tabular-nums whitespace-nowrap tracking-tight">
            {summary ? formatCurrency(summary.total_expenses, "INR") : "₹0.00"}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500 whitespace-nowrap">Double-entry store</p>
        </div>

        {/* Net Velocity */}
        <div className="lg:px-4 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Net Velocity
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-zinc-100 text-zinc-800 border border-zinc-200 whitespace-nowrap">
              {summary ? `${summary.savings_rate_percentage}% rate` : "0% rate"}
            </span>
          </div>
          <p
            className={`font-mono text-xl font-bold tabular-nums whitespace-nowrap tracking-tight ${
              netSavingsNum >= 0 ? "text-[#0A0A0B]" : "text-rose-600"
            }`}
          >
            {summary ? formatCurrency(summary.net_savings, "INR", { showPlusSign: true }) : "₹0.00"}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500 whitespace-nowrap">Inflow minus outflows</p>
        </div>

        {/* Emergency Runway */}
        <div className="lg:pl-4 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Emergency Runway
            </span>
            <Link href="/emergency-fund">
              <Badge variant={runwayMonths >= 6 ? "success" : "warning"}>
                {runwayMonths >= 6 ? "Secured" : "Attention"}
              </Badge>
            </Link>
          </div>
          <div className="flex items-baseline gap-1.5">
            <p className="font-mono text-xl font-bold text-[#0A0A0B] tabular-nums whitespace-nowrap">
              {runwayMonths.toFixed(1)} mo
            </p>
            <span className="font-mono text-xs text-zinc-400 whitespace-nowrap">/ 6.0 mo</span>
          </div>
          <p className="mt-1 font-mono text-[11px] text-zinc-500 tabular-nums whitespace-nowrap">
            {reserveBalance ? `${formatCurrency(reserveBalance, "INR")} reserve` : "Reserve unconfigured"}
          </p>
        </div>
      </section>

      {/* 2. Middle Bento Row: Cash-Flow Forecast Trajectory (7) + Asset Allocation (5) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 editorial-card rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-sm font-bold text-[#0A0A0B]">
                Liquidity &amp; Cash-Flow Trajectory
              </h2>
              <p className="text-xs text-zinc-500">
                Projected daily cash balance over {forecastDays}-day horizon
              </p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-zinc-100 border border-[#E4E4E7] self-start sm:self-auto">
              {([7, 14, 30] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setForecastDays(d)}
                  className={`px-3 py-1 rounded-full text-[11px] font-mono font-semibold transition-all cursor-pointer ${
                    forecastDays === d
                      ? "bg-[#0A0A0B] text-white"
                      : "text-zinc-600 hover:text-[#0A0A0B]"
                  }`}
                >
                  {d}D
                </button>
              ))}
            </div>
          </div>

          <CashFlowForecastChart data={visibleForecast} height={220} currency="INR" />
        </div>

        <div className="lg:col-span-5 editorial-card rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-bold text-[#0A0A0B]">Asset Allocation</h2>
              <p className="text-xs text-zinc-500">Portfolio weight by asset class</p>
            </div>
            <Link
              href="/portfolio"
              className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-zinc-100 text-zinc-700 border border-zinc-200 hover:bg-zinc-200 transition-colors"
            >
              {allocationData.length} {allocationData.length === 1 ? "Class" : "Classes"} →
            </Link>
          </div>

          <div className="my-auto">
            <AllocationDonutChart data={allocationData} height={210} />
          </div>
        </div>
      </section>

      {/* 3. Bottom Bento Row: Investment Goals (4) + FinBERT Sentiment (4) + Recent Ledger (4) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Investment Goals */}
        <div className="lg:col-span-4 editorial-card rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-[#0A0A0B]">Investment Goals</h2>
            <Link href="/goals" className="text-xs font-semibold text-zinc-500 hover:text-[#0A0A0B] transition-colors">
              All Goals →
            </Link>
          </div>

          {goals.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-500 bg-[#FBFBFA] rounded-xl border border-dashed border-zinc-300">
              No active goals yet. Create one in Goals &amp; SIP.
            </div>
          ) : (
            <div className="space-y-4">
              {goals.map((g, idx) => {
                const targetAmt = parseFloat(g.target_amount) || 1;
                const currentAmt = parseFloat(g.current_amount || "0") || 0;
                const progressPct = Math.min(100, Math.round((currentAmt / targetAmt) * 100));

                return (
                  <div key={g.id}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-[#0A0A0B] truncate max-w-[200px]">
                        {g.name}
                      </span>
                      <span className="font-mono text-xs font-bold text-[#0A0A0B] tabular-nums">
                        {progressPct}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-zinc-100 overflow-hidden mb-1">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          idx % 2 === 0 ? "bg-[#0A0A0B]" : "bg-emerald-600"
                        }`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <div className="flex justify-between font-mono text-[10.5px] text-zinc-500 tabular-nums">
                      <span>{formatCurrency(currentAmt, "INR")}</span>
                      <span>Target {formatCurrency(targetAmt, "INR")}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* FinBERT Market Sentiment */}
        <div className="lg:col-span-4 editorial-card rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4 gap-2">
            <h2 className="text-sm font-bold text-[#0A0A0B]">FinBERT Market Sentiment</h2>
            {sentimentSummary ? (
              <Badge
                variant={
                  sentimentSummary.overall_sentiment_label === "bullish"
                    ? "success"
                    : sentimentSummary.overall_sentiment_label === "bearish"
                    ? "danger"
                    : "default"
                }
                className="font-mono"
              >
                {sentimentSummary.overall_sentiment_label.toUpperCase()}{" "}
                {sentimentSummary.average_sentiment_score > 0 ? "+" : ""}
                {sentimentSummary.average_sentiment_score.toFixed(2)}
              </Badge>
            ) : (
              <Link href="/news" className="text-xs font-semibold text-zinc-500 hover:text-[#0A0A0B]">
                All News →
              </Link>
            )}
          </div>

          {newsRelevance.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-500 bg-[#FBFBFA] rounded-xl border border-dashed border-zinc-300 space-y-2">
              <p>No matched news articles yet.</p>
              <Link href="/news" className="inline-block text-xs font-semibold text-[#0A0A0B] underline">
                Ingest Market Feeds →
              </Link>
            </div>
          ) : (
            <div className="space-y-2.5">
              {newsRelevance.slice(0, 2).map((item, idx) => (
                <a
                  key={idx}
                  href={item.canonical_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-3 rounded-xl bg-[#FBFBFA] border border-[#E4E4E7] hover:border-zinc-400 transition-colors group"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-[11px] font-bold text-[#0A0A0B] flex items-center gap-1">
                      {item.matched_entity}
                      <ExternalLink className="w-2.5 h-2.5 text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </span>
                    <span
                      className={`font-mono text-[10.5px] font-semibold capitalize ${
                        item.sentiment_label === "positive"
                          ? "text-emerald-700"
                          : item.sentiment_label === "negative"
                          ? "text-rose-600"
                          : "text-zinc-500"
                      }`}
                    >
                      {item.sentiment_label || "neutral"}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-zinc-600 leading-snug line-clamp-2">
                    {item.article_title}
                  </p>
                </a>
              ))}
              <div className="pt-1 text-right">
                <Link href="/news" className="text-[11px] font-semibold text-zinc-500 hover:text-[#0A0A0B]">
                  View full intelligence stream →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Recent Ledger */}
        <div className="lg:col-span-4 editorial-card rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-[#0A0A0B]">Recent Ledger</h2>
            <Link href="/transactions" className="text-xs font-semibold text-zinc-500 hover:text-[#0A0A0B] transition-colors">
              Open Ledger →
            </Link>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-500 bg-[#FBFBFA] rounded-xl border border-dashed border-zinc-300">
              No transactions recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-[#E4E4E7] text-xs">
              {recentTransactions.slice(0, 4).map((tx) => (
                <div key={tx.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#0A0A0B] truncate">{tx.description}</p>
                    <p className="text-[10.5px] text-zinc-400 font-mono">
                      {formatDate(tx.date)} · {tx.category}
                    </p>
                  </div>
                  <span
                    className={`font-mono font-semibold tabular-nums whitespace-nowrap ${
                      tx.transaction_type === "income" ? "text-emerald-700" : "text-rose-600"
                    }`}
                  >
                    {tx.transaction_type === "income" ? "+" : "-"}
                    {formatCurrency(tx.amount, "INR")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <RegulatoryDisclaimer />
    </div>
  );
}

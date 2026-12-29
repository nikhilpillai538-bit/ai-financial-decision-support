"use client";

import React, { useEffect, useState } from "react";
import {
  Target,
  Plus,
  Calculator,
  Compass,
  ArrowRight,
  TrendingUp,
  Trash2,
  Sparkles,
  Layers,
  Percent,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { SIPGrowthChart } from "@/components/charts/SIPGrowthChart";
import { LoadingState, EmptyState, ErrorBanner, RegulatoryDisclaimer } from "@/components/shared/States";
import { formatCurrency, formatDate, formatPercentage } from "@/lib/formatters";
import { goalsApi } from "@/lib/api/goals";
import { ForwardSIPResult, GlidePathMilestone, InvestmentGoal, ReverseSIPResult } from "@/types";

export default function GoalsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [goals, setGoals] = useState<InvestmentGoal[]>([]);

  // Create Goal Modal
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [goalName, setGoalName] = useState("");
  const [goalTargetAmount, setGoalTargetAmount] = useState("");
  const [goalTargetDate, setGoalTargetDate] = useState("");
  const [goalCurrentAmount, setGoalCurrentAmount] = useState("0");
  const [goalPlannedSip, setGoalPlannedSip] = useState("0");
  const [isSubmittingGoal, setIsSubmittingGoal] = useState(false);

  // Forward SIP Calculator State
  const [fSipMonthly, setFSipMonthly] = useState("10000");
  const [fSipRate, setFSipRate] = useState("12");
  const [fSipTenureYears, setFSipTenureYears] = useState("5");
  const [fSipStepUp, setFSipStepUp] = useState("0");
  const [fSipResult, setFSipResult] = useState<ForwardSIPResult | null>(null);
  const [fSipLoading, setFSipLoading] = useState(false);

  // Reverse SIP Calculator State
  const [rSipTarget, setRSipTarget] = useState("1000000");
  const [rSipRate, setRSipRate] = useState("12");
  const [rSipTenureYears, setRSipTenureYears] = useState("5");
  const [rSipResult, setRSipResult] = useState<ReverseSIPResult | null>(null);
  const [rSipLoading, setRSipLoading] = useState(false);

  // Glide Path State
  const [glideYears, setGlideYears] = useState("15");
  const [glideMilestones, setGlideMilestones] = useState<GlidePathMilestone[]>([]);
  const [glideLoading, setGlideLoading] = useState(false);

  const fetchGoals = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await goalsApi.listGoals();
      setGoals(data || []);
    } catch (err: any) {
      setError(err?.message || "Failed to load investment goals.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalName || !goalTargetAmount || !goalTargetDate) return;

    setIsSubmittingGoal(true);
    try {
      await goalsApi.createGoal({
        name: goalName,
        target_amount: goalTargetAmount,
        target_date: goalTargetDate,
        current_amount: goalCurrentAmount || "0",
        planned_monthly_contribution: goalPlannedSip || "0",
      });
      setIsGoalModalOpen(false);
      setGoalName("");
      setGoalTargetAmount("");
      setGoalTargetDate("");
      setGoalCurrentAmount("0");
      setGoalPlannedSip("0");
      await fetchGoals();
    } catch (err: any) {
      alert(`Error creating goal: ${err?.detail || err?.message}`);
    } finally {
      setIsSubmittingGoal(false);
    }
  };

  const handleDeleteGoal = async (id: string) => {
    if (!confirm("Are you sure you want to delete this investment goal?")) return;
    try {
      await goalsApi.deleteGoal(id);
      await fetchGoals();
    } catch (err: any) {
      alert(`Error deleting goal: ${err?.detail || err?.message}`);
    }
  };

  const handleCalculateForwardSIP = async (e: React.FormEvent) => {
    e.preventDefault();
    setFSipLoading(true);
    try {
      const res = await goalsApi.calculateForwardSIP({
        monthly_investment: fSipMonthly,
        annual_rate: fSipRate,
        tenure_months: parseInt(fSipTenureYears) * 12,
        step_up_percentage: fSipStepUp || "0",
      });
      setFSipResult(res);
    } catch (err: any) {
      alert(`Error: ${err?.detail || err?.message}`);
    } finally {
      setFSipLoading(false);
    }
  };

  const handleCalculateReverseSIP = async (e: React.FormEvent) => {
    e.preventDefault();
    setRSipLoading(true);
    try {
      const res = await goalsApi.calculateReverseSIP({
        target_amount: rSipTarget,
        annual_rate: rSipRate,
        tenure_months: parseInt(rSipTenureYears) * 12,
      });
      setRSipResult(res);
    } catch (err: any) {
      alert(`Error: ${err?.detail || err?.message}`);
    } finally {
      setRSipLoading(false);
    }
  };

  const handleGenerateGlidePath = async () => {
    setGlideLoading(true);
    try {
      const res = await goalsApi.generateGlidePath(parseInt(glideYears), "moderate");
      setGlideMilestones(res.milestones || []);
    } catch (err: any) {
      alert(`Error generating glide path: ${err?.detail || err?.message}`);
    } finally {
      setGlideLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E4E4E7] pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0A0A0B]">
              Investment Goals & SIP Calculators
            </h1>
            <Badge variant="default" className="font-mono text-[10px] uppercase tracking-wider">
              Planning Engine
            </Badge>
          </div>
          <p className="text-sm text-zinc-500 mt-1.5 font-normal">
            Track milestone progress, run forward and reverse compound SIP projections, and simulate asset glide paths.
          </p>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={() => setIsGoalModalOpen(true)}
          className="gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Investment Goal</span>
        </Button>
      </div>

      {error && <ErrorBanner message={error} onRetry={fetchGoals} />}

      {/* Goals List Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#0A0A0B] flex items-center gap-2.5">
            <Target className="w-5 h-5 text-[#0A0A0B]" />
            <span>Active Financial Milestones</span>
          </h2>
          <span className="text-xs font-mono text-zinc-500">
            {goals.length} {goals.length === 1 ? "Goal Configured" : "Goals Configured"}
          </span>
        </div>

        {loading ? (
          <LoadingState message="Fetching active investment goals..." />
        ) : goals.length === 0 ? (
          <EmptyState
            title="No investment goals yet"
            description="Create your first goal (e.g. Retirement, Child Education, Down Payment) to track monthly SIP requirements."
            icon={<Target className="w-8 h-8 text-[#0A0A0B]" />}
            action={
              <Button variant="primary" size="sm" onClick={() => setIsGoalModalOpen(true)}>
                Create First Goal
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {goals.map((g) => {
              const current = parseFloat(g.current_amount || "0");
              const target = parseFloat(g.target_amount || "1");
              const progressPct = Math.min(100, Math.round((current / target) * 100));

              return (
                <Card key={g.id} className="relative flex flex-col justify-between overflow-hidden group hover:border-[#0A0A0B] transition-all duration-200">
                  <div className="absolute top-0 left-0 right-0 h-1 bg-[#0A0A0B]" />
                  <CardHeader className="pb-3 pt-5">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-sm font-bold text-[#0A0A0B] truncate max-w-[200px]">
                        {g.name}
                      </CardTitle>
                      <button
                        onClick={() => handleDeleteGoal(g.id)}
                        className="text-zinc-400 hover:text-rose-600 p-1 rounded-md hover:bg-rose-50 transition-colors"
                        title="Delete Goal"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <CardDescription className="text-xs text-zinc-500">
                      Target Date: <span className="font-mono text-zinc-700">{formatDate(g.target_date)}</span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4 text-xs">
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-zinc-500">
                        <span className="font-medium">Progress</span>
                        <span className="font-mono font-bold text-[#0A0A0B]">{progressPct}%</span>
                      </div>
                      <div className="h-2 w-full bg-zinc-100 border border-[#E4E4E7] rounded-full overflow-hidden">
                        <div
                          style={{ width: `${progressPct}%` }}
                          className="h-full bg-[#0A0A0B] rounded-full transition-all duration-500"
                        />
                      </div>
                      <div className="flex justify-between font-mono text-[11px] text-zinc-500 pt-0.5">
                        <span>Funded: <strong className="text-[#0A0A0B]">{formatCurrency(g.current_amount, "INR")}</strong></span>
                        <span>Goal: <strong className="text-zinc-700">{formatCurrency(g.target_amount, "INR")}</strong></span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#E4E4E7] flex justify-between items-center text-xs">
                      <span className="text-zinc-500">Planned Monthly SIP:</span>
                      <span className="font-mono font-bold text-emerald-700">
                        {formatCurrency(g.planned_monthly_contribution, "INR")}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* SIP Calculators Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
        {/* Forward SIP Calculator */}
        <Card className="flex flex-col">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Calculator className="w-4 h-4 text-[#0A0A0B]" />
              <CardTitle className="text-base text-[#0A0A0B]">Forward SIP Projection Calculator</CardTitle>
            </div>
            <CardDescription className="text-zinc-500 text-xs">
              Project compound terminal wealth and total return with optional annual step-up.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 flex-1 flex flex-col justify-between">
            <form onSubmit={handleCalculateForwardSIP} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Monthly SIP (INR)"
                  type="number"
                  step="500"
                  min="500"
                  value={fSipMonthly}
                  onChange={(e) => setFSipMonthly(e.target.value)}
                  required
                />
                <Input
                  label="Expected Return (% p.a.)"
                  type="number"
                  step="0.5"
                  min="1"
                  max="30"
                  value={fSipRate}
                  onChange={(e) => setFSipRate(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Tenure (Years)"
                  type="number"
                  step="1"
                  min="1"
                  max="40"
                  value={fSipTenureYears}
                  onChange={(e) => setFSipTenureYears(e.target.value)}
                  required
                />
                <Input
                  label="Annual Step-Up (%)"
                  type="number"
                  step="1"
                  min="0"
                  max="25"
                  value={fSipStepUp}
                  onChange={(e) => setFSipStepUp(e.target.value)}
                />
              </div>

              <Button type="submit" variant="primary" size="sm" className="w-full" isLoading={fSipLoading}>
                Calculate Future Wealth
              </Button>
            </form>

            {fSipResult && (
              <div className="pt-4 border-t border-[#E4E4E7] space-y-4">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2.5 bg-[#FBFBFA] border border-[#E4E4E7] rounded-xl">
                    <span className="text-[10px] text-zinc-500 uppercase tracking-wider block font-medium">Invested</span>
                    <strong className="text-xs font-mono font-bold text-[#0A0A0B] block mt-0.5">
                      {formatCurrency(fSipResult.total_invested, "INR")}
                    </strong>
                  </div>
                  <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl">
                    <span className="text-[10px] text-emerald-700 uppercase tracking-wider block font-medium">Wealth Gain</span>
                    <strong className="text-xs font-mono font-bold text-emerald-700 block mt-0.5">
                      {formatCurrency(fSipResult.estimated_returns, "INR")}
                    </strong>
                  </div>
                  <div className="p-2.5 bg-zinc-900 border border-[#0A0A0B] rounded-xl">
                    <span className="text-[10px] text-zinc-300 uppercase tracking-wider block font-medium">Future Value</span>
                    <strong className="text-xs font-mono font-bold text-white block mt-0.5">
                      {formatCurrency(fSipResult.future_value, "INR")}
                    </strong>
                  </div>
                </div>

                <div className="bg-[#FBFBFA] border border-[#E4E4E7] rounded-xl p-3">
                  <SIPGrowthChart schedule={fSipResult.schedule} height={200} currency="INR" />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Reverse SIP Calculator */}
        <Card className="flex flex-col">
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#0A0A0B]" />
              <CardTitle className="text-base text-[#0A0A0B]">Reverse SIP Target Solver</CardTitle>
            </div>
            <CardDescription className="text-zinc-500 text-xs">
              Determine the exact monthly capital required to reach a specific financial target corpus.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 flex-1 flex flex-col justify-between">
            <form onSubmit={handleCalculateReverseSIP} className="space-y-4">
              <Input
                label="Target Corpus Amount (INR)"
                type="number"
                step="10000"
                min="10000"
                value={rSipTarget}
                onChange={(e) => setRSipTarget(e.target.value)}
                required
              />

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Expected Return (% p.a.)"
                  type="number"
                  step="0.5"
                  min="1"
                  max="30"
                  value={rSipRate}
                  onChange={(e) => setRSipRate(e.target.value)}
                  required
                />
                <Input
                  label="Tenure (Years)"
                  type="number"
                  step="1"
                  min="1"
                  max="40"
                  value={rSipTenureYears}
                  onChange={(e) => setRSipTenureYears(e.target.value)}
                  required
                />
              </div>

              <Button type="submit" variant="secondary" size="sm" className="w-full" isLoading={rSipLoading}>
                Calculate Required Monthly Contribution
              </Button>
            </form>

            {rSipResult && (
              <div className="p-4 rounded-xl bg-[#FBFBFA] border border-[#E4E4E7] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-zinc-600">
                    Required Monthly Contribution:
                  </span>
                  <span className="text-lg font-mono font-extrabold text-[#0A0A0B]">
                    {formatCurrency(rSipResult.required_monthly_investment, "INR")}/mo
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-zinc-500 pt-2 border-t border-[#E4E4E7]">
                  <span>Total Capital Outlay:</span>
                  <span className="font-mono font-semibold text-[#0A0A0B]">{formatCurrency(rSipResult.total_invested, "INR")}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-zinc-500">
                  <span>Compounded Interest Generated:</span>
                  <span className="font-mono font-semibold text-emerald-700">
                    {formatCurrency(rSipResult.estimated_returns, "INR")}
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Glide Path Section */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#0A0A0B]" />
              <CardTitle className="text-base text-[#0A0A0B]">Risk-Aware Investment Glide Path</CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={glideYears}
                onChange={(e) => setGlideYears(e.target.value)}
                className="px-3 py-1.5 text-xs bg-white border border-zinc-300 rounded-lg text-[#0A0A0B] focus:outline-none focus:ring-2 focus:ring-[#0A0A0B]/10 focus:border-[#0A0A0B] font-mono"
              >
                <option value="5">5 Years Horizon</option>
                <option value="10">10 Years Horizon</option>
                <option value="15">15 Years Horizon</option>
                <option value="20">20 Years Horizon</option>
              </select>
              <Button variant="outline" size="sm" onClick={handleGenerateGlidePath} isLoading={glideLoading}>
                Generate Milestones
              </Button>
            </div>
          </div>
          <CardDescription className="text-zinc-500 text-xs">
            Systematic derisking schedule that progressively shifts asset allocation from equities toward debt and cash as the horizon nears.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {glideMilestones.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-500 bg-[#FBFBFA] border border-dashed border-[#E4E4E7] rounded-xl">
              Select an investment horizon and click &ldquo;Generate Milestones&rdquo; to preview asset allocation transitions.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {glideMilestones.map((m, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-[#E4E4E7] bg-[#FBFBFA] space-y-2.5"
                >
                  <div className="flex justify-between items-center text-xs font-bold text-[#0A0A0B]">
                    <span className="font-mono">{m.years_to_horizon} Yrs Remaining</span>
                    <Badge variant="outline" className="text-[10px]">Stage {idx + 1}</Badge>
                  </div>
                  <div className="space-y-1.5 text-xs font-mono">
                    <div className="flex justify-between text-[#0A0A0B]">
                      <span>Equity:</span>
                      <span className="font-bold">{formatPercentage(parseFloat(m.equity_weight) * 100)}</span>
                    </div>
                    <div className="flex justify-between text-emerald-700">
                      <span>Debt:</span>
                      <span className="font-bold">{formatPercentage(parseFloat(m.debt_weight) * 100)}</span>
                    </div>
                    <div className="flex justify-between text-zinc-500">
                      <span>Cash:</span>
                      <span className="font-bold">{formatPercentage(parseFloat(m.cash_weight) * 100)}</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-zinc-500 leading-tight pt-1.5 border-t border-[#E4E4E7]">{m.description}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Goal Modal */}
      <Modal
        isOpen={isGoalModalOpen}
        onClose={() => setIsGoalModalOpen(false)}
        title="Create Investment Goal"
        description="Configure target amount, horizon, and monthly contribution"
      >
        <form onSubmit={handleCreateGoal} className="space-y-4 text-xs">
          <Input
            label="Goal Name"
            placeholder="e.g. Retirement Corpus, Down Payment"
            value={goalName}
            onChange={(e) => setGoalName(e.target.value)}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Target Amount (INR)"
              type="number"
              step="1000"
              min="1000"
              placeholder="e.g. 5000000"
              value={goalTargetAmount}
              onChange={(e) => setGoalTargetAmount(e.target.value)}
              required
            />
            <Input
              label="Target Deadline"
              type="date"
              value={goalTargetDate}
              onChange={(e) => setGoalTargetDate(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Initial Capital Invested (INR)"
              type="number"
              step="100"
              min="0"
              value={goalCurrentAmount}
              onChange={(e) => setGoalCurrentAmount(e.target.value)}
            />
            <Input
              label="Planned Monthly SIP (INR)"
              type="number"
              step="100"
              min="0"
              value={goalPlannedSip}
              onChange={(e) => setGoalPlannedSip(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsGoalModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isSubmittingGoal}>
              Save Goal
            </Button>
          </div>
        </form>
      </Modal>

      <RegulatoryDisclaimer text="Hypothetical SIP simulations and glide paths are for educational planning only. Compounding calculations assume consistent annual return rates which are not guaranteed in market investments." />
    </div>
  );
}

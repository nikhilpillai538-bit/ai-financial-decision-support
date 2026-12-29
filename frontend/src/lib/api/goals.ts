import { apiClient } from "./client";
import {
  ForwardSIPResult,
  GlidePathMilestone,
  GoalProjection,
  InvestmentGoal,
  PortfolioDrift,
  ReverseSIPResult,
} from "@/types";

export interface CreateGoalPayload {
  name: string;
  target_amount: string;
  target_date: string;
  current_amount?: string;
  planned_monthly_contribution?: string;
  portfolio_id?: string | null;
}

export const goalsApi = {
  async listGoals(): Promise<InvestmentGoal[]> {
    return apiClient<InvestmentGoal[]>("/investment-goals");
  },

  async createGoal(payload: CreateGoalPayload): Promise<InvestmentGoal> {
    return apiClient<InvestmentGoal>("/investment-goals", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async deleteGoal(id: string): Promise<void> {
    await apiClient(`/investment-goals/${id}`, {
      method: "DELETE",
    });
  },

  async getGoalProjection(goalId: string): Promise<GoalProjection> {
    return apiClient<GoalProjection>(`/investment-goals/${goalId}/projection`, {
      method: "POST",
      body: JSON.stringify({}),
    });
  },

  async calculateForwardSIP(payload: {
    monthly_investment: string;
    annual_rate: string;
    tenure_months: number;
    step_up_percentage?: string;
  }): Promise<ForwardSIPResult> {
    const stepUpVal = payload.step_up_percentage ? parseFloat(payload.step_up_percentage) : 0;
    const raw = await apiClient<any>("/calculators/sip", {
      method: "POST",
      body: JSON.stringify({
        monthly_contribution: payload.monthly_investment,
        annual_return_percentage: payload.annual_rate,
        duration_months: payload.tenure_months,
        ...(stepUpVal > 0 ? { annual_step_up_percentage: payload.step_up_percentage } : {}),
        include_schedule: true,
      }),
    });

    return {
      monthly_investment: String(raw.monthly_contribution ?? payload.monthly_investment),
      annual_rate_percentage: String(raw.annual_return_percentage ?? payload.annual_rate),
      tenure_months: Number(raw.duration_months ?? payload.tenure_months),
      step_up_percentage:
        raw.annual_step_up_percentage != null ? String(raw.annual_step_up_percentage) : null,
      total_invested: String(raw.total_invested ?? raw.total_contributions ?? "0"),
      future_value: String(raw.projected_future_value ?? raw.future_value ?? "0"),
      estimated_returns: String(raw.estimated_wealth_gain ?? raw.estimated_returns ?? "0"),
      schedule: Array.isArray(raw.schedule)
        ? raw.schedule.map((item: any) => {
            const mMatch =
              typeof item.period_label === "string"
                ? item.period_label.match(/Month\s+(\d+)/i)
                : null;
            const monthNum = mMatch ? parseInt(mMatch[1], 10) : Number(item.period || 1) * 12;
            return {
              month: Math.min(monthNum, payload.tenure_months),
              investment: String(
                item.total_contributed_to_date ?? item.investment ?? item.contributions ?? "0"
              ),
              interest: String(item.growth_earned ?? item.interest ?? "0"),
              balance: String(item.closing_balance ?? item.balance ?? "0"),
            };
          })
        : undefined,
    };
  },

  async calculateReverseSIP(payload: {
    target_amount: string;
    annual_rate: string;
    tenure_months: number;
  }): Promise<ReverseSIPResult> {
    const raw = await apiClient<any>("/calculators/reverse-sip", {
      method: "POST",
      body: JSON.stringify({
        target_amount: payload.target_amount,
        annual_return_percentage: payload.annual_rate,
        duration_months: payload.tenure_months,
        include_schedule: false,
      }),
    });

    return {
      target_amount: String(raw.target_amount ?? payload.target_amount),
      annual_rate_percentage: String(raw.annual_return_percentage ?? payload.annual_rate),
      tenure_months: Number(raw.duration_months ?? payload.tenure_months),
      required_monthly_investment: String(
        raw.required_monthly_contribution ?? raw.required_monthly_investment ?? "0"
      ),
      total_invested: String(raw.total_invested ?? "0"),
      estimated_returns: String(raw.estimated_wealth_gain ?? raw.estimated_returns ?? "0"),
    };
  },

  async getPortfolioDrift(portfolioId: string, thresholdPercent: number = 5.0): Promise<PortfolioDrift> {
    return apiClient<PortfolioDrift>(`/portfolios/${portfolioId}/drift`, {
      params: { threshold_percentage_points: thresholdPercent },
    });
  },

  async generateGlidePath(yearsToHorizon: number, riskProfile: string = "moderate"): Promise<{
    milestones: GlidePathMilestone[];
  }> {
    const target = new Date();
    target.setFullYear(target.getFullYear() + Math.max(1, yearsToHorizon));
    const targetDateStr = target.toISOString().split("T")[0];
    const intervalMonths = Math.min(60, Math.max(12, Math.floor((yearsToHorizon * 12) / 4)));

    const raw = await apiClient<any>("/calculators/glide-path", {
      method: "POST",
      body: JSON.stringify({
        target_date: targetDateStr,
        interval_months: intervalMonths,
        risk_profile: riskProfile,
      }),
    });

    const checkpoints = Array.isArray(raw.checkpoints) ? raw.checkpoints : [];
    const milestones: GlidePathMilestone[] = checkpoints.map((cp: any) => {
      const weights = cp.allocation_weights || {};
      const eq = Number(weights.equity ?? 0) / 100;
      const debt = Number(weights.debt ?? weights.fixed_income ?? 0) / 100;
      const cash = Number(weights.cash ?? 0) / 100;
      return {
        years_to_horizon: Number(cp.years_remaining ?? 0),
        equity_weight: eq.toFixed(4),
        debt_weight: debt.toFixed(4),
        cash_weight: cash.toFixed(4),
        description: String(cp.commentary ?? ""),
      };
    });

    return { milestones };
  },
};

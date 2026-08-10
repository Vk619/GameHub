import "./FinancialInsights.css";

import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  BrainCircuit,
  CalendarRange,
  CircleGauge,
  Lightbulb,
  Sparkles,
} from "lucide-react";

import type {
  BudgetProgress,
  CategoryBudgetProgress,
} from "../../types/Budget";

interface FinancialInsightsProps {
  monthlyBudget: BudgetProgress;
  categories: CategoryBudgetProgress[];
  monthlyExpenses: number;
  currentDate: Date;
  onOpenReports: () => void;
}

type InsightTone =
  | "positive"
  | "neutral"
  | "warning"
  | "danger";

interface Recommendation {
  id: string;
  text: string;
  tone: InsightTone;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
}

function getBudgetHealth(
  monthlyBudget: BudgetProgress,
): {
  label: string;
  score: number;
  tone: InsightTone;
} {
  if (!monthlyBudget.isConfigured) {
    return {
      label: "Not Configured",
      score: 0,
      tone: "neutral",
    };
  }

  const usage = monthlyBudget.usagePercentage;

  if (usage >= 100) {
    return {
      label: "Over Budget",
      score: 20,
      tone: "danger",
    };
  }

  if (usage >= 90) {
    return {
      label: "Poor",
      score: 40,
      tone: "danger",
    };
  }

  if (usage >= 75) {
    return {
      label: "Fair",
      score: 65,
      tone: "warning",
    };
  }

  if (usage >= 50) {
    return {
      label: "Good",
      score: 82,
      tone: "positive",
    };
  }

  return {
    label: "Excellent",
    score: 95,
    tone: "positive",
  };
}

function FinancialInsights({
  monthlyBudget,
  categories,
  monthlyExpenses,
  currentDate,
  onOpenReports,
}: FinancialInsightsProps) {
  const categoriesWithSpending =
    categories.filter(
      (category) => category.spentAmount > 0,
    );

  const highestSpendingCategory =
    [...categoriesWithSpending].sort(
      (firstCategory, secondCategory) =>
        secondCategory.spentAmount -
        firstCategory.spentAmount,
    )[0];

  const lowestSpendingCategory =
    [...categoriesWithSpending].sort(
      (firstCategory, secondCategory) =>
        firstCategory.spentAmount -
        secondCategory.spentAmount,
    )[0];

  const elapsedDays = Math.max(
    currentDate.getDate(),
    1,
  );

  const averageDailyExpense =
    monthlyExpenses / elapsedDays;

  const budgetHealth =
    getBudgetHealth(monthlyBudget);

  const nearLimitCategories =
    categories.filter(
      (category) =>
        category.usagePercentage >= 75,
    );

  const recommendations: Recommendation[] = [];

  if (!monthlyBudget.isConfigured) {
    recommendations.push({
      id: "configure-monthly-budget",
      text:
        "Configure a monthly budget to activate complete financial health tracking.",
      tone: "neutral",
    });
  } else if (
    monthlyBudget.usagePercentage >= 100
  ) {
    recommendations.push({
      id: "monthly-over-budget",
      text: `Monthly spending is ${formatCurrency(
        Math.abs(monthlyBudget.remainingAmount),
      )} above the configured limit. Review non-essential expenses immediately.`,
      tone: "danger",
    });
  } else if (
    monthlyBudget.usagePercentage >= 90
  ) {
    recommendations.push({
      id: "monthly-critical",
      text: `Only ${formatCurrency(
        monthlyBudget.remainingAmount,
      )} remains in the monthly budget. Restrict discretionary spending.`,
      tone: "danger",
    });
  } else if (
    monthlyBudget.usagePercentage >= 75
  ) {
    recommendations.push({
      id: "monthly-warning",
      text: `Monthly budget usage has reached ${Math.round(
        monthlyBudget.usagePercentage,
      )}%. Monitor upcoming expenses carefully.`,
      tone: "warning",
    });
  } else {
    recommendations.push({
      id: "monthly-healthy",
      text: `Monthly spending is within a healthy range at ${Math.round(
        monthlyBudget.usagePercentage,
      )}% utilization.`,
      tone: "positive",
    });
  }

  const mostUrgentCategory =
    [...categories].sort(
      (firstCategory, secondCategory) =>
        secondCategory.usagePercentage -
        firstCategory.usagePercentage,
    )[0];

  if (mostUrgentCategory) {
    if (
      mostUrgentCategory.usagePercentage >= 100
    ) {
      recommendations.push({
        id: "category-over-budget",
        text: `${mostUrgentCategory.category} has exceeded its budget by ${formatCurrency(
          Math.abs(
            mostUrgentCategory.remainingAmount,
          ),
        )}.`,
        tone: "danger",
      });
    } else if (
      mostUrgentCategory.usagePercentage >= 75
    ) {
      recommendations.push({
        id: "category-near-limit",
        text: `${mostUrgentCategory.category} is the category closest to its limit at ${Math.round(
          mostUrgentCategory.usagePercentage,
        )}%.`,
        tone:
          mostUrgentCategory.usagePercentage >= 90
            ? "danger"
            : "warning",
      });
    }
  }

  if (averageDailyExpense > 0) {
    recommendations.push({
      id: "daily-average",
      text: `Average daily spending this month is ${formatCurrency(
        averageDailyExpense,
      )}.`,
      tone: "neutral",
    });
  }

  const lowUsageCategory =
    [...categories]
      .filter(
        (category) =>
          category.usagePercentage < 50,
      )
      .sort(
        (firstCategory, secondCategory) =>
          firstCategory.usagePercentage -
          secondCategory.usagePercentage,
      )[0];

  if (lowUsageCategory) {
    recommendations.push({
      id: "low-usage-category",
      text: `${lowUsageCategory.category} has ${formatCurrency(
        lowUsageCategory.remainingAmount,
      )} remaining and is currently underutilized.`,
      tone: "positive",
    });
  }

  return (
    <section
      className="financial-insights"
      aria-labelledby="financial-insights-title"
    >
      <div className="financial-insights-header">
        <div>
          <span className="financial-insights-eyebrow">
            Data interpretation
          </span>

          <h2 id="financial-insights-title">
            Financial Insights
          </h2>

          <p>
            Key spending patterns and recommendations generated from
            the current month&apos;s budget and expense data.
          </p>
        </div>

        <button
          type="button"
          className="financial-insights-action"
          onClick={onOpenReports}
        >
          <BarChart3 size={16} />
          Open Reports
        </button>
      </div>

      <div className="financial-insights-grid">
        <article className="financial-insight-card">
          <div className="financial-insight-card-icon upward">
            <ArrowUpRight size={20} />
          </div>

          <div>
            <span>Highest Spending</span>

            <strong>
              {highestSpendingCategory?.category ??
                "No spending yet"}
            </strong>

            <small>
              {highestSpendingCategory
                ? formatCurrency(
                    highestSpendingCategory.spentAmount,
                  )
                : formatCurrency(0)}
            </small>
          </div>
        </article>

        <article className="financial-insight-card">
          <div className="financial-insight-card-icon downward">
            <ArrowDownRight size={20} />
          </div>

          <div>
            <span>Lowest Spending</span>

            <strong>
              {lowestSpendingCategory?.category ??
                "No spending yet"}
            </strong>

            <small>
              {lowestSpendingCategory
                ? formatCurrency(
                    lowestSpendingCategory.spentAmount,
                  )
                : formatCurrency(0)}
            </small>
          </div>
        </article>

        <article className="financial-insight-card">
          <div className="financial-insight-card-icon">
            <CalendarRange size={20} />
          </div>

          <div>
            <span>Average Daily Expense</span>

            <strong>
              {formatCurrency(
                averageDailyExpense,
              )}
            </strong>

            <small>
              Based on {elapsedDays} elapsed{" "}
              {elapsedDays === 1
                ? "day"
                : "days"}
            </small>
          </div>
        </article>

        <article className="financial-insight-card">
          <div className="financial-insight-card-icon">
            <CircleGauge size={20} />
          </div>

          <div>
            <span>Budget Utilization</span>

            <strong>
              {monthlyBudget.isConfigured
                ? `${Math.max(
                    0,
                    Math.round(
                      monthlyBudget.usagePercentage,
                    ),
                  )}%`
                : "Not Set"}
            </strong>

            <small>
              {monthlyBudget.isConfigured
                ? `${formatCurrency(
                    monthlyBudget.remainingAmount,
                  )} remaining`
                : "Configure monthly budget"}
            </small>
          </div>
        </article>

        <article
          className={`financial-insight-card health ${budgetHealth.tone}`}
        >
          <div className="financial-insight-card-icon">
            <BrainCircuit size={20} />
          </div>

          <div>
            <span>Budget Health</span>

            <strong>{budgetHealth.label}</strong>

            <small>
              Health score: {budgetHealth.score}/100
            </small>
          </div>
        </article>

        <article className="financial-insight-card">
          <div className="financial-insight-card-icon">
            <Sparkles size={20} />
          </div>

          <div>
            <span>Categories Near Limit</span>

            <strong>
              {nearLimitCategories.length}
            </strong>

            <small>
              At or above the 75% threshold
            </small>
          </div>
        </article>
      </div>

      <div className="financial-recommendations">
        <div className="financial-recommendations-heading">
          <div className="financial-recommendations-heading-icon">
            <Lightbulb size={20} />
          </div>

          <div>
            <h3>Smart Recommendations</h3>

            <p>
              Suggested actions based on current spending behavior.
            </p>
          </div>
        </div>

        <div className="financial-recommendations-list">
          {recommendations.map(
            (recommendation) => (
              <div
                className={`financial-recommendation ${recommendation.tone}`}
                key={recommendation.id}
              >
                <span />

                <p>{recommendation.text}</p>
              </div>
            ),
          )}
        </div>
      </div>
    </section>
  );
}

export default FinancialInsights;
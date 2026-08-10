import "./BudgetAlerts.css";

import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Settings2,
  ShieldAlert,
} from "lucide-react";

import type {
  BudgetProgress,
  CategoryBudgetProgress,
} from "../../types/Budget";

interface BudgetAlertsProps {
  monthlyBudget: BudgetProgress;
  categories: CategoryBudgetProgress[];
  onManageBudgets: () => void;
}

type AlertTone =
  | "warning"
  | "critical"
  | "danger";

interface BudgetAlertItem {
  id: string;
  title: string;
  message: string;
  tone: AlertTone;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
}

function getToneFromUsage(
  usagePercentage: number,
): AlertTone | null {
  if (usagePercentage >= 100) {
    return "danger";
  }

  if (usagePercentage >= 90) {
    return "critical";
  }

  if (usagePercentage >= 75) {
    return "warning";
  }

  return null;
}

function BudgetAlerts({
  monthlyBudget,
  categories,
  onManageBudgets,
}: BudgetAlertsProps) {
  const alerts: BudgetAlertItem[] = [];

  if (
    monthlyBudget.isConfigured &&
    monthlyBudget.usagePercentage >= 75
  ) {
    const tone =
      getToneFromUsage(
        monthlyBudget.usagePercentage,
      ) ?? "warning";

    if (monthlyBudget.usagePercentage >= 100) {
      alerts.push({
        id: "monthly-budget-over",
        title: "Monthly budget exceeded",
        message: `Spending is ${formatCurrency(
          Math.abs(monthlyBudget.remainingAmount),
        )} above the monthly limit.`,
        tone,
      });
    } else {
      alerts.push({
        id: "monthly-budget-threshold",
        title: `${Math.round(
          monthlyBudget.usagePercentage,
        )}% of the monthly budget used`,
        message: `${formatCurrency(
          monthlyBudget.remainingAmount,
        )} remains available for this month.`,
        tone,
      });
    }
  }

  categories.forEach(
    (category) => {
      const tone =
        getToneFromUsage(
          category.usagePercentage,
        );

      if (!tone) {
        return;
      }

      if (category.usagePercentage >= 100) {
        alerts.push({
          id: `category-${category.category}-over`,
          title: `${category.category} is over budget`,
          message: `This category has exceeded its limit by ${formatCurrency(
            Math.abs(category.remainingAmount),
          )}.`,
          tone,
        });

        return;
      }

      alerts.push({
        id: `category-${category.category}-threshold`,
        title: `${category.category} is at ${Math.round(
          category.usagePercentage,
        )}%`,
        message: `${formatCurrency(
          category.remainingAmount,
        )} remains in this category budget.`,
        tone,
      });
    },
  );

  const sortedAlerts =
    [...alerts].sort(
      (firstAlert, secondAlert) => {
        const severity: Record<
          AlertTone,
          number
        > = {
          danger: 3,
          critical: 2,
          warning: 1,
        };

        return (
          severity[secondAlert.tone] -
          severity[firstAlert.tone]
        );
      },
    );

  return (
    <section
      className="budget-alerts"
      aria-labelledby="budget-alerts-title"
    >
      <div className="budget-alerts-header">
        <div>
          <span className="budget-alerts-eyebrow">
            Risk monitoring
          </span>

          <h2 id="budget-alerts-title">
            Budget Alerts
          </h2>

          <p>
            Automatic warnings appear when monthly or category
            spending reaches important thresholds.
          </p>
        </div>

        <button
          type="button"
          className="budget-alerts-action"
          onClick={onManageBudgets}
        >
          <Settings2 size={16} />
          Review Budgets
        </button>
      </div>

      {!monthlyBudget.isConfigured ? (
        <div className="budget-alerts-unconfigured">
          <div className="budget-alerts-unconfigured-icon">
            <ShieldAlert size={24} />
          </div>

          <div>
            <strong>
              Monthly budget monitoring is not active
            </strong>

            <p>
              Configure a monthly budget to receive overall spending
              warnings.
            </p>
          </div>

          <button
            type="button"
            onClick={onManageBudgets}
          >
            Set Monthly Budget
          </button>
        </div>
      ) : sortedAlerts.length === 0 ? (
        <div className="budget-alerts-clear">
          <CheckCircle2 size={24} />

          <div>
            <strong>
              All budgets are within safe limits
            </strong>

            <p>
              Monthly and configured category spending are currently
              below the 75% warning threshold.
            </p>
          </div>
        </div>
      ) : (
        <div className="budget-alerts-list">
          {sortedAlerts.map(
            (alert) => {
              const AlertIcon =
                alert.tone === "danger"
                  ? ShieldAlert
                  : alert.tone ===
                      "critical"
                    ? AlertCircle
                    : AlertTriangle;

              return (
                <article
                  className={`budget-alert-item ${alert.tone}`}
                  key={alert.id}
                >
                  <div className="budget-alert-item-icon">
                    <AlertIcon size={20} />
                  </div>

                  <div className="budget-alert-item-copy">
                    <strong>{alert.title}</strong>

                    <p>{alert.message}</p>
                  </div>

                  <span className="budget-alert-item-badge">
                    {alert.tone === "danger"
                      ? "Over Budget"
                      : alert.tone ===
                          "critical"
                        ? "Critical"
                        : "Warning"}
                  </span>
                </article>
              );
            },
          )}
        </div>
      )}
    </section>
  );
}

export default BudgetAlerts;
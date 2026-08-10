import "./BudgetCategoryOverview.css";

import {
  AlertTriangle,
  Layers3,
  Settings2,
} from "lucide-react";

import type {
  CategoryBudgetProgress,
} from "../../types/Budget";

interface BudgetCategoryOverviewProps {
  categories: CategoryBudgetProgress[];
  onManageBudgets: () => void;
}

function getStatusClass(status: string): string {
  return status
    .toLowerCase()
    .replaceAll(" ", "-");
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
}

function BudgetCategoryOverview({
  categories,
  onManageBudgets,
}: BudgetCategoryOverviewProps) {
  return (
    <section
      className="budget-category-overview"
      aria-labelledby="budget-category-overview-title"
    >
      <div className="budget-category-overview-header">
        <div>
          <span className="budget-category-overview-eyebrow">
            Spending distribution
          </span>

          <h2 id="budget-category-overview-title">
            Category Budget Overview
          </h2>

          <p>
            Categories are sorted by highest budget usage so the areas
            needing attention appear first.
          </p>
        </div>

        <button
          type="button"
          className="budget-category-overview-action"
          onClick={onManageBudgets}
        >
          <Settings2 size={16} />
          Manage Categories
        </button>
      </div>

      {categories.length === 0 ? (
        <div className="budget-category-overview-empty">
          <div className="budget-category-overview-empty-icon">
            <Layers3 size={26} />
          </div>

          <div>
            <strong>No category budgets configured</strong>

            <p>
              Add category budgets to compare spending across rent,
              electricity, maintenance, salaries, and other expenses.
            </p>
          </div>

          <button
            type="button"
            onClick={onManageBudgets}
          >
            Set Category Budgets
          </button>
        </div>
      ) : (
        <div className="budget-category-overview-list">
          {categories.map((category) => {
            const displayedUsage = Math.max(
              0,
              Math.round(category.usagePercentage),
            );

            const progressWidth = Math.min(
              displayedUsage,
              100,
            );

            const statusClass =
              getStatusClass(category.status);

            return (
              <article
                className={`budget-category-item ${statusClass}`}
                key={category.category}
              >
                <div className="budget-category-item-heading">
                  <div>
                    <h3>{category.category}</h3>

                    <span>
                      {formatCurrency(category.spentAmount)} spent
                    </span>
                  </div>

                  <div className="budget-category-item-usage">
                    <strong>{displayedUsage}%</strong>

                    <span>{category.status}</span>
                  </div>
                </div>

                <div
                  className="budget-category-progress-track"
                  role="progressbar"
                  aria-label={`${category.category} budget usage`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progressWidth}
                >
                  <span
                    style={{
                      width: `${progressWidth}%`,
                    }}
                  />
                </div>

                <div className="budget-category-item-footer">
                  <span>
                    Budget{" "}
                    <strong>
                      {formatCurrency(category.budgetAmount)}
                    </strong>
                  </span>

                  <span>
                    Remaining{" "}
                    <strong>
                      {formatCurrency(category.remainingAmount)}
                    </strong>
                  </span>
                </div>

                {category.usagePercentage >= 100 && (
                  <div className="budget-category-over-budget-message">
                    <AlertTriangle size={15} />

                    <span>
                      Over budget by{" "}
                      {formatCurrency(
                        Math.abs(category.remainingAmount),
                      )}
                    </span>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default BudgetCategoryOverview;

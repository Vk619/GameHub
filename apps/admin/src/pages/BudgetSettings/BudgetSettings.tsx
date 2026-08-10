import {
  CalendarDays,
} from "lucide-react";
import {
  useMemo,
  useState,
} from "react";

import BudgetSummary from "../../components/budget/BudgetSummary/BudgetSummary";
import CategoryBudgetTable from "../../components/budget/CategoryBudgetTable/CategoryBudgetTable";
import MonthlyBudgetCard from "../../components/budget/MonthlyBudgetCard/MonthlyBudgetCard";

import {
  useBudgetContext,
} from "../../context/BudgetContext";

import type {
  ExpenseCategory,
} from "../../types/Expense";

import "./BudgetSettings.css";

function getCurrentMonthKey() {
  const today =
    new Date();

  return `${today.getFullYear()}-${String(
    today.getMonth() + 1,
  ).padStart(2, "0")}`;
}

function formatMonthLabel(
  monthKey: string,
) {
  const [
    year,
    month,
  ] =
    monthKey
      .split("-")
      .map(Number);

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      month: "long",
      year: "numeric",
    },
  ).format(
    new Date(
      year,
      month - 1,
      1,
    ),
  );
}

function BudgetSettings() {
  const [
    selectedMonth,
    setSelectedMonth,
  ] =
    useState(
      getCurrentMonthKey,
    );

  const {
    getMonthlyBudget,
    getMonthlyBudgetProgress,
    getAllCategoryBudgetProgress,
    setMonthlyBudget,
    setCategoryBudget,
    deleteMonthlyBudget,
    deleteCategoryBudget,
  } =
    useBudgetContext();

  const monthLabel =
    formatMonthLabel(
      selectedMonth,
    );

  const monthlyBudget =
    getMonthlyBudget(
      selectedMonth,
    );

  const monthlyProgress =
    getMonthlyBudgetProgress(
      selectedMonth,
    );

  const categoryRows =
    getAllCategoryBudgetProgress(
      selectedMonth,
    );

  const allocatedBudget =
    useMemo(
      () =>
        categoryRows.reduce(
          (
            total,
            row,
          ) =>
            total +
            row.budgetAmount,
          0,
        ),
      [categoryRows],
    );

  const remainingToAllocate =
    monthlyProgress.budgetAmount -
    allocatedBudget;

  return (
    <main className="budget-settings-page">
      <header className="budget-page-header">
        <div>
          <span className="budget-page-kicker">
            Expense Management
          </span>

          <h1>
            Budget Settings
          </h1>

          <p>
            Plan monthly spending,
            allocate category limits,
            and track budget usage.
          </p>
        </div>

        <label className="budget-month-picker">
          <CalendarDays
            size={18}
          />

          <span>Budget month</span>

          <input
            type="month"
            value={selectedMonth}
            onChange={(event) =>
              setSelectedMonth(
                event.target.value,
              )
            }
          />
        </label>
      </header>

      <BudgetSummary
        monthlyBudget={
          monthlyProgress.budgetAmount
        }
        allocatedBudget={
          allocatedBudget
        }
        remainingToAllocate={
          remainingToAllocate
        }
        spentAmount={
          monthlyProgress.spentAmount
        }
      />

      {remainingToAllocate < 0 && (
        <div className="budget-warning-banner">
          Category allocations exceed
          the monthly budget by{" "}
          {new Intl.NumberFormat(
            "en-IN",
            {
              style: "currency",
              currency: "INR",
            },
          ).format(
            Math.abs(
              remainingToAllocate,
            ),
          )}
          .
        </div>
      )}

      <div className="budget-content-grid">
        <MonthlyBudgetCard
          monthLabel={
            monthLabel
          }
          currentAmount={
            monthlyBudget?.amount ??
            0
          }
          allocatedAmount={allocatedBudget}
        unallocatedAmount={remainingToAllocate}
          spentAmount={
            monthlyProgress.spentAmount
          }
          usagePercentage={
            monthlyProgress.usagePercentage
          }
          status={
            monthlyProgress.status
          }
          onSave={(
            amount,
          ) =>
            setMonthlyBudget({
              monthKey:
                selectedMonth,
              amount,
            })
          }
          onDelete={() =>
            deleteMonthlyBudget(
              selectedMonth,
            )
          }
        />

        <aside className="budget-guide-panel">
          <span className="budget-eyebrow">
            Alert guide
          </span>

          <h2>
            Budget Health
          </h2>

          <div className="budget-guide-list">
            <div>
              <span className="guide-dot safe" />
              <p>
                <strong>
                  Safe
                </strong>
                Below 75% used
              </p>
            </div>

            <div>
              <span className="guide-dot warning" />
              <p>
                <strong>
                  Warning
                </strong>
                75% to 89.99% used
              </p>
            </div>

            <div>
              <span className="guide-dot critical" />
              <p>
                <strong>
                  Critical
                </strong>
                90% to 99.99% used
              </p>
            </div>

            <div>
              <span className="guide-dot over" />
              <p>
                <strong>
                  Over Budget
                </strong>
                100% or more used
              </p>
            </div>
          </div>
        </aside>
      </div>

      <CategoryBudgetTable
        rows={categoryRows}
        onSave={(
          category:
            ExpenseCategory,
          amount,
        ) =>
          setCategoryBudget({
            monthKey:
              selectedMonth,
            category,
            amount,
          })
        }
        onDelete={(
          category:
            ExpenseCategory,
        ) =>
          deleteCategoryBudget(
            selectedMonth,
            category,
          )
        }
      />
    </main>
  );
}

export default BudgetSettings;

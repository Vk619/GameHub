import {
  Save,
  Trash2,
} from "lucide-react";
import {
  useEffect,
  useState,
} from "react";

import type {
  ExpenseCategory,
} from "../../../types/Expense";

import type {
  CategoryBudgetProgress,
} from "../../../types/Budget";

interface CategoryBudgetTableProps {
  rows: CategoryBudgetProgress[];
  onSave: (
    category: ExpenseCategory,
    amount: number,
  ) => {
    success: boolean;
    message?: string;
  };
  onDelete: (
    category: ExpenseCategory,
  ) => {
    success: boolean;
    message?: string;
  };
}

const currencyFormatter =
  new Intl.NumberFormat(
    "en-IN",
    {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    },
  );

function CategoryBudgetTable({
  rows,
  onSave,
  onDelete,
}: CategoryBudgetTableProps) {
  const [
    amounts,
    setAmounts,
  ] =
    useState<
      Record<string, string>
    >({});

  const [
    messages,
    setMessages,
  ] =
    useState<
      Record<string, string>
    >({});

  useEffect(() => {
    const nextAmounts:
      Record<string, string> =
        {};

    rows.forEach((row) => {
      nextAmounts[
        row.category
      ] =
        row.budgetAmount > 0
          ? String(
              row.budgetAmount,
            )
          : "";
    });

    setAmounts(
      nextAmounts,
    );
    setMessages({});
  }, [rows]);

  function saveCategory(
    category: ExpenseCategory,
  ) {
    const result =
      onSave(
        category,
        Number(
          amounts[category],
        ),
      );

    setMessages(
      (current) => ({
        ...current,
        [category]:
          result.success
            ? "Saved"
            : result.message ??
              "Unable to save",
      }),
    );
  }

  function deleteCategory(
    category: ExpenseCategory,
  ) {
    const result =
      onDelete(
        category,
      );

    if (result.success) {
      setAmounts(
        (current) => ({
          ...current,
          [category]: "",
        }),
      );
    }

    setMessages(
      (current) => ({
        ...current,
        [category]:
          result.success
            ? "Deleted"
            : result.message ??
              "Unable to delete",
      }),
    );
  }

  return (
    <section className="budget-panel category-budget-panel">
      <div className="budget-panel-heading">
        <div>
          <span className="budget-eyebrow">
            Detailed controls
          </span>

          <h2>
            Category Budgets
          </h2>

          <p>
            Allocate limits for each
            expense category.
          </p>
        </div>
      </div>

      <div className="category-budget-table-wrap">
        <table className="category-budget-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Budget</th>
              <th>Spent</th>
              <th>Usage</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {rows.map(
              (row) => {
                const safeUsage =
                  Math.min(
                    Math.max(
                      row.usagePercentage,
                      0,
                    ),
                    100,
                  );

                return (
                  <tr
                    key={
                      row.category
                    }
                  >
                    <td>
                      <strong>
                        {row.category}
                      </strong>

                      {messages[
                        row.category
                      ] && (
                        <small>
                          {
                            messages[
                              row
                                .category
                            ]
                          }
                        </small>
                      )}
                    </td>

                    <td>
                      <div className="category-money-input">
                        <span>₹</span>

                        <input
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={
                            amounts[
                              row
                                .category
                            ] ?? ""
                          }
                          onChange={(
                            event,
                          ) =>
                            setAmounts(
                              (
                                current,
                              ) => ({
                                ...current,
                                [row.category]:
                                  event
                                    .target
                                    .value,
                              }),
                            )
                          }
                          placeholder="0"
                        />
                      </div>
                    </td>

                    <td>
                      {currencyFormatter.format(
                        row.spentAmount,
                      )}
                    </td>

                    <td>
                      <div className="category-usage">
                        <span>
                          {row.usagePercentage.toFixed(
                            1,
                          )}
                          %
                        </span>

                        <div className="category-usage-track">
                          <div
                            className={`category-usage-fill budget-progress-${row.status
                              .toLowerCase()
                              .replace(
                                " ",
                                "-",
                              )}`}
                            style={{
                              width: `${safeUsage}%`,
                            }}
                          />
                        </div>
                      </div>
                    </td>

                    <td>
                      <span
                        className={`budget-status budget-status-${row.status
                          .toLowerCase()
                          .replace(
                            " ",
                            "-",
                          )}`}
                      >
                        {row.isConfigured
                          ? row.status
                          : "Not Set"}
                      </span>
                    </td>

                    <td>
                      <div className="category-actions">
                        <button
                          className="budget-icon-button save"
                          type="button"
                          title={`Save ${row.category} budget`}
                          onClick={() =>
                            saveCategory(
                              row.category,
                            )
                          }
                        >
                          <Save
                            size={
                              16
                            }
                          />
                        </button>

                        <button
                          className="budget-icon-button delete"
                          type="button"
                          title={`Delete ${row.category} budget`}
                          disabled={
                            !row.isConfigured
                          }
                          onClick={() =>
                            deleteCategory(
                              row.category,
                            )
                          }
                        >
                          <Trash2
                            size={
                              16
                            }
                          />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              },
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default CategoryBudgetTable;

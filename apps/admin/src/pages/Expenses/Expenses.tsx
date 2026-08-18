import {
  useMemo,
  useState,
} from "react";

import {
  CalendarDays,
  CircleDollarSign,
  IndianRupee,
  Pencil,
  Plus,
  Search,
  Trash2,
  WalletCards,
} from "lucide-react";

import ExpenseDialog from "../../components/expenses/ExpenseDialog";
import ExportToolbar from "../../components/ExportToolbar/ExportToolbar";
import type { ExportColumn } from "../../utils/export/exportTypes";

import {
  EXPENSE_CATEGORIES,
  EXPENSE_PAYMENT_METHODS,
  type Expense,
  type ExpenseCategory,
  type ExpensePaymentMethod,
} from "../../types/Expense";

import {
  useExpenseContext,
} from "../../context/ExpenseContext";

import {
  useUserContext,
} from "../../context/UserContext";

import {
  hasPermission,
} from "../../permissions/permissions";

import "./Expenses.css";

type CategoryFilter =
  | "All"
  | ExpenseCategory;

type PaymentFilter =
  | "All"
  | ExpensePaymentMethod;

type DateFilter =
  | "All"
  | "Today"
  | "This Week"
  | "This Month";

function formatCurrency(
  amount: number,
): string {
  return new Intl.NumberFormat(
    "en-IN",
    {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    },
  ).format(amount);
}

function formatDate(
  date: Date,
): string {
  return new Intl.DateTimeFormat(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    },
  ).format(date);
}

function isSameDay(
  firstDate: Date,
  secondDate: Date,
): boolean {
  return (
    firstDate.getFullYear() ===
      secondDate.getFullYear() &&
    firstDate.getMonth() ===
      secondDate.getMonth() &&
    firstDate.getDate() ===
      secondDate.getDate()
  );
}

function isInCurrentWeek(
  date: Date,
  referenceDate: Date,
): boolean {
  const currentDay =
    referenceDate.getDay();

  const differenceToMonday =
    currentDay === 0
      ? -6
      : 1 - currentDay;

  const weekStart =
    new Date(referenceDate);

  weekStart.setDate(
    referenceDate.getDate() +
      differenceToMonday,
  );

  weekStart.setHours(
    0,
    0,
    0,
    0,
  );

  const weekEnd =
    new Date(weekStart);

  weekEnd.setDate(
    weekStart.getDate() + 7,
  );

  return (
    date >= weekStart &&
    date < weekEnd
  );
}

function isInCurrentMonth(
  date: Date,
  referenceDate: Date,
): boolean {
  return (
    date.getFullYear() ===
      referenceDate.getFullYear() &&
    date.getMonth() ===
      referenceDate.getMonth()
  );
}

function Expenses() {
  const {
    expenses,
    deleteExpense,
  } = useExpenseContext();

  const {
    currentUser,
  } = useUserContext();

  const canCreateExpense =
    hasPermission(
      currentUser.role,
      "create_expense",
    );

  const canEditExpense =
    hasPermission(
      currentUser.role,
      "edit_expense",
    );

  const canDeleteExpense =
    hasPermission(
      currentUser.role,
      "delete_expense",
    );

  const canExportExpenses =
    hasPermission(
      currentUser.role,
      "export_data",
    );

  const [
    searchTerm,
    setSearchTerm,
  ] = useState("");

  const [
    categoryFilter,
    setCategoryFilter,
  ] = useState<CategoryFilter>(
    "All",
  );

  const [
    paymentFilter,
    setPaymentFilter,
  ] = useState<PaymentFilter>(
    "All",
  );

  const [
    dateFilter,
    setDateFilter,
  ] = useState<DateFilter>(
    "All",
  );

  const [
    isDialogOpen,
    setIsDialogOpen,
  ] = useState(false);

  const [
    selectedExpense,
    setSelectedExpense,
  ] = useState<
    Expense | undefined
  >(undefined);

  const [
    pendingDelete,
    setPendingDelete,
  ] = useState<
    Expense | undefined
  >(undefined);

  const [
    exportVisibleExpenses,
    setExportVisibleExpenses,
  ] = useState<Expense[]>([]);

  const expenseExportColumns =
    useMemo<
      ExportColumn<Expense>[]
    >(
      () => [
        {
          header: "Expense ID",
          value: (expense) =>
            expense.id,
        },
        {
          header: "Expense Date",
          value: (expense) =>
            formatDate(
              expense.expenseDate,
            ),
        },
        {
          header: "Description",
          value: (expense) =>
            expense.description,
        },
        {
          header: "Notes",
          value: (expense) =>
            expense.notes || "",
        },
        {
          header: "Category",
          value: (expense) =>
            expense.category,
        },
        {
          header: "Payment Method",
          value: (expense) =>
            expense.paymentMethod,
        },
        {
          header: "Recorded By",
          value: (expense) =>
            expense.createdBy ||
            "Admin",
        },
        {
          header: "Amount",
          value: (expense) =>
            expense.amount.toFixed(2),
        },
      ],
      [],
    );

  const now =
    new Date();

  const filteredExpenses =
    useMemo(
      () => {
        const normalizedSearch =
          searchTerm
            .trim()
            .toLowerCase();

        return [...expenses]
          .filter(
            (expense) => {
              const matchesSearch =
                !normalizedSearch ||
                expense.description
                  .toLowerCase()
                  .includes(
                    normalizedSearch,
                  ) ||
                expense.category
                  .toLowerCase()
                  .includes(
                    normalizedSearch,
                  ) ||
                expense.paymentMethod
                  .toLowerCase()
                  .includes(
                    normalizedSearch,
                  ) ||
                expense.createdBy
                  ?.toLowerCase()
                  .includes(
                    normalizedSearch,
                  );

              const matchesCategory =
                categoryFilter ===
                  "All" ||
                expense.category ===
                  categoryFilter;

              const matchesPayment =
                paymentFilter ===
                  "All" ||
                expense.paymentMethod ===
                  paymentFilter;

              let matchesDate =
                true;

              if (
                dateFilter ===
                "Today"
              ) {
                matchesDate =
                  isSameDay(
                    expense.expenseDate,
                    now,
                  );
              }

              if (
                dateFilter ===
                "This Week"
              ) {
                matchesDate =
                  isInCurrentWeek(
                    expense.expenseDate,
                    now,
                  );
              }

              if (
                dateFilter ===
                "This Month"
              ) {
                matchesDate =
                  isInCurrentMonth(
                    expense.expenseDate,
                    now,
                  );
              }

              return (
                matchesSearch &&
                matchesCategory &&
                matchesPayment &&
                matchesDate
              );
            },
          )
          .sort(
            (
              firstExpense,
              secondExpense,
            ) =>
              secondExpense.expenseDate.getTime() -
              firstExpense.expenseDate.getTime(),
          );
      },
      [
        expenses,
        searchTerm,
        categoryFilter,
        paymentFilter,
        dateFilter,
      ],
    );

  const visibleExpenses =
    canExportExpenses
      ? exportVisibleExpenses
      : filteredExpenses;

  const todayTotal =
    useMemo(
      () =>
        expenses
          .filter(
            (expense) =>
              isSameDay(
                expense.expenseDate,
                now,
              ),
          )
          .reduce(
            (
              total,
              expense,
            ) =>
              total +
              expense.amount,
            0,
          ),
      [expenses],
    );

  const monthTotal =
    useMemo(
      () =>
        expenses
          .filter(
            (expense) =>
              isInCurrentMonth(
                expense.expenseDate,
                now,
              ),
          )
          .reduce(
            (
              total,
              expense,
            ) =>
              total +
              expense.amount,
            0,
          ),
      [expenses],
    );

  const filteredTotal =
    useMemo(
      () =>
        visibleExpenses.reduce(
          (
            total,
            expense,
          ) =>
            total +
            expense.amount,
          0,
        ),
      [visibleExpenses],
    );

  function openCreateDialog() {
    if (!canCreateExpense) {
      window.alert(
        "You do not have permission to add expenses.",
      );
      return;
    }

    setSelectedExpense(undefined);
    setIsDialogOpen(true);
  }

  function openEditDialog(
    expense: Expense,
  ) {
    if (!canEditExpense) {
      window.alert(
        "You do not have permission to edit expenses.",
      );
      return;
    }

    setSelectedExpense(expense);
    setIsDialogOpen(true);
  }

  function closeDialog() {
    setIsDialogOpen(false);
    setSelectedExpense(undefined);
  }

  function confirmDelete() {
    if (!pendingDelete) {
      return;
    }

    if (!canDeleteExpense) {
      window.alert(
        "You do not have permission to delete expenses.",
      );
      setPendingDelete(undefined);
      return;
    }

    deleteExpense(
      pendingDelete.id,
    );

    setPendingDelete(undefined);
  }

  return (
    <main className="expenses-page">
      <header className="expenses-page-header">
        <div>
          <span className="expenses-page-eyebrow">
            Finance
          </span>

          <h1>
            Expense Management
          </h1>

          <p>
            Track café operating costs,
            vendor payments, and daily
            spending.
          </p>
        </div>

        {canCreateExpense && (
          <button
            type="button"
            className="expenses-add-button"
            onClick={openCreateDialog}
          >
            <Plus size={18} />
            Add Expense
          </button>
        )}
      </header>

      <section className="expenses-summary-grid">
        <article className="expenses-summary-card">
          <span className="expenses-summary-icon">
            <CalendarDays size={20} />
          </span>

          <div>
            <p>
              Today&apos;s Expenses
            </p>

            <strong>
              {formatCurrency(
                todayTotal,
              )}
            </strong>
          </div>
        </article>

        <article className="expenses-summary-card">
          <span className="expenses-summary-icon">
            <CircleDollarSign size={20} />
          </span>

          <div>
            <p>This Month</p>

            <strong>
              {formatCurrency(
                monthTotal,
              )}
            </strong>
          </div>
        </article>

        <article className="expenses-summary-card">
          <span className="expenses-summary-icon">
            <WalletCards size={20} />
          </span>

          <div>
            <p>Visible Total</p>

            <strong>
              {formatCurrency(
                filteredTotal,
              )}
            </strong>
          </div>
        </article>

        <article className="expenses-summary-card">
          <span className="expenses-summary-icon">
            <IndianRupee size={20} />
          </span>

          <div>
            <p>Total Records</p>

            <strong>
              {visibleExpenses.length}
            </strong>
          </div>
        </article>
      </section>

      <section className="expenses-panel">
        <div className="expenses-filters">
          <label className="expenses-search">
            <Search size={17} />

            <input
              type="search"
              value={searchTerm}
              onChange={
                (event) =>
                  setSearchTerm(
                    event.target.value,
                  )
              }
              placeholder="Search expenses"
            />
          </label>

          <select
            value={categoryFilter}
            onChange={
              (event) =>
                setCategoryFilter(
                  event.target
                    .value as CategoryFilter,
                )
            }
            aria-label="Filter by category"
          >
            <option value="All">
              All Categories
            </option>

            {EXPENSE_CATEGORIES.map(
              (category) => (
                <option
                  key={category}
                  value={category}
                >
                  {category}
                </option>
              ),
            )}
          </select>

          <select
            value={paymentFilter}
            onChange={
              (event) =>
                setPaymentFilter(
                  event.target
                    .value as PaymentFilter,
                )
            }
            aria-label="Filter by payment method"
          >
            <option value="All">
              All Payments
            </option>

            {EXPENSE_PAYMENT_METHODS.map(
              (method) => (
                <option
                  key={method}
                  value={method}
                >
                  {method}
                </option>
              ),
            )}
          </select>

          <select
            value={dateFilter}
            onChange={
              (event) =>
                setDateFilter(
                  event.target
                    .value as DateFilter,
                )
            }
            aria-label="Filter by date"
          >
            <option value="All">
              All Dates
            </option>
            <option value="Today">
              Today
            </option>
            <option value="This Week">
              This Week
            </option>
            <option value="This Month">
              This Month
            </option>
          </select>
        </div>

        {canExportExpenses && (
          <div className="expenses-export-wrapper">
            <ExportToolbar
              rows={filteredExpenses}
              columns={expenseExportColumns}
              moduleName="Expenses"
              sheetName="Expenses"
              initialPreset="all"
              getRowDate={(expense) =>
                expense.expenseDate
              }
              onFilteredRowsChange={
                setExportVisibleExpenses
              }
            />
          </div>
        )}

        {visibleExpenses.length ===
        0 ? (
          <div className="expenses-empty-state">
            <span>
              <WalletCards size={30} />
            </span>

            <h2>No expenses found</h2>

            <p>
              Add your first expense or
              change the current filters.
            </p>

            {canCreateExpense && (
              <button
                type="button"
                onClick={openCreateDialog}
              >
                <Plus size={17} />
                Add Expense
              </button>
            )}
          </div>
        ) : (
          <div className="expenses-table-wrapper">
            <table className="expenses-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Payment</th>
                  <th>Recorded By</th>
                  <th>Amount</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>

              <tbody>
                {visibleExpenses.map(
                  (expense) => (
                    <tr key={expense.id}>
                      <td>
                        {formatDate(
                          expense.expenseDate,
                        )}
                      </td>

                      <td>
                        <div className="expenses-description-cell">
                          <strong>
                            {expense.description}
                          </strong>

                          {expense.notes && (
                            <span>
                              {expense.notes}
                            </span>
                          )}
                        </div>
                      </td>

                      <td>
                        <span className="expenses-category-badge">
                          {expense.category}
                        </span>
                      </td>

                      <td>
                        {expense.paymentMethod}
                      </td>

                      <td>
                        {expense.createdBy ||
                          "Admin"}
                      </td>

                      <td className="expenses-amount-cell">
                        {formatCurrency(
                          expense.amount,
                        )}
                      </td>

                      <td>
                        <div className="expenses-row-actions">
                          {canEditExpense && (
                            <button
                              type="button"
                              onClick={
                                () =>
                                  openEditDialog(
                                    expense,
                                  )
                              }
                              aria-label={`Edit ${expense.description}`}
                            >
                              <Pencil size={16} />
                            </button>
                          )}

                          {canDeleteExpense && (
                            <button
                              type="button"
                              className="danger"
                              onClick={
                                () =>
                                  setPendingDelete(
                                    expense,
                                  )
                              }
                              aria-label={`Delete ${expense.description}`}
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ExpenseDialog
        isOpen={isDialogOpen}
        expense={selectedExpense}
        onClose={closeDialog}
      />

      {pendingDelete &&
        canDeleteExpense && (
        <div className="expenses-delete-backdrop">
          <section
            className="expenses-delete-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-expense-title"
          >
            <span className="expenses-delete-icon">
              <Trash2 size={22} />
            </span>

            <h2 id="delete-expense-title">
              Delete Expense?
            </h2>

            <p>
              You are about to delete
              <strong>
                {" "}
                {pendingDelete.description}
              </strong>
              . This action cannot be
              undone.
            </p>

            <div className="expenses-delete-actions">
              <button
                type="button"
                onClick={
                  () =>
                    setPendingDelete(
                      undefined,
                    )
                }
              >
                Cancel
              </button>

              <button
                type="button"
                className="danger"
                onClick={confirmDelete}
              >
                Delete Expense
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

export default Expenses;
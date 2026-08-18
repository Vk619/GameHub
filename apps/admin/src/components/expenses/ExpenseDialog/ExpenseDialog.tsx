import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";

import {
  CalendarDays,
  IndianRupee,
  NotebookPen,
  ReceiptText,
  Tag,
  UserRound,
  WalletCards,
  X,
} from "lucide-react";

import {
  EXPENSE_CATEGORIES,
  EXPENSE_PAYMENT_METHODS,
  type Expense,
  type ExpenseCategory,
  type ExpensePaymentMethod,
} from "../../../types/Expense";

import {
  useExpenseContext,
} from "../../../context/ExpenseContext";

import {
  useUserContext,
} from "../../../context/UserContext";

import {
  hasPermission,
} from "../../../permissions/permissions";

import "./ExpenseDialog.css";

interface ExpenseDialogProps {
  isOpen: boolean;

  expense?: Expense;

  onClose: () => void;

  onSaved?: (
    expense: Expense,
  ) => void;
}

interface ExpenseFormState {
  expenseDate: string;

  category: ExpenseCategory;

  description: string;

  amount: string;

  paymentMethod:
    ExpensePaymentMethod;

  notes: string;

  createdBy: string;
}

interface ExpenseFormErrors {
  expenseDate?: string;

  description?: string;

  amount?: string;

  form?: string;
}

function toDateInputValue(
  date: Date,
): string {
  const year =
    date.getFullYear();

  const month =
    String(
      date.getMonth() + 1,
    ).padStart(2, "0");

  const day =
    String(
      date.getDate(),
    ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function createInitialFormState(
  expense?: Expense,
): ExpenseFormState {
  return {
    expenseDate:
      toDateInputValue(
        expense?.expenseDate ??
          new Date(),
      ),

    category:
      expense?.category ??
      "Electricity",

    description:
      expense?.description ??
      "",

    amount:
      expense
        ? String(
            expense.amount,
          )
        : "",

    paymentMethod:
      expense?.paymentMethod ??
      "Cash",

    notes:
      expense?.notes ??
      "",

    createdBy:
      expense?.createdBy ??
      "",
  };
}

function createLocalDate(
  value: string,
): Date {
  const [
    year,
    month,
    day,
  ] = value
    .split("-")
    .map(Number);

  return new Date(
    year,
    month - 1,
    day,
  );
}

function ExpenseDialog({
  isOpen,
  expense,
  onClose,
  onSaved,
}: ExpenseDialogProps) {
  const {
    createExpense,
    updateExpense,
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

  const [
    form,
    setForm,
  ] = useState<ExpenseFormState>(
    () =>
      createInitialFormState(
        expense,
      ),
  );

  const [
    errors,
    setErrors,
  ] = useState<ExpenseFormErrors>(
    {},
  );

  const [
    isSaving,
    setIsSaving,
  ] = useState(false);

  const isEditMode =
    Boolean(expense);

  const dialogTitle =
    isEditMode
      ? "Edit Expense"
      : "Add Expense";

  const submitLabel =
    isEditMode
      ? "Save Changes"
      : "Add Expense";

  const formattedPreviewAmount =
    useMemo(
      () => {
        const numericAmount =
          Number(form.amount);

        if (
          !Number.isFinite(
            numericAmount,
          ) ||
          numericAmount <= 0
        ) {
          return "₹0.00";
        }

        return new Intl.NumberFormat(
          "en-IN",
          {
            style:
              "currency",

            currency:
              "INR",

            minimumFractionDigits:
              2,
          },
        ).format(
          numericAmount,
        );
      },
      [form.amount],
    );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setForm(
      createInitialFormState(
        expense,
      ),
    );

    setErrors({});
    setIsSaving(false);
  }, [
    isOpen,
    expense,
  ]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleKeyDown(
      event: KeyboardEvent,
    ) {
      if (
        event.key ===
        "Escape"
      ) {
        onClose();
      }
    }

    document.addEventListener(
      "keydown",
      handleKeyDown,
    );

    document.body.style.overflow =
      "hidden";

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown,
      );

      document.body.style.overflow =
        "";
    };
  }, [
    isOpen,
    onClose,
  ]);

  if (!isOpen) {
    return null;
  }

  function updateField<
    Key extends keyof ExpenseFormState,
  >(
    key: Key,
    value: ExpenseFormState[Key],
  ) {
    setForm(
      (currentForm) => ({
        ...currentForm,

        [key]:
          value,
      }),
    );

    setErrors(
      (currentErrors) => ({
        ...currentErrors,

        [key]:
          undefined,

        form:
          undefined,
      }),
    );
  }

  function validateForm():
    ExpenseFormErrors {
    const nextErrors:
      ExpenseFormErrors = {};

    if (!form.expenseDate) {
      nextErrors.expenseDate =
        "Please select an expense date.";
    }

    if (
      form.description
        .trim()
        .length < 2
    ) {
      nextErrors.description =
        "Enter at least 2 characters.";
    }

    const numericAmount =
      Number(form.amount);

    if (
      !Number.isFinite(
        numericAmount,
      ) ||
      numericAmount <= 0
    ) {
      nextErrors.amount =
        "Enter an amount greater than ₹0.";
    }

    return nextErrors;
  }

  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (
      expense &&
      !canEditExpense
    ) {
      setErrors({
        form:
          "You do not have permission to edit expenses.",
      });
      return;
    }

    if (
      !expense &&
      !canCreateExpense
    ) {
      setErrors({
        form:
          "You do not have permission to add expenses.",
      });
      return;
    }

    const validationErrors =
      validateForm();

    if (
      Object.keys(
        validationErrors,
      ).length > 0
    ) {
      setErrors(
        validationErrors,
      );

      return;
    }

    setIsSaving(true);

    const input = {
      expenseDate:
        createLocalDate(
          form.expenseDate,
        ),

      category:
        form.category,

      description:
        form.description,

      amount:
        Number(
          form.amount,
        ),

      paymentMethod:
        form.paymentMethod,

      notes:
        form.notes,

      createdBy:
        expense?.createdBy ||
        currentUser.name,
    };

    const result =
      expense
        ? updateExpense(
            expense.id,
            input,
          )
        : createExpense(
            input,
          );

    if (
      !result.success ||
      !result.expense
    ) {
      setErrors({
        form:
          result.message ??
          "The expense could not be saved.",
      });

      setIsSaving(false);

      return;
    }

    onSaved?.(
      result.expense,
    );

    onClose();
  }

  function handleBackdropClick(
    event:
      React.MouseEvent<HTMLDivElement>,
  ) {
    if (
      event.target ===
      event.currentTarget
    ) {
      onClose();
    }
  }

  return (
    <div
      className="expense-dialog-backdrop"
      onMouseDown={
        handleBackdropClick
      }
      role="presentation"
    >
      <section
        className="expense-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="expense-dialog-title"
      >
        <header className="expense-dialog-header">
          <div className="expense-dialog-heading">
            <span
              className="expense-dialog-heading-icon"
              aria-hidden="true"
            >
              <ReceiptText
                size={22}
              />
            </span>

            <div>
              <h2
                id="expense-dialog-title"
              >
                {dialogTitle}
              </h2>

              <p>
                Record business spending
                accurately.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="expense-dialog-close"
            onClick={onClose}
            aria-label="Close expense dialog"
          >
            <X size={20} />
          </button>
        </header>

        <form
          className="expense-dialog-form"
          onSubmit={
            handleSubmit
          }
        >
          <div className="expense-dialog-amount-preview">
            <span>
              Expense amount
            </span>

            <strong>
              {formattedPreviewAmount}
            </strong>
          </div>

          {errors.form && (
            <div
              className="expense-dialog-error-banner"
              role="alert"
            >
              {errors.form}
            </div>
          )}

          <div className="expense-dialog-grid">
            <label className="expense-dialog-field">
              <span>
                <CalendarDays
                  size={15}
                />

                Expense date
              </span>

              <input
                type="date"
                value={
                  form.expenseDate
                }
                onChange={
                  (event) =>
                    updateField(
                      "expenseDate",
                      event.target.value,
                    )
                }
                aria-invalid={
                  Boolean(
                    errors.expenseDate,
                  )
                }
              />

              {errors.expenseDate && (
                <small>
                  {errors.expenseDate}
                </small>
              )}
            </label>

            <label className="expense-dialog-field">
              <span>
                <Tag
                  size={15}
                />

                Category
              </span>

              <select
                value={
                  form.category
                }
                onChange={
                  (event) =>
                    updateField(
                      "category",
                      event.target
                        .value as ExpenseCategory,
                    )
                }
              >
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
            </label>

            <label className="expense-dialog-field expense-dialog-field-wide">
              <span>
                <ReceiptText
                  size={15}
                />

                Description
              </span>

              <input
                type="text"
                value={
                  form.description
                }
                onChange={
                  (event) =>
                    updateField(
                      "description",
                      event.target.value,
                    )
                }
                placeholder="Example: Monthly electricity bill"
                maxLength={120}
                autoFocus
                aria-invalid={
                  Boolean(
                    errors.description,
                  )
                }
              />

              {errors.description && (
                <small>
                  {errors.description}
                </small>
              )}
            </label>

            <label className="expense-dialog-field">
              <span>
                <IndianRupee
                  size={15}
                />

                Amount
              </span>

              <input
                type="number"
                value={
                  form.amount
                }
                onChange={
                  (event) =>
                    updateField(
                      "amount",
                      event.target.value,
                    )
                }
                placeholder="0.00"
                min="0"
                step="0.01"
                inputMode="decimal"
                aria-invalid={
                  Boolean(
                    errors.amount,
                  )
                }
              />

              {errors.amount && (
                <small>
                  {errors.amount}
                </small>
              )}
            </label>

            <label className="expense-dialog-field">
              <span>
                <WalletCards
                  size={15}
                />

                Payment method
              </span>

              <select
                value={
                  form.paymentMethod
                }
                onChange={
                  (event) =>
                    updateField(
                      "paymentMethod",
                      event.target
                        .value as ExpensePaymentMethod,
                    )
                }
              >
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
            </label>

            <label className="expense-dialog-field">
              <span>
                <UserRound
                  size={15}
                />

                Recorded by
              </span>

              <input
                type="text"
                value={
                  form.createdBy
                }
                onChange={
                  (event) =>
                    updateField(
                      "createdBy",
                      event.target.value,
                    )
                }
                placeholder="Admin name"
                maxLength={80}
              />
            </label>

            <label className="expense-dialog-field expense-dialog-field-wide">
              <span>
                <NotebookPen
                  size={15}
                />

                Notes
              </span>

              <textarea
                value={
                  form.notes
                }
                onChange={
                  (event) =>
                    updateField(
                      "notes",
                      event.target.value,
                    )
                }
                placeholder="Optional notes about this expense"
                rows={4}
                maxLength={500}
              />
            </label>
          </div>

          <footer className="expense-dialog-footer">
            <button
              type="button"
              className="expense-dialog-button secondary"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="expense-dialog-button primary"
              disabled={isSaving}
            >
              {isSaving
                ? "Saving..."
                : submitLabel}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export default ExpenseDialog;
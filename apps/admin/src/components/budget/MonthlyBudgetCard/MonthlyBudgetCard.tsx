import {
  Save,
  Trash2,
} from "lucide-react";

import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

interface ActionResult {
  success: boolean;
  message?: string;
}

interface MonthlyBudgetCardProps {
  monthLabel: string;
  currentAmount: number;
  allocatedAmount: number;
  unallocatedAmount: number;
  spentAmount: number;
  usagePercentage: number;
  status: string;
  onSave: (
    amount: number,
  ) => ActionResult;
  onDelete: () => ActionResult;
}

const currencyFormatter = new Intl.NumberFormat(
  "en-IN",
  {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  },
);

function MonthlyBudgetCard({
  monthLabel,
  currentAmount,
  allocatedAmount,
  unallocatedAmount,
  spentAmount,
  usagePercentage,
  status,
  onSave,
  onDelete,
}: MonthlyBudgetCardProps) {
  const [amount, setAmount] = useState(
    currentAmount > 0
      ? String(currentAmount)
      : "",
  );

  const [message, setMessage] =
    useState("");

  useEffect(() => {
    setAmount(
      currentAmount > 0
        ? String(currentAmount)
        : "",
    );

    setMessage("");
  }, [currentAmount, monthLabel]);

  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const result = onSave(
      Number(amount),
    );

    setMessage(
      result.success
        ? "Monthly budget saved successfully."
        : result.message ??
            "Unable to save monthly budget.",
    );
  }

  function handleDelete() {
    const result = onDelete();

    setMessage(
      result.success
        ? "Monthly budget deleted."
        : result.message ??
            "Unable to delete monthly budget.",
    );
  }

  const safeUsage = Math.min(
    Math.max(usagePercentage, 0),
    100,
  );

  const statusClass = status
    .toLowerCase()
    .replaceAll(" ", "-");

  const remainingToSpend =
    currentAmount - spentAmount;

  return (
    <section className="budget-panel monthly-budget-card">
      <div className="budget-panel-heading">
        <div>
          <span className="budget-eyebrow">
            Overall spending limit
          </span>

          <h2>Monthly Budget</h2>

          <p>
            Set the maximum operating expense
            for {monthLabel}.
          </p>
        </div>

        <span
          className={`budget-status budget-status-${statusClass}`}
        >
          {currentAmount > 0
            ? status
            : "Not Set"}
        </span>
      </div>

      <form
        className="monthly-budget-form"
        onSubmit={handleSubmit}
      >
        <label>
          Budget amount

          <div className="budget-money-input">
            <span>₹</span>

            <input
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(event) =>
                setAmount(
                  event.target.value,
                )
              }
              placeholder="50000"
              required
            />
          </div>
        </label>

        <div className="budget-form-actions">
          <button
            className="budget-primary-button"
            type="submit"
          >
            <Save size={17} />
            Save Budget
          </button>

          <button
            className="budget-danger-button"
            type="button"
            disabled={currentAmount <= 0}
            onClick={handleDelete}
          >
            <Trash2 size={17} />
            Delete
          </button>
        </div>
      </form>

      <div className="budget-allocation-summary">
        <div>
          <span>Monthly Budget</span>

          <strong>
            {currencyFormatter.format(
              currentAmount,
            )}
          </strong>
        </div>

        <div>
          <span>Allocated</span>

          <strong>
            {currencyFormatter.format(
              allocatedAmount,
            )}
          </strong>
        </div>

        <div
          className={
            unallocatedAmount < 0
              ? "negative"
              : ""
          }
        >
          <span>Unallocated</span>

          <strong>
            {currencyFormatter.format(
              unallocatedAmount,
            )}
          </strong>
        </div>
      </div>

      <div className="budget-progress-block">
        <div className="budget-progress-copy">
          <span>
            Spent{" "}
            {currencyFormatter.format(
              spentAmount,
            )}
          </span>

          <strong>
            {usagePercentage.toFixed(2)}%
          </strong>
        </div>

        <div className="budget-progress-track">
          <div
            className={`budget-progress-fill budget-progress-${statusClass}`}
            style={{
              width: `${safeUsage}%`,
            }}
          />
        </div>

        <div className="budget-progress-footer">
          <span>
            Total budget{" "}
            {currencyFormatter.format(
              currentAmount,
            )}
          </span>

          <span>
            Remaining to spend{" "}
            {currencyFormatter.format(
              remainingToSpend,
            )}
          </span>
        </div>
      </div>

      {message && (
        <p className="budget-inline-message">
          {message}
        </p>
      )}
    </section>
  );
}

export default MonthlyBudgetCard;
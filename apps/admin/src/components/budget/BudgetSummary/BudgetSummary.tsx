import {
  IndianRupee,
  PiggyBank,
  TrendingDown,
  Wallet,
} from "lucide-react";

interface BudgetSummaryProps {
  monthlyBudget: number;
  allocatedBudget: number;
  remainingToAllocate: number;
  spentAmount: number;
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

function BudgetSummary({
  monthlyBudget,
  allocatedBudget,
  remainingToAllocate,
  spentAmount,
}: BudgetSummaryProps) {
  const summaryItems = [
    {
      label: "Monthly Budget",
      value:
        currencyFormatter.format(
          monthlyBudget,
        ),
      icon: PiggyBank,
      tone: "gold",
    },
    {
      label: "Category Allocation",
      value:
        currencyFormatter.format(
          allocatedBudget,
        ),
      icon: Wallet,
      tone: "blue",
    },
    {
      label: "Unallocated",
      value:
        currencyFormatter.format(
          remainingToAllocate,
        ),
      icon: IndianRupee,
      tone:
        remainingToAllocate < 0
          ? "danger"
          : "green",
    },
    {
      label: "Spent This Month",
      value:
        currencyFormatter.format(
          spentAmount,
        ),
      icon: TrendingDown,
      tone: "red",
    },
  ];

  return (
    <section className="budget-summary-grid">
      {summaryItems.map(
        ({
          label,
          value,
          icon: Icon,
          tone,
        }) => (
          <article
            className={`budget-summary-card ${tone}`}
            key={label}
          >
            <div className="budget-summary-icon">
              <Icon size={22} />
            </div>

            <div>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          </article>
        ),
      )}
    </section>
  );
}

export default BudgetSummary;

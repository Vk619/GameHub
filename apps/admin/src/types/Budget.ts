import type {
  ExpenseCategory,
} from "./Expense";

export const BUDGET_STATUS_LEVELS = [
  "Safe",
  "Warning",
  "Critical",
  "Over Budget",
] as const;

export type BudgetStatus =
  (typeof BUDGET_STATUS_LEVELS)[number];

export interface MonthlyBudget {
  id: number;
  monthKey: string;
  amount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CategoryBudget {
  id: number;
  monthKey: string;
  category: ExpenseCategory;
  amount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface BudgetState {
  monthlyBudgets: MonthlyBudget[];
  categoryBudgets: CategoryBudget[];
}

export interface SetMonthlyBudgetInput {
  monthKey: string;
  amount: number;
}

export interface SetCategoryBudgetInput {
  monthKey: string;
  category: ExpenseCategory;
  amount: number;
}

export interface BudgetActionResult {
  success: boolean;
  message?: string;
  monthlyBudget?: MonthlyBudget;
  categoryBudget?: CategoryBudget;
}

export interface BudgetProgress {
  budgetAmount: number;
  spentAmount: number;
  remainingAmount: number;
  usagePercentage: number;
  status: BudgetStatus;
  isConfigured: boolean;
}

export interface CategoryBudgetProgress
  extends BudgetProgress {
  category: ExpenseCategory;
}

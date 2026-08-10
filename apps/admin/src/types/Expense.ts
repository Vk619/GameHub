export const EXPENSE_CATEGORIES = [
  "Electricity",
  "Internet",
  "Rent",
  "Staff Salary",
  "Snacks & Drinks",
  "Hardware",
  "Maintenance",
  "Cleaning",
  "Miscellaneous",
] as const;

export type ExpenseCategory =
  (typeof EXPENSE_CATEGORIES)[number];

export const EXPENSE_PAYMENT_METHODS = [
  "Cash",
  "UPI",
  "Card",
  "Bank Transfer",
  "Other",
] as const;

export type ExpensePaymentMethod =
  (typeof EXPENSE_PAYMENT_METHODS)[number];

export interface Expense {
  id: number;
  expenseDate: Date;
  category: ExpenseCategory;
  description: string;
  amount: number;
  paymentMethod: ExpensePaymentMethod;
  notes?: string;
  createdBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateExpenseInput {
  expenseDate: Date;
  category: ExpenseCategory;
  description: string;
  amount: number;
  paymentMethod: ExpensePaymentMethod;
  notes?: string;
  createdBy?: string;
}

export type UpdateExpenseInput =
  CreateExpenseInput;

export interface ExpenseActionResult {
  success: boolean;
  message?: string;
  expense?: Expense;
}

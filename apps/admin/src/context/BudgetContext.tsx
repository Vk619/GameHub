import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  EXPENSE_CATEGORIES,
  type ExpenseCategory,
} from "../types/Expense";

import {
  type BudgetActionResult,
  type BudgetProgress,
  type BudgetState,
  type BudgetStatus,
  type CategoryBudget,
  type CategoryBudgetProgress,
  type MonthlyBudget,
  type SetCategoryBudgetInput,
  type SetMonthlyBudgetInput,
} from "../types/Budget";

import {
  useExpenseContext,
} from "./ExpenseContext";

interface BudgetContextType {
  monthlyBudgets: MonthlyBudget[];
  categoryBudgets: CategoryBudget[];

  setMonthlyBudget: (
    input: SetMonthlyBudgetInput,
  ) => BudgetActionResult;

  setCategoryBudget: (
    input: SetCategoryBudgetInput,
  ) => BudgetActionResult;

  deleteMonthlyBudget: (
    monthKey: string,
  ) => BudgetActionResult;

  deleteCategoryBudget: (
    monthKey: string,
    category: ExpenseCategory,
  ) => BudgetActionResult;

  getMonthlyBudget: (
    monthKey: string,
  ) => MonthlyBudget | undefined;

  getCategoryBudget: (
    monthKey: string,
    category: ExpenseCategory,
  ) => CategoryBudget | undefined;

  getMonthlyBudgetProgress: (
    monthKey: string,
  ) => BudgetProgress;

  getCategoryBudgetProgress: (
    monthKey: string,
    category: ExpenseCategory,
  ) => CategoryBudgetProgress;

  getAllCategoryBudgetProgress: (
    monthKey: string,
  ) => CategoryBudgetProgress[];
}

const STORAGE_KEY =
  "zamz-budgets";

const EMPTY_STATE: BudgetState = {
  monthlyBudgets: [],
  categoryBudgets: [],
};

const BudgetContext =
  createContext<
    BudgetContextType | undefined
  >(undefined);

interface BudgetProviderProps {
  children: ReactNode;
}

function isValidMonthKey(
  monthKey: string,
): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(
    monthKey,
  );
}

function normalizeAmount(
  amount: number,
): number {
  return Number(
    amount.toFixed(2),
  );
}

function loadBudgetState(): BudgetState {
  try {
    const saved =
      localStorage.getItem(
        STORAGE_KEY,
      );

    if (!saved) {
      return EMPTY_STATE;
    }

    const parsed =
      JSON.parse(saved) as Partial<BudgetState>;

    const monthlyBudgets =
      Array.isArray(
        parsed.monthlyBudgets,
      )
        ? parsed.monthlyBudgets
            .map((budget) => ({
              ...budget,
              createdAt:
                new Date(
                  budget.createdAt,
                ),
              updatedAt:
                new Date(
                  budget.updatedAt,
                ),
            }))
            .filter(
              (budget) =>
                isValidMonthKey(
                  budget.monthKey,
                ) &&
                Number.isFinite(
                  budget.amount,
                ) &&
                budget.amount > 0 &&
                !Number.isNaN(
                  budget.createdAt.getTime(),
                ) &&
                !Number.isNaN(
                  budget.updatedAt.getTime(),
                ),
            )
        : [];

    const categoryBudgets =
      Array.isArray(
        parsed.categoryBudgets,
      )
        ? parsed.categoryBudgets
            .map((budget) => ({
              ...budget,
              createdAt:
                new Date(
                  budget.createdAt,
                ),
              updatedAt:
                new Date(
                  budget.updatedAt,
                ),
            }))
            .filter(
              (budget) =>
                isValidMonthKey(
                  budget.monthKey,
                ) &&
                EXPENSE_CATEGORIES.includes(
                  budget.category,
                ) &&
                Number.isFinite(
                  budget.amount,
                ) &&
                budget.amount > 0 &&
                !Number.isNaN(
                  budget.createdAt.getTime(),
                ) &&
                !Number.isNaN(
                  budget.updatedAt.getTime(),
                ),
            )
        : [];

    return {
      monthlyBudgets,
      categoryBudgets,
    };
  } catch (error) {
    console.error(
      "Failed to load budgets:",
      error,
    );

    return EMPTY_STATE;
  }
}

function validateMonthlyBudget(
  input: SetMonthlyBudgetInput,
): BudgetActionResult {
  if (
    !isValidMonthKey(
      input.monthKey,
    )
  ) {
    return {
      success: false,
      message:
        "Please select a valid budget month.",
    };
  }

  if (
    !Number.isFinite(
      input.amount,
    ) ||
    input.amount <= 0
  ) {
    return {
      success: false,
      message:
        "Monthly budget must be greater than ₹0.",
    };
  }

  return {
    success: true,
  };
}

function validateCategoryBudget(
  input: SetCategoryBudgetInput,
): BudgetActionResult {
  const monthlyValidation =
    validateMonthlyBudget({
      monthKey:
        input.monthKey,
      amount:
        input.amount,
    });

  if (!monthlyValidation.success) {
    return monthlyValidation;
  }

  if (
    !EXPENSE_CATEGORIES.includes(
      input.category,
    )
  ) {
    return {
      success: false,
      message:
        "Please select a valid expense category.",
    };
  }

  return {
    success: true,
  };
}

function getBudgetStatus(
  usagePercentage: number,
  isConfigured: boolean,
): BudgetStatus {
  if (!isConfigured) {
    return "Safe";
  }

  if (usagePercentage >= 100) {
    return "Over Budget";
  }

  if (usagePercentage >= 90) {
    return "Critical";
  }

  if (usagePercentage >= 75) {
    return "Warning";
  }

  return "Safe";
}

function buildBudgetProgress(
  budgetAmount: number,
  spentAmount: number,
): BudgetProgress {
  const isConfigured =
    budgetAmount > 0;

  const usagePercentage =
    isConfigured
      ? Number(
          (
            spentAmount /
            budgetAmount *
            100
          ).toFixed(2),
        )
      : 0;

  const remainingAmount =
    Number(
      (
        budgetAmount -
        spentAmount
      ).toFixed(2),
    );

  return {
    budgetAmount:
      normalizeAmount(
        budgetAmount,
      ),

    spentAmount:
      normalizeAmount(
        spentAmount,
      ),

    remainingAmount,

    usagePercentage,

    status:
      getBudgetStatus(
        usagePercentage,
        isConfigured,
      ),

    isConfigured,
  };
}

function isExpenseInMonth(
  expenseDate: Date,
  monthKey: string,
): boolean {
  const [
    year,
    month,
  ] =
    monthKey
      .split("-")
      .map(Number);

  return (
    expenseDate.getFullYear() === year &&
    expenseDate.getMonth() === month - 1
  );
}

export function BudgetProvider({
  children,
}: BudgetProviderProps) {
  const {
    expenses,
  } =
    useExpenseContext();

  const [
    budgetState,
    setBudgetState,
  ] =
    useState<BudgetState>(
      loadBudgetState,
    );

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(
        budgetState,
      ),
    );
  }, [budgetState]);

  function getMonthlyBudget(
    monthKey: string,
  ) {
    return budgetState
      .monthlyBudgets
      .find(
        (budget) =>
          budget.monthKey ===
          monthKey,
      );
  }

  function getCategoryBudget(
    monthKey: string,
    category: ExpenseCategory,
  ) {
    return budgetState
      .categoryBudgets
      .find(
        (budget) =>
          budget.monthKey ===
            monthKey &&
          budget.category ===
            category,
      );
  }

  function setMonthlyBudget(
    input: SetMonthlyBudgetInput,
  ): BudgetActionResult {
    const validation =
      validateMonthlyBudget(
        input,
      );

    if (!validation.success) {
      return validation;
    }

    const existingBudget =
      getMonthlyBudget(
        input.monthKey,
      );

    const now =
      new Date();

    const monthlyBudget:
      MonthlyBudget = {
        id:
          existingBudget?.id ??
          Date.now() +
            Math.floor(
              Math.random() *
                1000,
            ),

        monthKey:
          input.monthKey,

        amount:
          normalizeAmount(
            input.amount,
          ),

        createdAt:
          existingBudget
            ?.createdAt ??
          now,

        updatedAt:
          now,
      };

    setBudgetState(
      (currentState) => ({
        ...currentState,

        monthlyBudgets:
          existingBudget
            ? currentState
                .monthlyBudgets
                .map(
                  (budget) =>
                    budget.id ===
                    existingBudget.id
                      ? monthlyBudget
                      : budget,
                )
            : [
                ...currentState
                  .monthlyBudgets,
                monthlyBudget,
              ],
      }),
    );

    return {
      success: true,
      monthlyBudget,
    };
  }

  function setCategoryBudget(
    input: SetCategoryBudgetInput,
  ): BudgetActionResult {
    const validation =
      validateCategoryBudget(
        input,
      );

    if (!validation.success) {
      return validation;
    }

    const existingBudget =
      getCategoryBudget(
        input.monthKey,
        input.category,
      );

    const now =
      new Date();

    const categoryBudget:
      CategoryBudget = {
        id:
          existingBudget?.id ??
          Date.now() +
            Math.floor(
              Math.random() *
                1000,
            ),

        monthKey:
          input.monthKey,

        category:
          input.category,

        amount:
          normalizeAmount(
            input.amount,
          ),

        createdAt:
          existingBudget
            ?.createdAt ??
          now,

        updatedAt:
          now,
      };

    setBudgetState(
      (currentState) => ({
        ...currentState,

        categoryBudgets:
          existingBudget
            ? currentState
                .categoryBudgets
                .map(
                  (budget) =>
                    budget.id ===
                    existingBudget.id
                      ? categoryBudget
                      : budget,
                )
            : [
                ...currentState
                  .categoryBudgets,
                categoryBudget,
              ],
      }),
    );

    return {
      success: true,
      categoryBudget,
    };
  }

  function deleteMonthlyBudget(
    monthKey: string,
  ): BudgetActionResult {
    const budget =
      getMonthlyBudget(
        monthKey,
      );

    if (!budget) {
      return {
        success: false,
        message:
          "Monthly budget could not be found.",
      };
    }

    setBudgetState(
      (currentState) => ({
        ...currentState,

        monthlyBudgets:
          currentState
            .monthlyBudgets
            .filter(
              (currentBudget) =>
                currentBudget.id !==
                budget.id,
            ),
      }),
    );

    return {
      success: true,
      monthlyBudget:
        budget,
    };
  }

  function deleteCategoryBudget(
    monthKey: string,
    category: ExpenseCategory,
  ): BudgetActionResult {
    const budget =
      getCategoryBudget(
        monthKey,
        category,
      );

    if (!budget) {
      return {
        success: false,
        message:
          "Category budget could not be found.",
      };
    }

    setBudgetState(
      (currentState) => ({
        ...currentState,

        categoryBudgets:
          currentState
            .categoryBudgets
            .filter(
              (currentBudget) =>
                currentBudget.id !==
                budget.id,
            ),
      }),
    );

    return {
      success: true,
      categoryBudget:
        budget,
    };
  }

  function getMonthlyBudgetProgress(
    monthKey: string,
  ): BudgetProgress {
    const budgetAmount =
      getMonthlyBudget(
        monthKey,
      )?.amount ?? 0;

    const spentAmount =
      expenses
        .filter(
          (expense) =>
            isExpenseInMonth(
              expense.expenseDate,
              monthKey,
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
        );

    return buildBudgetProgress(
      budgetAmount,
      spentAmount,
    );
  }

  function getCategoryBudgetProgress(
    monthKey: string,
    category: ExpenseCategory,
  ): CategoryBudgetProgress {
    const budgetAmount =
      getCategoryBudget(
        monthKey,
        category,
      )?.amount ?? 0;

    const spentAmount =
      expenses
        .filter(
          (expense) =>
            expense.category ===
              category &&
            isExpenseInMonth(
              expense.expenseDate,
              monthKey,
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
        );

    return {
      category,
      ...buildBudgetProgress(
        budgetAmount,
        spentAmount,
      ),
    };
  }

  function getAllCategoryBudgetProgress(
    monthKey: string,
  ): CategoryBudgetProgress[] {
    return EXPENSE_CATEGORIES.map(
      (category) =>
        getCategoryBudgetProgress(
          monthKey,
          category,
        ),
    );
  }

  const value =
    useMemo(
      () => ({
        monthlyBudgets:
          budgetState
            .monthlyBudgets,

        categoryBudgets:
          budgetState
            .categoryBudgets,

        setMonthlyBudget,
        setCategoryBudget,
        deleteMonthlyBudget,
        deleteCategoryBudget,
        getMonthlyBudget,
        getCategoryBudget,
        getMonthlyBudgetProgress,
        getCategoryBudgetProgress,
        getAllCategoryBudgetProgress,
      }),
      [
        budgetState,
        expenses,
      ],
    );

  return (
    <BudgetContext.Provider
      value={value}
    >
      {children}
    </BudgetContext.Provider>
  );
}

export function useBudgetContext():
  BudgetContextType {
  const context =
    useContext(
      BudgetContext,
    );

  if (!context) {
    throw new Error(
      "useBudgetContext must be used inside BudgetProvider",
    );
  }

  return context;
}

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
  EXPENSE_PAYMENT_METHODS,
  type CreateExpenseInput,
  type Expense,
  type ExpenseActionResult,
  type UpdateExpenseInput,
} from "../types/Expense";

interface ExpenseContextType {
  expenses: Expense[];

  createExpense: (
    input: CreateExpenseInput,
  ) => ExpenseActionResult;

  updateExpense: (
    expenseId: number,
    input: UpdateExpenseInput,
  ) => ExpenseActionResult;

  deleteExpense: (
    expenseId: number,
  ) => ExpenseActionResult;

  getExpenseById: (
    expenseId: number,
  ) => Expense | undefined;
}

const STORAGE_KEY =
  "zamz-expenses";

const ExpenseContext =
  createContext<
    ExpenseContextType | undefined
  >(undefined);

interface ExpenseProviderProps {
  children: ReactNode;
}

function loadExpenses(): Expense[] {
  try {
    const saved =
      localStorage.getItem(
        STORAGE_KEY,
      );

    if (!saved) {
      return [];
    }

    const parsed =
      JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .map((expense) => ({
        ...expense,

        expenseDate:
          new Date(
            expense.expenseDate,
          ),

        createdAt:
          new Date(
            expense.createdAt,
          ),

        updatedAt:
          new Date(
            expense.updatedAt,
          ),
      }))
      .filter(
        (expense) =>
          !Number.isNaN(
            expense.expenseDate.getTime(),
          ) &&
          !Number.isNaN(
            expense.createdAt.getTime(),
          ) &&
          !Number.isNaN(
            expense.updatedAt.getTime(),
          ),
      );
  } catch (error) {
    console.error(
      "Failed to load expenses:",
      error,
    );

    return [];
  }
}

function normalizeOptionalText(
  value?: string,
): string | undefined {
  const normalized =
    value?.trim();

  return normalized ||
    undefined;
}

function validateExpense(
  input:
    | CreateExpenseInput
    | UpdateExpenseInput,
): ExpenseActionResult {
  if (
    Number.isNaN(
      input.expenseDate.getTime(),
    )
  ) {
    return {
      success: false,
      message:
        "Please select a valid expense date.",
    };
  }

  if (
    !EXPENSE_CATEGORIES.includes(
      input.category,
    )
  ) {
    return {
      success: false,
      message:
        "Please select a valid category.",
    };
  }

  if (
    input.description
      .trim()
      .length < 2
  ) {
    return {
      success: false,
      message:
        "Description must contain at least 2 characters.",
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
        "Expense amount must be greater than ₹0.",
    };
  }

  if (
    !EXPENSE_PAYMENT_METHODS.includes(
      input.paymentMethod,
    )
  ) {
    return {
      success: false,
      message:
        "Please select a valid payment method.",
    };
  }

  return {
    success: true,
  };
}

export function ExpenseProvider({
  children,
}: ExpenseProviderProps) {
  const [
    expenses,
    setExpenses,
  ] = useState<Expense[]>(
    loadExpenses,
  );

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(
        expenses,
      ),
    );
  }, [expenses]);

  function getExpenseById(
    expenseId: number,
  ) {
    return expenses.find(
      (expense) =>
        expense.id ===
        expenseId,
    );
  }

  function createExpense(
    input: CreateExpenseInput,
  ): ExpenseActionResult {
    const validation =
      validateExpense(
        input,
      );

    if (!validation.success) {
      return validation;
    }

    const now =
      new Date();

    const expense:
      Expense = {
        id:
          Date.now() +
          Math.floor(
            Math.random() * 1000,
          ),

        expenseDate:
          new Date(
            input.expenseDate,
          ),

        category:
          input.category,

        description:
          input.description.trim(),

        amount:
          Number(
            input.amount.toFixed(2),
          ),

        paymentMethod:
          input.paymentMethod,

        notes:
          normalizeOptionalText(
            input.notes,
          ),

        createdBy:
          normalizeOptionalText(
            input.createdBy,
          ),

        createdAt:
          now,

        updatedAt:
          now,
      };

    setExpenses(
      (currentExpenses) => [
        ...currentExpenses,
        expense,
      ],
    );

    return {
      success: true,
      expense,
    };
  }

  function updateExpense(
    expenseId: number,
    input: UpdateExpenseInput,
  ): ExpenseActionResult {
    const existingExpense =
      getExpenseById(
        expenseId,
      );

    if (!existingExpense) {
      return {
        success: false,
        message:
          "Expense could not be found.",
      };
    }

    const validation =
      validateExpense(
        input,
      );

    if (!validation.success) {
      return validation;
    }

    const expense:
      Expense = {
        ...existingExpense,

        expenseDate:
          new Date(
            input.expenseDate,
          ),

        category:
          input.category,

        description:
          input.description.trim(),

        amount:
          Number(
            input.amount.toFixed(2),
          ),

        paymentMethod:
          input.paymentMethod,

        notes:
          normalizeOptionalText(
            input.notes,
          ),

        createdBy:
          normalizeOptionalText(
            input.createdBy,
          ),

        updatedAt:
          new Date(),
      };

    setExpenses(
      (currentExpenses) =>
        currentExpenses.map(
          (currentExpense) =>
            currentExpense.id ===
            expenseId
              ? expense
              : currentExpense,
        ),
    );

    return {
      success: true,
      expense,
    };
  }

  function deleteExpense(
    expenseId: number,
  ): ExpenseActionResult {
    const expense =
      getExpenseById(
        expenseId,
      );

    if (!expense) {
      return {
        success: false,
        message:
          "Expense could not be found.",
      };
    }

    setExpenses(
      (currentExpenses) =>
        currentExpenses.filter(
          (currentExpense) =>
            currentExpense.id !==
            expenseId,
        ),
    );

    return {
      success: true,
      expense,
    };
  }

  const value =
    useMemo(
      () => ({
        expenses,
        createExpense,
        updateExpense,
        deleteExpense,
        getExpenseById,
      }),
      [expenses],
    );

  return (
    <ExpenseContext.Provider
      value={value}
    >
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenseContext():
  ExpenseContextType {
  const context =
    useContext(
      ExpenseContext,
    );

  if (!context) {
    throw new Error(
      "useExpenseContext must be used inside ExpenseProvider",
    );
  }

  return context;
}

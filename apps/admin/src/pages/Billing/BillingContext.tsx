import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type {
  ApplyDiscountInput,
  BillingAuditEntry,
  BillingRecord,
  CollectPaymentInput,
  CreateBillingRecordInput,
  PaymentAllocation,
  PaymentStatus,
  RefundPaymentInput,
} from "./types";

const STORAGE_KEY =
  "zamz-gaming-billing-records";

interface BillingContextValue {
  records: BillingRecord[];
  createRecord: (
    input: CreateBillingRecordInput,
  ) => BillingRecord;
  collectPayment: (
    id: string,
    input: CollectPaymentInput,
  ) => BillingRecord | null;
  applyDiscount: (
    id: string,
    input: ApplyDiscountInput,
  ) => BillingRecord | null;
  refundPayment: (
    id: string,
    input: RefundPaymentInput,
  ) => BillingRecord | null;
  updatePaymentStatus: (
    id: string,
    status: PaymentStatus,
  ) => void;
  deleteRecord: (id: string) => void;
  clearRecords: () => void;
}

const BillingContext =
  createContext<BillingContextValue | null>(
    null,
  );

interface BillingProviderProps {
  children: ReactNode;
}

function makeId(prefix: string): string {
  return typeof crypto !== "undefined" &&
    "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${prefix}-${Date.now()}-${Math.random()}`;
}

function createReceiptNumber(
  records: BillingRecord[],
): string {
  const highestSequence = records.reduce(
    (highest, record) => {
      const match =
        record.receiptNumber.match(
          /(\d+)$/,
        );

      const sequence = match
        ? Number(match[1])
        : 0;

      return Math.max(
        highest,
        sequence,
      );
    },
    0,
  );

  return `ZAMZ-${String(
    highestSequence + 1,
  ).padStart(6, "0")}`;
}

function calculateSubtotal(
  durationMinutes: number,
  hourlyRate: number,
): number {
  return Number(
    (
      (durationMinutes / 60) *
      hourlyRate
    ).toFixed(2),
  );
}

function calculateStatus(
  totalAmount: number,
  paidAmount: number,
  refundAmount: number,
): PaymentStatus {
  if (
    refundAmount > 0 &&
    refundAmount >= paidAmount
  ) {
    return "Refunded";
  }

  if (paidAmount <= 0) {
    return "Pending";
  }

  if (paidAmount < totalAmount) {
    return "Partially Paid";
  }

  return "Paid";
}

function addAudit(
  auditLog: BillingAuditEntry[],
  action: BillingAuditEntry["action"],
  note: string,
  createdAt = new Date().toISOString(),
): BillingAuditEntry[] {
  return [
    {
      id: makeId("audit"),
      action,
      note,
      createdAt,
    },
    ...auditLog,
  ];
}

function normalizeRecord(
  raw: Partial<BillingRecord>,
): BillingRecord {
  const subtotal =
    Number(raw.subtotal ?? 0);

  const taxAmount =
    Number(raw.taxAmount ?? 0);

  const discountAmount =
    Number(raw.discountAmount ?? 0);

  const totalAmount =
    Number(
      raw.totalAmount ??
        Math.max(
          0,
          subtotal +
            taxAmount -
            discountAmount,
        ),
    );

  const initialPaid =
    raw.paymentStatus === "Paid"
      ? totalAmount
      : 0;

  const paidAmount =
    Number(
      raw.paidAmount ??
        initialPaid,
    );

  const refundAmount =
    Number(raw.refundAmount ?? 0);

  const payments =
    Array.isArray(raw.payments)
      ? raw.payments
      : paidAmount > 0
        ? [
            {
              id: makeId("payment"),
              method:
                raw.paymentMethod ??
                "Cash",
              amount: paidAmount,
              paidAt:
                raw.paymentTime ||
                raw.createdAt ||
                new Date().toISOString(),
            },
          ]
        : [];

  return {
    id: raw.id ?? makeId("bill"),
    receiptNumber:
      raw.receiptNumber ??
      "ZAMZ-000000",
    customerName:
      raw.customerName ?? "Customer",
    pcNumber:
      raw.pcNumber ?? "PC-01",
    sessionStart:
      raw.sessionStart ??
      new Date().toISOString(),
    sessionEnd:
      raw.sessionEnd ??
      new Date().toISOString(),
    durationMinutes:
      Number(
        raw.durationMinutes ?? 0,
      ),
    hourlyRate:
      Number(raw.hourlyRate ?? 0),
    subtotal,
    taxAmount,
    discountAmount,
    couponCode:
      raw.couponCode ?? "",
    totalAmount,
    paidAmount,
    balanceAmount: Math.max(
      0,
      Number(
        (
          totalAmount -
          paidAmount
        ).toFixed(2),
      ),
    ),
    refundAmount,
    refundReason:
      raw.refundReason ?? "",
    paymentMethod:
      raw.paymentMethod ?? "Cash",
    paymentStatus:
      raw.paymentStatus ??
      calculateStatus(
        totalAmount,
        paidAmount,
        refundAmount,
      ),
    payments,
    auditLog:
      Array.isArray(raw.auditLog)
        ? raw.auditLog
        : [],
    paymentTime:
      raw.paymentTime ?? "",
    createdAt:
      raw.createdAt ??
      new Date().toISOString(),
  };
}

function createSeedRecords(): BillingRecord[] {
  const now = new Date();
  const today =
    now.toISOString().slice(0, 10);

  return [
    normalizeRecord({
      id: "bill-seed-1",
      receiptNumber: "ZAMZ-000001",
      customerName: "Rahul",
      pcNumber: "PC-01",
      sessionStart: `${today}T10:00:00`,
      sessionEnd: `${today}T12:30:00`,
      durationMinutes: 150,
      hourlyRate: 80,
      subtotal: 200,
      taxAmount: 0,
      totalAmount: 200,
      paymentMethod: "UPI",
      paymentStatus: "Paid",
      paymentTime: `${today}T12:31:00`,
      createdAt: `${today}T12:31:00`,
    }),
    normalizeRecord({
      id: "bill-seed-2",
      receiptNumber: "ZAMZ-000002",
      customerName: "Kiran",
      pcNumber: "PC-03",
      sessionStart: `${today}T13:15:00`,
      sessionEnd: `${today}T14:15:00`,
      durationMinutes: 60,
      hourlyRate: 80,
      subtotal: 80,
      taxAmount: 0,
      totalAmount: 80,
      paymentMethod: "Cash",
      paymentStatus: "Paid",
      paymentTime: `${today}T14:16:00`,
      createdAt: `${today}T14:16:00`,
    }),
    normalizeRecord({
      id: "bill-seed-3",
      receiptNumber: "ZAMZ-000003",
      customerName: "Ajay",
      pcNumber: "PC-04",
      sessionStart: `${today}T15:00:00`,
      sessionEnd: `${today}T16:30:00`,
      durationMinutes: 90,
      hourlyRate: 80,
      subtotal: 120,
      taxAmount: 0,
      totalAmount: 120,
      paymentMethod: "Card",
      paymentStatus: "Pending",
      paymentTime: "",
      createdAt: `${today}T16:30:00`,
    }),
  ];
}

function loadRecords(): BillingRecord[] {
  try {
    const savedRecords =
      localStorage.getItem(STORAGE_KEY);

    if (!savedRecords) {
      return createSeedRecords();
    }

    const parsed =
      JSON.parse(savedRecords);

    if (!Array.isArray(parsed)) {
      return createSeedRecords();
    }

    return parsed.map(
      normalizeRecord,
    );
  } catch {
    return createSeedRecords();
  }
}

export function BillingProvider({
  children,
}: BillingProviderProps) {
  const [records, setRecords] =
    useState<BillingRecord[]>(
      loadRecords,
    );

  const persistRecords =
    useCallback(
      (
        nextRecords: BillingRecord[],
      ) => {
        setRecords(nextRecords);

        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(nextRecords),
        );
      },
      [],
    );

  const replaceRecord =
    useCallback(
      (
        id: string,
        updater: (
          current: BillingRecord,
        ) => BillingRecord,
      ): BillingRecord | null => {
        let updated: BillingRecord | null =
          null;

        const nextRecords =
          records.map((record) => {
            if (record.id !== id) {
              return record;
            }

            updated = updater(record);
            return updated;
          });

        if (updated) {
          persistRecords(nextRecords);
        }

        return updated;
      },
      [persistRecords, records],
    );

  const createRecord = useCallback(
    (
      input: CreateBillingRecordInput,
    ): BillingRecord => {
      const timestamp =
        new Date().toISOString();

      const subtotal =
        calculateSubtotal(
          input.durationMinutes,
          input.hourlyRate,
        );

      const taxAmount =
        input.taxAmount ?? 0;

      const totalAmount = Number(
        (
          subtotal + taxAmount
        ).toFixed(2),
      );

      const shouldBePaid =
        input.paymentStatus !==
        "Pending";

      const payments: PaymentAllocation[] =
        shouldBePaid
          ? [
              {
                id: makeId("payment"),
                method:
                  input.paymentMethod,
                amount: totalAmount,
                paidAt: timestamp,
              },
            ]
          : [];

      const record: BillingRecord = {
        id: makeId("bill"),
        receiptNumber:
          createReceiptNumber(records),
        customerName:
          input.customerName.trim(),
        pcNumber:
          input.pcNumber.trim(),
        sessionStart:
          input.sessionStart,
        sessionEnd:
          input.sessionEnd,
        durationMinutes:
          input.durationMinutes,
        hourlyRate:
          input.hourlyRate,
        subtotal,
        taxAmount,
        discountAmount: 0,
        couponCode: "",
        totalAmount,
        paidAmount:
          shouldBePaid
            ? totalAmount
            : 0,
        balanceAmount:
          shouldBePaid
            ? 0
            : totalAmount,
        refundAmount: 0,
        refundReason: "",
        paymentMethod:
          input.paymentMethod,
        paymentStatus:
          shouldBePaid
            ? "Paid"
            : "Pending",
        payments,
        auditLog: addAudit(
          [],
          "Bill Created",
          `Bill created for ${input.customerName.trim()}.`,
          timestamp,
        ),
        paymentTime:
          shouldBePaid
            ? timestamp
            : "",
        createdAt: timestamp,
      };

      persistRecords([
        record,
        ...records,
      ]);

      return record;
    },
    [persistRecords, records],
  );

  const collectPayment =
    useCallback(
      (
        id: string,
        input: CollectPaymentInput,
      ) =>
        replaceRecord(
          id,
          (record) => {
            const timestamp =
              new Date().toISOString();

            const validAllocations =
              input.allocations
                .filter(
                  (item) =>
                    Number.isFinite(
                      item.amount,
                    ) &&
                    item.amount > 0,
                )
                .map(
                  (
                    item,
                  ): PaymentAllocation => ({
                    id: makeId(
                      "payment",
                    ),
                    method:
                      item.method,
                    amount: Number(
                      item.amount.toFixed(
                        2,
                      ),
                    ),
                    paidAt: timestamp,
                  }),
                );

            const collected =
              validAllocations.reduce(
                (sum, item) =>
                  sum + item.amount,
                0,
              );

            const allowedAmount =
              Math.min(
                collected,
                record.balanceAmount,
              );

            let remaining =
              allowedAmount;

            const cappedAllocations =
              validAllocations
                .map((item) => {
                  const amount =
                    Math.min(
                      item.amount,
                      remaining,
                    );

                  remaining -= amount;

                  return {
                    ...item,
                    amount,
                  };
                })
                .filter(
                  (item) =>
                    item.amount > 0,
                );

            const paidAmount = Number(
              (
                record.paidAmount +
                allowedAmount
              ).toFixed(2),
            );

            const balanceAmount =
              Math.max(
                0,
                Number(
                  (
                    record.totalAmount -
                    paidAmount
                  ).toFixed(2),
                ),
              );

            const status =
              calculateStatus(
                record.totalAmount,
                paidAmount,
                record.refundAmount,
              );

            const methods = [
              ...record.payments,
              ...cappedAllocations,
            ];

            return {
              ...record,
              paidAmount,
              balanceAmount,
              paymentStatus: status,
              paymentMethod:
                methods.at(-1)
                  ?.method ??
                record.paymentMethod,
              payments: methods,
              paymentTime:
                status === "Paid"
                  ? timestamp
                  : record.paymentTime,
              auditLog: addAudit(
                record.auditLog,
                "Payment Collected",
                `Collected ₹${allowedAmount.toFixed(
                  2,
                )} using ${cappedAllocations
                  .map(
                    (item) =>
                      item.method,
                  )
                  .join(" + ")}.`,
                timestamp,
              ),
            };
          },
        ),
      [replaceRecord],
    );

  const applyDiscount =
    useCallback(
      (
        id: string,
        input: ApplyDiscountInput,
      ) =>
        replaceRecord(
          id,
          (record) => {
            const amount =
              Math.max(
                0,
                Math.min(
                  input.amount,
                  record.subtotal +
                    record.taxAmount,
                ),
              );

            const totalAmount =
              Math.max(
                0,
                Number(
                  (
                    record.subtotal +
                    record.taxAmount -
                    amount
                  ).toFixed(2),
                ),
              );

            const paidAmount =
              Math.min(
                record.paidAmount,
                totalAmount,
              );

            const balanceAmount =
              Math.max(
                0,
                Number(
                  (
                    totalAmount -
                    paidAmount
                  ).toFixed(2),
                ),
              );

            return {
              ...record,
              discountAmount: amount,
              couponCode:
                input.couponCode?.trim() ??
                "",
              totalAmount,
              paidAmount,
              balanceAmount,
              paymentStatus:
                calculateStatus(
                  totalAmount,
                  paidAmount,
                  record.refundAmount,
                ),
              auditLog: addAudit(
                record.auditLog,
                "Discount Applied",
                `Discount ₹${amount.toFixed(
                  2,
                )}${
                  input.couponCode
                    ? ` with coupon ${input.couponCode.trim()}`
                    : ""
                }.`,
              ),
            };
          },
        ),
      [replaceRecord],
    );

  const refundPayment =
    useCallback(
      (
        id: string,
        input: RefundPaymentInput,
      ) =>
        replaceRecord(
          id,
          (record) => {
            const refundable =
              Math.max(
                0,
                record.paidAmount -
                  record.refundAmount,
              );

            const amount =
              Math.min(
                Math.max(
                  input.amount,
                  0,
                ),
                refundable,
              );

            const refundAmount =
              Number(
                (
                  record.refundAmount +
                  amount
                ).toFixed(2),
              );

            return {
              ...record,
              refundAmount,
              refundReason:
                input.reason.trim(),
              paymentStatus:
                refundAmount >=
                record.paidAmount
                  ? "Refunded"
                  : record.paymentStatus,
              auditLog: addAudit(
                record.auditLog,
                "Refund Issued",
                `Refunded ₹${amount.toFixed(
                  2,
                )}. Reason: ${input.reason.trim()}.`,
              ),
            };
          },
        ),
      [replaceRecord],
    );

  const updatePaymentStatus =
    useCallback(
      (
        id: string,
        status: PaymentStatus,
      ) => {
        replaceRecord(
          id,
          (record) => ({
            ...record,
            paymentStatus: status,
            paymentTime:
              status === "Paid"
                ? new Date().toISOString()
                : record.paymentTime,
          }),
        );
      },
      [replaceRecord],
    );

  const deleteRecord = useCallback(
    (id: string) => {
      persistRecords(
        records.filter(
          (record) =>
            record.id !== id,
        ),
      );
    },
    [persistRecords, records],
  );

  const clearRecords =
    useCallback(() => {
      persistRecords([]);
    }, [persistRecords]);

  const value = useMemo(
    () => ({
      records,
      createRecord,
      collectPayment,
      applyDiscount,
      refundPayment,
      updatePaymentStatus,
      deleteRecord,
      clearRecords,
    }),
    [
      records,
      createRecord,
      collectPayment,
      applyDiscount,
      refundPayment,
      updatePaymentStatus,
      deleteRecord,
      clearRecords,
    ],
  );

  return (
    <BillingContext.Provider
      value={value}
    >
      {children}
    </BillingContext.Provider>
  );
}

export function useBillingContext() {
  const context =
    useContext(BillingContext);

  if (!context) {
    throw new Error(
      "useBillingContext must be used inside BillingProvider.",
    );
  }

  return context;
}

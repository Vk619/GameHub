import "./PaymentManagementDialog.css";

import {
  BadgePercent,
  Banknote,
  CircleDollarSign,
  RotateCcw,
  Split,
  X,
} from "lucide-react";
import {
  useMemo,
  useState,
  type FormEvent,
} from "react";

import type {
  BillingRecord,
  PaymentMethod,
} from "./types";

type Mode =
  | "collect"
  | "discount"
  | "refund";

interface Props {
  record: BillingRecord;
  canCollect: boolean;
  canDiscount: boolean;
  canRefund: boolean;
  onClose: () => void;
  onCollect: (
    cash: number,
    upi: number,
    card: number,
  ) => void;
  onDiscount: (
    amount: number,
    couponCode: string,
  ) => void;
  onRefund: (
    amount: number,
    reason: string,
  ) => void;
}

function money(value: number) {
  return new Intl.NumberFormat(
    "en-IN",
    {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    },
  ).format(value);
}

function num(value: string): number {
  const result = Number(value);
  return Number.isFinite(result)
    ? result
    : 0;
}

function PaymentManagementDialog({
  record,
  canCollect,
  canDiscount,
  canRefund,
  onClose,
  onCollect,
  onDiscount,
  onRefund,
}: Props) {
  const [mode, setMode] =
    useState<Mode>("collect");

  const [cash, setCash] =
    useState("");
  const [upi, setUpi] =
    useState("");
  const [card, setCard] =
    useState("");

  const [
    discountAmount,
    setDiscountAmount,
  ] = useState(
    String(record.discountAmount),
  );

  const [
    couponCode,
    setCouponCode,
  ] = useState(record.couponCode);

  const [
    refundAmount,
    setRefundAmount,
  ] = useState("");

  const [
    refundReason,
    setRefundReason,
  ] = useState("");

  const [error, setError] =
    useState("");

  const collectionTotal =
    useMemo(
      () =>
        num(cash) +
        num(upi) +
        num(card),
      [cash, upi, card],
    );

  const refundable =
    Math.max(
      0,
      record.paidAmount -
        record.refundAmount,
    );

  const submit = (
    event: FormEvent,
  ) => {
    event.preventDefault();
    setError("");

    if (mode === "collect") {
      if (!canCollect) {
        setError(
          "You do not have permission to collect payments.",
        );
        return;
      }

      if (record.balanceAmount <= 0) {
        setError(
          "This bill has no pending balance.",
        );
        return;
      }

      if (collectionTotal <= 0) {
        setError(
          "Enter at least one payment amount.",
        );
        return;
      }

      if (
        collectionTotal >
        record.balanceAmount + 0.001
      ) {
        setError(
          `Payment cannot exceed ${money(
            record.balanceAmount,
          )}.`,
        );
        return;
      }

      onCollect(
        num(cash),
        num(upi),
        num(card),
      );
      return;
    }

    if (mode === "discount") {
      if (!canDiscount) {
        setError(
          "You do not have permission to apply discounts.",
        );
        return;
      }

      const amount =
        num(discountAmount);

      if (amount < 0) {
        setError(
          "Discount cannot be negative.",
        );
        return;
      }

      if (
        amount >
        record.subtotal +
          record.taxAmount
      ) {
        setError(
          "Discount cannot exceed the bill value.",
        );
        return;
      }

      if (
        record.paidAmount >
        Math.max(
          0,
          record.subtotal +
            record.taxAmount -
            amount,
        )
      ) {
        setError(
          "This discount would reduce the total below the amount already collected.",
        );
        return;
      }

      onDiscount(
        amount,
        couponCode,
      );
      return;
    }

    if (!canRefund) {
      setError(
        "You do not have permission to issue refunds.",
      );
      return;
    }

    const amount =
      num(refundAmount);

    if (amount <= 0) {
      setError(
        "Enter a refund amount.",
      );
      return;
    }

    if (amount > refundable) {
      setError(
        `Refund cannot exceed ${money(
          refundable,
        )}.`,
      );
      return;
    }

    if (!refundReason.trim()) {
      setError(
        "Refund reason is required.",
      );
      return;
    }

    onRefund(
      amount,
      refundReason,
    );
  };

  const paymentRows: Array<{
    label: string;
    value: string;
    setter: (
      value: string,
    ) => void;
    method: PaymentMethod;
  }> = [
    {
      label: "Cash",
      value: cash,
      setter: setCash,
      method: "Cash",
    },
    {
      label: "UPI",
      value: upi,
      setter: setUpi,
      method: "UPI",
    },
    {
      label: "Card",
      value: card,
      setter: setCard,
      method: "Card",
    },
  ];

  return (
    <div
      className="payment-manager-backdrop"
      onMouseDown={onClose}
    >
      <section
        className="payment-manager"
        role="dialog"
        aria-modal="true"
        onMouseDown={(event) =>
          event.stopPropagation()
        }
      >
        <header>
          <div>
            <span>
              Payment operations
            </span>
            <h2>
              {record.receiptNumber}
            </h2>
            <p>
              {record.customerName} ·{" "}
              {record.pcNumber}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment manager"
          >
            <X size={19} />
          </button>
        </header>

        <div className="payment-manager-summary">
          <div>
            <span>Total</span>
            <strong>
              {money(
                record.totalAmount,
              )}
            </strong>
          </div>
          <div>
            <span>Paid</span>
            <strong>
              {money(
                record.paidAmount,
              )}
            </strong>
          </div>
          <div>
            <span>Balance</span>
            <strong>
              {money(
                record.balanceAmount,
              )}
            </strong>
          </div>
          <div>
            <span>Refunded</span>
            <strong>
              {money(
                record.refundAmount,
              )}
            </strong>
          </div>
        </div>

        <nav className="payment-manager-tabs">
          {canCollect && (
            <button
              type="button"
              className={
                mode === "collect"
                  ? "active"
                  : ""
              }
              onClick={() =>
                setMode("collect")
              }
            >
              <Banknote size={16} />
              Collect
            </button>
          )}

          {canDiscount && (
            <button
              type="button"
              className={
                mode === "discount"
                  ? "active"
                  : ""
              }
              onClick={() =>
                setMode("discount")
              }
            >
              <BadgePercent size={16} />
              Discount
            </button>
          )}

          {canRefund && (
            <button
              type="button"
              className={
                mode === "refund"
                  ? "active"
                  : ""
              }
              onClick={() =>
                setMode("refund")
              }
            >
              <RotateCcw size={16} />
              Refund
            </button>
          )}
        </nav>

        <form onSubmit={submit}>
          {mode === "collect" && canCollect && (
            <section className="payment-manager-section">
              <div className="payment-manager-section-title">
                <Split size={18} />
                <div>
                  <strong>
                    Split payment
                  </strong>
                  <span>
                    Enter one or multiple methods
                  </span>
                </div>
              </div>

              <div className="payment-method-grid">
                {paymentRows.map(
                  (row) => (
                    <label
                      key={row.method}
                    >
                      <span>
                        {row.label}
                      </span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={row.value}
                        onChange={(
                          event,
                        ) =>
                          row.setter(
                            event
                              .target
                              .value,
                          )
                        }
                        placeholder="0.00"
                      />
                    </label>
                  ),
                )}
              </div>

              <div className="payment-manager-calculation">
                <span>
                  Collection total
                </span>
                <strong>
                  {money(
                    collectionTotal,
                  )}
                </strong>
              </div>
            </section>
          )}

          {mode === "discount" && canDiscount && (
            <section className="payment-manager-section">
              <div className="payment-manager-section-title">
                <BadgePercent
                  size={18}
                />
                <div>
                  <strong>
                    Discount or coupon
                  </strong>
                  <span>
                    Apply a fixed discount to this bill
                  </span>
                </div>
              </div>

              <div className="payment-form-grid">
                <label>
                  <span>
                    Discount amount
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={
                      discountAmount
                    }
                    onChange={(
                      event,
                    ) =>
                      setDiscountAmount(
                        event.target
                          .value,
                      )
                    }
                  />
                </label>

                <label>
                  <span>
                    Coupon code
                  </span>
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(
                      event,
                    ) =>
                      setCouponCode(
                        event.target
                          .value.toUpperCase(),
                      )
                    }
                    placeholder="Optional"
                  />
                </label>
              </div>
            </section>
          )}

          {mode === "refund" && canRefund && (
            <section className="payment-manager-section">
              <div className="payment-manager-section-title">
                <RotateCcw size={18} />
                <div>
                  <strong>
                    Issue refund
                  </strong>
                  <span>
                    Refundable:{" "}
                    {money(refundable)}
                  </span>
                </div>
              </div>

              <div className="payment-form-grid">
                <label>
                  <span>
                    Refund amount
                  </span>
                  <input
                    type="number"
                    min="0"
                    max={refundable}
                    step="0.01"
                    value={
                      refundAmount
                    }
                    onChange={(
                      event,
                    ) =>
                      setRefundAmount(
                        event.target
                          .value,
                      )
                    }
                  />
                </label>

                <label>
                  <span>
                    Refund reason
                  </span>
                  <input
                    type="text"
                    value={
                      refundReason
                    }
                    onChange={(
                      event,
                    ) =>
                      setRefundReason(
                        event.target
                          .value,
                      )
                    }
                    placeholder="Required"
                  />
                </label>
              </div>
            </section>
          )}

          {error && (
            <p className="payment-manager-error">
              {error}
            </p>
          )}

          <footer>
            <button
              type="button"
              className="secondary"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="primary"
            >
              <CircleDollarSign
                size={17}
              />
              {mode === "collect"
                ? "Save Payment"
                : mode ===
                    "discount"
                  ? "Apply Discount"
                  : "Issue Refund"}
            </button>
          </footer>
        </form>

        <section className="payment-audit">
          <h3>Payment Audit Log</h3>

          {record.auditLog.length ===
          0 ? (
            <p>
              No audit entries yet.
            </p>
          ) : (
            record.auditLog.map(
              (entry) => (
                <article
                  key={entry.id}
                >
                  <div>
                    <strong>
                      {entry.action}
                    </strong>
                    <span>
                      {new Intl.DateTimeFormat(
                        "en-IN",
                        {
                          dateStyle:
                            "medium",
                          timeStyle:
                            "short",
                        },
                      ).format(
                        new Date(
                          entry.createdAt,
                        ),
                      )}
                    </span>
                  </div>
                  <p>{entry.note}</p>
                </article>
              ),
            )
          )}
        </section>
      </section>
    </div>
  );
}

export default PaymentManagementDialog;
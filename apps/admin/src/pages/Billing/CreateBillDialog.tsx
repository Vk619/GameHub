import "./CreateBillDialog.css";

import {
  Calculator,
  Clock3,
  ReceiptText,
  X,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";

import type {
  CreateBillingRecordInput,
  PaymentMethod,
  PaymentStatus,
} from "./types";

interface CreateBillDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateBill: (
    input: CreateBillingRecordInput,
  ) => void;
}

interface FormErrors {
  customerName?: string;
  pcNumber?: string;
  sessionStart?: string;
  sessionEnd?: string;
  hourlyRate?: string;
  taxAmount?: string;
}

function formatCurrency(
  value: number,
): string {
  return new Intl.NumberFormat(
    "en-IN",
    {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    },
  ).format(value);
}

function toLocalDateTimeInput(
  date: Date,
): string {
  const offset =
    date.getTimezoneOffset();

  const localDate =
    new Date(
      date.getTime() -
        offset * 60_000,
    );

  return localDate
    .toISOString()
    .slice(0, 16);
}

function formatDuration(
  minutes: number,
): string {
  const hours =
    Math.floor(minutes / 60);

  const remainingMinutes =
    minutes % 60;

  if (hours === 0) {
    return `${remainingMinutes}m`;
  }

  if (remainingMinutes === 0) {
    return `${hours}h`;
  }

  return `${hours}h ${remainingMinutes}m`;
}

function CreateBillDialog({
  isOpen,
  onClose,
  onCreateBill,
}: CreateBillDialogProps) {
  const [customerName, setCustomerName] =
    useState("");

  const [pcNumber, setPcNumber] =
    useState("PC-01");

  const [sessionStart, setSessionStart] =
    useState("");

  const [sessionEnd, setSessionEnd] =
    useState("");

  const [hourlyRate, setHourlyRate] =
    useState("80");

  const [taxAmount, setTaxAmount] =
    useState("0");

  const [
    paymentMethod,
    setPaymentMethod,
  ] = useState<PaymentMethod>("Cash");

  const [
    paymentStatus,
    setPaymentStatus,
  ] = useState<PaymentStatus>("Paid");

  const [errors, setErrors] =
    useState<FormErrors>({});

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const end = new Date();
    const start =
      new Date(
        end.getTime() - 60 * 60_000,
      );

    setCustomerName("");
    setPcNumber("PC-01");
    setSessionStart(
      toLocalDateTimeInput(start),
    );
    setSessionEnd(
      toLocalDateTimeInput(end),
    );
    setHourlyRate("80");
    setTaxAmount("0");
    setPaymentMethod("Cash");
    setPaymentStatus("Paid");
    setErrors({});
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (
      event: KeyboardEvent,
    ) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown,
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown,
      );
    };
  }, [isOpen, onClose]);

  const calculation = useMemo(() => {
    const start =
      new Date(sessionStart);

    const end =
      new Date(sessionEnd);

    const durationMilliseconds =
      end.getTime() -
      start.getTime();

    const durationMinutes =
      Number.isFinite(
        durationMilliseconds,
      ) &&
      durationMilliseconds > 0
        ? Math.ceil(
            durationMilliseconds /
              60_000,
          )
        : 0;

    const rate =
      Number(hourlyRate);

    const tax =
      Number(taxAmount);

    const subtotal =
      durationMinutes > 0 &&
      Number.isFinite(rate) &&
      rate > 0
        ? Number(
            (
              (durationMinutes / 60) *
              rate
            ).toFixed(2),
          )
        : 0;

    const validTax =
      Number.isFinite(tax) &&
      tax >= 0
        ? tax
        : 0;

    return {
      durationMinutes,
      subtotal,
      taxAmount: validTax,
      totalAmount: Number(
        (
          subtotal + validTax
        ).toFixed(2),
      ),
    };
  }, [
    sessionStart,
    sessionEnd,
    hourlyRate,
    taxAmount,
  ]);

  if (!isOpen) {
    return null;
  }

  const validateForm = () => {
    const nextErrors: FormErrors = {};

    if (!customerName.trim()) {
      nextErrors.customerName =
        "Customer name is required.";
    }

    if (!pcNumber.trim()) {
      nextErrors.pcNumber =
        "PC number is required.";
    }

    if (!sessionStart) {
      nextErrors.sessionStart =
        "Session start time is required.";
    }

    if (!sessionEnd) {
      nextErrors.sessionEnd =
        "Session end time is required.";
    }

    if (
      sessionStart &&
      sessionEnd &&
      calculation.durationMinutes <= 0
    ) {
      nextErrors.sessionEnd =
        "End time must be later than start time.";
    }

    const numericRate =
      Number(hourlyRate);

    if (
      !Number.isFinite(numericRate) ||
      numericRate <= 0
    ) {
      nextErrors.hourlyRate =
        "Hourly rate must be greater than zero.";
    }

    const numericTax =
      Number(taxAmount);

    if (
      !Number.isFinite(numericTax) ||
      numericTax < 0
    ) {
      nextErrors.taxAmount =
        "Tax cannot be negative.";
    }

    setErrors(nextErrors);

    return (
      Object.keys(nextErrors).length ===
      0
    );
  };

  const handleSubmit = (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    onCreateBill({
      customerName:
        customerName.trim(),
      pcNumber: pcNumber.trim(),
      sessionStart,
      sessionEnd,
      durationMinutes:
        calculation.durationMinutes,
      hourlyRate:
        Number(hourlyRate),
      taxAmount:
        Number(taxAmount),
      paymentMethod,
      paymentStatus,
    });
  };

  return (
    <div
      className="create-bill-backdrop"
      role="presentation"
      onMouseDown={onClose}
    >
      <section
        className="create-bill-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-bill-title"
        onMouseDown={(event) =>
          event.stopPropagation()
        }
      >
        <header className="create-bill-header">
          <div>
            <span>
              Session billing
            </span>

            <h2 id="create-bill-title">
              Create Bill
            </h2>

            <p>
              Enter the completed session
              details. Duration and charges
              are calculated automatically.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close create bill dialog"
          >
            <X size={19} />
          </button>
        </header>

        <form
          className="create-bill-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="create-bill-grid">
            <label
              className={`create-bill-field ${
                errors.customerName
                  ? "has-error"
                  : ""
              }`}
            >
              <span>Customer Name</span>

              <input
                type="text"
                value={customerName}
                onChange={(event) =>
                  setCustomerName(
                    event.target.value,
                  )
                }
                placeholder="Enter customer name"
                autoFocus
              />

              {errors.customerName && (
                <small>
                  {errors.customerName}
                </small>
              )}
            </label>

            <label
              className={`create-bill-field ${
                errors.pcNumber
                  ? "has-error"
                  : ""
              }`}
            >
              <span>PC Number</span>

              <select
                value={pcNumber}
                onChange={(event) =>
                  setPcNumber(
                    event.target.value,
                  )
                }
              >
                {Array.from(
                  { length: 10 },
                  (_, index) =>
                    `PC-${String(
                      index + 1,
                    ).padStart(2, "0")}`,
                ).map((pc) => (
                  <option
                    value={pc}
                    key={pc}
                  >
                    {pc}
                  </option>
                ))}
              </select>

              {errors.pcNumber && (
                <small>
                  {errors.pcNumber}
                </small>
              )}
            </label>

            <label
              className={`create-bill-field ${
                errors.sessionStart
                  ? "has-error"
                  : ""
              }`}
            >
              <span>Session Start</span>

              <input
                type="datetime-local"
                value={sessionStart}
                onChange={(event) =>
                  setSessionStart(
                    event.target.value,
                  )
                }
              />

              {errors.sessionStart && (
                <small>
                  {errors.sessionStart}
                </small>
              )}
            </label>

            <label
              className={`create-bill-field ${
                errors.sessionEnd
                  ? "has-error"
                  : ""
              }`}
            >
              <span>Session End</span>

              <input
                type="datetime-local"
                value={sessionEnd}
                onChange={(event) =>
                  setSessionEnd(
                    event.target.value,
                  )
                }
              />

              {errors.sessionEnd && (
                <small>
                  {errors.sessionEnd}
                </small>
              )}
            </label>

            <label
              className={`create-bill-field ${
                errors.hourlyRate
                  ? "has-error"
                  : ""
              }`}
            >
              <span>Hourly Rate (₹)</span>

              <input
                type="number"
                min="1"
                step="1"
                value={hourlyRate}
                onChange={(event) =>
                  setHourlyRate(
                    event.target.value,
                  )
                }
              />

              {errors.hourlyRate && (
                <small>
                  {errors.hourlyRate}
                </small>
              )}
            </label>

            <label
              className={`create-bill-field ${
                errors.taxAmount
                  ? "has-error"
                  : ""
              }`}
            >
              <span>Tax / Additional Charge (₹)</span>

              <input
                type="number"
                min="0"
                step="0.01"
                value={taxAmount}
                onChange={(event) =>
                  setTaxAmount(
                    event.target.value,
                  )
                }
              />

              {errors.taxAmount && (
                <small>
                  {errors.taxAmount}
                </small>
              )}
            </label>

            <label className="create-bill-field">
              <span>Payment Method</span>

              <select
                value={paymentMethod}
                onChange={(event) =>
                  setPaymentMethod(
                    event.target
                      .value as PaymentMethod,
                  )
                }
              >
                <option value="Cash">
                  Cash
                </option>
                <option value="UPI">
                  UPI
                </option>
                <option value="Card">
                  Card
                </option>
              </select>
            </label>

            <label className="create-bill-field">
              <span>Payment Status</span>

              <select
                value={paymentStatus}
                onChange={(event) =>
                  setPaymentStatus(
                    event.target
                      .value as PaymentStatus,
                  )
                }
              >
                <option value="Paid">
                  Paid
                </option>
                <option value="Pending">
                  Pending
                </option>
              </select>
            </label>
          </div>

          <section className="create-bill-calculation">
            <div className="create-bill-calculation-title">
              <Calculator size={19} />

              <div>
                <strong>
                  Automatic Calculation
                </strong>

                <span>
                  Based on session time and
                  hourly rate
                </span>
              </div>
            </div>

            <div className="create-bill-calculation-grid">
              <div>
                <span>Duration</span>

                <strong>
                  <Clock3 size={15} />

                  {calculation.durationMinutes >
                  0
                    ? formatDuration(
                        calculation.durationMinutes,
                      )
                    : "—"}
                </strong>
              </div>

              <div>
                <span>Subtotal</span>

                <strong>
                  {formatCurrency(
                    calculation.subtotal,
                  )}
                </strong>
              </div>

              <div>
                <span>Tax / Charge</span>

                <strong>
                  {formatCurrency(
                    calculation.taxAmount,
                  )}
                </strong>
              </div>

              <div className="grand-total">
                <span>Grand Total</span>

                <strong>
                  {formatCurrency(
                    calculation.totalAmount,
                  )}
                </strong>
              </div>
            </div>
          </section>

          <footer className="create-bill-actions">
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
              <ReceiptText size={17} />
              Generate Bill
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export default CreateBillDialog;

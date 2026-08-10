import "./BillingTable.css";

import {
  Eye,
  ReceiptText,
  SearchX,
  WalletCards,
} from "lucide-react";

import type {
  BillingRecord,
} from "./types";

interface BillingTableProps {
  records: BillingRecord[];
  onViewReceipt: (
    record: BillingRecord,
  ) => void;
  onManagePayment: (
    record: BillingRecord,
  ) => void;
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

function formatDateTime(
  value: string,
): string {
  if (!value) {
    return "—";
  }

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      dateStyle: "medium",
      timeStyle: "short",
    },
  ).format(new Date(value));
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

function BillingTable({
  records,
  onViewReceipt,
  onManagePayment,
}: BillingTableProps) {
  if (records.length === 0) {
    return (
      <div className="billing-table-empty">
        <SearchX size={30} />
        <strong>
          No billing records found
        </strong>
        <p>
          Change the filters or create a
          new bill when a gaming session
          ends.
        </p>
      </div>
    );
  }

  return (
    <div className="billing-table-wrapper">
      <table className="billing-table">
        <thead>
          <tr>
            <th>Receipt</th>
            <th>Customer</th>
            <th>PC</th>
            <th>Session</th>
            <th>Duration</th>
            <th>Amount</th>
            <th>Balance</th>
            <th>Payment</th>
            <th>Status</th>
            <th aria-label="Actions" />
          </tr>
        </thead>

        <tbody>
          {records.map((record) => (
            <tr key={record.id}>
              <td>
                <div className="billing-receipt-cell">
                  <ReceiptText size={15} />
                  <span>
                    {record.receiptNumber}
                  </span>
                </div>
              </td>

              <td>
                <strong>
                  {record.customerName}
                </strong>
              </td>

              <td>
                <span className="billing-pc-badge">
                  {record.pcNumber}
                </span>
              </td>

              <td>
                <div className="billing-session-cell">
                  <span>
                    {formatDateTime(
                      record.sessionStart,
                    )}
                  </span>
                  <small>
                    to{" "}
                    {formatDateTime(
                      record.sessionEnd,
                    )}
                  </small>
                </div>
              </td>

              <td>
                {formatDuration(
                  record.durationMinutes,
                )}
              </td>

              <td>
                <strong className="billing-amount">
                  {formatCurrency(
                    record.totalAmount,
                  )}
                </strong>
              </td>

              <td>
                <strong className="billing-balance">
                  {formatCurrency(
                    record.balanceAmount,
                  )}
                </strong>
              </td>

              <td>
                {record.payments.length > 1
                  ? "Split"
                  : record.paymentMethod}
              </td>

              <td>
                <span
                  className={`billing-status ${record.paymentStatus
                    .toLowerCase()
                    .replaceAll(" ", "-")}`}
                >
                  {record.paymentStatus}
                </span>
              </td>

              <td>
                <div className="billing-row-actions">
                  <button
                    type="button"
                    className="billing-payment-button"
                    onClick={() =>
                      onManagePayment(
                        record,
                      )
                    }
                    aria-label={`Manage payment for ${record.receiptNumber}`}
                  >
                    <WalletCards
                      size={17}
                    />
                  </button>

                  <button
                    type="button"
                    className="billing-view-button"
                    onClick={() =>
                      onViewReceipt(
                        record,
                      )
                    }
                    aria-label={`View ${record.receiptNumber}`}
                  >
                    <Eye size={17} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default BillingTable;

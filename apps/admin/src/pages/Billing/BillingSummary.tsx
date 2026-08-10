import "./BillingSummary.css";

import {
  CircleDollarSign,
  Clock3,
  ReceiptText,
  WalletCards,
} from "lucide-react";

import type {
  BillingRecord,
} from "./types";

interface BillingSummaryProps {
  records: BillingRecord[];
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

function isToday(
  dateValue: string,
): boolean {
  const date = new Date(dateValue);
  const today = new Date();

  return (
    date.getFullYear() ===
      today.getFullYear() &&
    date.getMonth() ===
      today.getMonth() &&
    date.getDate() ===
      today.getDate()
  );
}

function isCurrentMonth(
  dateValue: string,
): boolean {
  const date = new Date(dateValue);
  const today = new Date();

  return (
    date.getFullYear() ===
      today.getFullYear() &&
    date.getMonth() ===
      today.getMonth()
  );
}

function BillingSummary({
  records,
}: BillingSummaryProps) {
  const paidRecords = records.filter(
    (record) =>
      record.paymentStatus === "Paid",
  );

  const todayRevenue = paidRecords
    .filter((record) =>
      isToday(record.createdAt),
    )
    .reduce(
      (total, record) =>
        total + record.totalAmount,
      0,
    );

  const monthlyRevenue = paidRecords
    .filter((record) =>
      isCurrentMonth(
        record.createdAt,
      ),
    )
    .reduce(
      (total, record) =>
        total + record.totalAmount,
      0,
    );

  const pendingAmount = records
    .filter(
      (record) =>
        record.paymentStatus ===
        "Pending",
    )
    .reduce(
      (total, record) =>
        total + record.totalAmount,
      0,
    );

  const todayBills = records.filter(
    (record) =>
      isToday(record.createdAt),
  ).length;

  const summaryItems = [
    {
      title: "Today's Revenue",
      value:
        formatCurrency(todayRevenue),
      helper: `${todayBills} ${
        todayBills === 1
          ? "bill"
          : "bills"
      } generated`,
      icon: CircleDollarSign,
    },
    {
      title: "Monthly Revenue",
      value:
        formatCurrency(
          monthlyRevenue,
        ),
      helper:
        "Paid transactions this month",
      icon: WalletCards,
    },
    {
      title: "Pending Payments",
      value:
        formatCurrency(
          pendingAmount,
        ),
      helper: `${
        records.filter(
          (record) =>
            record.paymentStatus ===
            "Pending",
        ).length
      } pending transactions`,
      icon: Clock3,
    },
    {
      title: "Total Receipts",
      value: String(records.length),
      helper:
        "All billing transactions",
      icon: ReceiptText,
    },
  ];

  return (
    <section
      className="billing-summary-grid"
      aria-label="Billing summary"
    >
      {summaryItems.map((item) => {
        const Icon = item.icon;

        return (
          <article
            className="billing-summary-card"
            key={item.title}
          >
            <div className="billing-summary-icon">
              <Icon size={22} />
            </div>

            <div>
              <span>{item.title}</span>
              <strong>{item.value}</strong>
              <small>{item.helper}</small>
            </div>
          </article>
        );
      })}
    </section>
  );
}

export default BillingSummary;

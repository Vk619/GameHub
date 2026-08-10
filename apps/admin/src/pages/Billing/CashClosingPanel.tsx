import "./CashClosingPanel.css";

import {
  Banknote,
  CreditCard,
  Smartphone,
  WalletCards,
} from "lucide-react";

import type {
  BillingRecord,
  PaymentMethod,
} from "./types";

interface Props {
  records: BillingRecord[];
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

function isToday(value: string) {
  const date = new Date(value);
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

function CashClosingPanel({
  records,
}: Props) {
  const todaysPayments =
    records.flatMap(
      (record) =>
        record.payments.filter(
          (payment) =>
            isToday(
              payment.paidAt,
            ),
        ),
    );

  const totalFor = (
    method: PaymentMethod,
  ) =>
    todaysPayments
      .filter(
        (payment) =>
          payment.method === method,
      )
      .reduce(
        (sum, payment) =>
          sum + payment.amount,
        0,
      );

  const todaysRefunds =
    records
      .filter(
        (record) =>
          record.refundAmount > 0 &&
          record.auditLog.some(
            (entry) =>
              entry.action ===
                "Refund Issued" &&
              isToday(
                entry.createdAt,
              ),
          ),
      )
      .reduce(
        (sum, record) =>
          sum + record.refundAmount,
        0,
      );

  const cash = totalFor("Cash");
  const upi = totalFor("UPI");
  const card = totalFor("Card");
  const gross = cash + upi + card;
  const net = gross - todaysRefunds;

  const items = [
    {
      label: "Cash collected",
      value: cash,
      icon: Banknote,
    },
    {
      label: "UPI collected",
      value: upi,
      icon: Smartphone,
    },
    {
      label: "Card collected",
      value: card,
      icon: CreditCard,
    },
    {
      label: "Net collection",
      value: net,
      icon: WalletCards,
    },
  ];

  return (
    <section className="cash-closing-panel">
      <div className="cash-closing-heading">
        <div>
          <span>
            Daily cash register
          </span>
          <h2>
            Today's Payment Closing
          </h2>
          <p>
            Gross {money(gross)} ·
            Refunds{" "}
            {money(todaysRefunds)}
          </p>
        </div>
      </div>

      <div className="cash-closing-grid">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <article
              key={item.label}
            >
              <Icon size={19} />
              <div>
                <span>
                  {item.label}
                </span>
                <strong>
                  {money(item.value)}
                </strong>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default CashClosingPanel;

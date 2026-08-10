import "./BillingPage.css";

import {
  CalendarDays,
  Plus,
  ReceiptText,
  Search,
} from "lucide-react";
import {
  useMemo,
  useState,
} from "react";

import {
  BillingProvider,
  useBillingContext,
} from "./BillingContext";
import BillingSummary from "./BillingSummary";
import CreateBillDialog from "./CreateBillDialog";
import ReceiptDialog from "./ReceiptDialog";
import PaymentManagementDialog from "./PaymentManagementDialog";
import CashClosingPanel from "./CashClosingPanel";
import BillingTable from "./BillingTable";

import type {
  BillingRecord,
  PaymentMethod,
} from "./types";

type DateFilter =
  | "All"
  | "Today"
  | "This Month";

function isToday(
  value: string,
): boolean {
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

function isCurrentMonth(
  value: string,
): boolean {
  const date = new Date(value);
  const today = new Date();

  return (
    date.getFullYear() ===
      today.getFullYear() &&
    date.getMonth() ===
      today.getMonth()
  );
}

function BillingPageContent() {
  const {
    records,
    createRecord,
    collectPayment,
    applyDiscount,
    refundPayment,
  } = useBillingContext();

  const [searchText, setSearchText] =
    useState("");

  const [
    paymentMethodFilter,
    setPaymentMethodFilter,
  ] = useState<
    "All" | PaymentMethod
  >("All");

  const [
    dateFilter,
    setDateFilter,
  ] = useState<DateFilter>("All");

  const [
    selectedRecord,
    setSelectedRecord,
  ] =
    useState<BillingRecord | null>(
      null,
    );

  const [
    isCreateBillOpen,
    setIsCreateBillOpen,
  ] = useState(false);

  const [
    paymentRecord,
    setPaymentRecord,
  ] =
    useState<BillingRecord | null>(
      null,
    );

  const filteredRecords = useMemo(
    () =>
      records.filter((record) => {
        const normalizedSearch =
          searchText
            .trim()
            .toLowerCase();

        const matchesSearch =
          normalizedSearch.length === 0 ||
          record.customerName
            .toLowerCase()
            .includes(
              normalizedSearch,
            ) ||
          record.pcNumber
            .toLowerCase()
            .includes(
              normalizedSearch,
            ) ||
          record.receiptNumber
            .toLowerCase()
            .includes(
              normalizedSearch,
            );

        const matchesPaymentMethod =
          paymentMethodFilter ===
            "All" ||
          record.paymentMethod ===
            paymentMethodFilter;

        const matchesDate =
          dateFilter === "All" ||
          (dateFilter === "Today" &&
            isToday(
              record.createdAt,
            )) ||
          (dateFilter ===
            "This Month" &&
            isCurrentMonth(
              record.createdAt,
            ));

        return (
          matchesSearch &&
          matchesPaymentMethod &&
          matchesDate
        );
      }),
    [
      records,
      searchText,
      paymentMethodFilter,
      dateFilter,
    ],
  );

  return (
    <main className="billing-page">
      <header className="billing-page-header">
        <div>
          <span className="billing-page-eyebrow">
            Revenue operations
          </span>

          <h1>
            Billing & Receipts
          </h1>

          <p>
            Track session charges,
            payments, and customer
            receipts from one place.
          </p>
        </div>

        <button
          type="button"
          className="billing-create-button"
          onClick={() =>
            setIsCreateBillOpen(true)
          }
        >
          <Plus size={18} />
          Create Bill
        </button>
      </header>

      <BillingSummary
        records={records}
      />

      <section className="billing-history-panel">
        <div className="billing-history-heading">
          <div>
            <span>
              Transaction register
            </span>

            <h2>Billing History</h2>

            <p>
              {filteredRecords.length} of{" "}
              {records.length} records
              shown
            </p>
          </div>

          <ReceiptText size={23} />
        </div>

        <div className="billing-filters">
          <label className="billing-search-field">
            <Search size={17} />

            <input
              type="search"
              placeholder="Search customer, PC or receipt..."
              value={searchText}
              onChange={(event) =>
                setSearchText(
                  event.target.value,
                )
              }
            />
          </label>

          <label className="billing-select-field">
            <span>Payment</span>

            <select
              value={
                paymentMethodFilter
              }
              onChange={(event) =>
                setPaymentMethodFilter(
                  event.target
                    .value as
                    | "All"
                    | PaymentMethod,
                )
              }
            >
              <option value="All">
                All methods
              </option>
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

          <label className="billing-select-field">
            <span>Date</span>

            <div className="billing-date-select">
              <CalendarDays
                size={15}
              />

              <select
                value={dateFilter}
                onChange={(event) =>
                  setDateFilter(
                    event.target
                      .value as DateFilter,
                  )
                }
              >
                <option value="All">
                  All dates
                </option>
                <option value="Today">
                  Today
                </option>
                <option value="This Month">
                  This month
                </option>
              </select>
            </div>
          </label>
        </div>

        <BillingTable
          records={filteredRecords}
          onViewReceipt={
            setSelectedRecord
          }
          onManagePayment={
            setPaymentRecord
          }
        />
      </section>

      <CashClosingPanel
        records={records}
      />

      <CreateBillDialog
        isOpen={isCreateBillOpen}
        onClose={() =>
          setIsCreateBillOpen(false)
        }
        onCreateBill={(input) => {
          const record =
            createRecord(input);

          setIsCreateBillOpen(false);
          setSelectedRecord(record);
        }}
      />

      {paymentRecord && (
        <PaymentManagementDialog
          record={paymentRecord}
          onClose={() =>
            setPaymentRecord(null)
          }
          onCollect={(
            cash,
            upi,
            card,
          ) => {
            const updated =
              collectPayment(
                paymentRecord.id,
                {
                  allocations: [
                    {
                      method: "Cash",
                      amount: cash,
                    },
                    {
                      method: "UPI",
                      amount: upi,
                    },
                    {
                      method: "Card",
                      amount: card,
                    },
                  ],
                },
              );

            setPaymentRecord(updated);
          }}
          onDiscount={(
            amount,
            couponCode,
          ) => {
            const updated =
              applyDiscount(
                paymentRecord.id,
                {
                  amount,
                  couponCode,
                },
              );

            setPaymentRecord(updated);
          }}
          onRefund={(
            amount,
            reason,
          ) => {
            const updated =
              refundPayment(
                paymentRecord.id,
                {
                  amount,
                  reason,
                },
              );

            setPaymentRecord(updated);
          }}
        />
      )}

      {selectedRecord && (
        <ReceiptDialog
          record={selectedRecord}
          onClose={() =>
            setSelectedRecord(null)
          }
        />
      )}
    </main>
  );
}

function BillingPage() {
  return (
    <BillingProvider>
      <BillingPageContent />
    </BillingProvider>
  );
}

export default BillingPage;

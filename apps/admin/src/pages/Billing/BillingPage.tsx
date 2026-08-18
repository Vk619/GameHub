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

import ExportToolbar from "../../components/ExportToolbar/ExportToolbar";
import type { ExportColumn } from "../../utils/export/exportTypes";

import {
  BillingProvider,
  useBillingContext,
} from "./BillingContext";

import {
  useUserContext,
} from "../../context/UserContext";

import {
  hasPermission,
} from "../../permissions/permissions";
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

function formatDateTime(
  value: string,
): string {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
    return value;
  }

  return date.toLocaleString(
    "en-IN",
    {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    },
  );
}

function formatMoney(
  value: number,
): string {
  return Number(
    value ?? 0,
  ).toFixed(2);
}

const billingExportColumns:
  ExportColumn<BillingRecord>[] = [
    {
      header: "Receipt Number",
      value: (record) =>
        record.receiptNumber,
    },
    {
      header: "Bill Created",
      value: (record) =>
        formatDateTime(
          record.createdAt,
        ),
    },
    {
      header: "Customer",
      value: (record) =>
        record.customerName,
    },
    {
      header: "PC Number",
      value: (record) =>
        record.pcNumber,
    },
    {
      header: "Session Start",
      value: (record) =>
        formatDateTime(
          record.sessionStart,
        ),
    },
    {
      header: "Session End",
      value: (record) =>
        formatDateTime(
          record.sessionEnd,
        ),
    },
    {
      header: "Duration (Minutes)",
      value: (record) =>
        record.durationMinutes,
    },
    {
      header: "Hourly Rate",
      value: (record) =>
        formatMoney(
          record.hourlyRate,
        ),
    },
    {
      header: "Subtotal",
      value: (record) =>
        formatMoney(
          record.subtotal,
        ),
    },
    {
      header: "Tax",
      value: (record) =>
        formatMoney(
          record.taxAmount,
        ),
    },
    {
      header: "Discount",
      value: (record) =>
        formatMoney(
          record.discountAmount,
        ),
    },
    {
      header: "Coupon Code",
      value: (record) =>
        record.couponCode || "",
    },
    {
      header: "Total Amount",
      value: (record) =>
        formatMoney(
          record.totalAmount,
        ),
    },
    {
      header: "Paid Amount",
      value: (record) =>
        formatMoney(
          record.paidAmount,
        ),
    },
    {
      header: "Balance Amount",
      value: (record) =>
        formatMoney(
          record.balanceAmount,
        ),
    },
    {
      header: "Refund Amount",
      value: (record) =>
        formatMoney(
          record.refundAmount,
        ),
    },
    {
      header: "Refund Reason",
      value: (record) =>
        record.refundReason || "",
    },
    {
      header: "Payment Method",
      value: (record) =>
        record.paymentMethod,
    },
    {
      header: "Payment Status",
      value: (record) =>
        record.paymentStatus,
    },
    {
      header: "Payment Time",
      value: (record) =>
        formatDateTime(
          record.paymentTime,
        ),
    },
  ];

function BillingPageContent() {
  const {
    records,
    createRecord,
    collectPayment,
    applyDiscount,
    refundPayment,
  } = useBillingContext();

  const {
    currentUser,
  } = useUserContext();

  const canCreateBill =
    hasPermission(
      currentUser.role,
      "create_bill",
    );

  const canCollectPayment =
    hasPermission(
      currentUser.role,
      "collect_payment",
    );

  const canApplyDiscount =
    hasPermission(
      currentUser.role,
      "apply_discount",
    );

  const canIssueRefund =
    hasPermission(
      currentUser.role,
      "issue_refund",
    );

  const canExportBilling =
    hasPermission(
      currentUser.role,
      "export_data",
    );

  const [
    searchText,
    setSearchText,
  ] = useState("");

  const [
    paymentMethodFilter,
    setPaymentMethodFilter,
  ] = useState<
    "All" | PaymentMethod
  >("All");

  const [
    dateFilter,
    setDateFilter,
  ] =
    useState<DateFilter>(
      "All",
    );

  const [
    exportVisibleRecords,
    setExportVisibleRecords,
  ] = useState<
    BillingRecord[]
  >([]);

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

  const filteredRecords =
    useMemo(
      () =>
        records.filter(
          (record) => {
            const normalizedSearch =
              searchText
                .trim()
                .toLowerCase();

            const matchesSearch =
              normalizedSearch.length ===
                0 ||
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
              dateFilter ===
                "All" ||
              (dateFilter ===
                "Today" &&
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
          },
        ),
      [
        records,
        searchText,
        paymentMethodFilter,
        dateFilter,
      ],
    );

  const visibleRecords =
    canExportBilling
      ? exportVisibleRecords
      : filteredRecords;

  return (
    <main className="billing-page">
      <header className="billing-page-header">
        <div>
          <span className="billing-page-eyebrow">
            Revenue operations
          </span>

          <h1>
            Billing &amp; Receipts
          </h1>

          <p>
            Track session charges,
            payments, and customer
            receipts from one place.
          </p>
        </div>

        {canCreateBill && (
          <button
            type="button"
            className="billing-create-button"
            onClick={() =>
              setIsCreateBillOpen(
                true,
              )
            }
          >
            <Plus size={18} />
            Create Bill
          </button>
        )}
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

            <h2>
              Billing History
            </h2>

            <p>
              {
                visibleRecords.length
              }{" "}
              of {records.length} records
              shown
            </p>
          </div>

          <ReceiptText
            size={23}
          />
        </div>

        <div className="billing-filters">
          <label className="billing-search-field">
            <Search
              size={17}
            />

            <input
              type="search"
              placeholder="Search customer, PC or receipt..."
              value={searchText}
              onChange={(
                event,
              ) =>
                setSearchText(
                  event.target.value,
                )
              }
            />
          </label>

          <label className="billing-select-field">
            <span>
              Payment
            </span>

            <select
              value={
                paymentMethodFilter
              }
              onChange={(
                event,
              ) =>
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
            <span>
              Date
            </span>

            <div className="billing-date-select">
              <CalendarDays
                size={15}
              />

              <select
                value={
                  dateFilter
                }
                onChange={(
                  event,
                ) =>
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

        {canExportBilling && (
          <div className="billing-export-wrapper">
            <ExportToolbar
              rows={
                filteredRecords
              }
              columns={
                billingExportColumns
              }
              moduleName="Billing"
              sheetName="Billing"
              getRowDate={(
                record,
              ) =>
                record.sessionStart
              }
              onFilteredRowsChange={
                setExportVisibleRecords
              }
            />
          </div>
        )}

        <BillingTable
          records={
            visibleRecords
          }
          onViewReceipt={
            setSelectedRecord
          }
          onManagePayment={(
            record,
          ) => {
            if (
              !canCollectPayment &&
              !canApplyDiscount &&
              !canIssueRefund
            ) {
              window.alert(
                "You do not have permission to manage payments.",
              );
              return;
            }

            setPaymentRecord(
              record,
            );
          }}
        />
      </section>

      <CashClosingPanel
        records={records}
      />

      <CreateBillDialog
        isOpen={
          isCreateBillOpen &&
          canCreateBill
        }
        onClose={() =>
          setIsCreateBillOpen(
            false,
          )
        }
        onCreateBill={(
          input,
        ) => {
          if (!canCreateBill) {
            window.alert(
              "You do not have permission to create bills.",
            );
            return;
          }

          const record =
            createRecord(
              input,
            );

          setIsCreateBillOpen(
            false,
          );
          setSelectedRecord(
            record,
          );
        }}
      />

      {paymentRecord && (
        <PaymentManagementDialog
          record={
            paymentRecord
          }
          canCollect={
            canCollectPayment
          }
          canDiscount={
            canApplyDiscount
          }
          canRefund={
            canIssueRefund
          }
          onClose={() =>
            setPaymentRecord(
              null,
            )
          }
          onCollect={(
            cash,
            upi,
            card,
          ) => {
            if (!canCollectPayment) {
              window.alert(
                "You do not have permission to collect payments.",
              );
              return;
            }

            const updated =
              collectPayment(
                paymentRecord.id,
                {
                  allocations: [
                    {
                      method:
                        "Cash",
                      amount:
                        cash,
                    },
                    {
                      method:
                        "UPI",
                      amount:
                        upi,
                    },
                    {
                      method:
                        "Card",
                      amount:
                        card,
                    },
                  ],
                },
              );

            setPaymentRecord(
              updated,
            );
          }}
          onDiscount={(
            amount,
            couponCode,
          ) => {
            if (!canApplyDiscount) {
              window.alert(
                "You do not have permission to apply discounts.",
              );
              return;
            }

            const updated =
              applyDiscount(
                paymentRecord.id,
                {
                  amount,
                  couponCode,
                },
              );

            setPaymentRecord(
              updated,
            );
          }}
          onRefund={(
            amount,
            reason,
          ) => {
            if (!canIssueRefund) {
              window.alert(
                "You do not have permission to issue refunds.",
              );
              return;
            }

            const updated =
              refundPayment(
                paymentRecord.id,
                {
                  amount,
                  reason,
                },
              );

            setPaymentRecord(
              updated,
            );
          }}
        />
      )}

      {selectedRecord && (
        <ReceiptDialog
          record={
            selectedRecord
          }
          onClose={() =>
            setSelectedRecord(
              null,
            )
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
import { useMemo, useState } from "react";
import * as XLSX from "xlsx";
import {
  BarChart3,
  CalendarDays,
  Download,
  IndianRupee,
  ReceiptIndianRupee,
  ShoppingBag,
  TicketPercent,
  Trophy,
  Users,
  WalletCards,
} from "lucide-react";

import { useWalkInSaleContext } from "../../context/WalkInSaleContext";
import { useExpenseContext } from "../../context/ExpenseContext";
import { useStationSessionContext } from "../../context/StationSessionContext";
import { useBookingContext } from "../../context/BookingContext";
import { useShopOrderContext } from "../../context/ShopOrderContext";
import "./Reports.css";

type ReportFilter =
  | "today"
  | "yesterday"
  | "this-week"
  | "this-month"
  | "all-time";

type WalkInSaleContextValue = ReturnType<typeof useWalkInSaleContext>;
type WalkInSale = WalkInSaleContextValue["sales"][number];
type SaleItem = WalkInSale["items"][number];

type PaymentSummary = {
  method: string;
  count: number;
  amount: number;
  percentage: number;
};

type ProductSummary = {
  key: string;
  name: string;
  quantity: number;
  revenue: number;
};

type CouponSummary = {
  code: string;
  uses: number;
  discount: number;
};

type DailyRevenue = {
  dateKey: string;
  label: string;
  revenue: number;
};

const FILTERS: Array<{ value: ReportFilter; label: string }> = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "this-week", label: "This Week" },
  { value: "this-month", label: "This Month" },
  { value: "all-time", label: "All Time" },
];

function toDate(value: WalkInSale["createdAt"]): Date {
  return value instanceof Date ? value : new Date(value);
}

function startOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

function endOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(23, 59, 59, 999);
  return result;
}

function startOfWeek(date: Date): Date {
  const result = startOfDay(date);
  const day = result.getDay();
  const daysFromMonday = day === 0 ? 6 : day - 1;
  result.setDate(result.getDate() - daysFromMonday);
  return result;
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function isWithinFilter(sale: WalkInSale, filter: ReportFilter): boolean {
  if (filter === "all-time") {
    return true;
  }

  const now = new Date();
  const saleDate = toDate(sale.createdAt);
  let start: Date;
  let end: Date = endOfDay(now);

  switch (filter) {
    case "today":
      start = startOfDay(now);
      break;

    case "yesterday": {
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      start = startOfDay(yesterday);
      end = endOfDay(yesterday);
      break;
    }

    case "this-week":
      start = startOfWeek(now);
      break;

    case "this-month":
      start = startOfMonth(now);
      break;

    default:
      return true;
  }

  return saleDate >= start && saleDate <= end;
}


function isDateWithinReportFilter(
  value: Date | string,
  filter: ReportFilter,
): boolean {
  if (filter === "all-time") return true;

  const now = new Date();
  const date =
    value instanceof Date
      ? value
      : /^\d{4}-\d{2}-\d{2}$/.test(value)
        ? new Date(
            Number(value.slice(0, 4)),
            Number(value.slice(5, 7)) - 1,
            Number(value.slice(8, 10)),
          )
        : new Date(value);

  if (Number.isNaN(date.getTime())) return false;

  let start: Date;
  let end: Date = endOfDay(now);

  switch (filter) {
    case "today":
      start = startOfDay(now);
      break;
    case "yesterday": {
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      start = startOfDay(yesterday);
      end = endOfDay(yesterday);
      break;
    }
    case "this-week":
      start = startOfWeek(now);
      break;
    case "this-month":
      start = startOfMonth(now);
      break;
    default:
      return true;
  }

  return date >= start && date <= end;
}

function formatDateTimeForExport(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function dateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatTime(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

function Reports() {
  const { sales } = useWalkInSaleContext();
  const { expenses } = useExpenseContext();
  const { sessions } = useStationSessionContext();
  const { bookings } = useBookingContext();
  const { orders: shopOrders } = useShopOrderContext();
  const [filter, setFilter] = useState<ReportFilter>("today");

  const filteredSales = useMemo<WalkInSale[]>(() => {
    return [...sales]
      .filter((sale: WalkInSale) => isWithinFilter(sale, filter))
      .sort(
        (firstSale: WalkInSale, secondSale: WalkInSale) =>
          toDate(secondSale.createdAt).getTime() -
          toDate(firstSale.createdAt).getTime(),
      );
  }, [sales, filter]);

  const filteredExpenses = useMemo(() => {
    const now = new Date();

    function isExpenseWithinFilter(expenseDate: Date): boolean {
      if (filter === "all-time") {
        return true;
      }

      let start: Date;
      let end: Date = endOfDay(now);

      switch (filter) {
        case "today":
          start = startOfDay(now);
          break;

        case "yesterday": {
          const yesterday = new Date(now);
          yesterday.setDate(yesterday.getDate() - 1);
          start = startOfDay(yesterday);
          end = endOfDay(yesterday);
          break;
        }

        case "this-week":
          start = startOfWeek(now);
          break;

        case "this-month":
          start = startOfMonth(now);
          break;

        default:
          return true;
      }

      return expenseDate >= start && expenseDate <= end;
    }

    return [...expenses]
      .filter((expense) => isExpenseWithinFilter(expense.expenseDate))
      .sort(
        (firstExpense, secondExpense) =>
          secondExpense.expenseDate.getTime() -
          firstExpense.expenseDate.getTime(),
      );
  }, [expenses, filter]);


  const filteredSessions = useMemo(() => {
    return [...sessions]
      .filter((session) =>
        isDateWithinReportFilter(session.startedAt, filter),
      )
      .sort(
        (a, b) =>
          b.startedAt.getTime() - a.startedAt.getTime(),
      );
  }, [sessions, filter]);

  const filteredBookings = useMemo(() => {
    return [...bookings]
      .filter((booking) =>
        isDateWithinReportFilter(booking.bookingDate, filter),
      )
      .sort((a, b) =>
        `${b.bookingDate}T${b.startTime}`.localeCompare(
          `${a.bookingDate}T${a.startTime}`,
        ),
      );
  }, [bookings, filter]);

  const filteredShopOrders = useMemo(() => {
    return [...shopOrders]
      .filter((order) =>
        isDateWithinReportFilter(order.createdAt, filter),
      )
      .sort(
        (a, b) =>
          b.createdAt.getTime() - a.createdAt.getTime(),
      );
  }, [shopOrders, filter]);

  const paidSales = useMemo<WalkInSale[]>(() => {
    return filteredSales.filter(
      (sale: WalkInSale) => sale.paymentStatus === "Paid",
    );
  }, [filteredSales]);

  const pendingSales = useMemo<WalkInSale[]>(() => {
    return filteredSales.filter(
      (sale: WalkInSale) => sale.paymentStatus === "Pending",
    );
  }, [filteredSales]);

  const totalRevenue = useMemo<number>(() => {
    return paidSales.reduce(
      (total: number, sale: WalkInSale) => total + sale.totalAmount,
      0,
    );
  }, [paidSales]);

  const totalDiscount = useMemo<number>(() => {
    return paidSales.reduce(
      (total: number, sale: WalkInSale) => total + sale.discountAmount,
      0,
    );
  }, [paidSales]);

  const totalExpenses = useMemo<number>(() => {
    return filteredExpenses.reduce(
      (total, expense) => total + expense.amount,
      0,
    );
  }, [filteredExpenses]);

  const netProfit = totalRevenue - totalExpenses;

  const averageBill = paidSales.length > 0 ? totalRevenue / paidSales.length : 0;

  const customerVisits = useMemo<number>(() => {
    const namedCustomers = new Set<string>();
    let anonymousCustomers = 0;

    paidSales.forEach((sale: WalkInSale) => {
      const name = sale.customerName?.trim().toLowerCase();

      if (name) {
        namedCustomers.add(name);
      } else {
        anonymousCustomers += 1;
      }
    });

    return namedCustomers.size + anonymousCustomers;
  }, [paidSales]);

  const paymentSummary = useMemo<PaymentSummary[]>(() => {
    const methods = Array.from(
      new Set<string>(paidSales.map((sale: WalkInSale) => sale.paymentMethod)),
    );

    return methods.map((method: string) => {
      const methodSales = paidSales.filter(
        (sale: WalkInSale) => sale.paymentMethod === method,
      );

      const amount = methodSales.reduce(
        (total: number, sale: WalkInSale) => total + sale.totalAmount,
        0,
      );

      return {
        method,
        count: methodSales.length,
        amount,
        percentage: totalRevenue > 0 ? (amount / totalRevenue) * 100 : 0,
      };
    });
  }, [paidSales, totalRevenue]);

  const topProducts = useMemo<ProductSummary[]>(() => {
    const productMap = new Map<string, ProductSummary>();

    paidSales.forEach((sale: WalkInSale) => {
      sale.items.forEach((item: SaleItem) => {
        const productName = item.productName;
        const key = `${String(item.productId)}-${productName}`;
        const current = productMap.get(key);

        if (current) {
          current.quantity += item.quantity;
          current.revenue += item.totalPrice;
        } else {
          productMap.set(key, {
            key,
            name: productName,
            quantity: item.quantity,
            revenue: item.totalPrice,
          });
        }
      });
    });

    return Array.from(productMap.values())
      .sort(
        (firstProduct: ProductSummary, secondProduct: ProductSummary) =>
          secondProduct.quantity - firstProduct.quantity ||
          secondProduct.revenue - firstProduct.revenue,
      )
      .slice(0, 5);
  }, [paidSales]);

  const couponSummary = useMemo<CouponSummary[]>(() => {
    const couponMap = new Map<string, CouponSummary>();

    paidSales.forEach((sale: WalkInSale) => {
      const code = sale.couponCode?.trim().toUpperCase();

      if (!code) {
        return;
      }

      const current = couponMap.get(code);

      if (current) {
        current.uses += 1;
        current.discount += sale.discountAmount;
      } else {
        couponMap.set(code, {
          code,
          uses: 1,
          discount: sale.discountAmount,
        });
      }
    });

    return Array.from(couponMap.values()).sort(
      (firstCoupon: CouponSummary, secondCoupon: CouponSummary) =>
        secondCoupon.uses - firstCoupon.uses,
    );
  }, [paidSales]);

  const dailyRevenue = useMemo<DailyRevenue[]>(() => {
    const revenueMap = new Map<string, number>();

    paidSales.forEach((sale: WalkInSale) => {
      const saleDate = toDate(sale.createdAt);
      const key = dateKey(saleDate);
      revenueMap.set(key, (revenueMap.get(key) ?? 0) + sale.totalAmount);
    });

    return Array.from(revenueMap.entries())
      .map(([key, revenue]: [string, number]) => ({
        dateKey: key,
        label: new Intl.DateTimeFormat("en-IN", {
          day: "2-digit",
          month: "short",
        }).format(new Date(`${key}T00:00:00`)),
        revenue,
      }))
      .sort((firstDay: DailyRevenue, secondDay: DailyRevenue) =>
        firstDay.dateKey.localeCompare(secondDay.dateKey),
      )
      .slice(-14);
  }, [paidSales]);

  const expenseCategorySummary = useMemo(() => {
    const categoryMap = new Map<string, number>();

    filteredExpenses.forEach((expense) => {
      categoryMap.set(
        expense.category,
        (categoryMap.get(expense.category) ?? 0) + expense.amount,
      );
    });

    return Array.from(categoryMap.entries())
      .map(([category, amount]) => ({
        category,
        amount,
        percentage:
          totalExpenses > 0
            ? (amount / totalExpenses) * 100
            : 0,
      }))
      .sort((firstCategory, secondCategory) => secondCategory.amount - firstCategory.amount);
  }, [filteredExpenses, totalExpenses]);

  const dailyFinancials = useMemo(() => {
    const financialMap = new Map<
      string,
      {
        revenue: number;
        expenses: number;
      }
    >();

    paidSales.forEach((sale) => {
      const key = dateKey(toDate(sale.createdAt));
      const current = financialMap.get(key) ?? {
        revenue: 0,
        expenses: 0,
      };

      current.revenue += sale.totalAmount;
      financialMap.set(key, current);
    });

    filteredExpenses.forEach((expense) => {
      const key = dateKey(expense.expenseDate);
      const current = financialMap.get(key) ?? {
        revenue: 0,
        expenses: 0,
      };

      current.expenses += expense.amount;
      financialMap.set(key, current);
    });

    return Array.from(financialMap.entries())
      .map(([key, values]) => ({
        dateKey: key,
        label: new Intl.DateTimeFormat("en-IN", {
          day: "2-digit",
          month: "short",
        }).format(new Date(`${key}T00:00:00`)),
        ...values,
        profit: values.revenue - values.expenses,
      }))
      .sort((firstDay, secondDay) =>
        firstDay.dateKey.localeCompare(secondDay.dateKey),
      )
      .slice(-14);
  }, [filteredExpenses, paidSales]);

  const maximumFinancialValue =
    dailyFinancials.length > 0
      ? Math.max(
          ...dailyFinancials.flatMap((day) => [
            day.revenue,
            day.expenses,
          ]),
        )
      : 0;

  const maximumDailyRevenue =
    dailyRevenue.length > 0
      ? Math.max(...dailyRevenue.map((day: DailyRevenue) => day.revenue))
      : 0;

  const maximumProductQuantity = topProducts[0]?.quantity ?? 0;
  const filterLabel =
    FILTERS.find((option) => option.value === filter)?.label ?? "Today";


  function downloadBusinessReport() {
    const workbook = XLSX.utils.book_new();
    const generatedAt = new Date();

    const sessionBillValue = filteredSessions.reduce(
      (total, session) => total + Number(session.totalAmount ?? 0),
      0,
    );

    const bookingValue = filteredBookings
      .filter(
        (booking) =>
          booking.status !== "Cancelled" &&
          booking.status !== "Expired",
      )
      .reduce(
        (total, booking) => total + Number(booking.finalAmount ?? 0),
        0,
      );

    const shopOrderValue = filteredShopOrders.reduce(
      (total, order) => total + Number(order.totalAmount ?? 0),
      0,
    );

    const summaryRows = [
      ["ZAMZ Gaming Business Report", ""],
      ["Reporting Period", filterLabel],
      ["Generated At", formatDateTimeForExport(generatedAt)],
      ["", ""],
      ["Paid Walk-In Revenue", totalRevenue],
      ["Total Expenses", totalExpenses],
      ["Net Profit (Walk-In Revenue - Expenses)", netProfit],
      ["Discounts Given", totalDiscount],
      ["Average Paid Bill", averageBill],
      ["Customer Visits", customerVisits],
      ["Paid Walk-In Orders", paidSales.length],
      ["Pending Walk-In Orders", pendingSales.length],
      ["Gaming Sessions", filteredSessions.length],
      ["Session Bill Value", sessionBillValue],
      ["Bookings", filteredBookings.length],
      ["Valid Booking Value", bookingValue],
      ["Shop Orders", filteredShopOrders.length],
      ["Shop Order Value", shopOrderValue],
    ];

    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.aoa_to_sheet(summaryRows),
      "Summary",
    );

    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.json_to_sheet(
        filteredSales.map((sale) => ({
          "Bill Number": sale.billNumber,
          Customer: sale.customerName?.trim() || "Walk-in Customer",
          "Date & Time": formatDateTimeForExport(toDate(sale.createdAt)),
          "Payment Method": sale.paymentMethod,
          "Payment Status": sale.paymentStatus,
          Subtotal: sale.subtotal,
          Discount: sale.discountAmount,
          Coupon: sale.couponCode ?? "",
          "Total Amount": sale.totalAmount,
          "Item Count": sale.items.reduce(
            (total, item) => total + item.quantity,
            0,
          ),
        })),
      ),
      "Sales",
    );

    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.json_to_sheet(
        filteredExpenses.map((expense) => ({
          Date: formatDate(expense.expenseDate),
          Description: expense.description,
          Notes: expense.notes ?? "",
          Category: expense.category,
          "Payment Method": expense.paymentMethod,
          "Recorded By": expense.createdBy || "Admin",
          Amount: expense.amount,
        })),
      ),
      "Expenses",
    );

    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.json_to_sheet(
        filteredSessions.map((session) => ({
          "Session ID": session.id,
          Source: session.bookingId ? "Booking" : "Live Floor",
          "Booking ID": session.bookingId ?? "",
          Station: session.stationName,
          Customer: session.customer,
          Package: session.packageName,
          Started: formatDateTimeForExport(session.startedAt),
          "Expected End": formatDateTimeForExport(session.expectedEndAt),
          Ended: session.endedAt
            ? formatDateTimeForExport(session.endedAt)
            : "",
          "Gaming Amount": session.gamingAmount,
          "Extension Amount": session.extensionAmount,
          "Shop Amount": session.shopAmount,
          Coupon: session.couponCode ?? "",
          Discount: session.discountAmount,
          "Total Amount": session.totalAmount,
          Status: session.status,
        })),
      ),
      "Sessions",
    );

    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.json_to_sheet(
        filteredBookings.map((booking) => ({
          "Booking ID": booking.id,
          Customer: booking.customerName,
          Phone: booking.phoneNumber,
          Station: booking.stationName,
          Category: booking.categoryName,
          Package: booking.packageName,
          "Booking Date": booking.bookingDate,
          "Start Time": booking.startTime,
          "Duration Minutes": booking.durationMinutes,
          "Gaming Amount": booking.gamingAmount,
          "Shop Amount": booking.shopAmount,
          Coupon: booking.couponCode ?? "",
          Discount: booking.discountAmount,
          "Final Amount": booking.finalAmount,
          Status: booking.status,
        })),
      ),
      "Bookings",
    );

    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.json_to_sheet(
        filteredShopOrders.map((order) => ({
          "Order ID": order.id,
          "Session ID": order.sessionId,
          Station: order.stationName,
          Customer: order.customer,
          "Created At": formatDateTimeForExport(order.createdAt),
          "Item Count": order.items.reduce(
            (total, item) => total + item.quantity,
            0,
          ),
          Items: order.items
            .map((item) => `${item.productName} x${item.quantity}`)
            .join(", "),
          Subtotal: order.subtotal,
          Discount: order.discountAmount,
          "Total Amount": order.totalAmount,
        })),
      ),
      "Shop Orders",
    );

    const safeLabel = filterLabel.replace(/\s+/g, "_");

    XLSX.writeFile(
      workbook,
      `ZAMZ_Business_Report_${safeLabel}_${dateKey(generatedAt)}.xlsx`,
    );
  }

  return (
    <main className="reports-page">
      <header className="reports-page-header">
        <div>
          <div className="reports-page-eyebrow">
            <BarChart3 size={16} />
            Business intelligence
          </div>
          <h1>Reports &amp; Analytics</h1>
          <p>Track revenue, expenses, net profit, payments, products, coupons, and sales activity.</p>
        </div>

        <div className="reports-header-actions">
          <div className="reports-filter-wrapper">
            <label htmlFor="reports-filter">
              <CalendarDays size={16} />
              Reporting period
            </label>
            <select
              id="reports-filter"
              value={filter}
              onChange={(event) =>
                setFilter(event.target.value as ReportFilter)
              }
            >
              {FILTERS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="reports-download-button"
            onClick={downloadBusinessReport}
          >
            <Download size={17} />
            Download Excel Report
          </button>
        </div>
      </header>

      <section className="reports-period-banner">
        <div>
          <CalendarDays size={18} />
          <span>Showing results for</span>
          <strong>{filterLabel}</strong>
        </div>
        <span>
          {filteredSales.length} transaction{filteredSales.length === 1 ? "" : "s"}
        </span>
      </section>

      <section className="reports-summary-grid">
        <article className="reports-summary-card">
          <div className="reports-summary-icon"><IndianRupee size={22} /></div>
          <div>
            <span>Total Revenue</span>
            <strong>{formatCurrency(totalRevenue)}</strong>
            <small>Paid transactions only</small>
          </div>
        </article>

        <article className="reports-summary-card">
          <div className="reports-summary-icon"><WalletCards size={22} /></div>
          <div>
            <span>Total Expenses</span>
            <strong>{formatCurrency(totalExpenses)}</strong>
            <small>{filteredExpenses.length} expense record{filteredExpenses.length === 1 ? "" : "s"}</small>
          </div>
        </article>

        <article className="reports-summary-card">
          <div className="reports-summary-icon"><BarChart3 size={22} /></div>
          <div>
            <span>Net Profit</span>
            <strong className={netProfit < 0 ? "reports-negative-value" : ""}>
              {formatCurrency(netProfit)}
            </strong>
            <small>Revenue minus expenses</small>
          </div>
        </article>

        <article className="reports-summary-card">
          <div className="reports-summary-icon"><ShoppingBag size={22} /></div>
          <div>
            <span>Paid Orders</span>
            <strong>{paidSales.length}</strong>
            <small>{pendingSales.length} pending</small>
          </div>
        </article>

        <article className="reports-summary-card">
          <div className="reports-summary-icon"><Users size={22} /></div>
          <div>
            <span>Customer Visits</span>
            <strong>{customerVisits}</strong>
            <small>Named and walk-in customers</small>
          </div>
        </article>

        <article className="reports-summary-card">
          <div className="reports-summary-icon"><ReceiptIndianRupee size={22} /></div>
          <div>
            <span>Average Bill</span>
            <strong>{formatCurrency(averageBill)}</strong>
            <small>Per paid transaction</small>
          </div>
        </article>
      </section>

      <section className="reports-main-grid">
        <article className="reports-panel reports-revenue-panel">
          <div className="reports-panel-header">
            <div>
              <span className="reports-panel-icon"><BarChart3 size={19} /></span>
              <div><h2>Revenue Trend</h2><p>Daily paid revenue</p></div>
            </div>
          </div>

          {dailyRevenue.length === 0 ? (
            <div className="reports-empty-state">
              <BarChart3 size={34} />
              <strong>No revenue data</strong>
              <p>Paid sales for this period will appear here.</p>
            </div>
          ) : (
            <div className="reports-revenue-chart">
              {dailyRevenue.map((day: DailyRevenue) => {
                const height =
                  maximumDailyRevenue > 0
                    ? Math.max(8, (day.revenue / maximumDailyRevenue) * 100)
                    : 0;

                return (
                  <div className="reports-chart-column" key={day.dateKey}>
                    <span className="reports-chart-value">
                      {formatCurrency(day.revenue)}
                    </span>
                    <div className="reports-chart-track">
                      <div
                        className="reports-chart-bar"
                        style={{ height: `${height}%` }}
                      />
                    </div>
                    <span className="reports-chart-label">{day.label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </article>

        <article className="reports-panel">
          <div className="reports-panel-header">
            <div>
              <span className="reports-panel-icon"><WalletCards size={19} /></span>
              <div><h2>Payment Summary</h2><p>Revenue by payment method</p></div>
            </div>
          </div>

          {paymentSummary.length === 0 ? (
            <div className="reports-empty-state compact">
              <WalletCards size={30} />
              <strong>No payment data</strong>
              <p>Payment totals will appear after paid sales.</p>
            </div>
          ) : (
            <div className="reports-payment-list">
              {paymentSummary.map((payment: PaymentSummary) => (
                <div className="reports-payment-item" key={payment.method}>
                  <div className="reports-payment-heading">
                    <div>
                      <strong>{payment.method}</strong>
                      <span>{payment.count} order{payment.count === 1 ? "" : "s"}</span>
                    </div>
                    <div>
                      <strong>{formatCurrency(payment.amount)}</strong>
                      <span>{payment.percentage.toFixed(1)}%</span>
                    </div>
                  </div>
                  <div className="reports-progress-track">
                    <div
                      className="reports-progress-value"
                      style={{ width: `${payment.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>
      </section>

      <section className="reports-main-grid">
        <article className="reports-panel">
          <div className="reports-panel-header">
            <div>
              <span className="reports-panel-icon"><Trophy size={19} /></span>
              <div><h2>Top-Selling Products</h2><p>Ranked by quantity sold</p></div>
            </div>
          </div>

          {topProducts.length === 0 ? (
            <div className="reports-empty-state compact">
              <ShoppingBag size={30} />
              <strong>No product sales</strong>
              <p>Products from paid sales will appear here.</p>
            </div>
          ) : (
            <div className="reports-product-list">
              {topProducts.map((product: ProductSummary, index: number) => {
                const width =
                  maximumProductQuantity > 0
                    ? (product.quantity / maximumProductQuantity) * 100
                    : 0;

                return (
                  <div className="reports-product-item" key={product.key}>
                    <div className="reports-product-rank">{index + 1}</div>
                    <div className="reports-product-content">
                      <div className="reports-product-heading">
                        <div>
                          <strong>{product.name}</strong>
                          <span>{product.quantity} unit{product.quantity === 1 ? "" : "s"} sold</span>
                        </div>
                        <strong>{formatCurrency(product.revenue)}</strong>
                      </div>
                      <div className="reports-progress-track">
                        <div
                          className="reports-progress-value"
                          style={{ width: `${width}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </article>

        <article className="reports-panel">
          <div className="reports-panel-header">
            <div>
              <span className="reports-panel-icon"><TicketPercent size={19} /></span>
              <div><h2>Coupon Performance</h2><p>Usage and discounts</p></div>
            </div>
            <span className="reports-header-value">{formatCurrency(totalDiscount)}</span>
          </div>

          {couponSummary.length === 0 ? (
            <div className="reports-empty-state compact">
              <TicketPercent size={30} />
              <strong>No coupons used</strong>
              <p>Coupon activity will appear here.</p>
            </div>
          ) : (
            <div className="reports-coupon-list">
              {couponSummary.map((coupon: CouponSummary) => (
                <div className="reports-coupon-item" key={coupon.code}>
                  <div>
                    <strong>{coupon.code}</strong>
                    <span>{coupon.uses} use{coupon.uses === 1 ? "" : "s"}</span>
                  </div>
                  <div>
                    <span>Discount given</span>
                    <strong>{formatCurrency(coupon.discount)}</strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>
      </section>

      <section className="reports-main-grid">
        <article className="reports-panel reports-finance-panel">
          <div className="reports-panel-header">
            <div>
              <span className="reports-panel-icon"><BarChart3 size={19} /></span>
              <div>
                <h2>Revenue vs Expenses</h2>
                <p>Daily financial comparison and net result</p>
              </div>
            </div>
            <span className={netProfit < 0 ? "reports-header-value negative" : "reports-header-value"}>
              {formatCurrency(netProfit)}
            </span>
          </div>

          {dailyFinancials.length === 0 ? (
            <div className="reports-empty-state">
              <BarChart3 size={34} />
              <strong>No financial data</strong>
              <p>Revenue and expense activity for this period will appear here.</p>
            </div>
          ) : (
            <>
              <div className="reports-chart-legend">
                <span><i className="revenue" />Revenue</span>
                <span><i className="expense" />Expenses</span>
              </div>

              <div className="reports-finance-chart">
                {dailyFinancials.map((day) => {
                  const revenueHeight =
                    maximumFinancialValue > 0
                      ? Math.max(4, (day.revenue / maximumFinancialValue) * 100)
                      : 0;
                  const expenseHeight =
                    maximumFinancialValue > 0
                      ? Math.max(4, (day.expenses / maximumFinancialValue) * 100)
                      : 0;

                  return (
                    <div className="reports-finance-column" key={day.dateKey}>
                      <div className="reports-finance-values">
                        <span>{formatCurrency(day.revenue)}</span>
                        <span>{formatCurrency(day.expenses)}</span>
                      </div>
                      <div className="reports-finance-track">
                        <div
                          className="reports-finance-bar revenue"
                          style={{ height: `${revenueHeight}%` }}
                        />
                        <div
                          className="reports-finance-bar expense"
                          style={{ height: `${expenseHeight}%` }}
                        />
                      </div>
                      <span className="reports-chart-label">{day.label}</span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </article>

        <article className="reports-panel">
          <div className="reports-panel-header">
            <div>
              <span className="reports-panel-icon"><WalletCards size={19} /></span>
              <div>
                <h2>Expense Categories</h2>
                <p>Spending distribution by category</p>
              </div>
            </div>
          </div>

          {expenseCategorySummary.length === 0 ? (
            <div className="reports-empty-state compact">
              <WalletCards size={30} />
              <strong>No expense data</strong>
              <p>Expense categories will appear after expenses are recorded.</p>
            </div>
          ) : (
            <div className="reports-expense-list">
              {expenseCategorySummary.map((category) => (
                <div className="reports-expense-item" key={category.category}>
                  <div className="reports-expense-heading">
                    <div>
                      <strong>{category.category}</strong>
                      <span>{category.percentage.toFixed(1)}% of expenses</span>
                    </div>
                    <strong>{formatCurrency(category.amount)}</strong>
                  </div>
                  <div className="reports-progress-track">
                    <div
                      className="reports-expense-progress"
                      style={{ width: `${category.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>
      </section>

      <section className="reports-panel reports-sales-panel">
        <div className="reports-panel-header">
          <div>
            <span className="reports-panel-icon"><ReceiptIndianRupee size={19} /></span>
            <div><h2>Recent Sales</h2><p>Latest transactions in the selected period</p></div>
          </div>
          <span className="reports-header-value">
            {filteredSales.length} sale{filteredSales.length === 1 ? "" : "s"}
          </span>
        </div>

        {filteredSales.length === 0 ? (
          <div className="reports-empty-state">
            <ReceiptIndianRupee size={34} />
            <strong>No sales found</strong>
            <p>There are no walk-in sales for the selected period.</p>
          </div>
        ) : (
          <div className="reports-table-wrapper">
            <table className="reports-table">
              <thead>
                <tr>
                  <th>Bill Number</th>
                  <th>Customer</th>
                  <th>Date &amp; Time</th>
                  <th>Items</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th className="reports-table-amount">Amount</th>
                </tr>
              </thead>
              <tbody>
                {filteredSales.slice(0, 10).map((sale: WalkInSale) => {
                  const saleDate = toDate(sale.createdAt);
                  const itemCount = sale.items.reduce(
                    (total: number, item: SaleItem) => total + item.quantity,
                    0,
                  );

                  return (
                    <tr key={sale.id}>
                      <td><strong className="reports-bill-number">{sale.billNumber}</strong></td>
                      <td>{sale.customerName?.trim() || "Walk-in Customer"}</td>
                      <td>
                        <div className="reports-date-cell">
                          <strong>{formatDate(saleDate)}</strong>
                          <span>{formatTime(saleDate)}</span>
                        </div>
                      </td>
                      <td>{itemCount} item{itemCount === 1 ? "" : "s"}</td>
                      <td>{sale.paymentMethod}</td>
                      <td>
                        <span
                          className={
                            sale.paymentStatus === "Paid"
                              ? "reports-status paid"
                              : "reports-status pending"
                          }
                        >
                          {sale.paymentStatus}
                        </span>
                      </td>
                      <td className="reports-table-amount">
                        <strong>{formatCurrency(sale.totalAmount)}</strong>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default Reports;
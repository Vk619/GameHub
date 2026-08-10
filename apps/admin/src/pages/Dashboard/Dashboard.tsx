import "./Dashboard.css";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import {
  Activity,
  CalendarDays,
  Clock3,
  IndianRupee,
  MonitorCheck,
  ReceiptText,
  ShoppingBag,
  Timer,
  TrendingUp,
  WalletCards,
} from "lucide-react";

import SummaryCard from "../../components/SummaryCard/SummaryCard";
import WalkInSaleDialog from "../../components/WalkInSaleDialog/WalkInSaleDialog";
import WalkInSaleReceiptDialog from "../../components/WalkInSaleReceiptDialog/WalkInSaleReceiptDialog";
import RevenueChart from "../../components/charts/RevenueChart/RevenueChart";
import LiveCafeStatus from "./LiveCafeStatus";
import SessionsEndingSoon from "./SessionsEndingSoon";
import RecentActivityFeed from "./RecentActivityFeed";
import QuickActions from "./QuickActions";
import BudgetCategoryOverview from "./BudgetCategoryOverview";
import BudgetAlerts from "./BudgetAlerts";
import FinancialInsights from "./FinancialInsights";

import { usePcContext } from "../../context/PcContext";
import { useBookingContext } from "../../context/BookingContext";
import { useStationContext } from "../../context/StationContext";
import { useStationSessionContext } from "../../context/StationSessionContext";
import { useWalkInSaleContext } from "../../context/WalkInSaleContext";
import { useExpenseContext } from "../../context/ExpenseContext";
import { useBudgetContext } from "../../context/BudgetContext";

import type { WalkInSale } from "../../types/WalkInSale";

import {
  formatCurrency,
  formatDashboardDate,
  formatDashboardTime,
  getActiveSessionCount,
  getAvailableSystems,
  getGreeting,
  getOccupancyLabel,
  getOccupancyPercentage,
  getOccupancyTone,
  getSessionsEndingSoon,
  getRecentDashboardActivities,
  getOfflineSystemCount,
  getReservedSystemCount,
  getSevenDayRevenueData,
  getTodaysBookingCount,
  getTodaysOrderCount,
  getTodaysPendingPaymentCount,
  getTodaysRevenue,
  getTotalSystems,
} from "./dashboardUtils";

function formatDateTime(date: Date | null): string {
  if (!date) {
    return "--";
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getMonthKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");

  return `${year}-${month}`;
}

function getBudgetStatusClass(status: string): string {
  return status.toLowerCase().replaceAll(" ", "-");
}

function Dashboard() {
  const navigate = useNavigate();
  const { pcs, sessions: pcSessions } = usePcContext();
  const { bookings } = useBookingContext();
  const { stations } = useStationContext();
  const { sessions: stationSessions } = useStationSessionContext();
  const { sales } = useWalkInSaleContext();
  const { expenses } = useExpenseContext();
  const {
    getMonthlyBudgetProgress,
    getAllCategoryBudgetProgress,
  } = useBudgetContext();

  const [currentDateTime, setCurrentDateTime] = useState(() => new Date());
  const [isWalkInSaleDialogOpen, setIsWalkInSaleDialogOpen] = useState(false);
  const [receiptSale, setReceiptSale] = useState<WalkInSale | null>(null);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  function getStationName(stationId: string | number): string {
    const station = stations.find(
      (currentStation) => String(currentStation.id) === String(stationId),
    );

    return station?.name ?? "Unknown Station";
  }

  const dashboardMetrics = useMemo(() => {
    const totalSystems = getTotalSystems(stations, pcs);
    const activeSessions = getActiveSessionCount(
      stationSessions,
      pcSessions,
      stations,
    );
    const availableSystems = getAvailableSystems(stations, pcs);
    const reservedSystems = getReservedSystemCount(stations);
    const offlineSystems = getOfflineSystemCount(stations);
    const todaysRevenue = getTodaysRevenue(
      stationSessions,
      pcSessions,
      stations,
      sales,
      currentDateTime,
    );
    const todaysOrders = getTodaysOrderCount(sales, currentDateTime);
    const todaysBookings = getTodaysBookingCount(bookings, currentDateTime);
    const pendingPayments = getTodaysPendingPaymentCount(
      sales,
      currentDateTime,
    );
    const occupancyPercentage = getOccupancyPercentage(
      activeSessions,
      totalSystems,
    );
    const occupancyLabel = getOccupancyLabel(
      occupancyPercentage,
      totalSystems,
    );
    const occupancyTone = getOccupancyTone(
      occupancyPercentage,
      totalSystems,
    );

    return {
      totalSystems,
      activeSessions,
      availableSystems,
      reservedSystems,
      offlineSystems,
      occupancyLabel,
      occupancyTone,
      todaysRevenue,
      todaysOrders,
      todaysBookings,
      pendingPayments,
      occupancyPercentage,
    };
  }, [
    bookings,
    currentDateTime,
    pcSessions,
    pcs,
    sales,
    stationSessions,
    stations,
  ]);

  const expenseMetrics = useMemo(() => {
    const isSameDay = (date: Date, referenceDate: Date) =>
      date.getFullYear() === referenceDate.getFullYear() &&
      date.getMonth() === referenceDate.getMonth() &&
      date.getDate() === referenceDate.getDate();

    const isSameMonth = (date: Date, referenceDate: Date) =>
      date.getFullYear() === referenceDate.getFullYear() &&
      date.getMonth() === referenceDate.getMonth();

    const todaysExpenses = expenses
      .filter((expense) => isSameDay(expense.expenseDate, currentDateTime))
      .reduce((total, expense) => total + expense.amount, 0);

    const monthlyExpenses = expenses
      .filter((expense) => isSameMonth(expense.expenseDate, currentDateTime))
      .reduce((total, expense) => total + expense.amount, 0);

    const todaysNetProfit =
      dashboardMetrics.todaysRevenue - todaysExpenses;

    return {
      todaysExpenses,
      monthlyExpenses,
      todaysNetProfit,
    };
  }, [currentDateTime, dashboardMetrics.todaysRevenue, expenses]);

  const currentMonthKey = useMemo(
    () => getMonthKey(currentDateTime),
    [currentDateTime],
  );

  const monthlyBudgetProgress = useMemo(
    () => getMonthlyBudgetProgress(currentMonthKey),
    [currentMonthKey, expenses, getMonthlyBudgetProgress],
  );

  const categoryBudgetProgress = useMemo(
    () =>
      getAllCategoryBudgetProgress(currentMonthKey)
        .filter((categoryProgress) => categoryProgress.isConfigured)
        .sort(
          (firstCategory, secondCategory) =>
            secondCategory.usagePercentage - firstCategory.usagePercentage,
        ),
    [currentMonthKey, expenses, getAllCategoryBudgetProgress],
  );

  const budgetHealthValue = monthlyBudgetProgress.isConfigured
    ? `${monthlyBudgetProgress.status} (${Math.round(
        monthlyBudgetProgress.usagePercentage,
      )}%)`
    : "Not configured";

  const displayedBudgetUsage = monthlyBudgetProgress.isConfigured
    ? Math.max(0, Math.round(monthlyBudgetProgress.usagePercentage))
    : 0;

  const budgetProgressWidth = Math.min(displayedBudgetUsage, 100);

  const budgetStatusClass = getBudgetStatusClass(
    monthlyBudgetProgress.status,
  );

  const sevenDayRevenueData = useMemo(() => {
    return getSevenDayRevenueData(
      stationSessions,
      pcSessions,
      stations,
      sales,
      currentDateTime,
    );
  }, [currentDateTime, pcSessions, sales, stationSessions, stations]);

  const sessionsEndingSoon = useMemo(() => {
    return getSessionsEndingSoon(
      stationSessions,
      pcSessions,
      stations,
      currentDateTime,
    );
  }, [currentDateTime, pcSessions, stationSessions, stations]);

  const recentActivities = useMemo(() => {
    return getRecentDashboardActivities(
      stationSessions,
      pcSessions,
      stations,
      sales,
      bookings,
      12,
    );
  }, [
    bookings,
    pcSessions,
    sales,
    stationSessions,
    stations,
  ]);

  const recentSessions = useMemo(() => {
    return [...pcSessions]
      .sort(
        (firstSession, secondSession) =>
          secondSession.startedAt.getTime() - firstSession.startedAt.getTime(),
      )
      .slice(0, 5);
  }, [pcSessions]);

  const recentBookings = useMemo(() => {
    return [...bookings]
      .sort((firstBooking, secondBooking) => secondBooking.id - firstBooking.id)
      .slice(0, 5);
  }, [bookings]);


  function openLiveFloor() {
    navigate("/live-floor");
  }

  function openBookings() {
    navigate("/bookings");
  }

  function openReports() {
    navigate("/reports");
  }

  function openWalkInSaleDialog() {
    setReceiptSale(null);
    setIsWalkInSaleDialogOpen(true);
  }

  function closeWalkInSaleDialog() {
    setIsWalkInSaleDialogOpen(false);
  }

  function handleWalkInSaleCreated(sale: WalkInSale) {
    setIsWalkInSaleDialogOpen(false);
    setReceiptSale(sale);
  }

  function closeReceiptDialog() {
    setReceiptSale(null);
  }

  return (
    <>
      <div className="dashboard-page">
        <header className="dashboard-hero">
          <div className="dashboard-hero-content">
            <div className="dashboard-greeting-row">
              <span className="dashboard-greeting-label">
                {getGreeting(currentDateTime)}
              </span>

              <span
                className="dashboard-live-indicator"
                aria-label="Dashboard data is live"
              >
                <span />
                Live
              </span>
            </div>

            <h1>Welcome back, Vamshi</h1>

            <p>Here is what is happening at ZAMZ Gaming today.</p>

            <div className="dashboard-date-time">
              <span>
                <CalendarDays size={16} />
                {formatDashboardDate(currentDateTime)}
              </span>

              <span>
                <Clock3 size={16} />
                {formatDashboardTime(currentDateTime)}
              </span>
            </div>
          </div>

          <div className="dashboard-hero-actions">
            <div className="dashboard-occupancy-card">
              <div className="dashboard-occupancy-copy">
                <span>Current occupancy</span>
                <strong>{dashboardMetrics.occupancyPercentage}%</strong>
              </div>

              <div
                className="dashboard-occupancy-track"
                role="progressbar"
                aria-label="Current gaming station occupancy"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={dashboardMetrics.occupancyPercentage}
              >
                <span
                  style={{
                    width: `${dashboardMetrics.occupancyPercentage}%`,
                  }}
                />
              </div>

              <small>
                {dashboardMetrics.activeSessions} of {dashboardMetrics.totalSystems}{" "}
                systems occupied
              </small>
            </div>

            <button
              type="button"
              className="dashboard-walk-in-sale-button"
              onClick={openWalkInSaleDialog}
            >
              <ReceiptText size={18} />
              New Walk-in Sale
            </button>
          </div>
        </header>

        <section
          className="dashboard-summary-grid"
          aria-label="Today's business summary"
        >
          <SummaryCard
            icon={<IndianRupee size={28} />}
            title="Revenue Today"
            value={formatCurrency(dashboardMetrics.todaysRevenue)}
          />

          <SummaryCard
            icon={<ShoppingBag size={28} />}
            title="Orders Today"
            value={dashboardMetrics.todaysOrders}
          />

          <SummaryCard
            icon={<Timer size={28} />}
            title="Active Sessions"
            value={dashboardMetrics.activeSessions}
          />

          <SummaryCard
            icon={<MonitorCheck size={28} />}
            title="Available Systems"
            value={dashboardMetrics.availableSystems}
          />

          <SummaryCard
            icon={<CalendarDays size={28} />}
            title="Today's Bookings"
            value={dashboardMetrics.todaysBookings}
          />

          <SummaryCard
            icon={<WalletCards size={28} />}
            title="Pending Payments"
            value={dashboardMetrics.pendingPayments}
          />

          <SummaryCard
            icon={<WalletCards size={28} />}
            title="Expenses Today"
            value={formatCurrency(expenseMetrics.todaysExpenses)}
          />

          <SummaryCard
            icon={<ReceiptText size={28} />}
            title="Expenses This Month"
            value={formatCurrency(expenseMetrics.monthlyExpenses)}
          />

          <SummaryCard
            icon={<TrendingUp size={28} />}
            title="Net Profit Today"
            value={formatCurrency(expenseMetrics.todaysNetProfit)}
          />
        </section>

        <section
          className="dashboard-budget-section"
          aria-labelledby="dashboard-budget-title"
        >
          <div className="dashboard-section-heading">
            <div>
              <span>Financial control</span>
              <h2 id="dashboard-budget-title">Monthly Budget Overview</h2>
              <p>Current month budget performance and spending health.</p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/budget-settings")}
            >
              Manage Budget
            </button>
          </div>

          <div className="dashboard-budget-grid">
            <SummaryCard
              icon={<IndianRupee size={28} />}
              title="Monthly Budget"
              value={
                monthlyBudgetProgress.isConfigured
                  ? formatCurrency(monthlyBudgetProgress.budgetAmount)
                  : "Not Set"
              }
            />

            <SummaryCard
              icon={<ReceiptText size={28} />}
              title="Budget Spent"
              value={formatCurrency(monthlyBudgetProgress.spentAmount)}
            />

            <SummaryCard
              icon={<WalletCards size={28} />}
              title="Budget Remaining"
              value={
                monthlyBudgetProgress.isConfigured
                  ? formatCurrency(monthlyBudgetProgress.remainingAmount)
                  : "Not Set"
              }
            />

            <SummaryCard
              icon={<TrendingUp size={28} />}
              title="Budget Health"
              value={budgetHealthValue}
            />
          </div>

          <div
            className={`dashboard-budget-progress-card ${budgetStatusClass}`}
          >
            <div className="dashboard-budget-progress-header">
              <div>
                <span>Budget usage</span>
                <strong>
                  {monthlyBudgetProgress.isConfigured
                    ? `${displayedBudgetUsage}%`
                    : "Not configured"}
                </strong>
              </div>

              <span className="dashboard-budget-status-badge">
                {monthlyBudgetProgress.isConfigured
                  ? monthlyBudgetProgress.status
                  : "Set a budget"}
              </span>
            </div>

            <div
              className="dashboard-budget-progress-track"
              role="progressbar"
              aria-label="Monthly budget usage"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={budgetProgressWidth}
            >
              <span
                style={{
                  width: `${budgetProgressWidth}%`,
                }}
              />
            </div>

            <div className="dashboard-budget-progress-details">
              <div>
                <span>Spent</span>
                <strong>
                  {formatCurrency(monthlyBudgetProgress.spentAmount)}
                </strong>
              </div>

              <div>
                <span>Remaining</span>
                <strong>
                  {monthlyBudgetProgress.isConfigured
                    ? formatCurrency(monthlyBudgetProgress.remainingAmount)
                    : "Not Set"}
                </strong>
              </div>

              <div>
                <span>Monthly limit</span>
                <strong>
                  {monthlyBudgetProgress.isConfigured
                    ? formatCurrency(monthlyBudgetProgress.budgetAmount)
                    : "Not Set"}
                </strong>
              </div>
            </div>

            {!monthlyBudgetProgress.isConfigured && (
              <p className="dashboard-budget-progress-message">
                Set this month&apos;s budget to start tracking usage and
                remaining spending.
              </p>
            )}

            {monthlyBudgetProgress.isConfigured &&
              monthlyBudgetProgress.usagePercentage >= 100 && (
                <p className="dashboard-budget-progress-message">
                  The monthly budget has been exceeded by{" "}
                  {formatCurrency(
                    Math.abs(monthlyBudgetProgress.remainingAmount),
                  )}
                  .
                </p>
              )}
          </div>
        </section>

        <BudgetCategoryOverview
          categories={categoryBudgetProgress}
          onManageBudgets={() => navigate("/budget-settings")}
        />

        <BudgetAlerts
          monthlyBudget={monthlyBudgetProgress}
          categories={categoryBudgetProgress}
          onManageBudgets={() => navigate("/budget-settings")}
        />

        <FinancialInsights
          monthlyBudget={monthlyBudgetProgress}
          categories={categoryBudgetProgress}
          monthlyExpenses={expenseMetrics.monthlyExpenses}
          currentDate={currentDateTime}
          onOpenReports={() => navigate("/reports")}
        />

        <QuickActions
          onStartSession={openLiveFloor}
          onCreateBooking={openBookings}
          onWalkInSale={openWalkInSaleDialog}
          onOpenLiveFloor={openLiveFloor}
          onOpenReports={openReports}
        />

        <LiveCafeStatus
          totalSystems={dashboardMetrics.totalSystems}
          availableSystems={dashboardMetrics.availableSystems}
          activeSystems={dashboardMetrics.activeSessions}
          reservedSystems={dashboardMetrics.reservedSystems}
          offlineSystems={dashboardMetrics.offlineSystems}
          occupancyPercentage={dashboardMetrics.occupancyPercentage}
          occupancyLabel={dashboardMetrics.occupancyLabel}
          occupancyTone={dashboardMetrics.occupancyTone}
        />

        <SessionsEndingSoon sessions={sessionsEndingSoon} />

        <RecentActivityFeed
          activities={recentActivities}
          now={currentDateTime}
          formatCurrency={formatCurrency}
        />

        <section className="dashboard-panel" style={{ marginBottom: "20px" }}>
          <div className="dashboard-panel-header">
            <div>
              <h2>Revenue Trend</h2>
              <p>Gaming and walk-in revenue during the last seven days.</p>
            </div>

            <TrendingUp size={22} />
          </div>

          <RevenueChart data={sevenDayRevenueData} />
        </section>

        <div className="dashboard-content-grid">
          <section className="dashboard-panel">
            <div className="dashboard-panel-header">
              <div>
                <h2>Recent Sessions</h2>
                <p>Latest gaming activity.</p>
              </div>

              <Activity size={22} />
            </div>

            {recentSessions.length === 0 ? (
              <div className="dashboard-empty">No sessions yet.</div>
            ) : (
              <div className="dashboard-table-wrapper">
                <table className="dashboard-table">
                  <thead>
                    <tr>
                      <th>PC</th>
                      <th>Customer</th>
                      <th>Package</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentSessions.map((session) => (
                      <tr key={session.id}>
                        <td>{session.pcName}</td>
                        <td>{session.customer}</td>
                        <td>{session.packageName}</td>
                        <td>{formatCurrency(session.amount)}</td>
                        <td>
                          <span
                            className={`dashboard-status ${session.status.toLowerCase()}`}
                          >
                            {session.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="dashboard-panel">
            <div className="dashboard-panel-header">
              <div>
                <h2>Recent Bookings</h2>
                <p>Latest reservations.</p>
              </div>

              <CalendarDays size={22} />
            </div>

            {recentBookings.length === 0 ? (
              <div className="dashboard-empty">No bookings yet.</div>
            ) : (
              <div className="dashboard-booking-list">
                {recentBookings.map((booking) => (
                  <div className="dashboard-booking-item" key={booking.id}>
                    <div>
                      <strong>{booking.customerName}</strong>

                      <span>
                        {getStationName(booking.stationId)} • {booking.bookingDate}{" "}
                        {booking.startTime}
                      </span>
                    </div>

                    <span
                      className={`dashboard-status ${booking.status
                        .toLowerCase()
                        .replaceAll(" ", "-")}`}
                    >
                      {booking.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <section className="dashboard-panel dashboard-session-details">
          <div className="dashboard-panel-header">
            <div>
              <h2>Session Timeline</h2>
              <p>Recent session start and end times.</p>
            </div>
          </div>

          {recentSessions.length === 0 ? (
            <div className="dashboard-empty">No session history available.</div>
          ) : (
            <div className="dashboard-timeline">
              {recentSessions.map((session) => (
                <div className="dashboard-timeline-item" key={session.id}>
                  <div className="dashboard-timeline-dot" />

                  <div>
                    <strong>
                      {session.pcName} — {session.customer}
                    </strong>

                    <span>Started: {formatDateTime(session.startedAt)}</span>
                    <span>Ended: {formatDateTime(session.endedAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {isWalkInSaleDialogOpen && (
        <WalkInSaleDialog
          onClose={closeWalkInSaleDialog}
          onSaleCreated={handleWalkInSaleCreated}
        />
      )}

      {receiptSale && (
        <WalkInSaleReceiptDialog sale={receiptSale} onClose={closeReceiptDialog} />
      )}
    </>
  );
}

export default Dashboard;
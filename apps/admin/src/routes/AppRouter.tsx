import {
  BrowserRouter,
  Route,
  Routes,
} from "react-router-dom";

import AdminLayout from "../layouts/AdminLayout";
import ProtectedRoute from "../components/ProtectedRoute/ProtectedRoute";

import Activity from "../pages/Activity/Activity";
import BackupRestorePage from "../pages/BackupRestore/BackupRestorePage";
import BillingPage from "../pages/Billing/BillingPage";
import Bookings from "../pages/Bookings/Bookings";
import BudgetSettings from "../pages/BudgetSettings/BudgetSettings";
import Dashboard from "../pages/Dashboard/Dashboard";
import Expenses from "../pages/Expenses/Expenses";
import LiveFloor from "../pages/LiveFloor/LiveFloor";
import Reports from "../pages/Reports/Reports";
import SystemConfigurationPage from "../pages/SystemConfiguration/SystemConfigurationPage";
import Users from "../pages/Users/Users";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* =========================
            DASHBOARD
        ========================= */}

        <Route
          path="/"
          element={
            <ProtectedRoute permission="view_dashboard">
              <AdminLayout>
                <Dashboard />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* =========================
            LIVE FLOOR
        ========================= */}

        <Route
          path="/live-floor"
          element={
            <ProtectedRoute permission="view_live_floor">
              <AdminLayout>
                <LiveFloor />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* =========================
            BOOKINGS
        ========================= */}

        <Route
          path="/bookings"
          element={
            <ProtectedRoute permission="view_bookings">
              <AdminLayout>
                <Bookings />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* =========================
            ACTIVITY
        ========================= */}

        <Route
          path="/activity"
          element={
            <ProtectedRoute permission="view_activity">
              <AdminLayout>
                <Activity />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* =========================
            EXPENSES
        ========================= */}

        <Route
          path="/expenses"
          element={
            <ProtectedRoute permission="view_expenses">
              <AdminLayout>
                <Expenses />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* =========================
            BUDGET SETTINGS
        ========================= */}

        <Route
          path="/budget-settings"
          element={
            <ProtectedRoute permission="view_budget_settings">
              <AdminLayout>
                <BudgetSettings />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* =========================
            REPORTS
        ========================= */}

        <Route
          path="/reports"
          element={
            <ProtectedRoute permission="view_reports">
              <AdminLayout>
                <Reports />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* =========================
            BILLING
        ========================= */}

        <Route
          path="/billing"
          element={
            <ProtectedRoute permission="view_billing">
              <AdminLayout>
                <BillingPage />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* =========================
            BACKUP & RESTORE
        ========================= */}

        <Route
          path="/backup-restore"
          element={
            <ProtectedRoute permission="view_backup_restore">
              <AdminLayout>
                <BackupRestorePage />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* =========================
            USERS & ROLES
        ========================= */}

        <Route
          path="/users"
          element={
            <ProtectedRoute permission="view_users">
              <AdminLayout>
                <Users />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* =========================
            SYSTEM CONFIGURATION
        ========================= */}

        <Route
          path="/system-configuration"
          element={
            <ProtectedRoute permission="view_system_configuration">
              <AdminLayout>
                <SystemConfigurationPage />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
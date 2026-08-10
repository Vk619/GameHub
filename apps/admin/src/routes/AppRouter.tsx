import {
  BrowserRouter,
  Route,
  Routes,
} from "react-router-dom";

import AdminLayout from "../layouts/AdminLayout";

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

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <AdminLayout>
              <Dashboard />
            </AdminLayout>
          }
        />

        <Route
          path="/live-floor"
          element={
            <AdminLayout>
              <LiveFloor />
            </AdminLayout>
          }
        />

        <Route
          path="/bookings"
          element={
            <AdminLayout>
              <Bookings />
            </AdminLayout>
          }
        />

        <Route
          path="/activity"
          element={
            <AdminLayout>
              <Activity />
            </AdminLayout>
          }
        />

        <Route
          path="/expenses"
          element={
            <AdminLayout>
              <Expenses />
            </AdminLayout>
          }
        />

        <Route
          path="/budget-settings"
          element={
            <AdminLayout>
              <BudgetSettings />
            </AdminLayout>
          }
        />

        <Route
          path="/reports"
          element={
            <AdminLayout>
              <Reports />
            </AdminLayout>
          }
        />

        <Route
          path="/billing"
          element={
            <AdminLayout>
              <BillingPage />
            </AdminLayout>
          }
        />

        <Route
          path="/backup-restore"
          element={
            <AdminLayout>
              <BackupRestorePage />
            </AdminLayout>
          }
        />

        <Route
          path="/system-configuration"
          element={
            <AdminLayout>
              <SystemConfigurationPage />
            </AdminLayout>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
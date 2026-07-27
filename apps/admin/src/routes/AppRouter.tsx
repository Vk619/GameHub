import { BrowserRouter, Route, Routes } from "react-router-dom";

import AdminLayout from "../layouts/AdminLayout";

import Dashboard from "../pages/Dashboard/Dashboard";
import LiveFloor from "../pages/LiveFloor/LiveFloor";
import Bookings from "../pages/Bookings/Bookings";
import Activity from "../pages/Activity/Activity";

function AppRouter() {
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
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;
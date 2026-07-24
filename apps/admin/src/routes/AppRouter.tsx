import { BrowserRouter, Routes, Route } from "react-router-dom";

import AdminLayout from "../layouts/AdminLayout";

import Dashboard from "../pages/Dashboard/Dashboard";
import LiveFloor from "../pages/LiveFloor/LiveFloor";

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
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;
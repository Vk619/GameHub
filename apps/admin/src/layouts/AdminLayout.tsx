import Sidebar from "../components/Sidebar/Sidebar";
import Header from "../components/Header/Header";

import "./AdminLayout.css";

type AdminLayoutProps = {
  children: React.ReactNode;
};

function AdminLayout({
  children,
}: AdminLayoutProps) {
  return (
    <div className="layout">
      <Sidebar />

      <div className="main-content">
        <Header />

        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
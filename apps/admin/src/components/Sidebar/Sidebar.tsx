import "./Sidebar.css";

import {
  NavLink,
} from "react-router-dom";

import {
  Activity,
  BarChart3,
  CalendarDays,
  DatabaseBackup,
  LayoutDashboard,
  Monitor,
  PiggyBank,
  ReceiptText,
  Settings2,
  UsersRound,
  WalletCards,
} from "lucide-react";

import logo from "../../assets/images/zamz-logo.png";

import {
  useUserContext,
} from "../../context/UserContext";

function Sidebar() {
  const {
    currentUser,
  } =
    useUserContext();

  const getMenuLinkClass = ({
    isActive,
  }: {
    isActive: boolean;
  }) =>
    isActive
      ? "menu-link active"
      : "menu-link";

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <img
          src={logo}
          alt="ZAMZ Gaming"
        />

        <div>
          <h2>
            ZAMZ
          </h2>
          <span>
            Gaming Cafe
          </span>
        </div>
      </div>

      <div className="menu-title">
        MAIN
      </div>

      <nav>
        <NavLink
          to="/"
          end
          className={
            getMenuLinkClass
          }
        >
          <LayoutDashboard
            size={20}
          />
          Dashboard
        </NavLink>

        <NavLink
          to="/live-floor"
          className={
            getMenuLinkClass
          }
        >
          <Monitor
            size={20}
          />
          Live Floor
        </NavLink>

        <NavLink
          to="/bookings"
          className={
            getMenuLinkClass
          }
        >
          <CalendarDays
            size={20}
          />
          Bookings
        </NavLink>

        <NavLink
          to="/activity"
          className={
            getMenuLinkClass
          }
        >
          <Activity
            size={20}
          />
          Activity
        </NavLink>

        <NavLink
          to="/expenses"
          className={
            getMenuLinkClass
          }
        >
          <WalletCards
            size={20}
          />
          Expenses
        </NavLink>

        <NavLink
          to="/budget-settings"
          className={
            getMenuLinkClass
          }
        >
          <PiggyBank
            size={20}
          />
          Budget Settings
        </NavLink>

        <NavLink
          to="/reports"
          className={
            getMenuLinkClass
          }
        >
          <BarChart3
            size={20}
          />
          Reports &amp; Analytics
        </NavLink>

        <NavLink
          to="/billing"
          className={
            getMenuLinkClass
          }
        >
          <ReceiptText
            size={20}
          />
          Billing &amp; Receipts
        </NavLink>

        <NavLink
          to="/backup-restore"
          className={
            getMenuLinkClass
          }
        >
          <DatabaseBackup
            size={20}
          />
          Backup &amp; Restore
        </NavLink>

        <div className="menu-title">
          SETTINGS
        </div>

        {currentUser.role ===
          "Owner" && (
          <NavLink
            to="/users"
            className={
              getMenuLinkClass
            }
          >
            <UsersRound
              size={20}
            />
            Users &amp; Roles
          </NavLink>
        )}

        <NavLink
          to="/system-configuration"
          className={
            getMenuLinkClass
          }
        >
          <Settings2
            size={20}
          />
          System Configuration
        </NavLink>
      </nav>
    </aside>
  );
}

export default Sidebar;
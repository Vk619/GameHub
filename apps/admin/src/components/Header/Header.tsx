import "./Header.css";

import {
  Bell,
  UserCircle2,
} from "lucide-react";

import { useLocation } from "react-router-dom";

function Header() {
  const location = useLocation();

  const pageInfo = (() => {
    switch (location.pathname) {
      case "/":
        return {
          title: "Dashboard",
          subtitle:
            "Overview of ZAMZ Gaming operations.",
        };

      case "/live-floor":
        return {
          title: "Live Floor",
          subtitle:
            "Monitor all gaming PCs in real time.",
        };

      case "/bookings":
        return {
          title: "Bookings",
          subtitle:
            "Manage gaming reservations and customer bookings.",
        };

      case "/activity":
        return {
          title: "Activity",
          subtitle:
            "Track gaming sessions and recent system activity.",
        };

      default:
        return {
          title: "ZAMZ Gaming",
          subtitle:
            "Gaming cafe management system.",
        };
    }
  })();

  return (
    <header className="header">
      <div className="header-left">
        <div>
          <span className="header-eyebrow">
            ZAMZ Gaming Control
          </span>

          <h1>{pageInfo.title}</h1>

          <p>
            {pageInfo.subtitle}
          </p>
        </div>
      </div>

      <div className="header-right">
        <button
          type="button"
          className="header-icon-button"
          aria-label="Notifications"
        >
          <Bell size={20} />

          <span className="notification-dot" />
        </button>

        <div className="profile">
          <div className="profile-avatar">
            <UserCircle2 size={34} />
          </div>

          <div className="profile-text">
            <h4>Admin</h4>
            <span>Owner</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
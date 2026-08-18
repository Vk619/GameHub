import "./Header.css";

import {
  Bell,
  ChevronDown,
  UserCircle2,
} from "lucide-react";

import {
  useLocation,
} from "react-router-dom";

import {
  useUserContext,
} from "../../context/UserContext";

function Header() {
  const location =
    useLocation();

  const {
    users,
    currentUser,
    setCurrentUser,
  } =
    useUserContext();

  const pageInfo = (() => {
    switch (
      location.pathname
    ) {
      case "/":
        return {
          title:
            "Dashboard",
          subtitle:
            "Overview of ZAMZ Gaming operations.",
        };

      case "/live-floor":
        return {
          title:
            "Live Floor",
          subtitle:
            "Monitor all gaming stations in real time.",
        };

      case "/bookings":
        return {
          title:
            "Bookings",
          subtitle:
            "Manage gaming reservations and customer bookings.",
        };

      case "/activity":
        return {
          title:
            "Activity",
          subtitle:
            "Track gaming sessions and recent system activity.",
        };

      case "/expenses":
        return {
          title:
            "Expenses",
          subtitle:
            "Track cafe operating costs and spending.",
        };

      case "/reports":
        return {
          title:
            "Reports",
          subtitle:
            "Review business performance and financial analytics.",
        };

      case "/billing":
        return {
          title:
            "Billing",
          subtitle:
            "Manage bills, payments, and customer receipts.",
        };

      case "/users":
        return {
          title:
            "Users & Roles",
          subtitle:
            "Manage staff accounts and access levels.",
        };

      case "/system-configuration":
        return {
          title:
            "System Configuration",
          subtitle:
            "Manage cafe settings and operational rules.",
        };

      default:
        return {
          title:
            "ZAMZ Gaming",
          subtitle:
            "Gaming cafe management system.",
        };
    }
  })();

  const activeUsers =
    users.filter(
      (user) =>
        user.active,
    );

  return (
    <header className="header">
      <div className="header-left">
        <div>
          <span className="header-eyebrow">
            ZAMZ Gaming Control
          </span>

          <h1>
            {
              pageInfo.title
            }
          </h1>

          <p>
            {
              pageInfo.subtitle
            }
          </p>
        </div>
      </div>

      <div className="header-right">
        <button
          type="button"
          className="header-icon-button"
          aria-label="Notifications"
        >
          <Bell
            size={20}
          />

          <span className="notification-dot" />
        </button>

        <label className="profile">
          <div className="profile-avatar">
            <UserCircle2
              size={34}
            />
          </div>

          <div className="profile-text">
            <h4>
              {
                currentUser.name
              }
            </h4>

            <span>
              {
                currentUser.role
              }
            </span>
          </div>

          <div className="profile-switcher">
            <select
              aria-label="Current user"
              value={
                currentUser.id
              }
              onChange={(
                event,
              ) =>
                setCurrentUser(
                  event.target.value,
                )
              }
            >
              {activeUsers.map(
                (user) => (
                  <option
                    key={
                      user.id
                    }
                    value={
                      user.id
                    }
                  >
                    {
                      user.name
                    } -{" "}
                    {
                      user.role
                    }
                  </option>
                ),
              )}
            </select>

            <ChevronDown
              size={15}
            />
          </div>
        </label>
      </div>
    </header>
  );
}

export default Header;
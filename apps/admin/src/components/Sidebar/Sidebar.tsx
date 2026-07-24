import "./Sidebar.css";
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  Monitor,
  CalendarDays,
  Activity,
} from "lucide-react";

import logo from "../../assets/images/zamz-logo.png";

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <img src={logo} alt="ZAMZ Gaming" />

        <div>
          <h2>ZAMZ</h2>
          <span>Gaming Cafe</span>
        </div>
      </div>

      <div className="menu-title">MAIN</div>

      <nav>
        <NavLink
          to="/"
          className={({ isActive }) =>
            isActive ? "menu-link active" : "menu-link"
          }
        >
          <LayoutDashboard size={20} />
          Dashboard
        </NavLink>

        <NavLink
          to="/live-floor"
          className={({ isActive }) =>
            isActive ? "menu-link active" : "menu-link"
          }
        >
          <Monitor size={20} />
          Live Floor
        </NavLink>

        <button>
          <CalendarDays size={20} />
          Bookings
        </button>

        <button>
          <Activity size={20} />
          Activity
        </button>
      </nav>
    </aside>
  );
}

export default Sidebar;
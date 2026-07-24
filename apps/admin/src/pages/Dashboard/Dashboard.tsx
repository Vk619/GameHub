import "./Dashboard.css";

import StatCard from "../../components/StatCard/StatCard";

import {
  IndianRupee,
  Monitor,
  Timer,
  CalendarDays,
} from "lucide-react";

function Dashboard() {
  return (
    <div className="dashboard">

      <div className="welcome">
        <h1>Welcome Back 👋</h1>
        <p>Manage your gaming café efficiently.</p>
      </div>

      <div className="stats-grid">

        <StatCard
          title="Today's Revenue"
          value="₹0"
          icon={<IndianRupee size={24} />}
        />

        <StatCard
          title="Active PCs"
          value={0}
          icon={<Monitor size={24} />}
        />

        <StatCard
          title="Running Sessions"
          value={0}
          icon={<Timer size={24} />}
        />

        <StatCard
          title="Bookings Today"
          value={0}
          icon={<CalendarDays size={24} />}
        />

      </div>

    </div>
  );
}

export default Dashboard;
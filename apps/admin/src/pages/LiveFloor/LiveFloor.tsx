import "./LiveFloor.css";

import { useMemo, useState } from "react";
import {
  Search,
  Monitor,
  Users,
  IndianRupee,
  Wifi,
} from "lucide-react";

import PcCard from "../../components/PcCard";
import { pcs as initialPcs } from "../../data/pcs";
import { useSessionTimer } from "../../hooks/useSessionTimer";

function LiveFloor() {
  const { pcs } = useSessionTimer(initialPcs);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"All" | "Online" | "Offline">("All");

  const filteredPcs = useMemo(() => {
    return pcs.filter((pc) => {
      const matchesSearch =
        pc.name.toLowerCase().includes(search.toLowerCase()) ||
        pc.customer.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || pc.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [pcs, search, filter]);

  const totalRevenue = pcs.reduce((sum, pc) => sum + pc.amount, 0);

  const onlineCount = pcs.filter(
    (pc) => pc.status === "Online"
  ).length;

  const availableCount = pcs.filter(
    (pc) => pc.status === "Offline"
  ).length;

  return (
    <div className="live-floor">
      <div className="live-top">
        <div>
          <h1>🎮 Live Floor</h1>
          <p>Monitor and control all gaming PCs.</p>
        </div>

        <div className="search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search PC or Customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="summary-grid">
        <div className="summary-card">
          <Monitor size={28} />
          <h2>{pcs.length}</h2>
          <span>Total PCs</span>
        </div>

        <div className="summary-card">
          <Wifi size={28} />
          <h2>{onlineCount}</h2>
          <span>Online</span>
        </div>

        <div className="summary-card">
          <Users size={28} />
          <h2>{availableCount}</h2>
          <span>Available</span>
        </div>

        <div className="summary-card">
          <IndianRupee size={28} />
          <h2>₹{totalRevenue}</h2>
          <span>Today's Revenue</span>
        </div>
      </div>

      <div className="filter-row">
        <button
          className={filter === "All" ? "active-filter" : ""}
          onClick={() => setFilter("All")}
        >
          All
        </button>

        <button
          className={filter === "Online" ? "active-filter" : ""}
          onClick={() => setFilter("Online")}
        >
          Online
        </button>

        <button
          className={filter === "Offline" ? "active-filter" : ""}
          onClick={() => setFilter("Offline")}
        >
          Available
        </button>
      </div>

      <div className="pc-grid">
        {filteredPcs.map((pc) => (
          <PcCard
            key={pc.id}
            name={pc.name}
            customer={pc.customer}
            status={pc.status}
            remainingSeconds={pc.remainingSeconds}
            game={pc.game}
            gpu={pc.gpu}
            amount={pc.amount}
          />
        ))}
      </div>
    </div>
  );
}

export default LiveFloor;
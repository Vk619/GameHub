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

const pcs = [
  {
    id: 1,
    name: "PC-01",
    customer: "Rahul",
    status: "Online" as const,
    remainingTime: "01:20:35",
    game: "Valorant",
    gpu: "RTX 4060",
    amount: 240,
  },
  {
    id: 2,
    name: "PC-02",
    customer: "",
    status: "Offline" as const,
    remainingTime: "--",
    game: "",
    gpu: "RTX 3060",
    amount: 0,
  },
  {
    id: 3,
    name: "PC-03",
    customer: "Ajay",
    status: "Online" as const,
    remainingTime: "00:42:18",
    game: "Counter Strike 2",
    gpu: "RTX 4070",
    amount: 180,
  },
  {
    id: 4,
    name: "PC-04",
    customer: "Vamshi",
    status: "Online" as const,
    remainingTime: "02:15:10",
    game: "EA FC 26",
    gpu: "RTX 4060 Ti",
    amount: 320,
  },
];

function LiveFloor() {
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
  }, [search, filter]);

  const totalRevenue = pcs.reduce((sum, pc) => sum + pc.amount, 0);
  const onlineCount = pcs.filter((pc) => pc.status === "Online").length;
  const availableCount = pcs.filter((pc) => pc.status === "Offline").length;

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
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search PC or Customer..."
          />
        </div>
      </div>

      <div className="summary-grid">
        <div className="summary-card">
          <Monitor size={26} />
          <h2>{pcs.length}</h2>
          <span>Total PCs</span>
        </div>

        <div className="summary-card">
          <Wifi size={26} />
          <h2>{onlineCount}</h2>
          <span>Online</span>
        </div>

        <div className="summary-card">
          <Users size={26} />
          <h2>{availableCount}</h2>
          <span>Available</span>
        </div>

        <div className="summary-card">
          <IndianRupee size={26} />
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
            remainingTime={pc.remainingTime}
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
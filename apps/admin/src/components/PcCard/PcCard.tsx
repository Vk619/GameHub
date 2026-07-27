import "./PcCard.css";

import {
  Monitor,
  Clock3,
  Gamepad2,
  User,
  IndianRupee,
  Lock,
  RotateCcw,
  Square,
} from "lucide-react";

import { formatTime } from "../../utils/time";

interface PcCardProps {
  id: number;
  name: string;
  customer: string;
  status: "Online" | "Offline";
  remainingSeconds: number;
  game: string;
  gpu: string;
  amount: number;
  onEndSession: (pcId: number) => void;
}

function PcCard({
  id,
  name,
  customer,
  status,
  remainingSeconds,
  game,
  gpu,
  amount,
  onEndSession,
}: PcCardProps) {
  const isOnline = status === "Online";

  return (
    <div className="pc-card">
      <div className="pc-header">
        <div className="pc-title">
          <Monitor size={20} />
          <h3>{name}</h3>
        </div>

        <span className={isOnline ? "status online" : "status offline"}>
          {isOnline ? "Online" : "Available"}
        </span>
      </div>

      <div className="pc-body">
        <p>
          <User size={16} />
          {customer || "Available"}
        </p>

        <p>
          <Gamepad2 size={16} />
          {game || "--"}
        </p>

        <p>
          <Monitor size={16} />
          {gpu}
        </p>

        <p>
          <Clock3 size={16} />
          {formatTime(remainingSeconds)}
        </p>

        <p>
          <IndianRupee size={16} />
          ₹{amount}
        </p>
      </div>

      {isOnline && (
        <div className="pc-actions">
          <button
            type="button"
            className="gold"
            onClick={(event) => {
              event.stopPropagation();
              onEndSession(id);
            }}
          >
            <Square size={16} />
            End
          </button>

          <button
            type="button"
            onClick={(event) => event.stopPropagation()}
          >
            <RotateCcw size={16} />
            Restart
          </button>

          <button
            type="button"
            onClick={(event) => event.stopPropagation()}
          >
            <Lock size={16} />
            Lock
          </button>
        </div>
      )}
    </div>
  );
}

export default PcCard;
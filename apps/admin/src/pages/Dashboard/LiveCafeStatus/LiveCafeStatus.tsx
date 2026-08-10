import type {
  CSSProperties,
  ReactNode,
} from "react";

import {
  CircleOff,
  Gamepad2,
  MonitorCheck,
  MonitorCog,
  MonitorPause,
} from "lucide-react";

import "./LiveCafeStatus.css";

export type OccupancyTone =
  | "quiet"
  | "moderate"
  | "busy"
  | "full";

interface LiveCafeStatusProps {
  totalSystems: number;
  availableSystems: number;
  activeSystems: number;
  reservedSystems: number;
  offlineSystems: number;
  occupancyPercentage: number;
  occupancyLabel: string;
  occupancyTone: OccupancyTone;
}

interface StatusItemProps {
  icon: ReactNode;
  label: string;
  value: number;
  tone:
    | "total"
    | "available"
    | "active"
    | "reserved"
    | "offline";
}

interface OccupancyStyle extends CSSProperties {
  "--occupancy": string;
}

function StatusItem({
  icon,
  label,
  value,
  tone,
}: StatusItemProps) {
  return (
    <div className={`live-cafe-status-item ${tone}`}>
      <span className="live-cafe-status-item-icon">
        {icon}
      </span>

      <span className="live-cafe-status-item-copy">
        <span>{label}</span>
        <strong>{value}</strong>
      </span>
    </div>
  );
}

function LiveCafeStatus({
  totalSystems,
  availableSystems,
  activeSystems,
  reservedSystems,
  offlineSystems,
  occupancyPercentage,
  occupancyLabel,
  occupancyTone,
}: LiveCafeStatusProps) {
  const hasSystems =
    totalSystems > 0;

  const occupancyStyle: OccupancyStyle = {
    "--occupancy":
      `${occupancyPercentage * 3.6}deg`,
  };

  return (
    <section
      className="live-cafe-status"
      aria-labelledby="live-cafe-status-title"
    >
      <div className="live-cafe-status-header">
        <div>
          <span className="live-cafe-status-eyebrow">
            <span aria-hidden="true" />
            Live operations
          </span>

          <h2 id="live-cafe-status-title">
            Live Café Status
          </h2>

          <p>
            A real-time overview of gaming-system
            availability and current occupancy.
          </p>
        </div>

        <span
          className={
            `live-cafe-status-badge ${occupancyTone}`
          }
        >
          {hasSystems
            ? occupancyLabel
            : "No systems"}
        </span>
      </div>

      <div className="live-cafe-status-layout">
        <div className="live-cafe-status-overview">
          <div className="live-cafe-status-gauge">
            <div
              className={
                `live-cafe-status-gauge-ring ${occupancyTone}`
              }
              style={occupancyStyle}
              role="progressbar"
              aria-label="Current café occupancy"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={occupancyPercentage}
            >
              <div className="live-cafe-status-gauge-centre">
                <strong>
                  {occupancyPercentage}%
                </strong>

                <span>Occupied</span>
              </div>
            </div>
          </div>

          <div className="live-cafe-status-overview-copy">
            <span>
              Current floor usage
            </span>

            <strong>
              {activeSystems} of {totalSystems}
              {" "}systems in use
            </strong>

            <p>
              {hasSystems
                ? `${availableSystems} systems are currently ready for customers.`
                : "Add active stations to begin tracking café occupancy."}
            </p>
          </div>
        </div>

        <div className="live-cafe-status-grid">
          <StatusItem
            icon={<MonitorCog size={22} />}
            label="Total Systems"
            value={totalSystems}
            tone="total"
          />

          <StatusItem
            icon={<MonitorCheck size={22} />}
            label="Available"
            value={availableSystems}
            tone="available"
          />

          <StatusItem
            icon={<Gamepad2 size={22} />}
            label="In Use"
            value={activeSystems}
            tone="active"
          />

          <StatusItem
            icon={<MonitorPause size={22} />}
            label="Reserved"
            value={reservedSystems}
            tone="reserved"
          />

          <StatusItem
            icon={<CircleOff size={22} />}
            label="Offline"
            value={offlineSystems}
            tone="offline"
          />
        </div>
      </div>

      <div
        className="live-cafe-status-progress"
        role="progressbar"
        aria-label="Live café occupancy"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={occupancyPercentage}
      >
        <span
          className={occupancyTone}
          style={{
            width:
              `${occupancyPercentage}%`,
          }}
        />
      </div>
    </section>
  );
}

export default LiveCafeStatus;

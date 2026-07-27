import "./StationCard.css";

import {
  Clock3,
  Gamepad2,
  IndianRupee,
  Lock,
  Monitor,
  PackagePlus,
  Percent,
  RotateCcw,
  ShoppingBag,
  Square,
  User,
} from "lucide-react";

import type { GamingStation } from "../../types/GamingStation";

import { formatTime } from "../../utils/time";

interface StationCardProps {
  station: GamingStation;

  onStart: (
    stationId: number,
  ) => void;

  onExtend: (
    stationId: number,
  ) => void;

  onShop: (
    stationId: number,
  ) => void;

  onCoupon: (
    stationId: number,
  ) => void;

  onEnd: (
    stationId: number,
  ) => void;
}

function StationCard({
  station,
  onStart,
  onExtend,
  onShop,
  onCoupon,
  onEnd,
}: StationCardProps) {
  const isInUse =
    station.status === "In Use";

  const isAvailable =
    station.status === "Available";

  const isDesktopClient =
    station.controlMode ===
    "DesktopClient";

  return (
    <article
      className={`station-card station-card-${station.status
        .toLowerCase()
        .replace(" ", "-")}`}
    >
      <div className="station-card-shine" />

      <div className="station-card-header">
        <div className="station-identity">
          <div className="station-icon">
            <Gamepad2 size={20} />
          </div>

          <div>
            <h3>
              {station.name}
            </h3>

            <span>
              {station.categoryName}
            </span>
          </div>
        </div>

        <div
          className={`station-status station-status-${station.status
            .toLowerCase()
            .replace(" ", "-")}`}
        >
          <span className="station-status-dot" />

          {station.status}
        </div>
      </div>

      <div className="station-meta">
        <div className="station-meta-item">
          <Monitor size={15} />

          <div>
            <span>Type</span>

            <strong>
              {station.stationType}
            </strong>
          </div>
        </div>

        <div className="station-meta-item">
          <User size={15} />

          <div>
            <span>
              Customer
            </span>

            <strong>
              {station.customer ||
                "Available"}
            </strong>
          </div>
        </div>
      </div>

      {station.gpu && (
        <div className="station-spec">
          <Monitor size={15} />

          <span>
            {station.gpu}
          </span>
        </div>
      )}

      <div className="station-session-summary">
        <div className="station-session-box">
          <Clock3 size={18} />

          <div>
            <span>
              Remaining
            </span>

            <strong>
              {formatTime(
                station.remainingSeconds,
              )}
            </strong>
          </div>
        </div>

        <div className="station-session-box">
          <IndianRupee size={18} />

          <div>
            <span>
              Current Bill
            </span>

            <strong>
              ₹
              {
                station.currentAmount
              }
            </strong>
          </div>
        </div>
      </div>

      {isAvailable && (
        <div className="station-primary-action">
          <button
            type="button"
            className="station-start-button"
            onClick={() =>
              onStart(
                station.id,
              )
            }
          >
            <PackagePlus size={16} />

            Start Session
          </button>
        </div>
      )}

      {isInUse && (
        <div className="station-actions">
          <button
            type="button"
            className="station-action-gold"
            onClick={() =>
              onExtend(
                station.id,
              )
            }
          >
            <Clock3 size={15} />

            Extend
          </button>

          <button
            type="button"
            className="station-action-shop"
            onClick={() =>
              onShop(
                station.id,
              )
            }
          >
            <ShoppingBag size={15} />

            Shop
          </button>

          <button
            type="button"
            className="station-action-coupon"
            onClick={() =>
              onCoupon(
                station.id,
              )
            }
          >
            <Percent size={15} />

            Coupon
          </button>

          <button
            type="button"
            className="station-action-end"
            onClick={() =>
              onEnd(
                station.id,
              )
            }
          >
            <Square size={15} />

            End
          </button>

          {isDesktopClient && (
            <>
              <button
                type="button"
                className="station-action-secondary"
              >
                <RotateCcw size={15} />

                Restart
              </button>

              <button
                type="button"
                className="station-action-secondary"
              >
                <Lock size={15} />

                Lock
              </button>
            </>
          )}
        </div>
      )}
    </article>
  );
}

export default StationCard;
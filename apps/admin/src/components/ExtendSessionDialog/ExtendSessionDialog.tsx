import "./ExtendSessionDialog.css";

import {
  useMemo,
  useState,
} from "react";

import {
  Clock3,
  IndianRupee,
  X,
} from "lucide-react";

import type { GamingStation } from "../../types/GamingStation";
import type { StationCategory } from "../../types/StationCategory";
import type { TimePackage } from "../../types/TimePackage";
import type { StationSession } from "../../types/StationSession";

interface ExtendSessionDialogProps {
  station: GamingStation;
  category: StationCategory;
  session: StationSession;

  onClose: () => void;

  onExtend: (
    selectedPackage: TimePackage,
  ) => void;
}

function ExtendSessionDialog({
  station,
  category,
  session,
  onClose,
  onExtend,
}: ExtendSessionDialogProps) {
  const [
    selectedPackageId,
    setSelectedPackageId,
  ] = useState<number | null>(
    null,
  );

  const [error, setError] =
    useState("");

  const availablePackages =
    useMemo(() => {
      return category.timePackages.filter(
        (timePackage) =>
          timePackage.active,
      );
    }, [category]);

  const selectedPackage =
    useMemo(() => {
      return availablePackages.find(
        (timePackage) =>
          timePackage.id ===
          selectedPackageId,
      );
    }, [
      availablePackages,
      selectedPackageId,
    ]);

  function handleExtend() {
    if (!selectedPackage) {
      setError(
        "Please select a package to extend the session.",
      );

      return;
    }

    setError("");

    onExtend(
      selectedPackage,
    );
  }

  return (
    <div
      className="extend-session-overlay"
      onMouseDown={onClose}
    >
      <div
        className="extend-session-dialog"
        onMouseDown={(event) =>
          event.stopPropagation()
        }
      >
        <div className="extend-session-header">
          <div>
            <div className="extend-session-title">
              <Clock3 size={22} />

              <h2>
                Extend Session
              </h2>
            </div>

            <p>
              {station.name} •{" "}
              {category.name}
            </p>
          </div>

          <button
            type="button"
            className="extend-session-close"
            onClick={onClose}
            aria-label="Close extend session dialog"
          >
            <X size={20} />
          </button>
        </div>

        <div className="extend-session-body">
          <div className="extend-current-summary">
            <div>
              <span>
                Customer
              </span>

              <strong>
                {session.customer}
              </strong>
            </div>

            <div>
              <span>
                Current Package
              </span>

              <strong>
                {
                  session.packageName
                }
              </strong>
            </div>

            <div>
              <span>
                Current Bill
              </span>

              <strong>
                ₹
                {
                  session.totalAmount
                }
              </strong>
            </div>
          </div>

          <div className="extend-package-section">
            <label>
              Select Extension Package
            </label>

            <div className="extend-package-grid">
              {availablePackages.map(
                (timePackage) => {
                  const selected =
                    timePackage.id ===
                    selectedPackageId;

                  return (
                    <button
                      key={
                        timePackage.id
                      }
                      type="button"
                      className={
                        selected
                          ? "extend-package selected"
                          : "extend-package"
                      }
                      onClick={() =>
                        setSelectedPackageId(
                          timePackage.id,
                        )
                      }
                    >
                      <div>
                        <Clock3
                          size={17}
                        />

                        <strong>
                          {
                            timePackage.name
                          }
                        </strong>
                      </div>

                      <span>
                        <IndianRupee
                          size={14}
                        />

                        {
                          timePackage.price
                        }
                      </span>
                    </button>
                  );
                },
              )}
            </div>
          </div>

          {selectedPackage && (
            <div className="extend-result-summary">
              <div>
                <span>
                  Additional Time
                </span>

                <strong>
                  {
                    selectedPackage.durationMinutes
                  }{" "}
                  min
                </strong>
              </div>

              <div>
                <span>
                  Extension Charge
                </span>

                <strong>
                  ₹
                  {
                    selectedPackage.price
                  }
                </strong>
              </div>

              <div>
                <span>
                  New Bill
                </span>

                <strong>
                  ₹
                  {session.totalAmount +
                    selectedPackage.price}
                </strong>
              </div>
            </div>
          )}

          {error && (
            <div className="extend-session-error">
              {error}
            </div>
          )}
        </div>

        <div className="extend-session-actions">
          <button
            type="button"
            className="extend-session-cancel"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            type="button"
            className="extend-session-confirm"
            onClick={handleExtend}
          >
            <Clock3 size={16} />
            Extend Time
          </button>
        </div>
      </div>
    </div>
  );
}

export default ExtendSessionDialog;
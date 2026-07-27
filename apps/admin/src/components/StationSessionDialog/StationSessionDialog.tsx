import "./StationSessionDialog.css";

import { useMemo, useState } from "react";

import {
  Clock3,
  Gamepad2,
  IndianRupee,
  User,
  X,
} from "lucide-react";

import type { GamingStation } from "../../types/GamingStation";
import type { StationCategory } from "../../types/StationCategory";
import type { TimePackage } from "../../types/TimePackage";

interface StationSessionDialogProps {
  station: GamingStation;
  category: StationCategory;

  onClose: () => void;

  onStart: (
    customer: string,
    selectedPackage: TimePackage,
  ) => void;
}

function StationSessionDialog({
  station,
  category,
  onClose,
  onStart,
}: StationSessionDialogProps) {
  const [customer, setCustomer] =
    useState("");

  const [selectedPackageId, setSelectedPackageId] =
    useState<number | null>(null);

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

  function handleStart() {
    const trimmedCustomer =
      customer.trim();

    if (!trimmedCustomer) {
      setError(
        "Please enter the customer name.",
      );

      return;
    }

    if (!selectedPackage) {
      setError(
        "Please select a time package.",
      );

      return;
    }

    setError("");

    onStart(
      trimmedCustomer,
      selectedPackage,
    );
  }

  return (
    <div
      className="station-session-overlay"
      onMouseDown={onClose}
    >
      <div
        className="station-session-dialog"
        onMouseDown={(event) =>
          event.stopPropagation()
        }
      >
        <div className="station-session-header">
          <div>
            <div className="station-session-title">
              <Gamepad2 size={22} />

              <h2>
                Start Session
              </h2>
            </div>

            <p>
              {station.name} •{" "}
              {category.name}
            </p>
          </div>

          <button
            type="button"
            className="station-session-close"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        <div className="station-session-body">
          <div className="station-session-field">
            <label>
              Customer Name
            </label>

            <div className="station-session-input">
              <User size={17} />

              <input
                type="text"
                placeholder="Enter customer name"
                value={customer}
                onChange={(event) =>
                  setCustomer(
                    event.target.value,
                  )
                }
              />
            </div>
          </div>

          <div className="station-session-field">
            <label>
              Select Package
            </label>

            <div className="station-package-grid">
              {availablePackages.map(
                (timePackage) => {
                  const selected =
                    selectedPackageId ===
                    timePackage.id;

                  return (
                    <button
                      key={timePackage.id}
                      type="button"
                      className={
                        selected
                          ? "station-package selected"
                          : "station-package"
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
            <div className="station-session-summary">
              <div>
                <span>
                  Station
                </span>

                <strong>
                  {station.name}
                </strong>
              </div>

              <div>
                <span>
                  Package
                </span>

                <strong>
                  {
                    selectedPackage.name
                  }
                </strong>
              </div>

              <div>
                <span>
                  Amount
                </span>

                <strong>
                  ₹
                  {
                    selectedPackage.price
                  }
                </strong>
              </div>
            </div>
          )}

          {error && (
            <div className="station-session-error">
              {error}
            </div>
          )}
        </div>

        <div className="station-session-actions">
          <button
            type="button"
            className="station-session-cancel"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            type="button"
            className="station-session-start"
            onClick={handleStart}
          >
            Start Session
          </button>
        </div>
      </div>
    </div>
  );
}

export default StationSessionDialog;
import "./SessionDialog.css";

import { useState } from "react";

export interface SessionPackage {
  id: string;
  name: string;
  durationSeconds: number;
  amount: number;
}

interface SessionDialogProps {
  pcName: string;
  onClose: () => void;
  onStart: (
    customer: string,
    selectedPackage: SessionPackage,
  ) => void;
}

const packages: SessionPackage[] = [
 // existing packages...
  {
    id: "one-hour",
    name: "1 Hour",
    durationSeconds: 60 * 60,
    amount: 60,
  },
  {
    id: "two-hours",
    name: "2 Hours",
    durationSeconds: 2 * 60 * 60,
    amount: 100,
  },
  {
    id: "five-hours",
    name: "5 Hours",
    durationSeconds: 5 * 60 * 60,
    amount: 250,
  },
  {
    id: "night-pass",
    name: "Night Pass",
    durationSeconds: 8 * 60 * 60,
    amount: 500,
  },
];

function SessionDialog({
  pcName,
  onClose,
  onStart,
}: SessionDialogProps) {
  const [customer, setCustomer] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [selectedPackageId, setSelectedPackageId] = useState("");

  const selectedPackage = packages.find(
    (item) => item.id === selectedPackageId,
  );

  const canStart =
    customer.trim().length > 0 &&
    selectedPackage !== undefined;

  function handleStartSession() {
    if (!canStart || !selectedPackage) {
      return;
    }

    onStart(customer.trim(), selectedPackage);
  }

  return (
    <div className="dialog-overlay">
      <div className="dialog">
        <div className="dialog-heading">
          <div>
            <h2>Start Session</h2>
            <p>{pcName}</p>
          </div>

          <button
            type="button"
            className="dialog-close"
            onClick={onClose}
            aria-label="Close start session dialog"
          >
            ×
          </button>
        </div>

        <div className="field">
          <label htmlFor="customer-name">
            Customer Name
          </label>

          <input
            id="customer-name"
            type="text"
            placeholder="Enter customer name"
            value={customer}
            onChange={(event) =>
              setCustomer(event.target.value)
            }
          />
        </div>

        <div className="field">
          <label htmlFor="phone-number">
            Phone Number
          </label>

          <input
            id="phone-number"
            type="tel"
            placeholder="Enter phone number"
            value={phoneNumber}
            onChange={(event) =>
              setPhoneNumber(event.target.value)
            }
          />
        </div>

        <div className="field">
          <label>Select Package</label>

          <div className="packages">
            {packages.map((item) => {
              const isSelected =
                selectedPackageId === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  className={
                    isSelected
                      ? "package selected"
                      : "package"
                  }
                  onClick={() =>
                    setSelectedPackageId(item.id)
                  }
                >
                  <strong>{item.name}</strong>
                  <span>₹{item.amount}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="session-total">
          <span>Total</span>

          <strong>
            ₹{selectedPackage?.amount ?? 0}
          </strong>
        </div>

        <div className="dialog-buttons">
          <button
            type="button"
            className="cancel"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            type="button"
            className="start"
            disabled={!canStart}
            onClick={handleStartSession}
          >
            Start Session
          </button>
        </div>
      </div>
    </div>
  );
}

export default SessionDialog;
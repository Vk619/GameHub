import type { ChangeEvent } from "react";
import type { CafeProfileSettings, CurrencyCode } from "./types";

interface Props {
  value: CafeProfileSettings;
  errors: Partial<Record<keyof CafeProfileSettings, string>>;
  onChange: (field: keyof CafeProfileSettings, value: string) => void;
}

const currencies: Array<{ value: CurrencyCode; label: string }> = [
  { value: "INR", label: "Indian Rupee (₹)" },
  { value: "USD", label: "US Dollar ($)" },
  { value: "EUR", label: "Euro (€)" },
  { value: "GBP", label: "British Pound (£)" },
  { value: "AED", label: "UAE Dirham (AED)" },
];

export default function BusinessInformationCard({ value, errors, onChange }: Props) {
  const update =
    (field: keyof CafeProfileSettings) =>
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      onChange(field, event.target.value);

  const fields: Array<[keyof CafeProfileSettings, string, boolean]> = [
    ["cafeName", "Café name *", false],
    ["ownerName", "Owner name", false],
    ["gstNumber", "GST number", false],
    ["phoneNumber", "Phone number *", false],
    ["emailAddress", "Email address *", false],
    ["website", "Website", false],
    ["addressLine1", "Address line 1 *", true],
    ["addressLine2", "Address line 2", true],
    ["city", "City *", false],
    ["state", "State *", false],
    ["postalCode", "Postal code *", false],
    ["country", "Country *", false],
  ];

  return (
    <section className="settings-card">
      <div className="settings-card__heading">
        <div>
          <p className="settings-card__eyebrow">Business identity</p>
          <h2>Café information</h2>
        </div>
        <span className="settings-card__badge">Step 8.1</span>
      </div>

      <div className="settings-form-grid">
        {fields.map(([field, label, wide]) => (
          <label className={`settings-field ${wide ? "settings-field--wide" : ""}`} key={field}>
            <span>{label}</span>
            <input value={String(value[field])} onChange={update(field)} />
            {errors[field] && <small className="field-error">{errors[field]}</small>}
          </label>
        ))}

        <label className="settings-field">
          <span>Currency</span>
          <select value={value.currency} onChange={update("currency")}>
            {currencies.map((currency) => (
              <option key={currency.value} value={currency.value}>{currency.label}</option>
            ))}
          </select>
        </label>

        <label className="settings-field">
          <span>Time zone</span>
          <select value={value.timeZone} onChange={update("timeZone")}>
            <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
            <option value="Asia/Dubai">Asia/Dubai</option>
            <option value="Europe/London">Europe/London</option>
            <option value="America/New_York">America/New_York</option>
          </select>
        </label>
      </div>
    </section>
  );
}

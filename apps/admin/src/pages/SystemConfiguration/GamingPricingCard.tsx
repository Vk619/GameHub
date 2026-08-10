import type { ChangeEvent } from "react";
import type { GamingPricingSettings, PricingUnit } from "./types";

interface Props {
  value: GamingPricingSettings;
  currencySymbol: string;
  errors: Partial<Record<keyof GamingPricingSettings, string>>;
  onChange: <K extends keyof GamingPricingSettings>(field: K, value: GamingPricingSettings[K]) => void;
}

export default function GamingPricingCard({ value, currencySymbol, errors, onChange }: Props) {
  const number =
    (field: keyof GamingPricingSettings) =>
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      onChange(field, Number(event.target.value) as never);

  const boolean =
    (field: keyof GamingPricingSettings) =>
    (event: ChangeEvent<HTMLInputElement>) =>
      onChange(field, event.target.checked as never);

  return (
    <section className="settings-card">
      <div className="settings-card__heading">
        <div><p className="settings-card__eyebrow">Gaming charges</p><h2>Base pricing</h2></div>
        <span className="settings-card__badge">Step 8.2</span>
      </div>

      <div className="settings-form-grid">
        {[
          ["standardPcRate","Standard PC rate"],
          ["premiumPcRate","Premium PC rate"],
          ["consoleRate","Console rate"],
          ["vrRate","VR rate"],
        ].map(([field,label]) => (
          <label className="settings-field" key={field}>
            <span>{label} ({currencySymbol})</span>
            <input type="number" min="0" value={value[field as keyof GamingPricingSettings] as number} onChange={number(field as keyof GamingPricingSettings)}/>
            {errors[field as keyof GamingPricingSettings] && <small className="field-error">{errors[field as keyof GamingPricingSettings]}</small>}
          </label>
        ))}

        <label className="settings-field">
          <span>Pricing unit</span>
          <select value={value.pricingUnit} onChange={(e) => onChange("pricingUnit", e.target.value as PricingUnit)}>
            <option value="hour">Per hour</option>
            <option value="30-minutes">Per 30 minutes</option>
            <option value="session">Per session</option>
          </select>
        </label>

        <label className="settings-field"><span>Minimum session (minutes)</span><input type="number" min="1" value={value.minimumSessionMinutes} onChange={number("minimumSessionMinutes")}/></label>
        <label className="settings-field"><span>Grace period (minutes)</span><input type="number" min="0" value={value.gracePeriodMinutes} onChange={number("gracePeriodMinutes")}/></label>
        <label className="settings-field"><span>Tax percentage</span><input type="number" min="0" max="100" value={value.taxPercentage} onChange={number("taxPercentage")}/></label>
        <label className="settings-field"><span>Weekend markup %</span><input type="number" min="0" max="100" value={value.weekendMarkupPercentage} onChange={number("weekendMarkupPercentage")}/></label>
        <label className="settings-field"><span>Round billing to</span><select value={value.roundBillingToMinutes} onChange={number("roundBillingToMinutes")}><option value={1}>Exact minute</option><option value={5}>5 minutes</option><option value={10}>10 minutes</option><option value={15}>15 minutes</option><option value={30}>30 minutes</option></select></label>

        {[
          ["autoApplyWeekendPricing","Automatically apply weekend pricing"],
          ["pricesIncludeTax","Prices include tax"],
          ["allowManualRateOverride","Allow manual rate override"],
          ["happyHourEnabled","Enable happy-hour pricing"],
        ].map(([field,label]) => (
          <label className="settings-toggle settings-field--wide" key={field}>
            <div><strong>{label}</strong></div>
            <input type="checkbox" checked={Boolean(value[field as keyof GamingPricingSettings])} onChange={boolean(field as keyof GamingPricingSettings)}/>
          </label>
        ))}

        {value.happyHourEnabled && (
          <>
            <label className="settings-field"><span>Happy-hour start</span><input type="time" value={value.happyHourStart} onChange={(e) => onChange("happyHourStart", e.target.value)}/></label>
            <label className="settings-field"><span>Happy-hour end</span><input type="time" value={value.happyHourEnd} onChange={(e) => onChange("happyHourEnd", e.target.value)}/></label>
            <label className="settings-field"><span>Happy-hour discount %</span><input type="number" min="0" max="100" value={value.happyHourDiscountPercentage} onChange={number("happyHourDiscountPercentage")}/></label>
          </>
        )}
      </div>
    </section>
  );
}

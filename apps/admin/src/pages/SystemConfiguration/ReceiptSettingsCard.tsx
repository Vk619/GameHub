import type { ChangeEvent } from "react";
import type { CafeProfileSettings } from "./types";

interface Props {
  value: CafeProfileSettings;
  onChange: (field: keyof CafeProfileSettings, value: string) => void;
}

export default function ReceiptSettingsCard({ value, onChange }: Props) {
  const update =
    (field: keyof CafeProfileSettings) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange(field, event.target.value);

  return (
    <section className="settings-card">
      <div className="settings-card__heading">
        <div><p className="settings-card__eyebrow">Customer communication</p><h2>Receipt text</h2></div>
      </div>
      <div className="settings-form-grid">
        <label className="settings-field settings-field--wide"><span>Receipt header</span><input value={value.receiptHeader} onChange={update("receiptHeader")}/></label>
        <label className="settings-field settings-field--wide"><span>Thank-you message</span><input value={value.thankYouMessage} onChange={update("thankYouMessage")}/></label>
        <label className="settings-field settings-field--wide"><span>Receipt footer</span><textarea value={value.receiptFooter} onChange={update("receiptFooter")} rows={4}/></label>
      </div>
    </section>
  );
}

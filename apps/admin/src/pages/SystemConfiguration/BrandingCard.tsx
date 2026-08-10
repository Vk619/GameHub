import { ImagePlus, Trash2 } from "lucide-react";
import type { ChangeEvent } from "react";

interface Props {
  cafeName: string;
  logoDataUrl: string;
  onLogoChange: (value: string) => void;
  onError: (message: string) => void;
}

export default function BrandingCard({ cafeName, logoDataUrl, onLogoChange, onError }: Props) {
  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return onError("Please select a valid image.");
    if (file.size > 2 * 1024 * 1024) return onError("Logo size must be 2 MB or less.");

    const reader = new FileReader();
    reader.onload = () => onLogoChange(String(reader.result ?? ""));
    reader.onerror = () => onError("Could not read the selected logo.");
    reader.readAsDataURL(file);
  };

  return (
    <section className="settings-card">
      <div className="settings-card__heading">
        <div><p className="settings-card__eyebrow">Branding</p><h2>Café logo</h2></div>
      </div>
      <div className="branding-layout">
        <div className="branding-preview">
          {logoDataUrl ? <img src={logoDataUrl} alt={`${cafeName} logo`} /> : <span>{cafeName.trim().charAt(0).toUpperCase() || "Z"}</span>}
        </div>
        <div className="branding-copy">
          <h3>Upload your business logo</h3>
          <p>The logo will be reused in receipts, invoices and customer screens.</p>
          <div className="button-row">
            <label className="settings-button settings-button--primary">
              <ImagePlus size={18}/>Upload logo
              <input className="file-input" type="file" accept="image/*" onChange={handleFile}/>
            </label>
            <button type="button" className="settings-button settings-button--danger" onClick={() => onLogoChange("")} disabled={!logoDataUrl}>
              <Trash2 size={18}/>Remove
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

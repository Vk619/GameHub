import { ImagePlus, Trash2 } from "lucide-react";
import type { ChangeEvent } from "react";

interface Props {
  value: string;
  productName: string;
  onChange: (value: string) => void;
  onError: (message: string) => void;
}

export default function ImageUploader({
  value,
  productName,
  onChange,
  onError,
}: Props) {
  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      onError("Select a valid image file.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      onError("Product image must be 2 MB or less.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => onChange(String(reader.result ?? ""));
    reader.onerror = () => onError("Could not read the selected image.");
    reader.readAsDataURL(file);
  };

  return (
    <div className="image-uploader">
      <div className="image-uploader__preview">
        {value ? (
          <img src={value} alt={productName || "Product"} />
        ) : (
          <ImagePlus size={34} />
        )}
      </div>

      <div className="button-row">
        <label className="settings-button settings-button--secondary">
          <ImagePlus size={17} />
          {value ? "Replace image" : "Upload image"}
          <input className="file-input" type="file" accept="image/*" onChange={handleFile} />
        </label>

        <button
          className="settings-button settings-button--danger"
          type="button"
          onClick={() => onChange("")}
          disabled={!value}
        >
          <Trash2 size={17} />
          Remove
        </button>
      </div>
    </div>
  );
}

import { Save, X } from "lucide-react";
import { useEffect, useState } from "react";

import { generateId } from "../services/shopStorage";
import type { ProductCategory, ProductUnit, ShopItem } from "../types/shopTypes";
import { validateProduct, type ProductErrors } from "../utils/productValidation";
import ImageUploader from "./ImageUploader";

interface Props {
  open: boolean;
  product: ShopItem | null;
  products: ShopItem[];
  categories: ProductCategory[];
  onClose: () => void;
  onSave: (product: ShopItem) => void;
  onError: (message: string) => void;
}

function createBlankProduct(categories: ProductCategory[]): ShopItem {
  const now = new Date().toISOString();
  return {
    id: generateId("prd"),
    name: "",
    sku: "",
    barcode: "",
    categoryId: categories.find((item) => item.isActive)?.id ?? "",
    description: "",
    sellingPrice: 0,
    purchaseCost: 0,
    taxPercentage: 18,
    stockQuantity: 0,
    reservedStock: 0,
    lowStockThreshold: 5,
    unit: "piece",
    imageDataUrl: "",
    isActive: true,
    trackInventory: true,
    availableInWalkInSales: true,
    availableInLiveFloor: true,
    availableInBookings: true,
    createdAt: now,
    updatedAt: now,
  };
}

export default function ProductDialog({
  open,
  product,
  products,
  categories,
  onClose,
  onSave,
  onError,
}: Props) {
  const [draft, setDraft] = useState<ShopItem>(() => createBlankProduct(categories));
  const [errors, setErrors] = useState<ProductErrors>({});

  useEffect(() => {
    if (!open) return;
    setDraft(product ? { ...product } : createBlankProduct(categories));
    setErrors({});
  }, [categories, open, product]);

  if (!open) return null;

  const setField = <K extends keyof ShopItem>(field: K, value: ShopItem[K]) => {
    setDraft((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const submit = () => {
    const nextErrors = validateProduct(draft, products);
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      onError("Correct the highlighted product fields.");
      return;
    }

    onSave({
      ...draft,
      name: draft.name.trim(),
      sku: draft.sku.trim().toUpperCase(),
      barcode: draft.barcode.trim(),
      description: draft.description.trim(),
      updatedAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="shop-dialog shop-dialog--large"
        role="dialog"
        aria-modal="true"
        aria-label="Product editor"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="shop-dialog__header">
          <div>
            <p>Shop item</p>
            <h2>{product ? "Edit product" : "Add product"}</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close">
            <X size={19} />
          </button>
        </header>

        <div className="shop-dialog__body">
          <div className="product-editor-grid">
            <div className="product-editor-main">
              <div className="settings-form-grid">
                <label className="settings-field">
                  <span>Product name *</span>
                  <input value={draft.name} onChange={(e) => setField("name", e.target.value)} />
                  {errors.name && <small className="field-error">{errors.name}</small>}
                </label>

                <label className="settings-field">
                  <span>SKU *</span>
                  <input value={draft.sku} onChange={(e) => setField("sku", e.target.value)} />
                  {errors.sku && <small className="field-error">{errors.sku}</small>}
                </label>

                <label className="settings-field">
                  <span>Category *</span>
                  <select
                    value={draft.categoryId}
                    onChange={(e) => setField("categoryId", e.target.value)}
                  >
                    <option value="">Select category</option>
                    {categories
                      .filter((item) => item.isActive || item.id === draft.categoryId)
                      .map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                  </select>
                  {errors.categoryId && <small className="field-error">{errors.categoryId}</small>}
                </label>

                <label className="settings-field">
                  <span>Barcode</span>
                  <input value={draft.barcode} onChange={(e) => setField("barcode", e.target.value)} />
                </label>

                <label className="settings-field">
                  <span>Selling price</span>
                  <input type="number" min="0" step="0.01" value={draft.sellingPrice} onChange={(e) => setField("sellingPrice", Number(e.target.value))} />
                  {errors.sellingPrice && <small className="field-error">{errors.sellingPrice}</small>}
                </label>

                <label className="settings-field">
                  <span>Purchase cost</span>
                  <input type="number" min="0" step="0.01" value={draft.purchaseCost} onChange={(e) => setField("purchaseCost", Number(e.target.value))} />
                  {errors.purchaseCost && <small className="field-error">{errors.purchaseCost}</small>}
                </label>

                <label className="settings-field">
                  <span>GST / Tax %</span>
                  <input type="number" min="0" max="100" step="0.1" value={draft.taxPercentage} onChange={(e) => setField("taxPercentage", Number(e.target.value))} />
                  {errors.taxPercentage && <small className="field-error">{errors.taxPercentage}</small>}
                </label>

                <label className="settings-field">
                  <span>Unit</span>
                  <select value={draft.unit} onChange={(e) => setField("unit", e.target.value as ProductUnit)}>
                    <option value="piece">Piece</option>
                    <option value="bottle">Bottle</option>
                    <option value="can">Can</option>
                    <option value="packet">Packet</option>
                    <option value="plate">Plate</option>
                    <option value="hour">Hour</option>
                    <option value="day">Day</option>
                  </select>
                </label>

                <label className="settings-field">
                  <span>Current stock</span>
                  <input type="number" min="0" value={draft.stockQuantity} onChange={(e) => setField("stockQuantity", Number(e.target.value))} disabled={!draft.trackInventory} />
                  {errors.stockQuantity && <small className="field-error">{errors.stockQuantity}</small>}
                </label>

                <label className="settings-field">
                  <span>Reserved stock</span>
                  <input type="number" min="0" value={draft.reservedStock} onChange={(e) => setField("reservedStock", Number(e.target.value))} disabled={!draft.trackInventory} />
                  {errors.reservedStock && <small className="field-error">{errors.reservedStock}</small>}
                </label>

                <label className="settings-field">
                  <span>Low-stock threshold</span>
                  <input type="number" min="0" value={draft.lowStockThreshold} onChange={(e) => setField("lowStockThreshold", Number(e.target.value))} disabled={!draft.trackInventory} />
                  {errors.lowStockThreshold && <small className="field-error">{errors.lowStockThreshold}</small>}
                </label>

                <label className="settings-field settings-field--wide">
                  <span>Description</span>
                  <textarea rows={4} value={draft.description} onChange={(e) => setField("description", e.target.value)} />
                </label>
              </div>
            </div>

            <aside className="product-editor-side">
              <ImageUploader
                value={draft.imageDataUrl}
                productName={draft.name}
                onChange={(value) => setField("imageDataUrl", value)}
                onError={onError}
              />

              {[
                ["trackInventory", "Track inventory", "Maintain stock and low-stock alerts."],
                ["isActive", "Active product", "Inactive products remain in reports but cannot be sold."],
                ["availableInWalkInSales", "Walk-in Sales", "Available in the POS / walk-in sales module."],
                ["availableInLiveFloor", "Live Floor", "Can be added to an active gaming session."],
                ["availableInBookings", "Bookings", "Customers can pre-order this item."],
              ].map(([field, title, description]) => (
                <label className="settings-toggle" key={field}>
                  <div>
                    <strong>{title}</strong>
                    <small>{description}</small>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(draft[field as keyof ShopItem])}
                    onChange={(event) =>
                      setField(field as keyof ShopItem, event.target.checked as never)
                    }
                  />
                </label>
              ))}
            </aside>
          </div>
        </div>

        <footer className="shop-dialog__footer">
          <button className="settings-button settings-button--secondary" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="settings-button settings-button--primary" type="button" onClick={submit}>
            <Save size={17} />
            Save product
          </button>
        </footer>
      </section>
    </div>
  );
}

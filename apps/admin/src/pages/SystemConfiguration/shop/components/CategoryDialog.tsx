import { Save, X } from "lucide-react";
import { useEffect, useState } from "react";

import { generateId } from "../services/shopStorage";
import type { ProductCategory } from "../types/shopTypes";
import { validateCategory, type CategoryErrors } from "../utils/productValidation";

interface Props {
  open: boolean;
  category: ProductCategory | null;
  categories: ProductCategory[];
  onClose: () => void;
  onSave: (category: ProductCategory) => void;
}

function createBlankCategory(): ProductCategory {
  const now = new Date().toISOString();
  return {
    id: generateId("cat"),
    name: "",
    description: "",
    isActive: true,
    createdAt: now,
    updatedAt: now,
  };
}

export default function CategoryDialog({
  open,
  category,
  categories,
  onClose,
  onSave,
}: Props) {
  const [draft, setDraft] = useState<ProductCategory>(createBlankCategory);
  const [errors, setErrors] = useState<CategoryErrors>({});

  useEffect(() => {
    if (!open) return;
    setDraft(category ? { ...category } : createBlankCategory());
    setErrors({});
  }, [category, open]);

  if (!open) return null;

  const submit = () => {
    const nextErrors = validateCategory(draft, categories);
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    const now = new Date().toISOString();
    onSave({
      ...draft,
      name: draft.name.trim(),
      description: draft.description.trim(),
      updatedAt: now,
    });
    onClose();
  };

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="shop-dialog shop-dialog--small"
        role="dialog"
        aria-modal="true"
        aria-label="Category editor"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="shop-dialog__header">
          <div>
            <p>Product catalogue</p>
            <h2>{category ? "Edit category" : "Add category"}</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close">
            <X size={19} />
          </button>
        </header>

        <div className="shop-dialog__body">
          <label className="settings-field">
            <span>Category name *</span>
            <input
              autoFocus
              value={draft.name}
              onChange={(event) => {
                setDraft((current) => ({ ...current, name: event.target.value }));
                setErrors((current) => ({ ...current, name: undefined }));
              }}
            />
            {errors.name && <small className="field-error">{errors.name}</small>}
          </label>

          <label className="settings-field">
            <span>Description</span>
            <textarea
              rows={4}
              value={draft.description}
              onChange={(event) =>
                setDraft((current) => ({ ...current, description: event.target.value }))
              }
            />
          </label>

          <label className="settings-toggle">
            <div>
              <strong>Active category</strong>
              <small>Inactive categories cannot be selected for new products.</small>
            </div>
            <input
              type="checkbox"
              checked={draft.isActive}
              onChange={(event) =>
                setDraft((current) => ({ ...current, isActive: event.target.checked }))
              }
            />
          </label>
        </div>

        <footer className="shop-dialog__footer">
          <button className="settings-button settings-button--secondary" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="settings-button settings-button--primary" type="button" onClick={submit}>
            <Save size={17} />
            Save category
          </button>
        </footer>
      </section>
    </div>
  );
}

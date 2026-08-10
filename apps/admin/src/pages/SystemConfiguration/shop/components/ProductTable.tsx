import {
  Copy,
  Edit3,
  MoreHorizontal,
  PackageX,
  Trash2,
} from "lucide-react";

import type { ProductCategory, ShopItem } from "../types/shopTypes";

interface Props {
  products: ShopItem[];
  categories: ProductCategory[];
  currencySymbol: string;
  onEdit: (product: ShopItem) => void;
  onDelete: (product: ShopItem) => void;
  onDuplicate: (product: ShopItem) => void;
}

function stockStatus(product: ShopItem) {
  if (!product.trackInventory) return { label: "Not tracked", className: "neutral" };
  const available = Math.max(product.stockQuantity - product.reservedStock, 0);
  if (available === 0) return { label: "Out of stock", className: "danger" };
  if (available <= product.lowStockThreshold) {
    return { label: "Low stock", className: "warning" };
  }
  return { label: "In stock", className: "success" };
}

export default function ProductTable({
  products,
  categories,
  currencySymbol,
  onEdit,
  onDelete,
  onDuplicate,
}: Props) {
  const categoryName = (id: string) =>
    categories.find((item) => item.id === id)?.name ?? "Uncategorized";

  if (!products.length) {
    return (
      <div className="empty-state">
        <PackageX size={34} />
        <h3>No products found</h3>
        <p>Change your filters or add a new shop item.</p>
      </div>
    );
  }

  return (
    <div className="product-table-wrap">
      <table className="product-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Category</th>
            <th>Price</th>
            <th>Available stock</th>
            <th>Status</th>
            <th>Channels</th>
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {products.map((product) => {
            const available = Math.max(product.stockQuantity - product.reservedStock, 0);
            const status = stockStatus(product);

            return (
              <tr key={product.id}>
                <td>
                  <div className="product-cell">
                    <div className="product-thumb">
                      {product.imageDataUrl ? (
                        <img src={product.imageDataUrl} alt="" />
                      ) : (
                        product.name.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div>
                      <strong>{product.name}</strong>
                      <span>{product.sku}</span>
                    </div>
                  </div>
                </td>
                <td>{categoryName(product.categoryId)}</td>
                <td>
                  <strong>{currencySymbol}{product.sellingPrice.toFixed(2)}</strong>
                  <span className="table-subtext">Cost: {currencySymbol}{product.purchaseCost.toFixed(2)}</span>
                </td>
                <td>
                  {product.trackInventory ? (
                    <>
                      <strong>{available}</strong>
                      <span className="table-subtext">Reserved: {product.reservedStock}</span>
                    </>
                  ) : (
                    "—"
                  )}
                </td>
                <td>
                  <span className={`status-pill status-pill--${status.className}`}>{status.label}</span>
                  {!product.isActive && (
                    <span className="status-pill status-pill--neutral">Inactive</span>
                  )}
                </td>
                <td>
                  <div className="channel-tags">
                    {product.availableInWalkInSales && <span>Walk-in</span>}
                    {product.availableInLiveFloor && <span>Live Floor</span>}
                    {product.availableInBookings && <span>Bookings</span>}
                  </div>
                </td>
                <td>
                  <details className="row-menu">
                    <summary aria-label={`Actions for ${product.name}`}>
                      <MoreHorizontal size={18} />
                    </summary>
                    <div className="row-menu__panel">
                      <button type="button" onClick={() => onEdit(product)}>
                        <Edit3 size={16} /> Edit
                      </button>
                      <button type="button" onClick={() => onDuplicate(product)}>
                        <Copy size={16} /> Duplicate
                      </button>
                      <button type="button" className="danger-text" onClick={() => onDelete(product)}>
                        <Trash2 size={16} /> Delete
                      </button>
                    </div>
                  </details>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

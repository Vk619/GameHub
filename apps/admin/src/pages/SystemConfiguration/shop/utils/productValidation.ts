import type { ProductCategory, ShopItem } from "../types/shopTypes";

export type ProductErrors = Partial<Record<keyof ShopItem, string>>;
export type CategoryErrors = Partial<Record<keyof ProductCategory, string>>;

export function validateCategory(
  category: ProductCategory,
  categories: ProductCategory[],
): CategoryErrors {
  const errors: CategoryErrors = {};
  const name = category.name.trim();

  if (!name) {
    errors.name = "Category name is required.";
  } else if (
    categories.some(
      (item) =>
        item.id !== category.id &&
        item.name.trim().toLowerCase() === name.toLowerCase(),
    )
  ) {
    errors.name = "A category with this name already exists.";
  }

  return errors;
}

export function validateProduct(
  product: ShopItem,
  products: ShopItem[],
): ProductErrors {
  const errors: ProductErrors = {};

  if (!product.name.trim()) errors.name = "Product name is required.";
  if (!product.sku.trim()) {
    errors.sku = "SKU is required.";
  } else if (
    products.some(
      (item) =>
        item.id !== product.id &&
        item.sku.trim().toLowerCase() === product.sku.trim().toLowerCase(),
    )
  ) {
    errors.sku = "This SKU is already in use.";
  }

  if (!product.categoryId) errors.categoryId = "Select a category.";
  if (product.sellingPrice < 0) errors.sellingPrice = "Selling price cannot be negative.";
  if (product.purchaseCost < 0) errors.purchaseCost = "Purchase cost cannot be negative.";
  if (product.taxPercentage < 0 || product.taxPercentage > 100) {
    errors.taxPercentage = "Tax must be between 0 and 100.";
  }
  if (product.stockQuantity < 0) errors.stockQuantity = "Stock cannot be negative.";
  if (product.reservedStock < 0) errors.reservedStock = "Reserved stock cannot be negative.";
  if (product.reservedStock > product.stockQuantity) {
    errors.reservedStock = "Reserved stock cannot exceed current stock.";
  }
  if (product.lowStockThreshold < 0) {
    errors.lowStockThreshold = "Threshold cannot be negative.";
  }

  return errors;
}

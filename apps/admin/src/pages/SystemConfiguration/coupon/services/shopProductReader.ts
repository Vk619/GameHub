import type {
  ProductCategoryOption,
  ShopProductOption,
} from "../types/couponTypes";

const SHOP_STORAGE_KEY = "zamz-shop-items-v1";
type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null;
}

function findArray(value: unknown, keys: string[]): unknown[] {
  if (Array.isArray(value)) return value;
  if (!isRecord(value)) return [];

  for (const key of keys) {
    if (Array.isArray(value[key])) return value[key] as unknown[];
  }

  for (const nested of Object.values(value)) {
    const result = findArray(nested, keys);
    if (result.length) return result;
  }

  return [];
}

function readText(record: UnknownRecord, keys: string[]) {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
}

function readNumber(record: UnknownRecord, keys: string[]) {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string" && Number.isFinite(Number(value))) {
      return Number(value);
    }
  }
  return 0;
}

export function loadShopProductOptions(): ShopProductOption[] {
  try {
    const raw = localStorage.getItem(SHOP_STORAGE_KEY);
    if (!raw) return [];

    return findArray(JSON.parse(raw), [
      "products",
      "items",
      "shopItems",
      "inventoryItems",
    ])
      .filter(isRecord)
      .map((record, index) => {
        const categoryId =
          readText(record, ["categoryId", "category_id"]) ||
          readText(record, ["category", "categoryName"]) ||
          "uncategorized";

        return {
          id: readText(record, ["id", "productId", "uuid"]) || `product-${index}`,
          name:
            readText(record, ["name", "productName", "title"]) ||
            `Product ${index + 1}`,
          sku: readText(record, ["sku", "code", "productCode"]),
          categoryId,
          categoryName:
            readText(record, ["categoryName", "category"]) || categoryId,
          isActive:
            typeof record.isActive === "boolean"
              ? record.isActive
              : typeof record.active === "boolean"
                ? record.active
                : true,
          sellingPrice: readNumber(record, [
            "sellingPrice",
            "salePrice",
            "price",
            "unitPrice",
          ]),
        };
      })
      .filter((product) => product.isActive);
  } catch {
    return [];
  }
}

export function loadProductCategoryOptions(): ProductCategoryOption[] {
  const products = loadShopProductOptions();
  const categoryMap = new Map<string, string>();

  products.forEach((product) => {
    categoryMap.set(product.categoryId, product.categoryName);
  });

  return [...categoryMap.entries()].map(([id, name]) => ({ id, name }));
}

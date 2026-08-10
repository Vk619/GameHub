import type { ProductCategory, ShopItem, ShopState } from "../types/shopTypes";

export const SHOP_STORAGE_KEY = "zamz-shop-items-v1";

const now = new Date().toISOString();

const seedCategories: ProductCategory[] = [
  { id: "cat-drinks", name: "Drinks", description: "Cold drinks, water and energy drinks", isActive: true, createdAt: now, updatedAt: now },
  { id: "cat-snacks", name: "Snacks", description: "Packaged snacks and quick bites", isActive: true, createdAt: now, updatedAt: now },
  { id: "cat-food", name: "Food", description: "Prepared food and meals", isActive: true, createdAt: now, updatedAt: now },
  { id: "cat-accessories", name: "Gaming Accessories", description: "Gaming accessories and peripherals", isActive: true, createdAt: now, updatedAt: now },
  { id: "cat-rental", name: "Rental", description: "Items rented for temporary use", isActive: true, createdAt: now, updatedAt: now },
];

const seedProducts: ShopItem[] = [
  {
    id: "prd-coke-250",
    name: "Coca-Cola 250 ml",
    sku: "DRK-COKE-250",
    barcode: "",
    categoryId: "cat-drinks",
    description: "Chilled soft drink",
    sellingPrice: 40,
    purchaseCost: 28,
    taxPercentage: 18,
    stockQuantity: 24,
    reservedStock: 2,
    lowStockThreshold: 8,
    unit: "bottle",
    imageDataUrl: "",
    isActive: true,
    trackInventory: true,
    availableInWalkInSales: true,
    availableInLiveFloor: true,
    availableInBookings: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "prd-chips",
    name: "Potato Chips",
    sku: "SNK-CHIPS-001",
    barcode: "",
    categoryId: "cat-snacks",
    description: "Single-serve packet",
    sellingPrice: 30,
    purchaseCost: 20,
    taxPercentage: 12,
    stockQuantity: 7,
    reservedStock: 1,
    lowStockThreshold: 8,
    unit: "packet",
    imageDataUrl: "",
    isActive: true,
    trackInventory: true,
    availableInWalkInSales: true,
    availableInLiveFloor: true,
    availableInBookings: false,
    createdAt: now,
    updatedAt: now,
  },
];

export function createDefaultShopState(): ShopState {
  return {
    categories: seedCategories,
    products: seedProducts,
    updatedAt: new Date().toISOString(),
  };
}

export function loadShopState(): ShopState {
  try {
    const raw = localStorage.getItem(SHOP_STORAGE_KEY);
    if (!raw) return createDefaultShopState();

    const parsed = JSON.parse(raw) as Partial<ShopState>;
    return {
      categories: Array.isArray(parsed.categories) ? parsed.categories : seedCategories,
      products: Array.isArray(parsed.products) ? parsed.products : seedProducts,
      updatedAt: parsed.updatedAt ?? new Date().toISOString(),
    };
  } catch {
    return createDefaultShopState();
  }
}

export function saveShopState(state: ShopState) {
  localStorage.setItem(SHOP_STORAGE_KEY, JSON.stringify(state));
}

export function generateId(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

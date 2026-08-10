export type ProductUnit = "piece" | "bottle" | "can" | "packet" | "plate" | "hour" | "day";

export interface ProductCategory {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ShopItem {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  categoryId: string;
  description: string;
  sellingPrice: number;
  purchaseCost: number;
  taxPercentage: number;
  stockQuantity: number;
  reservedStock: number;
  lowStockThreshold: number;
  unit: ProductUnit;
  imageDataUrl: string;
  isActive: boolean;
  trackInventory: boolean;
  availableInWalkInSales: boolean;
  availableInLiveFloor: boolean;
  availableInBookings: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ShopState {
  categories: ProductCategory[];
  products: ShopItem[];
  updatedAt: string;
}

export type ProductStatusFilter = "all" | "active" | "inactive" | "low-stock" | "out-of-stock";

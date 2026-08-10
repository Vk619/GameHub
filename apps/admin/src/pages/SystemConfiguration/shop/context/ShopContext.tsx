import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

import {
  createDefaultShopState,
  loadShopState,
  saveShopState,
} from "../services/shopStorage";
import type { ProductCategory, ShopItem, ShopState } from "../types/shopTypes";

interface ShopContextValue {
  state: ShopState;
  upsertCategory: (category: ProductCategory) => void;
  deleteCategory: (categoryId: string) => { ok: boolean; message?: string };
  upsertProduct: (product: ShopItem) => void;
  deleteProduct: (productId: string) => void;
  duplicateProduct: (productId: string) => void;
  resetShop: () => void;
}

const ShopContext = createContext<ShopContextValue | undefined>(undefined);

export function ShopProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ShopState>(loadShopState);

  const persist = useCallback((next: ShopState) => {
    saveShopState(next);
    setState(next);
  }, []);

  const upsertCategory = useCallback(
    (category: ProductCategory) => {
      const exists = state.categories.some((item) => item.id === category.id);
      persist({
        ...state,
        categories: exists
          ? state.categories.map((item) => (item.id === category.id ? category : item))
          : [category, ...state.categories],
        updatedAt: new Date().toISOString(),
      });
    },
    [persist, state],
  );

  const deleteCategory = useCallback(
    (categoryId: string) => {
      const hasProducts = state.products.some((product) => product.categoryId === categoryId);
      if (hasProducts) {
        return {
          ok: false,
          message: "Move or delete products in this category before deleting it.",
        };
      }

      persist({
        ...state,
        categories: state.categories.filter((item) => item.id !== categoryId),
        updatedAt: new Date().toISOString(),
      });

      return { ok: true };
    },
    [persist, state],
  );

  const upsertProduct = useCallback(
    (product: ShopItem) => {
      const exists = state.products.some((item) => item.id === product.id);
      persist({
        ...state,
        products: exists
          ? state.products.map((item) => (item.id === product.id ? product : item))
          : [product, ...state.products],
        updatedAt: new Date().toISOString(),
      });
    },
    [persist, state],
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      persist({
        ...state,
        products: state.products.filter((item) => item.id !== productId),
        updatedAt: new Date().toISOString(),
      });
    },
    [persist, state],
  );

  const duplicateProduct = useCallback(
    (productId: string) => {
      const source = state.products.find((item) => item.id === productId);
      if (!source) return;

      const timestamp = Date.now();
      const copy: ShopItem = {
        ...source,
        id: `prd-${timestamp}`,
        name: `${source.name} Copy`,
        sku: `${source.sku}-COPY-${String(timestamp).slice(-4)}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      persist({
        ...state,
        products: [copy, ...state.products],
        updatedAt: new Date().toISOString(),
      });
    },
    [persist, state],
  );

  const resetShop = useCallback(() => {
    persist(createDefaultShopState());
  }, [persist]);

  const value = useMemo(
    () => ({
      state,
      upsertCategory,
      deleteCategory,
      upsertProduct,
      deleteProduct,
      duplicateProduct,
      resetShop,
    }),
    [
      state,
      upsertCategory,
      deleteCategory,
      upsertProduct,
      deleteProduct,
      duplicateProduct,
      resetShop,
    ],
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) throw new Error("useShop must be used inside ShopProvider.");
  return context;
}

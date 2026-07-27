import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type {
  ShopProduct,
  ShopProductCategory,
} from "../types/ShopProduct";

import {
  shopProducts as initialShopProducts,
} from "../data/shopProducts";

interface AddShopProductInput {
  name: string;
  category: ShopProductCategory;
  price: number;
  imageUrl: string;
  available: boolean;
  active: boolean;
}

interface ShopContextType {
  products: ShopProduct[];

  activeProducts: ShopProduct[];

  addProduct: (
    input: AddShopProductInput,
  ) => ShopProduct;

  updateProduct: (
    productId: number,
    updates: Partial<
      Omit<ShopProduct, "id">
    >,
  ) => void;

  setProductAvailability: (
    productId: number,
    available: boolean,
  ) => void;

  disableProduct: (
    productId: number,
  ) => void;

  enableProduct: (
    productId: number,
  ) => void;

  getProductById: (
    productId: number,
  ) => ShopProduct | undefined;
}

const STORAGE_KEY =
  "zamz-shop-products";

const ShopContext =
  createContext<
    ShopContextType | undefined
  >(undefined);

interface ShopProviderProps {
  children: ReactNode;
}

function loadProducts(): ShopProduct[] {
  try {
    const saved =
      localStorage.getItem(
        STORAGE_KEY,
      );

    if (!saved) {
      return initialShopProducts;
    }

    const parsed =
      JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return initialShopProducts;
    }

    return parsed;
  } catch (error) {
    console.error(
      "Failed to load shop products:",
      error,
    );

    return initialShopProducts;
  }
}

export function ShopProvider({
  children,
}: ShopProviderProps) {
  const [
    products,
    setProducts,
  ] = useState<ShopProduct[]>(
    loadProducts,
  );

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(products),
    );
  }, [products]);

  const activeProducts =
    useMemo(() => {
      return products.filter(
        (product) =>
          product.active,
      );
    }, [products]);

  function addProduct(
    input: AddShopProductInput,
  ): ShopProduct {
    const newProduct:
      ShopProduct = {
        id: Date.now(),

        ...input,
      };

    setProducts(
      (currentProducts) => [
        ...currentProducts,
        newProduct,
      ],
    );

    return newProduct;
  }

  function updateProduct(
    productId: number,
    updates: Partial<
      Omit<ShopProduct, "id">
    >,
  ) {
    setProducts(
      (currentProducts) =>
        currentProducts.map(
          (product) =>
            product.id ===
            productId
              ? {
                  ...product,
                  ...updates,
                }
              : product,
        ),
    );
  }

  function setProductAvailability(
    productId: number,
    available: boolean,
  ) {
    setProducts(
      (currentProducts) =>
        currentProducts.map(
          (product) =>
            product.id ===
            productId
              ? {
                  ...product,
                  available,
                }
              : product,
        ),
    );
  }

  function disableProduct(
    productId: number,
  ) {
    setProducts(
      (currentProducts) =>
        currentProducts.map(
          (product) =>
            product.id ===
            productId
              ? {
                  ...product,
                  active: false,
                }
              : product,
        ),
    );
  }

  function enableProduct(
    productId: number,
  ) {
    setProducts(
      (currentProducts) =>
        currentProducts.map(
          (product) =>
            product.id ===
            productId
              ? {
                  ...product,
                  active: true,
                }
              : product,
        ),
    );
  }

  function getProductById(
    productId: number,
  ) {
    return products.find(
      (product) =>
        product.id ===
        productId,
    );
  }

  const value =
    useMemo(
      () => ({
        products,
        activeProducts,
        addProduct,
        updateProduct,
        setProductAvailability,
        disableProduct,
        enableProduct,
        getProductById,
      }),
      [
        products,
        activeProducts,
      ],
    );

  return (
    <ShopContext.Provider
      value={value}
    >
      {children}
    </ShopContext.Provider>
  );
}

export function useShopContext():
  ShopContextType {
  const context =
    useContext(
      ShopContext,
    );

  if (!context) {
    throw new Error(
      "useShopContext must be used inside ShopProvider",
    );
  }

  return context;
}
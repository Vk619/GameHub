import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type {
  PaymentMethod,
  PaymentStatus,
  WalkInSale,
} from "../types/WalkInSale";

import type {
  ShopOrderItem,
} from "../types/ShopOrder";

import {
  useCouponContext,
} from "./CouponContext";

/* =====================================
   INPUT TYPES
===================================== */

interface CreateWalkInSaleInput {
  customerName?: string;

  items: ShopOrderItem[];

  couponCode?: string;

  paymentMethod: PaymentMethod;

  paymentStatus: PaymentStatus;
}

interface CreateWalkInSaleResult {
  success: boolean;

  message?: string;

  sale?: WalkInSale;
}

/* =====================================
   CONTEXT TYPE
===================================== */

interface WalkInSaleContextType {
  sales: WalkInSale[];

  createWalkInSale: (
    input: CreateWalkInSaleInput,
  ) => CreateWalkInSaleResult;

  getSaleById: (
    saleId: number,
  ) => WalkInSale | undefined;

  getSaleByBillNumber: (
    billNumber: string,
  ) => WalkInSale | undefined;

  updatePaymentStatus: (
    saleId: number,
    paymentStatus: PaymentStatus,
  ) => {
    success: boolean;
    message?: string;
  };

  updatePaymentMethod: (
    saleId: number,
    paymentMethod: PaymentMethod,
  ) => {
    success: boolean;
    message?: string;
  };
}

/* =====================================
   STORAGE
===================================== */

const STORAGE_KEY =
  "zamz-walk-in-sales";

/* =====================================
   CONTEXT
===================================== */

const WalkInSaleContext =
  createContext<
    WalkInSaleContextType | undefined
  >(undefined);

interface WalkInSaleProviderProps {
  children: ReactNode;
}

/* =====================================
   HELPERS
===================================== */

function loadWalkInSales():
  WalkInSale[] {
  try {
    const saved =
      localStorage.getItem(
        STORAGE_KEY,
      );

    if (!saved) {
      return [];
    }

    const parsed =
      JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.map(
      (sale) => ({
        ...sale,

        createdAt:
          new Date(
            sale.createdAt,
          ),
      }),
    );
  } catch (error) {
    console.error(
      "Failed to load walk-in sales:",
      error,
    );

    return [];
  }
}

function createBillNumber(): string {
  const now =
    new Date();

  const year =
    now.getFullYear();

  const month =
    String(
      now.getMonth() + 1,
    ).padStart(2, "0");

  const day =
    String(
      now.getDate(),
    ).padStart(2, "0");

  const hours =
    String(
      now.getHours(),
    ).padStart(2, "0");

  const minutes =
    String(
      now.getMinutes(),
    ).padStart(2, "0");

  const seconds =
    String(
      now.getSeconds(),
    ).padStart(2, "0");

  const milliseconds =
    String(
      now.getMilliseconds(),
    ).padStart(3, "0");

  return (
    `WALK-${year}${month}${day}-` +
    `${hours}${minutes}${seconds}${milliseconds}`
  );
}

function normalizeItems(
  items: ShopOrderItem[],
): ShopOrderItem[] {
  return items
    .filter(
      (item) =>
        item.quantity > 0 &&
        item.unitPrice >= 0,
    )
    .map(
      (item) => {
        const safeQuantity =
          Math.max(
            1,
            Math.floor(
              item.quantity,
            ),
          );

        const safeUnitPrice =
          Math.max(
            0,
            item.unitPrice,
          );

        return {
          ...item,

          quantity:
            safeQuantity,

          unitPrice:
            safeUnitPrice,

          totalPrice:
            safeUnitPrice *
            safeQuantity,
        };
      },
    );
}

/* =====================================
   PROVIDER
===================================== */

export function WalkInSaleProvider({
  children,
}: WalkInSaleProviderProps) {
  const {
    validateCoupon,
    markCouponUsed,
  } = useCouponContext();

  const [
    sales,
    setSales,
  ] = useState<WalkInSale[]>(
    loadWalkInSales,
  );

  /*
    Save every walk-in transaction
    whenever the sales list changes.
  */
  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(
        sales,
      ),
    );
  }, [sales]);

  /* =====================================
     CREATE WALK-IN SALE
  ===================================== */

  function createWalkInSale(
    input: CreateWalkInSaleInput,
  ): CreateWalkInSaleResult {
    const normalizedItems =
      normalizeItems(
        input.items,
      );

    if (
      normalizedItems.length ===
      0
    ) {
      return {
        success: false,

        message:
          "Please add at least one product.",
      };
    }

    const subtotal =
      normalizedItems.reduce(
        (
          total,
          item,
        ) =>
          total +
          item.totalPrice,
        0,
      );

    if (
      subtotal <= 0
    ) {
      return {
        success: false,

        message:
          "The sale total must be greater than ₹0.",
      };
    }

    let couponId:
      number | undefined;

    let couponCode:
      string | undefined;

    let discountAmount = 0;

    let totalAmount =
      subtotal;

    const normalizedCouponCode =
      input.couponCode
        ?.trim()
        .toUpperCase();

    /*
      Coupon validation is optional.

      When no coupon has been entered,
      the normal subtotal becomes the
      final amount.
    */
    if (
      normalizedCouponCode
    ) {
      const couponResult =
        validateCoupon(
          normalizedCouponCode,
          subtotal,
        );

      if (
        !couponResult.success ||
        !couponResult.coupon
      ) {
        return {
          success: false,

          message:
            couponResult.message ??
            "The coupon could not be applied.",
        };
      }

      couponId =
        couponResult.coupon.id;

      couponCode =
        couponResult.coupon.code;

      discountAmount =
        couponResult.discountAmount;

      totalAmount =
        couponResult.finalAmount;
    }

    const customerName =
      input.customerName
        ?.trim();

    const createdAt =
      new Date();

    const newSale:
      WalkInSale = {
        id:
          Date.now(),

        billNumber:
          createBillNumber(),

        customerName:
          customerName ||
          undefined,

        items:
          normalizedItems,

        subtotal,

        couponId,

        couponCode,

        discountAmount,

        totalAmount,

        paymentMethod:
          input.paymentMethod,

        paymentStatus:
          input.paymentStatus,

        createdAt,
      };

    setSales(
      (currentSales) => [
        ...currentSales,
        newSale,
      ],
    );

    /*
      Coupon usage is increased only
      after the sale has been created
      successfully.
    */
    if (
      couponId !==
      undefined
    ) {
      markCouponUsed(
        couponId,
      );
    }

    return {
      success: true,

      sale:
        newSale,
    };
  }

  /* =====================================
     GET SALE BY ID
  ===================================== */

  function getSaleById(
    saleId: number,
  ) {
    return sales.find(
      (sale) =>
        sale.id ===
        saleId,
    );
  }

  /* =====================================
     GET SALE BY BILL NUMBER
  ===================================== */

  function getSaleByBillNumber(
    billNumber: string,
  ) {
    const normalizedBillNumber =
      billNumber
        .trim()
        .toUpperCase();

    return sales.find(
      (sale) =>
        sale.billNumber
          .toUpperCase() ===
        normalizedBillNumber,
    );
  }

  /* =====================================
     UPDATE PAYMENT STATUS
  ===================================== */

  function updatePaymentStatus(
    saleId: number,
    paymentStatus: PaymentStatus,
  ) {
    const existingSale =
      getSaleById(
        saleId,
      );

    if (!existingSale) {
      return {
        success: false,

        message:
          "Walk-in sale could not be found.",
      };
    }

    setSales(
      (currentSales) =>
        currentSales.map(
          (sale) =>
            sale.id ===
            saleId
              ? {
                  ...sale,

                  paymentStatus,
                }
              : sale,
        ),
    );

    return {
      success: true,
    };
  }

  /* =====================================
     UPDATE PAYMENT METHOD
  ===================================== */

  function updatePaymentMethod(
    saleId: number,
    paymentMethod: PaymentMethod,
  ) {
    const existingSale =
      getSaleById(
        saleId,
      );

    if (!existingSale) {
      return {
        success: false,

        message:
          "Walk-in sale could not be found.",
      };
    }

    setSales(
      (currentSales) =>
        currentSales.map(
          (sale) =>
            sale.id ===
            saleId
              ? {
                  ...sale,

                  paymentMethod,
                }
              : sale,
        ),
    );

    return {
      success: true,
    };
  }

  /* =====================================
     CONTEXT VALUE
  ===================================== */

  const value =
    useMemo(
      () => ({
        sales,

        createWalkInSale,

        getSaleById,

        getSaleByBillNumber,

        updatePaymentStatus,

        updatePaymentMethod,
      }),
      [sales],
    );

  return (
    <WalkInSaleContext.Provider
      value={value}
    >
      {children}
    </WalkInSaleContext.Provider>
  );
}

/* =====================================
   HOOK
===================================== */

export function useWalkInSaleContext():
  WalkInSaleContextType {
  const context =
    useContext(
      WalkInSaleContext,
    );

  if (!context) {
    throw new Error(
      "useWalkInSaleContext must be used inside WalkInSaleProvider",
    );
  }

  return context;
}
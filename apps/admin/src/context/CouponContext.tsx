import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type {
  Coupon,
  CouponType,
} from "../types/Coupon";

import {
  coupons as initialCoupons,
} from "../data/coupons";

interface AddCouponInput {
  code: string;
  name: string;
  type: CouponType;
  value: number;
  minimumAmount: number;
  maximumDiscount?: number;
  validFrom: string;
  validUntil: string;
  usageLimit?: number;
  active: boolean;
}

interface CouponValidationResult {
  success: boolean;

  message?: string;

  coupon?: Coupon;

  discountAmount: number;

  finalAmount: number;
}

interface CouponContextType {
  coupons: Coupon[];

  activeCoupons: Coupon[];

  validateCoupon: (
    couponCode: string,
    subtotal: number,
  ) => CouponValidationResult;

  markCouponUsed: (
    couponId: number,
  ) => void;

  addCoupon: (
    input: AddCouponInput,
  ) => Coupon;

  updateCoupon: (
    couponId: number,
    updates: Partial<
      Omit<Coupon, "id">
    >,
  ) => void;

  disableCoupon: (
    couponId: number,
  ) => void;

  enableCoupon: (
    couponId: number,
  ) => void;

  getCouponByCode: (
    code: string,
  ) => Coupon | undefined;
}

const STORAGE_KEY =
  "zamz-coupons";

const CouponContext =
  createContext<
    CouponContextType | undefined
  >(undefined);

interface CouponProviderProps {
  children: ReactNode;
}

function loadCoupons(): Coupon[] {
  try {
    const saved =
      localStorage.getItem(
        STORAGE_KEY,
      );

    if (!saved) {
      return initialCoupons;
    }

    const parsed =
      JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return initialCoupons;
    }

    return parsed;
  } catch (error) {
    console.error(
      "Failed to load coupons:",
      error,
    );

    return initialCoupons;
  }
}

function getLocalDateString(
  date: Date,
): string {
  const year =
    date.getFullYear();

  const month =
    String(
      date.getMonth() + 1,
    ).padStart(2, "0");

  const day =
    String(
      date.getDate(),
    ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function CouponProvider({
  children,
}: CouponProviderProps) {
  const [
    coupons,
    setCoupons,
  ] = useState<Coupon[]>(
    loadCoupons,
  );

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(
        coupons,
      ),
    );
  }, [coupons]);

  const activeCoupons =
    useMemo(() => {
      return coupons.filter(
        (coupon) =>
          coupon.active,
      );
    }, [coupons]);

  function getCouponByCode(
    code: string,
  ) {
    const normalizedCode =
      code
        .trim()
        .toUpperCase();

    return coupons.find(
      (coupon) =>
        coupon.code.toUpperCase() ===
        normalizedCode,
    );
  }

  function validateCoupon(
    couponCode: string,
    subtotal: number,
  ): CouponValidationResult {
    if (
      subtotal <= 0
    ) {
      return {
        success: false,

        message:
          "The bill total must be greater than ₹0 before applying a coupon.",

        discountAmount: 0,

        finalAmount:
          Math.max(
            0,
            subtotal,
          ),
      };
    }

    const coupon =
      getCouponByCode(
        couponCode,
      );

    if (!coupon) {
      return {
        success: false,

        message:
          "Coupon code not found.",

        discountAmount: 0,

        finalAmount:
          subtotal,
      };
    }

    if (
      !coupon.active
    ) {
      return {
        success: false,

        message:
          "This coupon is currently inactive.",

        discountAmount: 0,

        finalAmount:
          subtotal,
      };
    }

    const today =
      getLocalDateString(
        new Date(),
      );

    if (
      today <
      coupon.validFrom
    ) {
      return {
        success: false,

        message:
          "This coupon is not valid yet.",

        discountAmount: 0,

        finalAmount:
          subtotal,
      };
    }

    if (
      today >
      coupon.validUntil
    ) {
      return {
        success: false,

        message:
          "This coupon has expired.",

        discountAmount: 0,

        finalAmount:
          subtotal,
      };
    }

    if (
      coupon.usageLimit !==
        undefined &&
      coupon.usedCount >=
        coupon.usageLimit
    ) {
      return {
        success: false,

        message:
          "This coupon has reached its usage limit.",

        discountAmount: 0,

        finalAmount:
          subtotal,
      };
    }

    if (
      subtotal <
      coupon.minimumAmount
    ) {
      return {
        success: false,

        message:
          `Minimum bill amount for ${coupon.code} is ₹${coupon.minimumAmount}.`,

        discountAmount: 0,

        finalAmount:
          subtotal,
      };
    }

    let discountAmount = 0;

    if (
      coupon.type ===
      "Percentage"
    ) {
      discountAmount =
        subtotal *
        (coupon.value / 100);
    }

    if (
      coupon.type ===
      "FixedAmount"
    ) {
      discountAmount =
        coupon.value;
    }

    if (
      coupon.maximumDiscount !==
      undefined
    ) {
      discountAmount =
        Math.min(
          discountAmount,
          coupon.maximumDiscount,
        );
    }

    discountAmount =
      Math.min(
        discountAmount,
        subtotal,
      );

    /*
      For a café billing system,
      whole rupee amounts are easier
      to display and collect in cash.
    */
    discountAmount =
      Math.round(
        discountAmount,
      );

    const finalAmount =
      Math.max(
        0,
        subtotal -
          discountAmount,
      );

    return {
      success: true,

      coupon,

      discountAmount,

      finalAmount,
    };
  }

  function markCouponUsed(
    couponId: number,
  ) {
    setCoupons(
      (currentCoupons) =>
        currentCoupons.map(
          (coupon) =>
            coupon.id ===
            couponId
              ? {
                  ...coupon,

                  usedCount:
                    coupon.usedCount +
                    1,
                }
              : coupon,
        ),
    );
  }

  function addCoupon(
    input: AddCouponInput,
  ): Coupon {
    const normalizedCode =
      input.code
        .trim()
        .toUpperCase();

    const newCoupon:
      Coupon = {
        id: Date.now(),

        ...input,

        code:
          normalizedCode,

        usedCount: 0,
      };

    setCoupons(
      (currentCoupons) => [
        ...currentCoupons,
        newCoupon,
      ],
    );

    return newCoupon;
  }

  function updateCoupon(
    couponId: number,
    updates: Partial<
      Omit<Coupon, "id">
    >,
  ) {
    setCoupons(
      (currentCoupons) =>
        currentCoupons.map(
          (coupon) => {
            if (
              coupon.id !==
              couponId
            ) {
              return coupon;
            }

            const nextUpdates = {
              ...updates,
            };

            if (
              nextUpdates.code
            ) {
              nextUpdates.code =
                nextUpdates.code
                  .trim()
                  .toUpperCase();
            }

            return {
              ...coupon,
              ...nextUpdates,
            };
          },
        ),
    );
  }

  function disableCoupon(
    couponId: number,
  ) {
    setCoupons(
      (currentCoupons) =>
        currentCoupons.map(
          (coupon) =>
            coupon.id ===
            couponId
              ? {
                  ...coupon,
                  active: false,
                }
              : coupon,
        ),
    );
  }

  function enableCoupon(
    couponId: number,
  ) {
    setCoupons(
      (currentCoupons) =>
        currentCoupons.map(
          (coupon) =>
            coupon.id ===
            couponId
              ? {
                  ...coupon,
                  active: true,
                }
              : coupon,
        ),
    );
  }

  const value =
    useMemo(
      () => ({
        coupons,

        activeCoupons,

        validateCoupon,

        markCouponUsed,

        addCoupon,

        updateCoupon,

        disableCoupon,

        enableCoupon,

        getCouponByCode,
      }),
      [
        coupons,
        activeCoupons,
      ],
    );

  return (
    <CouponContext.Provider
      value={value}
    >
      {children}
    </CouponContext.Provider>
  );
}

export function useCouponContext():
  CouponContextType {
  const context =
    useContext(
      CouponContext,
    );

  if (!context) {
    throw new Error(
      "useCouponContext must be used inside CouponProvider",
    );
  }

  return context;
}
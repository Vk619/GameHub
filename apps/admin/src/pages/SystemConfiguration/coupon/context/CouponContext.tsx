import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

import {
  createDefaultCouponState,
  loadCouponState,
  saveCouponState,
} from "../services/couponStorage";
import type { Coupon, CouponState } from "../types/couponTypes";

interface CouponContextValue {
  state: CouponState;
  upsertCoupon: (coupon: Coupon) => void;
  deleteCoupon: (couponId: string) => void;
  toggleCouponStatus: (couponId: string) => void;
  resetCoupons: () => void;
}

const CouponContext = createContext<CouponContextValue | undefined>(undefined);

export function CouponProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CouponState>(loadCouponState);

  const commit = useCallback(
    (factory: (current: CouponState) => CouponState) => {
      setState((current) => {
        const next = factory(current);
        saveCouponState(next);
        return next;
      });
    },
    [],
  );

  const upsertCoupon = useCallback(
    (coupon: Coupon) => {
      commit((current) => {
        const exists = current.coupons.some((item) => item.id === coupon.id);
        return {
          coupons: exists
            ? current.coupons.map((item) =>
                item.id === coupon.id ? coupon : item,
              )
            : [coupon, ...current.coupons],
          updatedAt: new Date().toISOString(),
        };
      });
    },
    [commit],
  );

  const deleteCoupon = useCallback(
    (couponId: string) => {
      commit((current) => ({
        coupons: current.coupons.filter((item) => item.id !== couponId),
        updatedAt: new Date().toISOString(),
      }));
    },
    [commit],
  );

  const toggleCouponStatus = useCallback(
    (couponId: string) => {
      commit((current) => {
        const timestamp = new Date().toISOString();
        return {
          coupons: current.coupons.map((item) =>
            item.id === couponId
              ? { ...item, isActive: !item.isActive, updatedAt: timestamp }
              : item,
          ),
          updatedAt: timestamp,
        };
      });
    },
    [commit],
  );

  const resetCoupons = useCallback(() => {
    const next = createDefaultCouponState();
    saveCouponState(next);
    setState(next);
  }, []);

  const value = useMemo(
    () => ({
      state,
      upsertCoupon,
      deleteCoupon,
      toggleCouponStatus,
      resetCoupons,
    }),
    [state, upsertCoupon, deleteCoupon, toggleCouponStatus, resetCoupons],
  );

  return <CouponContext.Provider value={value}>{children}</CouponContext.Provider>;
}

export function useCoupons() {
  const context = useContext(CouponContext);
  if (!context) throw new Error("useCoupons must be used inside CouponProvider.");
  return context;
}

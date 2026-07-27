export type CouponType =
  | "Percentage"
  | "FixedAmount";

export interface Coupon {
  id: number;

  code: string;

  name: string;

  type: CouponType;

  value: number;

  minimumAmount: number;

  maximumDiscount?: number;

  validFrom: string;
  validUntil: string;

  usageLimit?: number;
  usedCount: number;

  active: boolean;
}
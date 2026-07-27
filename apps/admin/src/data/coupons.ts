import type { Coupon } from "../types/Coupon";

export const coupons: Coupon[] = [
  {
    id: 1,

    code: "ZAMZ10",

    name: "10% Off",

    type: "Percentage",

    value: 10,

    minimumAmount: 200,

    maximumDiscount: 100,

    validFrom: "2026-01-01",

    validUntil: "2027-12-31",

    usageLimit: 1000,

    usedCount: 0,

    active: true,
  },

  {
    id: 2,

    code: "PLAY50",

    name: "₹50 Off",

    type: "FixedAmount",

    value: 50,

    minimumAmount: 300,

    validFrom: "2026-01-01",

    validUntil: "2027-12-31",

    usageLimit: 500,

    usedCount: 0,

    active: true,
  },

  {
    id: 3,

    code: "GAMER20",

    name: "20% Gaming Offer",

    type: "Percentage",

    value: 20,

    minimumAmount: 500,

    maximumDiscount: 200,

    validFrom: "2026-01-01",

    validUntil: "2027-12-31",

    usageLimit: 250,

    usedCount: 0,

    active: true,
  },
];
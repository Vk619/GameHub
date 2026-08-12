import type {
  Coupon,
  CouponAdvancedRules,
  CouponApplicability,
  CouponRewardConfiguration,
  CouponState,
} from "../types/couponTypes";

export const COUPON_STORAGE_KEY = "zamz-coupons-v1";

function isoDate(offset: number) {
  const value = new Date();
  value.setDate(value.getDate() + offset);
  return value.toISOString().slice(0, 10);
}

export function createDefaultRewardConfiguration(): CouponRewardConfiguration {
  return {
    freeGamingMinutes: 30,
    freeGamingPcType: "both",
    buyXGetYTarget: "shop_item",
    buyQuantity: 2,
    getQuantity: 1,
    buyProductId: "",
    rewardProductId: "",
    buyGamingMinutes: 120,
    rewardGamingMinutes: 30,
    freeProductId: "",
    freeProductQuantity: 1,
  };
}


export function createDefaultAdvancedRules(): CouponAdvancedRules {
  return {
    stackingMode: "exclusive",
    compatibleCouponIds: [],
    incompatibleCouponIds: [],
    priority: 100,
    dailyUsageLimit: null,
    weeklyUsageLimit: null,
    monthlyUsageLimit: null,
    autoDisableOnUsageLimit: true,
    autoDisableOnExpiry: true,
  };
}

export function createDefaultApplicability(): CouponApplicability {
  return {
    walkInSales: true,
    liveFloor: true,
    bookings: true,
    gamingCharges: true,
    shopItems: true,

    productScope: "all",
    categoryIds: [],
    productIds: [],

    gamingScope: "all",
    pcTypes: ["both"],
    pcGroupIds: [],

    bookingScope: "all",
    validDays: [
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
      "sunday",
    ],
    timeRestrictionEnabled: false,
    startTime: "10:00",
    endTime: "22:00",
    minimumGamingMinutes: 0,
    customerType: "all",
  };
}

function seeds(): Coupon[] {
  const timestamp = new Date().toISOString();

  return [
    {
      id: "coupon-welcome10",
      mode: "manual",
      code: "WELCOME10",
      name: "Welcome Discount",
      description: "10% discount for a new customer.",
      discountType: "percentage",
      discountValue: 10,
      maximumDiscount: 100,
      rewardConfiguration: createDefaultRewardConfiguration(),
      minimumBill: 300,
      startDate: isoDate(-7),
      endDate: isoDate(30),
      usageLimit: 100,
      perCustomerUsageLimit: 1,
      usedCount: 12,
      isActive: true,
      applicability: {
        ...createDefaultApplicability(),
        shopItems: false,
        customerType: "new",
      },
      advancedRules: {
        ...createDefaultAdvancedRules(),
        stackingMode: "selected",
        priority: 50,
      },
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: "coupon-happy-hour",
      mode: "automatic",
      code: "",
      name: "Weekday Happy Hour",
      description: "Automatic gaming discount during off-peak hours.",
      discountType: "percentage",
      discountValue: 15,
      maximumDiscount: 150,
      rewardConfiguration: createDefaultRewardConfiguration(),
      minimumBill: 0,
      startDate: isoDate(-2),
      endDate: isoDate(60),
      usageLimit: null,
      perCustomerUsageLimit: null,
      usedCount: 8,
      isActive: true,
      applicability: {
        ...createDefaultApplicability(),
        walkInSales: false,
        bookings: false,
        shopItems: false,
        validDays: ["monday", "tuesday", "wednesday", "thursday", "friday"],
        timeRestrictionEnabled: true,
        startTime: "14:00",
        endTime: "17:00",
        minimumGamingMinutes: 60,
      },
      advancedRules: {
        ...createDefaultAdvancedRules(),
        stackingMode: "exclusive",
        priority: 20,
      },
      createdAt: timestamp,
      updatedAt: timestamp,
    },
  ];
}

function migrate(value: unknown): Coupon | null {
  if (typeof value !== "object" || value === null) return null;
  const coupon = value as Partial<Coupon>;
  if (!coupon.id || !coupon.name) return null;

  return {
    ...coupon,
    mode: coupon.mode ?? "manual",
    code: coupon.code ?? "",
    description: coupon.description ?? "",
    discountType: coupon.discountType ?? "percentage",
    discountValue: Number(coupon.discountValue ?? 0),
    maximumDiscount: coupon.maximumDiscount ?? null,
    rewardConfiguration: {
      ...createDefaultRewardConfiguration(),
      ...(coupon.rewardConfiguration ?? {}),
    },
    minimumBill: Number(coupon.minimumBill ?? 0),
    startDate: coupon.startDate ?? isoDate(0),
    endDate: coupon.endDate ?? isoDate(30),
    usageLimit: coupon.usageLimit ?? null,
    perCustomerUsageLimit: coupon.perCustomerUsageLimit ?? null,
    usedCount: Number(coupon.usedCount ?? 0),
    isActive: coupon.isActive ?? true,
    applicability: {
      ...createDefaultApplicability(),
      ...(coupon.applicability ?? {}),
    },
    advancedRules: {
      ...createDefaultAdvancedRules(),
      ...(coupon.advancedRules ?? {}),
    },
    createdAt: coupon.createdAt ?? new Date().toISOString(),
    updatedAt: coupon.updatedAt ?? new Date().toISOString(),
  } as Coupon;
}

export function createDefaultCouponState(): CouponState {
  return { coupons: seeds(), updatedAt: new Date().toISOString() };
}

export function loadCouponState(): CouponState {
  try {
    const raw = localStorage.getItem(COUPON_STORAGE_KEY);
    if (!raw) return createDefaultCouponState();

    const parsed = JSON.parse(raw) as Partial<CouponState>;
    return {
      coupons: Array.isArray(parsed.coupons)
        ? parsed.coupons
            .map(migrate)
            .filter((item): item is Coupon => item !== null)
        : seeds(),
      updatedAt: parsed.updatedAt ?? new Date().toISOString(),
    };
  } catch {
    return createDefaultCouponState();
  }
}

export function saveCouponState(state: CouponState) {
  localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(state));
}

export function generateCouponId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `coupon-${crypto.randomUUID()}`;
  }
  return `coupon-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

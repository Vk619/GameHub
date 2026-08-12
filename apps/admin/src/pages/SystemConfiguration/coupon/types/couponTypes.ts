export type CouponDiscountType =
  | "percentage"
  | "fixed"
  | "free_gaming_time"
  | "buy_x_get_y"
  | "free_product";

export type PromotionMode = "manual" | "automatic";
export type GamingPcType = "standard" | "premium" | "both";
export type BuyXGetYTarget = "shop_item" | "gaming_time";
export type ProductScope = "all" | "categories" | "products";
export type GamingScope = "all" | "pc_types" | "pc_groups";
export type BookingScope = "all" | "walk_in_only" | "advance_only";
export type CustomerType =
  | "all"
  | "new"
  | "returning"
  | "member"
  | "vip";

export type WeekDay =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

export interface CouponRewardConfiguration {
  freeGamingMinutes: number;
  freeGamingPcType: GamingPcType;
  buyXGetYTarget: BuyXGetYTarget;
  buyQuantity: number;
  getQuantity: number;
  buyProductId: string;
  rewardProductId: string;
  buyGamingMinutes: number;
  rewardGamingMinutes: number;
  freeProductId: string;
  freeProductQuantity: number;
}

export interface CouponApplicability {
  walkInSales: boolean;
  liveFloor: boolean;
  bookings: boolean;
  gamingCharges: boolean;
  shopItems: boolean;

  productScope: ProductScope;
  categoryIds: string[];
  productIds: string[];

  gamingScope: GamingScope;
  pcTypes: GamingPcType[];
  pcGroupIds: string[];

  bookingScope: BookingScope;
  validDays: WeekDay[];
  timeRestrictionEnabled: boolean;
  startTime: string;
  endTime: string;
  minimumGamingMinutes: number;
  customerType: CustomerType;
}

export interface Coupon {
  id: string;
  mode: PromotionMode;
  code: string;
  name: string;
  description: string;
  discountType: CouponDiscountType;
  discountValue: number;
  maximumDiscount: number | null;
  rewardConfiguration: CouponRewardConfiguration;
  minimumBill: number;
  startDate: string;
  endDate: string;
  usageLimit: number | null;
  perCustomerUsageLimit: number | null;
  usedCount: number;
  isActive: boolean;
  applicability: CouponApplicability;
  advancedRules: CouponAdvancedRules;
  createdAt: string;
  updatedAt: string;
}

export interface CouponState {
  coupons: Coupon[];
  updatedAt: string;
}

export interface ShopProductOption {
  id: string;
  name: string;
  sku: string;
  categoryId: string;
  categoryName: string;
  isActive: boolean;
  sellingPrice: number;
}

export interface ProductCategoryOption {
  id: string;
  name: string;
}

export interface PcGroupOption {
  id: string;
  name: string;
}

export type CouponStatusFilter =
  | "all"
  | "active"
  | "inactive"
  | "scheduled"
  | "expired";

export type CouponSort =
  | "newest"
  | "name-asc"
  | "code-asc"
  | "end-date-asc"
  | "usage-desc";


export interface CouponUsageEvent {
  id: string;
  couponId: string;
  occurredAt: string;
  customerId: string;
  customerName: string;
  channel:
    | "walk_in"
    | "live_floor"
    | "booking"
    | "gaming"
    | "shop";
  originalBill: number;
  discountAmount: number;
  finalBill: number;
}

export interface CouponAnalyticsSummary {
  totalUses: number;
  totalRevenue: number;
  totalDiscount: number;
  averageBillValue: number;
  conversionValue: number;
  activePromotions: number;
}

export interface CouponPerformanceRow {
  couponId: string;
  name: string;
  code: string;
  mode: PromotionMode;
  totalUses: number;
  totalRevenue: number;
  totalDiscount: number;
  averageBillValue: number;
  lastUsedAt: string | null;
}


export type PromotionStackingMode =
  | "exclusive"
  | "stackable"
  | "selected";

export interface CouponAdvancedRules {
  stackingMode: PromotionStackingMode;
  compatibleCouponIds: string[];
  incompatibleCouponIds: string[];
  priority: number;
  dailyUsageLimit: number | null;
  weeklyUsageLimit: number | null;
  monthlyUsageLimit: number | null;
  autoDisableOnUsageLimit: boolean;
  autoDisableOnExpiry: boolean;
}

export interface PromotionConflict {
  couponId: string;
  couponName: string;
  reasons: string[];
  severity: "warning" | "critical";
}

export interface PromotionPreviewInput {
  billAmount: number;
  gamingMinutes: number;
  customerType: CustomerType;
  channel:
    | "walk_in"
    | "live_floor"
    | "booking"
    | "gaming"
    | "shop";
  day: WeekDay;
  time: string;
  selectedCouponIds: string[];
}

export interface PromotionPreviewResult {
  appliedCouponIds: string[];
  rejectedCouponIds: string[];
  originalBill: number;
  totalDiscount: number;
  finalBill: number;
  messages: string[];
}

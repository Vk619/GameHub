import type {
  Coupon,
  CouponUsageEvent,
  PromotionConflict,
  PromotionPreviewInput,
  PromotionPreviewResult,
  WeekDay,
} from "../types/couponTypes";

function overlaps<T>(left: T[], right: T[]) {
  return left.some((item) => right.includes(item));
}

function dateRangesOverlap(a: Coupon, b: Coupon) {
  return a.startDate <= b.endDate && b.startDate <= a.endDate;
}

function timeRangesOverlap(a: Coupon, b: Coupon) {
  const aRules = a.applicability;
  const bRules = b.applicability;

  if (!aRules.timeRestrictionEnabled || !bRules.timeRestrictionEnabled) {
    return true;
  }

  return aRules.startTime < bRules.endTime && bRules.startTime < aRules.endTime;
}

function channels(coupon: Coupon) {
  const rules = coupon.applicability;

  return [
    rules.walkInSales && "walk_in",
    rules.liveFloor && "live_floor",
    rules.bookings && "booking",
    rules.gamingCharges && "gaming",
    rules.shopItems && "shop",
  ].filter(Boolean) as PromotionPreviewInput["channel"][];
}

export function detectPromotionConflicts(
  draft: Coupon,
  coupons: Coupon[],
): PromotionConflict[] {
  return coupons
    .filter(
      (coupon) =>
        coupon.id !== draft.id &&
        coupon.isActive &&
        dateRangesOverlap(draft, coupon),
    )
    .map((coupon) => {
      const reasons: string[] = [];

      if (overlaps(channels(draft), channels(coupon))) {
        reasons.push("Uses one or more of the same sales channels");
      }

      if (
        overlaps(
          draft.applicability.validDays,
          coupon.applicability.validDays,
        ) &&
        timeRangesOverlap(draft, coupon)
      ) {
        reasons.push("Has an overlapping day and time schedule");
      }

      if (
        draft.applicability.customerType === "all" ||
        coupon.applicability.customerType === "all" ||
        draft.applicability.customerType === coupon.applicability.customerType
      ) {
        reasons.push("Targets the same customer segment");
      }

      if (
        draft.applicability.productScope === "all" ||
        coupon.applicability.productScope === "all" ||
        overlaps(
          draft.applicability.productIds,
          coupon.applicability.productIds,
        ) ||
        overlaps(
          draft.applicability.categoryIds,
          coupon.applicability.categoryIds,
        )
      ) {
        reasons.push("May affect the same products or categories");
      }

      if (!reasons.length) return null;

      const critical =
        draft.advancedRules.stackingMode === "exclusive" ||
        coupon.advancedRules.stackingMode === "exclusive";

      return {
        couponId: coupon.id,
        couponName: coupon.name,
        reasons,
        severity: critical ? "critical" : "warning",
      } satisfies PromotionConflict;
    })
    .filter((item): item is PromotionConflict => item !== null);
}

function isWithinUsageLimit(
  coupon: Coupon,
  events: CouponUsageEvent[],
  now = new Date(),
) {
  const relevant = events.filter((event) => event.couponId === coupon.id);
  const rules = coupon.advancedRules;

  const sameDay = relevant.filter((event) => {
    const value = new Date(event.occurredAt);
    return value.toDateString() === now.toDateString();
  }).length;

  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());
  weekStart.setHours(0, 0, 0, 0);

  const sameWeek = relevant.filter(
    (event) => new Date(event.occurredAt) >= weekStart,
  ).length;

  const sameMonth = relevant.filter((event) => {
    const value = new Date(event.occurredAt);
    return (
      value.getFullYear() === now.getFullYear() &&
      value.getMonth() === now.getMonth()
    );
  }).length;

  if (
    rules.dailyUsageLimit !== null &&
    sameDay >= rules.dailyUsageLimit
  ) {
    return false;
  }

  if (
    rules.weeklyUsageLimit !== null &&
    sameWeek >= rules.weeklyUsageLimit
  ) {
    return false;
  }

  if (
    rules.monthlyUsageLimit !== null &&
    sameMonth >= rules.monthlyUsageLimit
  ) {
    return false;
  }

  return true;
}

function isEligible(
  coupon: Coupon,
  input: PromotionPreviewInput,
  events: CouponUsageEvent[],
) {
  const rules = coupon.applicability;
  const messages: string[] = [];

  if (!coupon.isActive) messages.push("Promotion is inactive");
  if (coupon.startDate > new Date().toISOString().slice(0, 10)) {
    messages.push("Promotion has not started");
  }
  if (coupon.endDate < new Date().toISOString().slice(0, 10)) {
    messages.push("Promotion has expired");
  }
  if (!channels(coupon).includes(input.channel)) {
    messages.push("Channel is not eligible");
  }
  if (!rules.validDays.includes(input.day)) {
    messages.push("Day is not eligible");
  }
  if (
    rules.timeRestrictionEnabled &&
    (input.time < rules.startTime || input.time > rules.endTime)
  ) {
    messages.push("Time is outside the allowed window");
  }
  if (input.billAmount < coupon.minimumBill) {
    messages.push("Minimum bill is not met");
  }
  if (input.gamingMinutes < rules.minimumGamingMinutes) {
    messages.push("Minimum gaming duration is not met");
  }
  if (
    rules.customerType !== "all" &&
    rules.customerType !== input.customerType
  ) {
    messages.push("Customer type is not eligible");
  }
  if (!isWithinUsageLimit(coupon, events)) {
    messages.push("Daily, weekly or monthly usage limit reached");
  }

  return messages;
}

function monetaryDiscount(coupon: Coupon, billAmount: number) {
  if (coupon.discountType === "percentage") {
    const calculated = billAmount * (coupon.discountValue / 100);
    return coupon.maximumDiscount === null
      ? calculated
      : Math.min(calculated, coupon.maximumDiscount);
  }

  if (coupon.discountType === "fixed") {
    return coupon.discountValue;
  }

  return 0;
}

function canStack(left: Coupon, right: Coupon) {
  if (
    left.advancedRules.stackingMode === "exclusive" ||
    right.advancedRules.stackingMode === "exclusive"
  ) {
    return false;
  }

  if (
    left.advancedRules.incompatibleCouponIds.includes(right.id) ||
    right.advancedRules.incompatibleCouponIds.includes(left.id)
  ) {
    return false;
  }

  if (left.advancedRules.stackingMode === "selected") {
    return left.advancedRules.compatibleCouponIds.includes(right.id);
  }

  if (right.advancedRules.stackingMode === "selected") {
    return right.advancedRules.compatibleCouponIds.includes(left.id);
  }

  return true;
}

export function previewPromotions(
  coupons: Coupon[],
  events: CouponUsageEvent[],
  input: PromotionPreviewInput,
): PromotionPreviewResult {
  const selected = coupons
    .filter((coupon) => input.selectedCouponIds.includes(coupon.id))
    .sort(
      (a, b) =>
        a.advancedRules.priority - b.advancedRules.priority,
    );

  const applied: Coupon[] = [];
  const rejected: string[] = [];
  const messages: string[] = [];
  let totalDiscount = 0;

  selected.forEach((coupon) => {
    const eligibilityMessages = isEligible(coupon, input, events);

    if (eligibilityMessages.length) {
      rejected.push(coupon.id);
      messages.push(
        `${coupon.name}: ${eligibilityMessages.join(", ")}`,
      );
      return;
    }

    const conflictsWithApplied = applied.some(
      (existing) => !canStack(existing, coupon),
    );

    if (conflictsWithApplied) {
      rejected.push(coupon.id);
      messages.push(
        `${coupon.name}: cannot stack with a higher-priority promotion`,
      );
      return;
    }

    applied.push(coupon);
    totalDiscount += monetaryDiscount(coupon, input.billAmount);
  });

  totalDiscount = Math.min(input.billAmount, totalDiscount);

  return {
    appliedCouponIds: applied.map((coupon) => coupon.id),
    rejectedCouponIds: rejected,
    originalBill: input.billAmount,
    totalDiscount,
    finalBill: Math.max(0, input.billAmount - totalDiscount),
    messages,
  };
}

export function applyAutoDisableRules(
  coupons: Coupon[],
  events: CouponUsageEvent[],
) {
  const today = new Date().toISOString().slice(0, 10);

  return coupons.map((coupon) => {
    const shouldDisableForExpiry =
      coupon.advancedRules.autoDisableOnExpiry &&
      coupon.endDate < today;

    const totalLimitReached =
      coupon.usageLimit !== null &&
      events.filter((event) => event.couponId === coupon.id).length >=
        coupon.usageLimit;

    const shouldDisableForUsage =
      coupon.advancedRules.autoDisableOnUsageLimit &&
      totalLimitReached;

    return shouldDisableForExpiry || shouldDisableForUsage
      ? { ...coupon, isActive: false, updatedAt: new Date().toISOString() }
      : coupon;
  });
}

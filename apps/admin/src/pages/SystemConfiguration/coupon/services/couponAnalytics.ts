import type {
  Coupon,
  CouponAnalyticsSummary,
  CouponPerformanceRow,
  CouponUsageEvent,
} from "../types/couponTypes";

export const COUPON_ANALYTICS_STORAGE_KEY = "zamz-coupon-analytics-v1";

function randomId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `usage-${crypto.randomUUID()}`;
  }
  return `usage-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function daysAgo(days: number, hour = 14) {
  const value = new Date();
  value.setDate(value.getDate() - days);
  value.setHours(hour, 0, 0, 0);
  return value.toISOString();
}

function seedEvents(coupons: Coupon[]): CouponUsageEvent[] {
  if (!coupons.length) return [];

  const manual = coupons[0];
  const automatic = coupons[1] ?? coupons[0];

  const rows = [
    [manual.id, 1, "CUST-101", "Rahul", "walk_in", 850, 85],
    [manual.id, 2, "CUST-102", "Kiran", "gaming", 1200, 100],
    [automatic.id, 2, "CUST-103", "Ajay", "live_floor", 700, 105],
    [manual.id, 4, "CUST-104", "Vamshi", "booking", 1500, 100],
    [automatic.id, 5, "CUST-105", "Sneha", "gaming", 900, 135],
    [manual.id, 7, "CUST-106", "Arjun", "shop", 450, 45],
    [automatic.id, 9, "CUST-107", "Priya", "live_floor", 1100, 150],
    [manual.id, 12, "CUST-108", "Nikhil", "walk_in", 650, 65],
  ] as const;

  return rows.map(
    ([couponId, days, customerId, customerName, channel, originalBill, discount]) => ({
      id: randomId(),
      couponId,
      occurredAt: daysAgo(days),
      customerId,
      customerName,
      channel,
      originalBill,
      discountAmount: discount,
      finalBill: Math.max(0, originalBill - discount),
    }),
  );
}

export function loadCouponUsageEvents(coupons: Coupon[]): CouponUsageEvent[] {
  try {
    const raw = localStorage.getItem(COUPON_ANALYTICS_STORAGE_KEY);
    if (!raw) {
      const seeded = seedEvents(coupons);
      saveCouponUsageEvents(seeded);
      return seeded;
    }

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCouponUsageEvents(events: CouponUsageEvent[]) {
  localStorage.setItem(COUPON_ANALYTICS_STORAGE_KEY, JSON.stringify(events));
}

export function resetCouponUsageEvents(coupons: Coupon[]) {
  const events = seedEvents(coupons);
  saveCouponUsageEvents(events);
  return events;
}

export function recordCouponUsage(
  events: CouponUsageEvent[],
  input: Omit<CouponUsageEvent, "id" | "finalBill" | "occurredAt"> & {
    occurredAt?: string;
  },
) {
  const event: CouponUsageEvent = {
    ...input,
    id: randomId(),
    occurredAt: input.occurredAt ?? new Date().toISOString(),
    finalBill: Math.max(0, input.originalBill - input.discountAmount),
  };

  const next = [event, ...events];
  saveCouponUsageEvents(next);
  return next;
}

export function getAnalyticsSummary(
  coupons: Coupon[],
  events: CouponUsageEvent[],
): CouponAnalyticsSummary {
  const totalRevenue = events.reduce((sum, item) => sum + item.finalBill, 0);
  const totalDiscount = events.reduce(
    (sum, item) => sum + item.discountAmount,
    0,
  );
  const originalRevenue = events.reduce(
    (sum, item) => sum + item.originalBill,
    0,
  );

  return {
    totalUses: events.length,
    totalRevenue,
    totalDiscount,
    averageBillValue: events.length ? originalRevenue / events.length : 0,
    conversionValue: totalDiscount ? totalRevenue / totalDiscount : 0,
    activePromotions: coupons.filter((item) => item.isActive).length,
  };
}

export function getCouponPerformance(
  coupons: Coupon[],
  events: CouponUsageEvent[],
): CouponPerformanceRow[] {
  return coupons
    .map((coupon) => {
      const usage = events.filter((item) => item.couponId === coupon.id);
      const original = usage.reduce((sum, item) => sum + item.originalBill, 0);

      return {
        couponId: coupon.id,
        name: coupon.name,
        code: coupon.code,
        mode: coupon.mode,
        totalUses: usage.length,
        totalRevenue: usage.reduce((sum, item) => sum + item.finalBill, 0),
        totalDiscount: usage.reduce(
          (sum, item) => sum + item.discountAmount,
          0,
        ),
        averageBillValue: usage.length ? original / usage.length : 0,
        lastUsedAt:
          usage
            .map((item) => item.occurredAt)
            .sort((a, b) => b.localeCompare(a))[0] ?? null,
      };
    })
    .sort((a, b) => b.totalRevenue - a.totalRevenue);
}

export function getDailyRevenue(events: CouponUsageEvent[], days = 14) {
  const result: { date: string; revenue: number; discount: number; uses: number }[] = [];

  for (let index = days - 1; index >= 0; index -= 1) {
    const date = new Date();
    date.setDate(date.getDate() - index);
    const key = date.toISOString().slice(0, 10);
    const matching = events.filter((item) => item.occurredAt.slice(0, 10) === key);

    result.push({
      date: key,
      revenue: matching.reduce((sum, item) => sum + item.finalBill, 0),
      discount: matching.reduce((sum, item) => sum + item.discountAmount, 0),
      uses: matching.length,
    });
  }

  return result;
}

export function exportCouponAnalyticsCsv(
  coupons: Coupon[],
  events: CouponUsageEvent[],
) {
  const couponMap = new Map(coupons.map((coupon) => [coupon.id, coupon]));
  const header = [
    "Date",
    "Promotion",
    "Code/Mode",
    "Customer",
    "Channel",
    "Original Bill",
    "Discount",
    "Final Bill",
  ];

  const rows = events.map((event) => {
    const coupon = couponMap.get(event.couponId);
    return [
      new Date(event.occurredAt).toLocaleString(),
      coupon?.name ?? "Deleted promotion",
      coupon?.mode === "automatic" ? "AUTOMATIC" : coupon?.code ?? "",
      event.customerName,
      event.channel.replaceAll("_", " "),
      event.originalBill.toFixed(2),
      event.discountAmount.toFixed(2),
      event.finalBill.toFixed(2),
    ];
  });

  const escape = (value: string) => `"${value.replaceAll('"', '""')}"`;
  const csv = [header, ...rows]
    .map((row) => row.map((value) => escape(String(value))).join(","))
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `zamz-coupon-report-${new Date().toISOString().slice(0, 10)}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}

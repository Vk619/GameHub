import { Save, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import {
  createDefaultAdvancedRules,
  createDefaultApplicability,
  createDefaultRewardConfiguration,
  generateCouponId,
} from "../services/couponStorage";
import {
  loadProductCategoryOptions,
  loadShopProductOptions,
} from "../services/shopProductReader";
import { loadPcGroupOptions } from "../services/pcGroupReader";
import { detectPromotionConflicts } from "../services/promotionEngine";
import AdvancedRulesSection from "./AdvancedRulesSection";
import type {
  Coupon,
  CouponDiscountType,
  CouponRewardConfiguration,
  CustomerType,
  GamingPcType,
  WeekDay,
} from "../types/couponTypes";

interface Props {
  open: boolean;
  coupon: Coupon | null;
  coupons: Coupon[];
  currencySymbol: string;
  onClose: () => void;
  onSave: (coupon: Coupon) => void;
  onError: (message: string) => void;
}

type Errors = Record<string, string | undefined>;

const weekDays: { value: WeekDay; label: string }[] = [
  { value: "monday", label: "Mon" },
  { value: "tuesday", label: "Tue" },
  { value: "wednesday", label: "Wed" },
  { value: "thursday", label: "Thu" },
  { value: "friday", label: "Fri" },
  { value: "saturday", label: "Sat" },
  { value: "sunday", label: "Sun" },
];

function datePlus(days: number) {
  const value = new Date();
  value.setDate(value.getDate() + days);
  return value.toISOString().slice(0, 10);
}

function blankCoupon(): Coupon {
  const timestamp = new Date().toISOString();

  return {
    id: generateCouponId(),
    mode: "manual",
    code: "",
    name: "",
    description: "",
    discountType: "percentage",
    discountValue: 10,
    maximumDiscount: 100,
    rewardConfiguration: createDefaultRewardConfiguration(),
    minimumBill: 0,
    startDate: datePlus(0),
    endDate: datePlus(30),
    usageLimit: null,
    perCustomerUsageLimit: null,
    usedCount: 0,
    isActive: true,
    applicability: createDefaultApplicability(),
    advancedRules: createDefaultAdvancedRules(),
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

function validate(coupon: Coupon, coupons: Coupon[]) {
  const errors: Errors = {};
  const reward = coupon.rewardConfiguration;
  const rules = coupon.applicability;

  if (!coupon.name.trim()) errors.name = "Promotion name is required.";

  if (coupon.mode === "manual") {
    if (!coupon.code.trim()) {
      errors.code = "Coupon code is required for manual promotions.";
    } else if (
      coupons.some(
        (item) =>
          item.id !== coupon.id &&
          item.mode === "manual" &&
          item.code.toUpperCase() === coupon.code.trim().toUpperCase(),
      )
    ) {
      errors.code = "This coupon code already exists.";
    }
  }

  if (
    (coupon.discountType === "percentage" ||
      coupon.discountType === "fixed") &&
    coupon.discountValue <= 0
  ) {
    errors.discountValue = "Discount must be greater than zero.";
  }

  if (coupon.discountType === "percentage" && coupon.discountValue > 100) {
    errors.discountValue = "Percentage cannot exceed 100.";
  }

  if (
    coupon.discountType === "free_gaming_time" &&
    reward.freeGamingMinutes < 1
  ) {
    errors.freeGamingMinutes = "Enter at least 1 minute.";
  }

  if (coupon.discountType === "free_product" && !reward.freeProductId) {
    errors.freeProductId = "Select a free product.";
  }

  if (coupon.discountType === "buy_x_get_y") {
    if (reward.buyXGetYTarget === "shop_item") {
      if (!reward.buyProductId) errors.buyProductId = "Select a buy product.";
      if (!reward.rewardProductId) {
        errors.rewardProductId = "Select a reward product.";
      }
    } else {
      if (reward.buyGamingMinutes < 1) {
        errors.buyGamingMinutes = "Minimum is 1 minute.";
      }
      if (reward.rewardGamingMinutes < 1) {
        errors.rewardGamingMinutes = "Minimum is 1 minute.";
      }
    }
  }

  if (!coupon.startDate) errors.startDate = "Start date is required.";
  if (!coupon.endDate) errors.endDate = "End date is required.";
  if (coupon.startDate && coupon.endDate && coupon.endDate < coupon.startDate) {
    errors.endDate = "End date cannot be before start date.";
  }

  if (
    !rules.walkInSales &&
    !rules.liveFloor &&
    !rules.bookings &&
    !rules.gamingCharges &&
    !rules.shopItems
  ) {
    errors.channels = "Select at least one sales channel.";
  }

  if (rules.productScope === "categories" && !rules.categoryIds.length) {
    errors.productScope = "Select at least one product category.";
  }

  if (rules.productScope === "products" && !rules.productIds.length) {
    errors.productScope = "Select at least one product.";
  }

  if (rules.gamingScope === "pc_types" && !rules.pcTypes.length) {
    errors.gamingScope = "Select at least one PC type.";
  }

  if (rules.gamingScope === "pc_groups" && !rules.pcGroupIds.length) {
    errors.gamingScope = "Select at least one PC group.";
  }

  if (!rules.validDays.length) {
    errors.validDays = "Select at least one valid day.";
  }

  if (
    rules.timeRestrictionEnabled &&
    (!rules.startTime || !rules.endTime)
  ) {
    errors.timeWindow = "Start and end times are required.";
  }

  const advanced = coupon.advancedRules;

  if (!Number.isInteger(advanced.priority) || advanced.priority < 1) {
    errors.priority = "Priority must be a whole number greater than zero.";
  }

  for (const [field, value] of [
    ["dailyUsageLimit", advanced.dailyUsageLimit],
    ["weeklyUsageLimit", advanced.weeklyUsageLimit],
    ["monthlyUsageLimit", advanced.monthlyUsageLimit],
  ] as const) {
    if (value !== null && value < 1) {
      errors[field] = "Usage limit must be at least 1.";
    }
  }

  return errors;
}

export default function CouponDialog({
  open,
  coupon,
  coupons,
  currencySymbol,
  onClose,
  onSave,
  onError,
}: Props) {
  const [draft, setDraft] = useState<Coupon>(blankCoupon);
  const [errors, setErrors] = useState<Errors>({});
  const dialogRef = useRef<HTMLDialogElement>(null);

  const products = useMemo(() => loadShopProductOptions(), [open]);
  const categories = useMemo(() => loadProductCategoryOptions(), [open]);
  const pcGroups = useMemo(() => loadPcGroupOptions(), [open]);

  useEffect(() => {
    if (!open) return;

    setDraft(
      coupon
        ? {
            ...coupon,
            rewardConfiguration: {
              ...createDefaultRewardConfiguration(),
              ...coupon.rewardConfiguration,
            },
            applicability: {
              ...createDefaultApplicability(),
              ...coupon.applicability,
            },
            advancedRules: {
              ...createDefaultAdvancedRules(),
              ...coupon.advancedRules,
            },
          }
        : blankCoupon(),
    );
    setErrors({});
  }, [coupon, open]);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (open && !dialog.open) {
      dialog.showModal();
    }
  }, [open]);

  if (!open) return null;

  const setField = <K extends keyof Coupon>(field: K, value: Coupon[K]) => {
    setDraft((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const setReward = <K extends keyof CouponRewardConfiguration>(
    field: K,
    value: CouponRewardConfiguration[K],
  ) => {
    setDraft((current) => ({
      ...current,
      rewardConfiguration: {
        ...current.rewardConfiguration,
        [field]: value,
      },
    }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const setRule = <K extends keyof Coupon["applicability"]>(
    field: K,
    value: Coupon["applicability"][K],
  ) => {
    setDraft((current) => ({
      ...current,
      applicability: { ...current.applicability, [field]: value },
    }));
    setErrors((current) => ({
      ...current,
      channels: undefined,
      productScope: undefined,
      gamingScope: undefined,
      validDays: undefined,
      timeWindow: undefined,
    }));
  };

  const setAdvancedRule = <
    K extends keyof Coupon["advancedRules"],
  >(
    field: K,
    value: Coupon["advancedRules"][K],
  ) => {
    setDraft((current) => ({
      ...current,
      advancedRules: {
        ...current.advancedRules,
        [field]: value,
      },
    }));
    setErrors((current) => ({
      ...current,
      [field]: undefined,
    }));
  };

  const toggleArrayValue = <T extends string>(
    values: T[],
    value: T,
    update: (next: T[]) => void,
  ) => {
    update(
      values.includes(value)
        ? values.filter((item) => item !== value)
        : [...values, value],
    );
  };

  const changeDiscountType = (discountType: CouponDiscountType) => {
    setDraft((current) => ({
      ...current,
      discountType,
      discountValue:
        discountType === "percentage"
          ? 10
          : discountType === "fixed"
            ? 50
            : 0,
      maximumDiscount: discountType === "percentage" ? 100 : null,
    }));
    setErrors({});
  };

  const productSelect = (
    label: string,
    field: "buyProductId" | "rewardProductId" | "freeProductId",
  ) => (
    <label className="settings-field">
      <span>{label}</span>
      <select
        value={draft.rewardConfiguration[field]}
        onChange={(event) => setReward(field, event.target.value)}
      >
        <option value="">Select a shop item</option>
        {products.map((product) => (
          <option value={product.id} key={product.id}>
            {product.name}
            {product.sku ? ` (${product.sku})` : ""}
          </option>
        ))}
      </select>
      {errors[field] && <small className="field-error">{errors[field]}</small>}
    </label>
  );

  const submit = () => {
    const nextErrors = validate(draft, coupons);

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      onError("Correct the highlighted promotion fields.");
      return;
    }

    onSave({
      ...draft,
      code: draft.mode === "manual" ? draft.code.trim().toUpperCase() : "",
      name: draft.name.trim(),
      description: draft.description.trim(),
      updatedAt: new Date().toISOString(),
    });
    onClose();
  };

  const reward = draft.rewardConfiguration;
  const rules = draft.applicability;
  const conflicts = detectPromotionConflicts(draft, coupons);

  return (
    <dialog
      ref={dialogRef}
      aria-label={coupon ? "Edit promotion" : "Create promotion"}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        maxWidth: "none",
        maxHeight: "none",
        margin: 0,
        padding: 0,
        border: 0,
        background: "rgba(0, 0, 0, 0.72)",
        overflow: "hidden",
      }}
    >
      <div
        className="dialog-backdrop"
        role="presentation"
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          background: "rgba(0, 0, 0, 0.72)",
          backdropFilter: "blur(6px)",
        }}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
            onClose();
          }
        }}
      >
      <section
        className="coupon-dialog"
        role="dialog"
        aria-modal="true"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="coupon-dialog__header">
          <div>
            <p>Step 8.4 · Part 4</p>
            <h2>{coupon ? "Edit promotion" : "Create promotion"}</h2>
          </div>

          <button className="icon-button" type="button" onClick={onClose}>
            <X size={19} />
          </button>
        </header>

        <div className="coupon-dialog__body">
          <section className="form-section">
            <div className="form-section__title">
              <strong>1. Promotion details</strong>
              <span>Choose manual coupon or automatic promotion.</span>
            </div>

            <div className="coupon-form-grid">
              <label className="settings-field">
                <span>Promotion mode</span>
                <select
                  value={draft.mode}
                  onChange={(event) =>
                    setField(
                      "mode",
                      event.target.value as Coupon["mode"],
                    )
                  }
                >
                  <option value="manual">Manual coupon code</option>
                  <option value="automatic">Automatic promotion</option>
                </select>
              </label>

              {draft.mode === "manual" && (
                <label className="settings-field">
                  <span>Coupon code *</span>
                  <input
                    value={draft.code}
                    onChange={(event) =>
                      setField("code", event.target.value.toUpperCase())
                    }
                    placeholder="WELCOME10"
                  />
                  {errors.code && (
                    <small className="field-error">{errors.code}</small>
                  )}
                </label>
              )}

              <label className="settings-field">
                <span>Promotion name *</span>
                <input
                  value={draft.name}
                  onChange={(event) => setField("name", event.target.value)}
                />
                {errors.name && (
                  <small className="field-error">{errors.name}</small>
                )}
              </label>

              <label className="settings-field">
                <span>Promotion type</span>
                <select
                  value={draft.discountType}
                  onChange={(event) =>
                    changeDiscountType(
                      event.target.value as CouponDiscountType,
                    )
                  }
                >
                  <option value="percentage">Percentage discount</option>
                  <option value="fixed">Fixed amount discount</option>
                  <option value="free_gaming_time">Free gaming time</option>
                  <option value="buy_x_get_y">Buy X Get Y</option>
                  <option value="free_product">Free product</option>
                </select>
              </label>

              {draft.discountType === "percentage" && (
                <>
                  <label className="settings-field">
                    <span>Discount percentage</span>
                    <input
                      type="number"
                      value={draft.discountValue}
                      onChange={(event) =>
                        setField("discountValue", Number(event.target.value))
                      }
                    />
                    {errors.discountValue && (
                      <small className="field-error">
                        {errors.discountValue}
                      </small>
                    )}
                  </label>

                  <label className="settings-field">
                    <span>Maximum discount ({currencySymbol})</span>
                    <input
                      type="number"
                      value={draft.maximumDiscount ?? ""}
                      onChange={(event) =>
                        setField(
                          "maximumDiscount",
                          event.target.value === ""
                            ? null
                            : Number(event.target.value),
                        )
                      }
                    />
                  </label>
                </>
              )}

              {draft.discountType === "fixed" && (
                <label className="settings-field">
                  <span>Discount amount ({currencySymbol})</span>
                  <input
                    type="number"
                    value={draft.discountValue}
                    onChange={(event) =>
                      setField("discountValue", Number(event.target.value))
                    }
                  />
                </label>
              )}

              {draft.discountType === "free_gaming_time" && (
                <>
                  <label className="settings-field">
                    <span>Free gaming minutes</span>
                    <input
                      type="number"
                      value={reward.freeGamingMinutes}
                      onChange={(event) =>
                        setReward(
                          "freeGamingMinutes",
                          Number(event.target.value),
                        )
                      }
                    />
                  </label>

                  <label className="settings-field">
                    <span>Reward PC type</span>
                    <select
                      value={reward.freeGamingPcType}
                      onChange={(event) =>
                        setReward(
                          "freeGamingPcType",
                          event.target.value as GamingPcType,
                        )
                      }
                    >
                      <option value="both">Standard and Premium</option>
                      <option value="standard">Standard only</option>
                      <option value="premium">Premium only</option>
                    </select>
                  </label>
                </>
              )}

              {draft.discountType === "buy_x_get_y" && (
                <>
                  <label className="settings-field">
                    <span>Offer target</span>
                    <select
                      value={reward.buyXGetYTarget}
                      onChange={(event) =>
                        setReward(
                          "buyXGetYTarget",
                          event.target
                            .value as CouponRewardConfiguration["buyXGetYTarget"],
                        )
                      }
                    >
                      <option value="shop_item">Shop item</option>
                      <option value="gaming_time">Gaming time</option>
                    </select>
                  </label>

                  {reward.buyXGetYTarget === "shop_item" ? (
                    <>
                      {productSelect("Buy product", "buyProductId")}
                      <label className="settings-field">
                        <span>Buy quantity</span>
                        <input
                          type="number"
                          value={reward.buyQuantity}
                          onChange={(event) =>
                            setReward(
                              "buyQuantity",
                              Number(event.target.value),
                            )
                          }
                        />
                      </label>
                      {productSelect("Reward product", "rewardProductId")}
                      <label className="settings-field">
                        <span>Free quantity</span>
                        <input
                          type="number"
                          value={reward.getQuantity}
                          onChange={(event) =>
                            setReward(
                              "getQuantity",
                              Number(event.target.value),
                            )
                          }
                        />
                      </label>
                    </>
                  ) : (
                    <>
                      <label className="settings-field">
                        <span>Buy gaming minutes</span>
                        <input
                          type="number"
                          value={reward.buyGamingMinutes}
                          onChange={(event) =>
                            setReward(
                              "buyGamingMinutes",
                              Number(event.target.value),
                            )
                          }
                        />
                      </label>

                      <label className="settings-field">
                        <span>Free gaming minutes</span>
                        <input
                          type="number"
                          value={reward.rewardGamingMinutes}
                          onChange={(event) =>
                            setReward(
                              "rewardGamingMinutes",
                              Number(event.target.value),
                            )
                          }
                        />
                      </label>
                    </>
                  )}
                </>
              )}

              {draft.discountType === "free_product" && (
                <>
                  {productSelect("Free product", "freeProductId")}
                  <label className="settings-field">
                    <span>Free quantity</span>
                    <input
                      type="number"
                      value={reward.freeProductQuantity}
                      onChange={(event) =>
                        setReward(
                          "freeProductQuantity",
                          Number(event.target.value),
                        )
                      }
                    />
                  </label>
                </>
              )}
            </div>
          </section>

          <section className="form-section">
            <div className="form-section__title">
              <strong>2. Sales channels</strong>
              <span>Select where this promotion is allowed.</span>
            </div>

            <div className="check-grid">
              {[
                ["walkInSales", "Walk-in Sales"],
                ["liveFloor", "Live Floor"],
                ["bookings", "Bookings"],
                ["gamingCharges", "Gaming Charges"],
                ["shopItems", "Shop Items"],
              ].map(([key, label]) => (
                <label className="check-card" key={key}>
                  <input
                    type="checkbox"
                    checked={Boolean(rules[key as keyof typeof rules])}
                    onChange={(event) =>
                      setRule(
                        key as
                          | "walkInSales"
                          | "liveFloor"
                          | "bookings"
                          | "gamingCharges"
                          | "shopItems",
                        event.target.checked,
                      )
                    }
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
            {errors.channels && (
              <small className="field-error">{errors.channels}</small>
            )}
          </section>

          <section className="form-section">
            <div className="form-section__title">
              <strong>3. Product applicability</strong>
              <span>Apply to all products, categories or selected products.</span>
            </div>

            <div className="coupon-form-grid">
              <label className="settings-field">
                <span>Product scope</span>
                <select
                  value={rules.productScope}
                  onChange={(event) =>
                    setRule(
                      "productScope",
                      event.target.value as typeof rules.productScope,
                    )
                  }
                >
                  <option value="all">All shop items</option>
                  <option value="categories">Selected categories</option>
                  <option value="products">Selected products</option>
                </select>
              </label>

              {rules.productScope === "categories" && (
                <div className="settings-field settings-field--wide">
                  <span>Categories</span>
                  <div className="selection-grid">
                    {categories.map((category) => (
                      <label className="check-card" key={category.id}>
                        <input
                          type="checkbox"
                          checked={rules.categoryIds.includes(category.id)}
                          onChange={() =>
                            toggleArrayValue(
                              rules.categoryIds,
                              category.id,
                              (next) => setRule("categoryIds", next),
                            )
                          }
                        />
                        <span>{category.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {rules.productScope === "products" && (
                <div className="settings-field settings-field--wide">
                  <span>Products</span>
                  <div className="selection-grid">
                    {products.map((product) => (
                      <label className="check-card" key={product.id}>
                        <input
                          type="checkbox"
                          checked={rules.productIds.includes(product.id)}
                          onChange={() =>
                            toggleArrayValue(
                              rules.productIds,
                              product.id,
                              (next) => setRule("productIds", next),
                            )
                          }
                        />
                        <span>{product.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {errors.productScope && (
              <small className="field-error">{errors.productScope}</small>
            )}
          </section>

          <section className="form-section">
            <div className="form-section__title">
              <strong>4. Gaming and booking scope</strong>
              <span>Restrict PC type, PC groups and booking source.</span>
            </div>

            <div className="coupon-form-grid">
              <label className="settings-field">
                <span>Gaming scope</span>
                <select
                  value={rules.gamingScope}
                  onChange={(event) =>
                    setRule(
                      "gamingScope",
                      event.target.value as typeof rules.gamingScope,
                    )
                  }
                >
                  <option value="all">All gaming PCs</option>
                  <option value="pc_types">Selected PC types</option>
                  <option value="pc_groups">Selected PC groups</option>
                </select>
              </label>

              <label className="settings-field">
                <span>Booking scope</span>
                <select
                  value={rules.bookingScope}
                  onChange={(event) =>
                    setRule(
                      "bookingScope",
                      event.target.value as typeof rules.bookingScope,
                    )
                  }
                >
                  <option value="all">Walk-in and advance bookings</option>
                  <option value="walk_in_only">Walk-in sessions only</option>
                  <option value="advance_only">Advance bookings only</option>
                </select>
              </label>

              {rules.gamingScope === "pc_types" && (
                <div className="settings-field settings-field--wide">
                  <span>PC types</span>
                  <div className="selection-grid">
                    {(["standard", "premium"] as GamingPcType[]).map((type) => (
                      <label className="check-card" key={type}>
                        <input
                          type="checkbox"
                          checked={rules.pcTypes.includes(type)}
                          onChange={() =>
                            toggleArrayValue(
                              rules.pcTypes,
                              type,
                              (next) => setRule("pcTypes", next),
                            )
                          }
                        />
                        <span>{type}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {rules.gamingScope === "pc_groups" && (
                <div className="settings-field settings-field--wide">
                  <span>PC groups</span>
                  <div className="selection-grid">
                    {pcGroups.map((group) => (
                      <label className="check-card" key={group.id}>
                        <input
                          type="checkbox"
                          checked={rules.pcGroupIds.includes(group.id)}
                          onChange={() =>
                            toggleArrayValue(
                              rules.pcGroupIds,
                              group.id,
                              (next) => setRule("pcGroupIds", next),
                            )
                          }
                        />
                        <span>{group.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {errors.gamingScope && (
              <small className="field-error">{errors.gamingScope}</small>
            )}
          </section>

          <section className="form-section">
            <div className="form-section__title">
              <strong>5. Schedule and customer eligibility</strong>
              <span>Choose days, time window and customer segment.</span>
            </div>

            <div className="coupon-form-grid">
              <div className="settings-field settings-field--wide">
                <span>Valid days</span>
                <div className="weekday-picker">
                  {weekDays.map((day) => (
                    <label key={day.value}>
                      <input
                        type="checkbox"
                        checked={rules.validDays.includes(day.value)}
                        onChange={() =>
                          toggleArrayValue(
                            rules.validDays,
                            day.value,
                            (next) => setRule("validDays", next),
                          )
                        }
                      />
                      <span>{day.label}</span>
                    </label>
                  ))}
                </div>
                {errors.validDays && (
                  <small className="field-error">{errors.validDays}</small>
                )}
              </div>

              <label className="settings-toggle settings-field--wide">
                <div>
                  <strong>Restrict by time</strong>
                  <small>Enable happy-hour or off-peak promotions.</small>
                </div>
                <input
                  type="checkbox"
                  checked={rules.timeRestrictionEnabled}
                  onChange={(event) =>
                    setRule("timeRestrictionEnabled", event.target.checked)
                  }
                />
              </label>

              {rules.timeRestrictionEnabled && (
                <>
                  <label className="settings-field">
                    <span>Start time</span>
                    <input
                      type="time"
                      value={rules.startTime}
                      onChange={(event) =>
                        setRule("startTime", event.target.value)
                      }
                    />
                  </label>

                  <label className="settings-field">
                    <span>End time</span>
                    <input
                      type="time"
                      value={rules.endTime}
                      onChange={(event) =>
                        setRule("endTime", event.target.value)
                      }
                    />
                  </label>
                </>
              )}

              <label className="settings-field">
                <span>Minimum gaming duration (minutes)</span>
                <input
                  type="number"
                  min="0"
                  value={rules.minimumGamingMinutes}
                  onChange={(event) =>
                    setRule(
                      "minimumGamingMinutes",
                      Number(event.target.value),
                    )
                  }
                />
              </label>

              <label className="settings-field">
                <span>Customer type</span>
                <select
                  value={rules.customerType}
                  onChange={(event) =>
                    setRule(
                      "customerType",
                      event.target.value as CustomerType,
                    )
                  }
                >
                  <option value="all">All customers</option>
                  <option value="new">New customers</option>
                  <option value="returning">Returning customers</option>
                  <option value="member">Members</option>
                  <option value="vip">VIP members</option>
                </select>
              </label>
            </div>
          </section>

          <AdvancedRulesSection
            draft={draft}
            coupons={coupons}
            conflicts={conflicts}
            errors={errors}
            onChange={setAdvancedRule}
          />

          <section className="form-section">
            <div className="form-section__title">
              <strong>7. General rules</strong>
              <span>Dates, bill threshold and usage limits.</span>
            </div>

            <div className="coupon-form-grid">
              <label className="settings-field">
                <span>Minimum bill ({currencySymbol})</span>
                <input
                  type="number"
                  min="0"
                  value={draft.minimumBill}
                  onChange={(event) =>
                    setField("minimumBill", Number(event.target.value))
                  }
                />
              </label>

              <label className="settings-field">
                <span>Start date</span>
                <input
                  type="date"
                  value={draft.startDate}
                  onChange={(event) =>
                    setField("startDate", event.target.value)
                  }
                />
              </label>

              <label className="settings-field">
                <span>End date</span>
                <input
                  type="date"
                  value={draft.endDate}
                  onChange={(event) =>
                    setField("endDate", event.target.value)
                  }
                />
                {errors.endDate && (
                  <small className="field-error">{errors.endDate}</small>
                )}
              </label>

              <label className="settings-field">
                <span>Total usage limit</span>
                <input
                  type="number"
                  value={draft.usageLimit ?? ""}
                  onChange={(event) =>
                    setField(
                      "usageLimit",
                      event.target.value === ""
                        ? null
                        : Number(event.target.value),
                    )
                  }
                  placeholder="Unlimited"
                />
              </label>

              <label className="settings-field">
                <span>Per-customer limit</span>
                <input
                  type="number"
                  value={draft.perCustomerUsageLimit ?? ""}
                  onChange={(event) =>
                    setField(
                      "perCustomerUsageLimit",
                      event.target.value === ""
                        ? null
                        : Number(event.target.value),
                    )
                  }
                  placeholder="Unlimited"
                />
              </label>

              <label className="settings-field settings-field--wide">
                <span>Description</span>
                <textarea
                  rows={4}
                  value={draft.description}
                  onChange={(event) =>
                    setField("description", event.target.value)
                  }
                />
              </label>

              <label className="settings-toggle settings-field--wide">
                <div>
                  <strong>Active promotion</strong>
                  <small>Inactive promotions cannot be applied.</small>
                </div>
                <input
                  type="checkbox"
                  checked={draft.isActive}
                  onChange={(event) =>
                    setField("isActive", event.target.checked)
                  }
                />
              </label>
            </div>
          </section>
        </div>

        <footer className="coupon-dialog__footer">
          <button
            className="settings-button settings-button--secondary"
            type="button"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            className="settings-button settings-button--primary"
            type="button"
            onClick={submit}
          >
            <Save size={17} />
            Save promotion
          </button>
        </footer>
      </section>
      </div>
    </dialog>
  );
}
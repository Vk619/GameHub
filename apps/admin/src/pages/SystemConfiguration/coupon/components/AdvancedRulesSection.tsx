import type {
  Coupon,
  CouponAdvancedRules,
  PromotionConflict,
} from "../types/couponTypes";

interface Props {
  draft: Coupon;
  coupons: Coupon[];
  conflicts: PromotionConflict[];
  errors: Record<string, string | undefined>;
  onChange: <K extends keyof CouponAdvancedRules>(
    field: K,
    value: CouponAdvancedRules[K],
  ) => void;
}

export default function AdvancedRulesSection({
  draft,
  coupons,
  conflicts,
  errors,
  onChange,
}: Props) {
  const rules = draft.advancedRules;
  const otherCoupons = coupons.filter((coupon) => coupon.id !== draft.id);

  const toggleId = (
    field: "compatibleCouponIds" | "incompatibleCouponIds",
    couponId: string,
  ) => {
    const values = rules[field];
    onChange(
      field,
      values.includes(couponId)
        ? values.filter((id) => id !== couponId)
        : [...values, couponId],
    );
  };

  const nullableNumber = (
    field:
      | "dailyUsageLimit"
      | "weeklyUsageLimit"
      | "monthlyUsageLimit",
    value: string,
  ) => {
    onChange(field, value === "" ? null : Number(value));
  };

  return (
    <section className="form-section">
      <div className="form-section__title">
        <strong>6. Advanced usage and stacking rules</strong>
        <span>
          Control priority, promotion combinations and automatic disabling.
        </span>
      </div>

      <div className="coupon-form-grid">
        <label className="settings-field">
          <span>Stacking mode</span>
          <select
            value={rules.stackingMode}
            onChange={(event) =>
              onChange(
                "stackingMode",
                event.target.value as CouponAdvancedRules["stackingMode"],
              )
            }
          >
            <option value="exclusive">Exclusive — use alone</option>
            <option value="stackable">Stackable with any eligible promotion</option>
            <option value="selected">Stackable only with selected promotions</option>
          </select>
        </label>

        <label className="settings-field">
          <span>Priority</span>
          <input
            type="number"
            min="1"
            max="999"
            value={rules.priority}
            onChange={(event) =>
              onChange("priority", Number(event.target.value))
            }
          />
          <small className="field-help">
            Lower number means higher priority.
          </small>
          {errors.priority && (
            <small className="field-error">{errors.priority}</small>
          )}
        </label>

        <label className="settings-field">
          <span>Daily usage limit</span>
          <input
            type="number"
            min="1"
            value={rules.dailyUsageLimit ?? ""}
            onChange={(event) =>
              nullableNumber("dailyUsageLimit", event.target.value)
            }
            placeholder="Unlimited"
          />
        </label>

        <label className="settings-field">
          <span>Weekly usage limit</span>
          <input
            type="number"
            min="1"
            value={rules.weeklyUsageLimit ?? ""}
            onChange={(event) =>
              nullableNumber("weeklyUsageLimit", event.target.value)
            }
            placeholder="Unlimited"
          />
        </label>

        <label className="settings-field">
          <span>Monthly usage limit</span>
          <input
            type="number"
            min="1"
            value={rules.monthlyUsageLimit ?? ""}
            onChange={(event) =>
              nullableNumber("monthlyUsageLimit", event.target.value)
            }
            placeholder="Unlimited"
          />
        </label>

        <label className="settings-toggle">
          <div>
            <strong>Auto-disable at usage limit</strong>
            <small>Deactivate when the total limit is reached.</small>
          </div>
          <input
            type="checkbox"
            checked={rules.autoDisableOnUsageLimit}
            onChange={(event) =>
              onChange("autoDisableOnUsageLimit", event.target.checked)
            }
          />
        </label>

        <label className="settings-toggle">
          <div>
            <strong>Auto-disable after expiry</strong>
            <small>Deactivate automatically after the end date.</small>
          </div>
          <input
            type="checkbox"
            checked={rules.autoDisableOnExpiry}
            onChange={(event) =>
              onChange("autoDisableOnExpiry", event.target.checked)
            }
          />
        </label>
      </div>

      {rules.stackingMode === "selected" && (
        <div className="advanced-selection-block">
          <div>
            <strong>Compatible promotions</strong>
            <span>These promotions may be combined with this one.</span>
          </div>

          <div className="selection-grid">
            {otherCoupons.map((coupon) => (
              <label className="check-card" key={coupon.id}>
                <input
                  type="checkbox"
                  checked={rules.compatibleCouponIds.includes(coupon.id)}
                  onChange={() => toggleId("compatibleCouponIds", coupon.id)}
                />
                <span>{coupon.name}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="advanced-selection-block">
        <div>
          <strong>Always incompatible promotions</strong>
          <span>These promotions can never be combined.</span>
        </div>

        <div className="selection-grid">
          {otherCoupons.map((coupon) => (
            <label className="check-card" key={coupon.id}>
              <input
                type="checkbox"
                checked={rules.incompatibleCouponIds.includes(coupon.id)}
                onChange={() => toggleId("incompatibleCouponIds", coupon.id)}
              />
              <span>{coupon.name}</span>
            </label>
          ))}
        </div>
      </div>

      {conflicts.length > 0 && (
        <div className="conflict-panel">
          <strong>Potential promotion conflicts</strong>
          <p>
            These active promotions overlap with the current rules. Review
            stacking and priority before saving.
          </p>

          {conflicts.map((conflict) => (
            <article
              className={`conflict-item conflict-item--${conflict.severity}`}
              key={conflict.couponId}
            >
              <strong>{conflict.couponName}</strong>
              <ul>
                {conflict.reasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

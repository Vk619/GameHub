import { Calculator, CheckCircle2, XCircle } from "lucide-react";
import { useMemo, useState } from "react";

import { previewPromotions } from "../services/promotionEngine";
import type {
  Coupon,
  CouponUsageEvent,
  CustomerType,
  PromotionPreviewInput,
  WeekDay,
} from "../types/couponTypes";

interface Props {
  coupons: Coupon[];
  events: CouponUsageEvent[];
  currencySymbol: string;
}

function money(value: number, symbol: string) {
  return `${symbol}${value.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function PromotionPreviewPanel({
  coupons,
  events,
  currencySymbol,
}: Props) {
  const [input, setInput] = useState<PromotionPreviewInput>({
    billAmount: 1200,
    gamingMinutes: 120,
    customerType: "all",
    channel: "gaming",
    day: "saturday",
    time: "18:00",
    selectedCouponIds: coupons.slice(0, 2).map((coupon) => coupon.id),
  });

  const result = useMemo(
    () => previewPromotions(coupons, events, input),
    [coupons, events, input],
  );

  const toggleCoupon = (couponId: string) => {
    setInput((current) => ({
      ...current,
      selectedCouponIds: current.selectedCouponIds.includes(couponId)
        ? current.selectedCouponIds.filter((id) => id !== couponId)
        : [...current.selectedCouponIds, couponId],
    }));
  };

  return (
    <section className="analytics-panel promotion-preview-panel">
      <div className="analytics-panel__header">
        <div>
          <h3>Promotion preview engine</h3>
          <p>
            Simulate eligibility, priority and stacking before connecting Billing.
          </p>
        </div>
        <Calculator size={21} />
      </div>

      <div className="preview-layout">
        <div className="preview-form">
          <div className="coupon-form-grid">
            <label className="settings-field">
              <span>Bill amount ({currencySymbol})</span>
              <input
                type="number"
                value={input.billAmount}
                onChange={(event) =>
                  setInput((current) => ({
                    ...current,
                    billAmount: Number(event.target.value),
                  }))
                }
              />
            </label>

            <label className="settings-field">
              <span>Gaming minutes</span>
              <input
                type="number"
                value={input.gamingMinutes}
                onChange={(event) =>
                  setInput((current) => ({
                    ...current,
                    gamingMinutes: Number(event.target.value),
                  }))
                }
              />
            </label>

            <label className="settings-field">
              <span>Channel</span>
              <select
                value={input.channel}
                onChange={(event) =>
                  setInput((current) => ({
                    ...current,
                    channel:
                      event.target.value as PromotionPreviewInput["channel"],
                  }))
                }
              >
                <option value="walk_in">Walk-in</option>
                <option value="live_floor">Live Floor</option>
                <option value="booking">Booking</option>
                <option value="gaming">Gaming</option>
                <option value="shop">Shop</option>
              </select>
            </label>

            <label className="settings-field">
              <span>Customer type</span>
              <select
                value={input.customerType}
                onChange={(event) =>
                  setInput((current) => ({
                    ...current,
                    customerType: event.target.value as CustomerType,
                  }))
                }
              >
                <option value="all">All</option>
                <option value="new">New</option>
                <option value="returning">Returning</option>
                <option value="member">Member</option>
                <option value="vip">VIP</option>
              </select>
            </label>

            <label className="settings-field">
              <span>Day</span>
              <select
                value={input.day}
                onChange={(event) =>
                  setInput((current) => ({
                    ...current,
                    day: event.target.value as WeekDay,
                  }))
                }
              >
                <option value="monday">Monday</option>
                <option value="tuesday">Tuesday</option>
                <option value="wednesday">Wednesday</option>
                <option value="thursday">Thursday</option>
                <option value="friday">Friday</option>
                <option value="saturday">Saturday</option>
                <option value="sunday">Sunday</option>
              </select>
            </label>

            <label className="settings-field">
              <span>Time</span>
              <input
                type="time"
                value={input.time}
                onChange={(event) =>
                  setInput((current) => ({
                    ...current,
                    time: event.target.value,
                  }))
                }
              />
            </label>
          </div>

          <div className="preview-coupon-picker">
            <strong>Promotions to test</strong>
            <div className="selection-grid">
              {coupons.map((coupon) => (
                <label className="check-card" key={coupon.id}>
                  <input
                    type="checkbox"
                    checked={input.selectedCouponIds.includes(coupon.id)}
                    onChange={() => toggleCoupon(coupon.id)}
                  />
                  <span>
                    {coupon.name} · Priority {coupon.advancedRules.priority}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <aside className="preview-result">
          <h4>Simulation result</h4>

          <dl>
            <div>
              <dt>Original bill</dt>
              <dd>{money(result.originalBill, currencySymbol)}</dd>
            </div>
            <div>
              <dt>Total discount</dt>
              <dd>-{money(result.totalDiscount, currencySymbol)}</dd>
            </div>
            <div className="preview-result__total">
              <dt>Final bill</dt>
              <dd>{money(result.finalBill, currencySymbol)}</dd>
            </div>
          </dl>

          <div className="preview-status-list">
            {result.appliedCouponIds.map((id) => (
              <span className="preview-status preview-status--applied" key={id}>
                <CheckCircle2 size={15} />
                {coupons.find((coupon) => coupon.id === id)?.name}
              </span>
            ))}

            {result.rejectedCouponIds.map((id) => (
              <span className="preview-status preview-status--rejected" key={id}>
                <XCircle size={15} />
                {coupons.find((coupon) => coupon.id === id)?.name}
              </span>
            ))}
          </div>

          {result.messages.length > 0 && (
            <ul className="preview-messages">
              {result.messages.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </section>
  );
}

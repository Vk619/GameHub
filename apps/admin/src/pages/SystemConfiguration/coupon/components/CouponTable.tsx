import {
  Edit3,
  MoreHorizontal,
  Power,
  PowerOff,
  Trash2,
} from "lucide-react";

import type { Coupon, ShopProductOption } from "../types/couponTypes";

interface Props {
  coupons: Coupon[];
  products: ShopProductOption[];
  currencySymbol: string;
  onEdit: (coupon: Coupon) => void;
  onDelete: (coupon: Coupon) => void;
  onToggleStatus: (coupon: Coupon) => void;
}

function statusOf(coupon: Coupon) {
  const today = new Date().toISOString().slice(0, 10);

  if (!coupon.isActive) return { label: "Inactive", tone: "neutral" };
  if (coupon.startDate > today) return { label: "Scheduled", tone: "warning" };
  if (coupon.endDate < today) return { label: "Expired", tone: "danger" };
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    return { label: "Limit reached", tone: "danger" };
  }

  return { label: "Active", tone: "success" };
}

function productName(id: string, products: ShopProductOption[]) {
  return products.find((item) => item.id === id)?.name || "Selected product";
}

function rewardText(
  coupon: Coupon,
  products: ShopProductOption[],
  currencySymbol: string,
) {
  const reward = coupon.rewardConfiguration;

  switch (coupon.discountType) {
    case "percentage":
      return {
        title: `${coupon.discountValue}% off`,
        subtitle:
          coupon.maximumDiscount === null
            ? "No maximum discount"
            : `Maximum ${currencySymbol}${coupon.maximumDiscount.toFixed(2)}`,
      };

    case "fixed":
      return {
        title: `${currencySymbol}${coupon.discountValue.toFixed(2)} off`,
        subtitle: "Fixed amount discount",
      };

    case "free_gaming_time":
      return {
        title: `${reward.freeGamingMinutes} free minutes`,
        subtitle:
          reward.freeGamingPcType === "both"
            ? "Standard and Premium PCs"
            : `${reward.freeGamingPcType} PCs only`,
      };

    case "buy_x_get_y":
      return reward.buyXGetYTarget === "gaming_time"
        ? {
            title: `Buy ${reward.buyGamingMinutes} min`,
            subtitle: `Get ${reward.rewardGamingMinutes} min free`,
          }
        : {
            title: `Buy ${reward.buyQuantity} × ${productName(
              reward.buyProductId,
              products,
            )}`,
            subtitle: `Get ${reward.getQuantity} × ${productName(
              reward.rewardProductId,
              products,
            )} free`,
          };

    case "free_product":
      return {
        title: `${reward.freeProductQuantity} free`,
        subtitle: productName(reward.freeProductId, products),
      };
  }
}

function applicabilityText(coupon: Coupon) {
  const rules = coupon.applicability;
  const channels = [
    rules.walkInSales && "Walk-in sales",
    rules.liveFloor && "Live Floor",
    rules.bookings && "Bookings",
    rules.gamingCharges && "Gaming",
    rules.shopItems && "Shop",
  ].filter(Boolean);

  const extras = [
    rules.customerType !== "all" && `${rules.customerType} customers`,
    rules.timeRestrictionEnabled &&
      `${rules.startTime}–${rules.endTime}`,
    rules.minimumGamingMinutes > 0 &&
      `Min ${rules.minimumGamingMinutes} gaming min`,
  ].filter(Boolean);

  return {
    channels: channels.join(", ") || "No channel selected",
    extras: extras.join(" · ") || "General eligibility",
  };
}

export default function CouponTable({
  coupons,
  products,
  currencySymbol,
  onEdit,
  onDelete,
  onToggleStatus,
}: Props) {
  if (!coupons.length) {
    return (
      <div className="empty-state">
        <h3>No promotions found</h3>
        <p>Change the filters or create a promotion.</p>
      </div>
    );
  }

  return (
    <div className="coupon-table-wrap">
      <table className="coupon-table">
        <thead>
          <tr>
            <th>Promotion</th>
            <th>Reward</th>
            <th>Applicability</th>
            <th>Validity</th>
            <th>Status</th>
            <th aria-label="Actions" />
          </tr>
        </thead>

        <tbody>
          {coupons.map((coupon) => {
            const status = statusOf(coupon);
            const reward = rewardText(coupon, products, currencySymbol);
            const rules = applicabilityText(coupon);

            return (
              <tr key={coupon.id}>
                <td>
                  <div className="coupon-name-cell">
                    <strong>{coupon.name}</strong>
                    <code>
                      {coupon.mode === "manual"
                        ? coupon.code
                        : "AUTOMATIC"}
                    </code>
                    <span>{coupon.discountType.replaceAll("_", " ")}</span>
                  </div>
                </td>

                <td>
                  <strong>{reward.title}</strong>
                  <span className="table-subtext">{reward.subtitle}</span>
                  <span className="table-subtext">
                    Minimum bill: {currencySymbol}
                    {coupon.minimumBill.toFixed(2)}
                  </span>
                </td>

                <td>
                  <strong>{rules.channels}</strong>
                  <span className="table-subtext">{rules.extras}</span>
                </td>

                <td>
                  <strong>{coupon.startDate}</strong>
                  <span className="table-subtext">Until {coupon.endDate}</span>
                </td>

                <td>
                  <span className={`status-pill status-pill--${status.tone}`}>
                    {status.label}
                  </span>
                </td>

                <td>
                  <details className="row-menu">
                    <summary aria-label={`Actions for ${coupon.name}`}>
                      <MoreHorizontal size={18} />
                    </summary>

                    <div className="row-menu__panel">
                      <button type="button" onClick={() => onEdit(coupon)}>
                        <Edit3 size={16} />
                        Edit
                      </button>

                      <button type="button" onClick={() => onToggleStatus(coupon)}>
                        {coupon.isActive ? <PowerOff size={16} /> : <Power size={16} />}
                        {coupon.isActive ? "Deactivate" : "Activate"}
                      </button>

                      <button
                        type="button"
                        className="danger-text"
                        onClick={() => onDelete(coupon)}
                      >
                        <Trash2 size={16} />
                        Delete
                      </button>
                    </div>
                  </details>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

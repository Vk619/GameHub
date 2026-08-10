import {
  BadgeCheck,
  CalendarClock,
  CircleOff,
  TicketPercent,
} from "lucide-react";

interface Props {
  total: number;
  active: number;
  scheduled: number;
  expired: number;
}

export default function CouponSummaryCards({
  total,
  active,
  scheduled,
  expired,
}: Props) {
  const cards = [
    { label: "Total promotions", value: total, icon: TicketPercent },
    { label: "Active", value: active, icon: BadgeCheck },
    { label: "Scheduled", value: scheduled, icon: CalendarClock },
    { label: "Expired", value: expired, icon: CircleOff },
  ];

  return (
    <section className="coupon-summary-grid">
      {cards.map(({ label, value, icon: Icon }) => (
        <article className="coupon-summary-card" key={label}>
          <Icon size={21} />
          <div>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        </article>
      ))}
    </section>
  );
}

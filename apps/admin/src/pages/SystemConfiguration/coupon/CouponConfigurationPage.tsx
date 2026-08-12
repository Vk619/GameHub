import {
  BarChart3,
  Plus,
  RotateCcw,
  Search,
  TicketPercent,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import CouponDialog from "./components/CouponDialog";
import CouponReports from "./components/CouponReports";
import CouponSummaryCards from "./components/CouponSummaryCards";
import CouponTable from "./components/CouponTable";
import { CouponProvider, useCoupons } from "./context/CouponContext";
import { loadCouponUsageEvents } from "./services/couponAnalytics";
import { applyAutoDisableRules } from "./services/promotionEngine";
import { loadShopProductOptions } from "./services/shopProductReader";
import type {
  Coupon,
  CouponSort,
  CouponStatusFilter,
  CouponUsageEvent,
} from "./types/couponTypes";
import "./CouponConfigurationPage.css";

interface Props {
  currencySymbol: string;
}

type ViewTab = "promotions" | "reports";

function getStatus(coupon: Coupon) {
  const today = new Date().toISOString().slice(0, 10);

  if (!coupon.isActive) return "inactive";
  if (coupon.startDate > today) return "scheduled";
  if (coupon.endDate < today) return "expired";
  return "active";
}

function Content({ currencySymbol }: Props) {
  const {
    state,
    upsertCoupon,
    deleteCoupon,
    toggleCouponStatus,
    resetCoupons,
    replaceCoupons,
  } = useCoupons();

  const [activeTab, setActiveTab] = useState<ViewTab>("promotions");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<CouponStatusFilter>("all");
  const [sort, setSort] = useState<CouponSort>("newest");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [notice, setNotice] = useState("");
  const [usageEvents, setUsageEvents] = useState<CouponUsageEvent[]>(() =>
    loadCouponUsageEvents(state.coupons),
  );

  const products = useMemo(() => loadShopProductOptions(), [dialogOpen]);

  useEffect(() => {
    const maintained = applyAutoDisableRules(
      state.coupons,
      usageEvents,
    );

    if (JSON.stringify(maintained) !== JSON.stringify(state.coupons)) {
      replaceCoupons(maintained);
      setNotice(
        "One or more promotions were auto-disabled by expiry or usage rules.",
      );
    }
  }, [replaceCoupons, state.coupons, usageEvents]);

  const summary = useMemo(() => {
    const statuses = state.coupons.map(getStatus);

    return {
      total: state.coupons.length,
      active: statuses.filter((status) => status === "active").length,
      scheduled: statuses.filter((status) => status === "scheduled").length,
      expired: statuses.filter((status) => status === "expired").length,
    };
  }, [state.coupons]);

  const visibleCoupons = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = state.coupons.filter((coupon) => {
      const matchesSearch =
        !query ||
        coupon.code.toLowerCase().includes(query) ||
        coupon.name.toLowerCase().includes(query) ||
        coupon.description.toLowerCase().includes(query) ||
        coupon.discountType.replaceAll("_", " ").includes(query) ||
        coupon.mode.includes(query);

      const matchesStatus =
        statusFilter === "all" || getStatus(coupon) === statusFilter;

      return matchesSearch && matchesStatus;
    });

    return [...filtered].sort((a, b) => {
      if (sort === "name-asc") return a.name.localeCompare(b.name);
      if (sort === "code-asc") return a.code.localeCompare(b.code);
      if (sort === "end-date-asc") return a.endDate.localeCompare(b.endDate);
      if (sort === "usage-desc") {
        const uses = (id: string) =>
          usageEvents.filter((event) => event.couponId === id).length;
        return uses(b.id) - uses(a.id);
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [search, sort, state.coupons, statusFilter, usageEvents]);

  const removeCoupon = (coupon: Coupon) => {
    const label = coupon.mode === "manual" ? coupon.code : coupon.name;
    if (!window.confirm(`Delete promotion "${label}"?`)) return;

    deleteCoupon(coupon.id);
    setNotice("Promotion deleted.");
  };

  return (
    <section className="coupon-configuration-page">
      <nav className="coupon-module-tabs" aria-label="Coupon module views">
        <button
          type="button"
          className={activeTab === "promotions" ? "is-active" : ""}
          onClick={() => setActiveTab("promotions")}
        >
          <TicketPercent size={17} />
          Promotions
        </button>
        <button
          type="button"
          className={activeTab === "reports" ? "is-active" : ""}
          onClick={() => setActiveTab("reports")}
        >
          <BarChart3 size={17} />
          Reports & Analytics
        </button>
      </nav>

      {notice && (
        <div className="shop-notice">
          {notice}
          <button type="button" onClick={() => setNotice("")}>
            Dismiss
          </button>
        </div>
      )}

      {activeTab === "reports" ? (
        <CouponReports
          coupons={state.coupons}
          events={usageEvents}
          currencySymbol={currencySymbol}
          onEventsChange={setUsageEvents}
          onNotice={setNotice}
        />
      ) : (
        <>
          <div className="coupon-toolbar">
            <div>
              <p className="settings-card__eyebrow">Step 8.4 · Parts 1–3</p>
              <h2>Coupon & Promotion Configuration</h2>
              <span>
                Create promotions and control their applicability rules.
              </span>
            </div>

            <div className="button-row">
              <button
                type="button"
                className="settings-button settings-button--secondary"
                onClick={() => {
                  if (window.confirm("Reset sample promotions?")) {
                    resetCoupons();
                    setNotice("Sample promotions restored.");
                  }
                }}
              >
                <RotateCcw size={17} />
                Reset samples
              </button>

              <button
                type="button"
                className="settings-button settings-button--primary"
                onClick={() => {
                  setEditingCoupon(null);
                  setDialogOpen(true);
                }}
              >
                <Plus size={17} />
                Create promotion
              </button>
            </div>
          </div>

          <CouponSummaryCards {...summary} />

          <section className="promotion-type-strip">
            <span>Available capabilities</span>
            <div>
              <strong>Manual & Automatic</strong>
              <strong>Sales Channels</strong>
              <strong>Products & Categories</strong>
              <strong>PC Types & Groups</strong>
              <strong>Days & Time Window</strong>
              <strong>Customer Segments</strong>
            </div>
          </section>

          <section className="coupon-catalogue">
            <div className="coupon-filters">
              <label className="search-box">
                <Search size={18} />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search code, name, type or mode"
                />
              </label>

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as CouponStatusFilter)
                }
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="scheduled">Scheduled</option>
                <option value="expired">Expired</option>
              </select>

              <select
                value={sort}
                onChange={(event) =>
                  setSort(event.target.value as CouponSort)
                }
              >
                <option value="newest">Newest first</option>
                <option value="name-asc">Name A–Z</option>
                <option value="code-asc">Code A–Z</option>
                <option value="end-date-asc">Expiry date</option>
                <option value="usage-desc">Most used</option>
              </select>
            </div>

            <div className="catalogue-summary">
              <TicketPercent size={18} />
              Showing {visibleCoupons.length} of {state.coupons.length} promotions
            </div>

            <CouponTable
              coupons={visibleCoupons}
              products={products}
              currencySymbol={currencySymbol}
              onEdit={(coupon) => {
                setEditingCoupon(coupon);
                setDialogOpen(true);
              }}
              onDelete={removeCoupon}
              onToggleStatus={(coupon) => {
                toggleCouponStatus(coupon.id);
                setNotice(
                  coupon.isActive
                    ? "Promotion deactivated."
                    : "Promotion activated.",
                );
              }}
            />
          </section>

          <CouponDialog
            open={dialogOpen}
            coupon={editingCoupon}
            coupons={state.coupons}
            currencySymbol={currencySymbol}
            onClose={() => setDialogOpen(false)}
            onSave={(coupon) => {
              upsertCoupon(coupon);
              setNotice(
                editingCoupon ? "Promotion updated." : "Promotion created.",
              );
            }}
            onError={setNotice}
          />
        </>
      )}
    </section>
  );
}

export default function CouponConfigurationPage({
  currencySymbol,
}: Props) {
  return (
    <CouponProvider>
      <Content currencySymbol={currencySymbol} />
    </CouponProvider>
  );
}

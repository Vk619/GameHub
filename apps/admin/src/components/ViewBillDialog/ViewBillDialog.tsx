import "./ViewBillDialog.css";

import {
  BadgePercent,
  Clock3,
  Gamepad2,
  IndianRupee,
  Package,
  ReceiptText,
  ShoppingBag,
  User,
  X,
} from "lucide-react";

import type {
  GamingStation,
} from "../../types/GamingStation";

import type {
  StationSession,
} from "../../types/StationSession";

import type {
  ShopOrder,
  ShopOrderItem,
} from "../../types/ShopOrder";

interface ViewBillDialogProps {
  station: GamingStation;

  session: StationSession;

  orders: ShopOrder[];

  onClose: () => void;
}

interface CombinedShopItem {
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
}

function formatCurrency(
  amount: number,
) {
  return new Intl.NumberFormat(
    "en-IN",
    {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    },
  ).format(amount);
}

function formatDateTime(
  date: Date,
) {
  return new Intl.DateTimeFormat(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    },
  ).format(date);
}

function formatDuration(
  totalSeconds: number,
) {
  const totalMinutes =
    Math.max(
      0,
      Math.floor(
        totalSeconds / 60,
      ),
    );

  const hours =
    Math.floor(
      totalMinutes / 60,
    );

  const minutes =
    totalMinutes % 60;

  if (
    hours > 0 &&
    minutes > 0
  ) {
    return `${hours} hr ${minutes} min`;
  }

  if (hours > 0) {
    return `${hours} hr`;
  }

  return `${minutes} min`;
}

function combineShopItems(
  orders: ShopOrder[],
): CombinedShopItem[] {
  const itemMap =
    new Map<
      number,
      CombinedShopItem
    >();

  orders.forEach(
    (order) => {
      order.items.forEach(
        (
          item: ShopOrderItem,
        ) => {
          const existingItem =
            itemMap.get(
              item.productId,
            );

          if (existingItem) {
            itemMap.set(
              item.productId,
              {
                ...existingItem,

                quantity:
                  existingItem.quantity +
                  item.quantity,

                totalPrice:
                  existingItem.totalPrice +
                  item.totalPrice,
              },
            );

            return;
          }

          itemMap.set(
            item.productId,
            {
              productId:
                item.productId,

              productName:
                item.productName,

              unitPrice:
                item.unitPrice,

              quantity:
                item.quantity,

              totalPrice:
                item.totalPrice,
            },
          );
        },
      );
    },
  );

  return Array.from(
    itemMap.values(),
  );
}

function ViewBillDialog({
  station,
  session,
  orders,
  onClose,
}: ViewBillDialogProps) {
  const combinedShopItems =
    combineShopItems(
      orders,
    );

  const subtotal =
    session.gamingAmount +
    session.extensionAmount +
    session.shopAmount;

  return (
    <div
      className="view-bill-overlay"
      onMouseDown={
        onClose
      }
    >
      <section
        className="view-bill-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="view-bill-title"
        onMouseDown={(
          event,
        ) =>
          event.stopPropagation()
        }
      >
        <div className="view-bill-accent" />

        {/* HEADER */}

        <header className="view-bill-header">
          <div className="view-bill-brand">
            <div className="view-bill-brand-icon">
              <ReceiptText
                size={23}
              />
            </div>

            <div>
              <span>
                ZAMZ GAMING
              </span>

              <h2 id="view-bill-title">
                Current Bill
              </h2>
            </div>
          </div>

          <button
            type="button"
            className="view-bill-close"
            onClick={
              onClose
            }
            aria-label="Close bill"
          >
            <X size={20} />
          </button>
        </header>

        {/* SESSION INFORMATION */}

        <div className="view-bill-session-grid">
          <div className="view-bill-info-card">
            <Gamepad2
              size={18}
            />

            <div>
              <span>
                Station
              </span>

              <strong>
                {station.name}
              </strong>
            </div>
          </div>

          <div className="view-bill-info-card">
            <User
              size={18}
            />

            <div>
              <span>
                Customer
              </span>

              <strong>
                {session.customer}
              </strong>
            </div>
          </div>

          <div className="view-bill-info-card">
            <Package
              size={18}
            />

            <div>
              <span>
                Package
              </span>

              <strong>
                {
                  session.packageName
                }
              </strong>
            </div>
          </div>

          <div className="view-bill-info-card">
            <Clock3
              size={18}
            />

            <div>
              <span>
                Duration
              </span>

              <strong>
                {formatDuration(
                  session.durationSeconds,
                )}
              </strong>
            </div>
          </div>
        </div>

        <div className="view-bill-time-row">
          <span>
            Session started
          </span>

          <strong>
            {formatDateTime(
              session.startedAt,
            )}
          </strong>
        </div>

        {/* BILL DETAILS */}

        <div className="view-bill-content">
          <section className="view-bill-section">
            <div className="view-bill-section-title">
              <IndianRupee
                size={17}
              />

              <h3>
                Gaming Charges
              </h3>
            </div>

            <div className="view-bill-line">
              <div>
                <strong>
                  {
                    session.packageName
                  }
                </strong>

                <span>
                  Base gaming package
                </span>
              </div>

              <strong>
                {formatCurrency(
                  session.gamingAmount,
                )}
              </strong>
            </div>

            {session.extensionAmount >
              0 && (
              <div className="view-bill-line">
                <div>
                  <strong>
                    Session Extension
                  </strong>

                  <span>
                    Additional gaming
                    time
                  </span>
                </div>

                <strong>
                  {formatCurrency(
                    session.extensionAmount,
                  )}
                </strong>
              </div>
            )}
          </section>

          {/* SHOP ITEMS */}

          <section className="view-bill-section">
            <div className="view-bill-section-title">
              <ShoppingBag
                size={17}
              />

              <h3>
                Shop Items
              </h3>
            </div>

            {combinedShopItems.length ===
            0 ? (
              <div className="view-bill-empty">
                No shop products added
                to this session.
              </div>
            ) : (
              <div className="view-bill-shop-list">
                {combinedShopItems.map(
                  (item) => (
                    <div
                      key={
                        item.productId
                      }
                      className="view-bill-shop-item"
                    >
                      <div>
                        <strong>
                          {
                            item.productName
                          }
                        </strong>

                        <span>
                          {
                            item.quantity
                          }{" "}
                          ×{" "}
                          {formatCurrency(
                            item.unitPrice,
                          )}
                        </span>
                      </div>

                      <strong>
                        {formatCurrency(
                          item.totalPrice,
                        )}
                      </strong>
                    </div>
                  ),
                )}
              </div>
            )}

            <div className="view-bill-section-total">
              <span>
                Shop Total
              </span>

              <strong>
                {formatCurrency(
                  session.shopAmount,
                )}
              </strong>
            </div>
          </section>

          {/* COUPON */}

          {session.discountAmount >
            0 && (
            <section className="view-bill-section view-bill-coupon-section">
              <div className="view-bill-section-title">
                <BadgePercent
                  size={17}
                />

                <h3>
                  Coupon Discount
                </h3>
              </div>

              <div className="view-bill-line">
                <div>
                  <strong>
                    {session.couponCode ??
                      "Coupon"}
                  </strong>

                  <span>
                    Discount applied
                  </span>
                </div>

                <strong className="view-bill-discount">
                  -
                  {formatCurrency(
                    session.discountAmount,
                  )}
                </strong>
              </div>
            </section>
          )}
        </div>

        {/* TOTAL */}

        <footer className="view-bill-footer">
          <div className="view-bill-totals">
            <div>
              <span>
                Subtotal
              </span>

              <strong>
                {formatCurrency(
                  subtotal,
                )}
              </strong>
            </div>

            <div>
              <span>
                Discount
              </span>

              <strong className="view-bill-discount">
                -
                {formatCurrency(
                  session.discountAmount,
                )}
              </strong>
            </div>

            <div className="view-bill-grand-total">
              <span>
                Grand Total
              </span>

              <strong>
                {formatCurrency(
                  session.totalAmount,
                )}
              </strong>
            </div>
          </div>

          <button
            type="button"
            className="view-bill-done-button"
            onClick={
              onClose
            }
          >
            Close Bill
          </button>
        </footer>
      </section>
    </div>
  );
}

export default ViewBillDialog;
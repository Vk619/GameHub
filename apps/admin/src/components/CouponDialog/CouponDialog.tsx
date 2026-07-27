import "./CouponDialog.css";

import {
  useMemo,
  useState,
} from "react";

import {
  BadgePercent,
  Check,
  Tag,
  Trash2,
  X,
} from "lucide-react";

import type { GamingStation } from "../../types/GamingStation";
import type { StationSession } from "../../types/StationSession";

import { useCouponContext } from "../../context/CouponContext";
import { useStationSessionContext } from "../../context/StationSessionContext";

interface CouponDialogProps {
  station: GamingStation;
  session: StationSession;
  onClose: () => void;
}

function CouponDialog({
  station,
  session,
  onClose,
}: CouponDialogProps) {
  const {
    activeCoupons,
    validateCoupon,
  } = useCouponContext();

  const {
    applyCouponToSession,
    removeCouponFromSession,
  } = useStationSessionContext();

  const [
    couponCode,
    setCouponCode,
  ] = useState(
    session.couponCode ?? "",
  );

  const [
    message,
    setMessage,
  ] = useState("");

  const [
    isError,
    setIsError,
  ] = useState(false);

  const subtotal =
    useMemo(() => {
      return (
        session.gamingAmount +
        session.extensionAmount +
        session.shopAmount
      );
    }, [session]);

  function handleApply(
    code?: string,
  ) {
    const codeToApply =
      (
        code ??
        couponCode
      )
        .trim()
        .toUpperCase();

    if (!codeToApply) {
      setIsError(true);

      setMessage(
        "Please enter or select a coupon.",
      );

      return;
    }

    const validation =
      validateCoupon(
        codeToApply,
        subtotal,
      );

    if (
      !validation.success ||
      !validation.coupon
    ) {
      setIsError(true);

      setMessage(
        validation.message ??
          "Coupon could not be applied.",
      );

      return;
    }

    const result =
      applyCouponToSession({
        stationId:
          station.id,

        couponId:
          validation.coupon.id,

        couponCode:
          validation.coupon.code,

        discountAmount:
          validation.discountAmount,
      });

    if (!result.success) {
      setIsError(true);

      setMessage(
        result.message ??
          "Unable to apply coupon.",
      );

      return;
    }

    setCouponCode(
      validation.coupon.code,
    );

    setIsError(false);

    setMessage(
      `${validation.coupon.code} applied. You save ₹${validation.discountAmount}.`,
    );
  }

  function handleRemove() {
    const result =
      removeCouponFromSession(
        station.id,
      );

    if (!result.success) {
      setIsError(true);

      setMessage(
        result.message ??
          "Unable to remove coupon.",
      );

      return;
    }

    setCouponCode("");

    setIsError(false);

    setMessage(
      "Coupon removed.",
    );
  }

  return (
    <div
      className="coupon-dialog-overlay"
      onMouseDown={
        onClose
      }
    >
      <div
        className="coupon-dialog"
        onMouseDown={(
          event,
        ) =>
          event.stopPropagation()
        }
      >
        <div className="coupon-dialog-header">
          <div>
            <div className="coupon-dialog-title">
              <BadgePercent
                size={23}
              />

              <h2>
                Apply Coupon
              </h2>
            </div>

            <p>
              {station.name}
              {" • "}
              {session.customer}
            </p>
          </div>

          <button
            type="button"
            className="coupon-close"
            onClick={
              onClose
            }
          >
            <X size={20} />
          </button>
        </div>

        <div className="coupon-dialog-body">
          <div className="coupon-bill-preview">
            <div>
              <span>
                Gaming
              </span>

              <strong>
                ₹
                {
                  session.gamingAmount
                }
              </strong>
            </div>

            <div>
              <span>
                Extensions
              </span>

              <strong>
                ₹
                {
                  session.extensionAmount
                }
              </strong>
            </div>

            <div>
              <span>
                Shop
              </span>

              <strong>
                ₹
                {
                  session.shopAmount
                }
              </strong>
            </div>

            <div className="coupon-subtotal">
              <span>
                Subtotal
              </span>

              <strong>
                ₹{subtotal}
              </strong>
            </div>

            {session.discountAmount >
              0 && (
              <div className="coupon-discount-row">
                <span>
                  Discount
                  {session.couponCode
                    ? ` (${session.couponCode})`
                    : ""}
                </span>

                <strong>
                  -₹
                  {
                    session.discountAmount
                  }
                </strong>
              </div>
            )}

            <div className="coupon-final-total">
              <span>
                Current Total
              </span>

              <strong>
                ₹
                {
                  session.totalAmount
                }
              </strong>
            </div>
          </div>

          <div className="coupon-entry">
            <label>
              Coupon Code
            </label>

            <div className="coupon-entry-row">
              <div className="coupon-input">
                <Tag
                  size={17}
                />

                <input
                  value={
                    couponCode
                  }
                  placeholder="Enter coupon code"
                  onChange={(
                    event,
                  ) => {
                    setCouponCode(
                      event.target.value.toUpperCase(),
                    );

                    setMessage("");
                  }}
                  onKeyDown={(
                    event,
                  ) => {
                    if (
                      event.key ===
                      "Enter"
                    ) {
                      handleApply();
                    }
                  }}
                />
              </div>

              <button
                type="button"
                className="coupon-apply-button"
                onClick={() =>
                  handleApply()
                }
              >
                Apply
              </button>
            </div>
          </div>

          <div className="coupon-section-heading">
            Available Coupons
          </div>

          <div className="coupon-list">
            {activeCoupons.length ===
            0 ? (
              <div className="coupon-empty">
                No active coupons.
              </div>
            ) : (
              activeCoupons.map(
                (coupon) => {
                  const validation =
                    validateCoupon(
                      coupon.code,
                      subtotal,
                    );

                  const isApplied =
                    session.couponId ===
                    coupon.id;

                  return (
                    <button
                      type="button"
                      key={
                        coupon.id
                      }
                      className={`coupon-card ${
                        isApplied
                          ? "applied"
                          : ""
                      }`}
                      onClick={() =>
                        handleApply(
                          coupon.code,
                        )
                      }
                    >
                      <div className="coupon-card-icon">
                        <BadgePercent
                          size={21}
                        />
                      </div>

                      <div className="coupon-card-info">
                        <div className="coupon-card-top">
                          <strong>
                            {
                              coupon.code
                            }
                          </strong>

                          {isApplied && (
                            <span className="coupon-applied-badge">
                              <Check
                                size={12}
                              />
                              Applied
                            </span>
                          )}
                        </div>

                        <span>
                          {
                            coupon.name
                          }
                        </span>

                        <small>
                          Minimum bill ₹
                          {
                            coupon.minimumAmount
                          }
                        </small>

                        {!validation.success && (
                          <small className="coupon-not-eligible">
                            {
                              validation.message
                            }
                          </small>
                        )}

                        {validation.success && (
                          <small className="coupon-saving">
                            Save ₹
                            {
                              validation.discountAmount
                            }
                          </small>
                        )}
                      </div>
                    </button>
                  );
                },
              )
            )}
          </div>

          {message && (
            <div
              className={
                isError
                  ? "coupon-message error"
                  : "coupon-message success"
              }
            >
              {message}
            </div>
          )}
        </div>

        <div className="coupon-dialog-footer">
          {session.couponId ? (
            <button
              type="button"
              className="coupon-remove-button"
              onClick={
                handleRemove
              }
            >
              <Trash2
                size={16}
              />

              Remove Coupon
            </button>
          ) : (
            <span />
          )}

          <button
            type="button"
            className="coupon-done-button"
            onClick={
              onClose
            }
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

export default CouponDialog;
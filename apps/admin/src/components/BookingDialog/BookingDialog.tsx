import "./BookingDialog.css";

import {
  useMemo,
  useState,
} from "react";

import {
  BadgePercent,
  CalendarDays,
  Gamepad2,
  IndianRupee,
  Minus,
  Package,
  Phone,
  Plus,
  ShoppingBag,
  Tag,
  User,
  UtensilsCrossed,
  X,
} from "lucide-react";

import type { GamingStation } from "../../types/GamingStation";
import type { TimePackage } from "../../types/TimePackage";
import type { BookingShopItem } from "../../types/Booking";

import { stationCategories } from "../../data/stationCategories";

import { useShopContext } from "../../context/ShopContext";
import { useCouponContext } from "../../context/CouponContext";

import CalendarPicker from "../CalendarPicker/CalendarPicker";
import TimePicker from "../TimePicker/TimePicker";

export interface CreateBookingData {
  customerName: string;
  phoneNumber: string;

  stationId: number;
  stationName: string;
  stationType: GamingStation["stationType"];

  categoryId: number;
  categoryName: string;

  bookingDate: string;
  startTime: string;

  packageId: number;
  packageName: string;

  durationMinutes: number;

  gamingAmount: number;

  shopItems: BookingShopItem[];
  shopAmount: number;

  couponId?: number;
  couponCode?: string;

  discountAmount: number;

  subtotal: number;
  finalAmount: number;
}

interface BookingDialogProps {
  stations: GamingStation[];

  /*
    Later Live Floor can provide this
    so the selected station is already
    filled in.
  */
  initialStationId?: number;

  errorMessage?: string;

  onClose: () => void;

  onCreate: (
    bookingData: CreateBookingData,
  ) => void;
}

type ShopTab =
  | "Snack"
  | "Accessory";

function BookingDialog({
  stations,
  initialStationId,
  errorMessage = "",
  onClose,
  onCreate,
}: BookingDialogProps) {
  const {
    activeProducts,
  } = useShopContext();

  const {
    activeCoupons,
    validateCoupon,
  } = useCouponContext();

  const [
    customerName,
    setCustomerName,
  ] = useState("");

  const [
    phoneNumber,
    setPhoneNumber,
  ] = useState("");

  const [
    selectedStationId,
    setSelectedStationId,
  ] = useState(
    initialStationId
      ? String(initialStationId)
      : "",
  );

  const [
    bookingDate,
    setBookingDate,
  ] = useState("");

  const [
    startTime,
    setStartTime,
  ] = useState("");

  const [
    selectedPackageId,
    setSelectedPackageId,
  ] = useState("");

  const [
    shopTab,
    setShopTab,
  ] = useState<ShopTab>(
    "Snack",
  );

  const [
    quantities,
    setQuantities,
  ] = useState<
    Record<number, number>
  >({});

  const [
    couponCode,
    setCouponCode,
  ] = useState("");

  const [
    appliedCouponId,
    setAppliedCouponId,
  ] = useState<number | undefined>(
    undefined,
  );

  const [
    appliedCouponCode,
    setAppliedCouponCode,
  ] = useState<string | undefined>(
    undefined,
  );

  const [
    discountAmount,
    setDiscountAmount,
  ] = useState(0);

  const [
    couponMessage,
    setCouponMessage,
  ] = useState("");

  const [
    couponError,
    setCouponError,
  ] = useState(false);

  const [
    validationError,
    setValidationError,
  ] = useState("");

  /*
    Only active stations should
    appear in booking.
  */
  const availableStations =
    useMemo(() => {
      return stations.filter(
        (station) =>
          station.active &&
          station.status !==
            "Maintenance" &&
          station.status !==
            "Offline",
      );
    }, [stations]);

  const selectedStation =
    useMemo(() => {
      if (!selectedStationId) {
        return undefined;
      }

      return stations.find(
        (station) =>
          station.id ===
          Number(
            selectedStationId,
          ),
      );
    }, [
      stations,
      selectedStationId,
    ]);

  const selectedCategory =
    useMemo(() => {
      if (!selectedStation) {
        return undefined;
      }

      return stationCategories.find(
        (category) =>
          category.id ===
          selectedStation.categoryId,
      );
    }, [selectedStation]);

  const availablePackages =
    useMemo(() => {
      if (!selectedCategory) {
        return [];
      }

      return selectedCategory
        .timePackages
        .filter(
          (timePackage) =>
            timePackage.active,
        );
    }, [selectedCategory]);

  const selectedPackage =
    useMemo(() => {
      if (!selectedPackageId) {
        return undefined;
      }

      return availablePackages.find(
        (timePackage) =>
          timePackage.id ===
          Number(
            selectedPackageId,
          ),
      );
    }, [
      availablePackages,
      selectedPackageId,
    ]);

  const visibleProducts =
    useMemo(() => {
      return activeProducts.filter(
        (product) =>
          product.category ===
          shopTab,
      );
    }, [
      activeProducts,
      shopTab,
    ]);

  const selectedShopItems =
    useMemo(() => {
      return activeProducts
        .filter(
          (product) =>
            (
              quantities[
                product.id
              ] ?? 0
            ) > 0,
        )
        .map(
          (
            product,
          ): BookingShopItem => {
            const quantity =
              quantities[
                product.id
              ] ?? 0;

            return {
              productId:
                product.id,

              productName:
                product.name,

              category:
                product.category,

              unitPrice:
                product.price,

              quantity,

              totalPrice:
                product.price *
                quantity,
            };
          },
        );
    }, [
      activeProducts,
      quantities,
    ]);

  const shopAmount =
    useMemo(() => {
      return selectedShopItems.reduce(
        (
          total,
          item,
        ) =>
          total +
          item.totalPrice,
        0,
      );
    }, [selectedShopItems]);

  const gamingAmount =
    selectedPackage?.price ??
    0;

  const subtotal =
    gamingAmount +
    shopAmount;

  /*
    If the cart/package changes
    after applying a coupon,
    recalculate it against the
    current subtotal.
  */
  const currentCouponResult =
    useMemo(() => {
      if (
        !appliedCouponCode
      ) {
        return null;
      }

      return validateCoupon(
        appliedCouponCode,
        subtotal,
      );
    }, [
      appliedCouponCode,
      subtotal,
      validateCoupon,
    ]);

  const effectiveDiscount =
    currentCouponResult?.success
      ? currentCouponResult
          .discountAmount
      : 0;

  const finalAmount =
    Math.max(
      0,
      subtotal -
        effectiveDiscount,
    );

  function handleStationChange(
    value: string,
  ) {
    setSelectedStationId(
      value,
    );

    /*
      Package belongs to category,
      so clear package when station
      changes.
    */
    setSelectedPackageId("");

    clearCoupon();
  }

  function increaseProduct(
    productId: number,
  ) {
    const product =
      activeProducts.find(
        (item) =>
          item.id ===
          productId,
      );

    if (
      !product ||
      !product.available
    ) {
      return;
    }

    setQuantities(
      (current) => ({
        ...current,

        [productId]:
          (
            current[
              productId
            ] ?? 0
          ) + 1,
      }),
    );
  }

  function decreaseProduct(
    productId: number,
  ) {
    setQuantities(
      (current) => ({
        ...current,

        [productId]:
          Math.max(
            0,
            (
              current[
                productId
              ] ?? 0
            ) - 1,
          ),
      }),
    );
  }

  function clearCoupon() {
    setCouponCode("");

    setAppliedCouponId(
      undefined,
    );

    setAppliedCouponCode(
      undefined,
    );

    setDiscountAmount(0);

    setCouponMessage("");

    setCouponError(false);
  }

  function handleApplyCoupon(
    code?: string,
  ) {
    const selectedCode =
      (
        code ??
        couponCode
      )
        .trim()
        .toUpperCase();

    if (!selectedCode) {
      setCouponError(true);

      setCouponMessage(
        "Please enter or select a coupon.",
      );

      return;
    }

    const result =
      validateCoupon(
        selectedCode,
        subtotal,
      );

    if (
      !result.success ||
      !result.coupon
    ) {
      setCouponError(true);

      setCouponMessage(
        result.message ??
          "Coupon could not be applied.",
      );

      return;
    }

    setCouponCode(
      result.coupon.code,
    );

    setAppliedCouponId(
      result.coupon.id,
    );

    setAppliedCouponCode(
      result.coupon.code,
    );

    setDiscountAmount(
      result.discountAmount,
    );

    setCouponError(false);

    setCouponMessage(
      `${result.coupon.code} applied. You save ₹${result.discountAmount}.`,
    );
  }

  function handleSubmit(
    event:
      React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setValidationError("");

    const trimmedCustomerName =
      customerName.trim();

    const trimmedPhoneNumber =
      phoneNumber.trim();

    if (!trimmedCustomerName) {
      setValidationError(
        "Please enter the customer name.",
      );

      return;
    }

    if (!trimmedPhoneNumber) {
      setValidationError(
        "Please enter the phone number.",
      );

      return;
    }

    if (
      !/^\d{10}$/.test(
        trimmedPhoneNumber,
      )
    ) {
      setValidationError(
        "Please enter a valid 10-digit phone number.",
      );

      return;
    }

    if (!selectedStation) {
      setValidationError(
        "Please select a gaming station.",
      );

      return;
    }

    if (!selectedCategory) {
      setValidationError(
        "The selected station category could not be found.",
      );

      return;
    }

    if (!bookingDate) {
      setValidationError(
        "Please select a booking date.",
      );

      return;
    }

    if (!startTime) {
      setValidationError(
        "Please select a start time.",
      );

      return;
    }

    if (!selectedPackage) {
      setValidationError(
        "Please select a time package.",
      );

      return;
    }

    /*
      If a coupon was applied earlier
      but became invalid because the
      subtotal changed, stop creation.
    */
    if (
      appliedCouponCode &&
      !currentCouponResult?.success
    ) {
      setValidationError(
        currentCouponResult?.message ??
          "The applied coupon is no longer valid for this booking total.",
      );

      return;
    }

    onCreate({
      customerName:
        trimmedCustomerName,

      phoneNumber:
        trimmedPhoneNumber,

      stationId:
        selectedStation.id,

      stationName:
        selectedStation.name,

      stationType:
        selectedStation.stationType,

      categoryId:
        selectedStation.categoryId,

      categoryName:
        selectedStation.categoryName,

      bookingDate,

      startTime,

      packageId:
        selectedPackage.id,

      packageName:
        selectedPackage.name,

      durationMinutes:
        selectedPackage.durationMinutes,

      gamingAmount:
        selectedPackage.price,

      shopItems:
        selectedShopItems,

      shopAmount,

      couponId:
        appliedCouponId,

      couponCode:
        appliedCouponCode,

      discountAmount:
        effectiveDiscount,

      subtotal,

      finalAmount,
    });
  }

  return (
    <div
      className="booking-dialog-overlay"
      onMouseDown={onClose}
    >
      <div
        className="booking-dialog"
        onMouseDown={(event) =>
          event.stopPropagation()
        }
      >
        <div className="booking-dialog-header">
          <div>
            <div className="booking-dialog-title-row">
              <CalendarDays
                size={22}
              />

              <h2>
                New Booking
              </h2>
            </div>

            <p>
              Reserve any ZAMZ gaming
              station and build the
              complete customer order.
            </p>
          </div>

          <button
            type="button"
            className="booking-dialog-close"
            onClick={onClose}
            aria-label="Close booking dialog"
          >
            <X size={20} />
          </button>
        </div>

        <form
          className="booking-form"
          onSubmit={handleSubmit}
        >
          {/* =====================
              CUSTOMER
          ====================== */}

          <section className="booking-section">
            <div className="booking-section-title">
              <User size={18} />

              <div>
                <h3>
                  Customer
                </h3>

                <span>
                  Customer contact
                  information
                </span>
              </div>
            </div>

            <div className="booking-form-grid">
              <div className="booking-form-group">
                <label>
                  Customer Name
                </label>

                <div className="booking-input-wrapper">
                  <User
                    size={17}
                  />

                  <input
                    type="text"
                    placeholder="Enter customer name"
                    value={
                      customerName
                    }
                    onChange={(
                      event,
                    ) =>
                      setCustomerName(
                        event.target
                          .value,
                      )
                    }
                  />
                </div>
              </div>

              <div className="booking-form-group">
                <label>
                  Phone Number
                </label>

                <div className="booking-input-wrapper">
                  <Phone
                    size={17}
                  />

                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="10-digit mobile number"
                    value={
                      phoneNumber
                    }
                    onChange={(
                      event,
                    ) => {
                      const value =
                        event.target
                          .value
                          .replace(
                            /\D/g,
                            "",
                          );

                      setPhoneNumber(
                        value,
                      );
                    }}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* =====================
              STATION + TIME
          ====================== */}

          <section className="booking-section">
            <div className="booking-section-title">
              <Gamepad2
                size={18}
              />

              <div>
                <h3>
                  Gaming Reservation
                </h3>

                <span>
                  Select station, date,
                  time and package
                </span>
              </div>
            </div>

            <div className="booking-form-grid">
              <div className="booking-form-group">
                <label>
                  Gaming Station
                </label>

                <div className="booking-input-wrapper booking-select-wrapper">
                  <Gamepad2
                    size={17}
                  />

                  <select
                    value={
                      selectedStationId
                    }
                    onChange={(
                      event,
                    ) =>
                      handleStationChange(
                        event.target
                          .value,
                      )
                    }
                  >
                    <option value="">
                      Select station
                    </option>

                    {availableStations.map(
                      (
                        station,
                      ) => (
                        <option
                          key={
                            station.id
                          }
                          value={
                            station.id
                          }
                        >
                          {
                            station.name
                          }{" "}
                          —{" "}
                          {
                            station.categoryName
                          }
                        </option>
                      ),
                    )}
                  </select>
                </div>
              </div>

              <div className="booking-form-group">
                <label>
                  Time Package
                </label>

                <div className="booking-input-wrapper booking-select-wrapper">
                  <Package
                    size={17}
                  />

                  <select
                    value={
                      selectedPackageId
                    }
                    disabled={
                      !selectedStation
                    }
                    onChange={(
                      event,
                    ) => {
                      setSelectedPackageId(
                        event.target
                          .value,
                      );

                      clearCoupon();
                    }}
                  >
                    <option value="">
                      {selectedStation
                        ? "Select package"
                        : "Select station first"}
                    </option>

                    {availablePackages.map(
                      (
                        timePackage:
                          TimePackage,
                      ) => (
                        <option
                          key={
                            timePackage.id
                          }
                          value={
                            timePackage.id
                          }
                        >
                          {
                            timePackage.name
                          }{" "}
                          — ₹
                          {
                            timePackage.price
                          }
                        </option>
                      ),
                    )}
                  </select>
                </div>
              </div>

              <div className="booking-form-group">
                <label>
                  Booking Date
                </label>

                <CalendarPicker
                  value={
                    bookingDate
                  }
                  onChange={
                    setBookingDate
                  }
                />
              </div>

              <div className="booking-form-group">
                <label>
                  Start Time
                </label>

                <TimePicker
                  value={
                    startTime
                  }
                  onChange={
                    setStartTime
                  }
                />
              </div>
            </div>

            {selectedStation &&
              selectedPackage && (
                <div className="booking-package-summary">
                  <div>
                    <span>
                      Station
                    </span>

                    <strong>
                      {
                        selectedStation.name
                      }
                    </strong>
                  </div>

                  <div>
                    <span>
                      Package
                    </span>

                    <strong>
                      {
                        selectedPackage.name
                      }
                    </strong>
                  </div>

                  <div>
                    <span>
                      Gaming Amount
                    </span>

                    <strong>
                      ₹
                      {
                        selectedPackage.price
                      }
                    </strong>
                  </div>
                </div>
              )}
          </section>

          {/* =====================
              SHOP
          ====================== */}

          <section className="booking-section">
            <div className="booking-section-title">
              <ShoppingBag
                size={18}
              />

              <div>
                <h3>
                  Shop
                </h3>

                <span>
                  Add snacks or
                  accessories to the
                  booking
                </span>
              </div>
            </div>

            <div className="booking-shop-tabs">
              <button
                type="button"
                className={
                  shopTab ===
                  "Snack"
                    ? "active"
                    : ""
                }
                onClick={() =>
                  setShopTab(
                    "Snack",
                  )
                }
              >
                <UtensilsCrossed
                  size={16}
                />

                Menu
              </button>

              <button
                type="button"
                className={
                  shopTab ===
                  "Accessory"
                    ? "active"
                    : ""
                }
                onClick={() =>
                  setShopTab(
                    "Accessory",
                  )
                }
              >
                <ShoppingBag
                  size={16}
                />

                Accessories
              </button>
            </div>

            <div className="booking-product-grid">
              {visibleProducts.map(
                (product) => {
                  const quantity =
                    quantities[
                      product.id
                    ] ?? 0;

                  return (
                    <div
                      key={
                        product.id
                      }
                      className={`booking-product ${
                        !product.available
                          ? "unavailable"
                          : ""
                      }`}
                    >
                      <div className="booking-product-main">
                        <div className="booking-product-image">
                          {product.imageUrl ? (
                            <img
                              src={
                                product.imageUrl
                              }
                              alt={
                                product.name
                              }
                            />
                          ) : product.category ===
                            "Snack" ? (
                            <UtensilsCrossed
                              size={25}
                            />
                          ) : (
                            <ShoppingBag
                              size={25}
                            />
                          )}
                        </div>

                        <div>
                          <strong>
                            {
                              product.name
                            }
                          </strong>

                          <span>
                            ₹
                            {
                              product.price
                            }
                          </span>

                          {!product.available && (
                            <small>
                              Out of Stock
                            </small>
                          )}
                        </div>
                      </div>

                      <div className="booking-product-quantity">
                        <button
                          type="button"
                          disabled={
                            quantity ===
                            0
                          }
                          onClick={() =>
                            decreaseProduct(
                              product.id,
                            )
                          }
                        >
                          <Minus
                            size={14}
                          />
                        </button>

                        <strong>
                          {quantity}
                        </strong>

                        <button
                          type="button"
                          disabled={
                            !product.available
                          }
                          onClick={() =>
                            increaseProduct(
                              product.id,
                            )
                          }
                        >
                          <Plus
                            size={14}
                          />
                        </button>
                      </div>
                    </div>
                  );
                },
              )}
            </div>

            {selectedShopItems.length >
              0 && (
              <div className="booking-shop-summary">
                {selectedShopItems.map(
                  (item) => (
                    <div
                      key={
                        item.productId
                      }
                    >
                      <span>
                        {
                          item.quantity
                        }{" "}
                        ×{" "}
                        {
                          item.productName
                        }
                      </span>

                      <strong>
                        ₹
                        {
                          item.totalPrice
                        }
                      </strong>
                    </div>
                  ),
                )}
              </div>
            )}
          </section>

          {/* =====================
              COUPON
          ====================== */}

          <section className="booking-section">
            <div className="booking-section-title">
              <BadgePercent
                size={18}
              />

              <div>
                <h3>
                  Discount Coupon
                </h3>

                <span>
                  Optional
                </span>
              </div>
            </div>

            <div className="booking-coupon-row">
              <div className="booking-input-wrapper">
                <Tag
                  size={17}
                />

                <input
                  type="text"
                  placeholder="Enter coupon code"
                  value={
                    couponCode
                  }
                  onChange={(
                    event,
                  ) => {
                    setCouponCode(
                      event.target
                        .value
                        .toUpperCase(),
                    );

                    setCouponMessage(
                      "",
                    );
                  }}
                />
              </div>

              <button
                type="button"
                className="booking-coupon-apply"
                onClick={() =>
                  handleApplyCoupon()
                }
              >
                Apply
              </button>
            </div>

            <div className="booking-coupon-list">
              {activeCoupons.map(
                (coupon) => {
                  const result =
                    validateCoupon(
                      coupon.code,
                      subtotal,
                    );

                  return (
                    <button
                      type="button"
                      key={
                        coupon.id
                      }
                      className={
                        appliedCouponId ===
                        coupon.id
                          ? "booking-coupon-card active"
                          : "booking-coupon-card"
                      }
                      onClick={() =>
                        handleApplyCoupon(
                          coupon.code,
                        )
                      }
                    >
                      <strong>
                        {
                          coupon.code
                        }
                      </strong>

                      <span>
                        {
                          coupon.name
                        }
                      </span>

                      <small>
                        {result.success
                          ? `Save ₹${result.discountAmount}`
                          : result.message}
                      </small>
                    </button>
                  );
                },
              )}
            </div>

            {couponMessage && (
              <div
                className={
                  couponError
                    ? "booking-coupon-message error"
                    : "booking-coupon-message success"
                }
              >
                {
                  couponMessage
                }
              </div>
            )}

            {appliedCouponCode && (
              <button
                type="button"
                className="booking-remove-coupon"
                onClick={
                  clearCoupon
                }
              >
                Remove{" "}
                {
                  appliedCouponCode
                }
              </button>
            )}
          </section>

          {/* =====================
              BILL
          ====================== */}

          <section className="booking-checkout">
            <h3>
              Booking Summary
            </h3>

            <div>
              <span>
                Gaming
              </span>

              <strong>
                ₹{gamingAmount}
              </strong>
            </div>

            <div>
              <span>
                Shop
              </span>

              <strong>
                ₹{shopAmount}
              </strong>
            </div>

            <div className="booking-checkout-subtotal">
              <span>
                Subtotal
              </span>

              <strong>
                ₹{subtotal}
              </strong>
            </div>

            {effectiveDiscount >
              0 && (
              <div className="booking-checkout-discount">
                <span>
                  Discount{" "}
                  {appliedCouponCode &&
                    `(${appliedCouponCode})`}
                </span>

                <strong>
                  -₹
                  {
                    effectiveDiscount
                  }
                </strong>
              </div>
            )}

            <div className="booking-checkout-total">
              <span>
                Final Total
              </span>

              <strong>
                <IndianRupee
                  size={19}
                />

                {finalAmount}
              </strong>
            </div>
          </section>

          {(validationError ||
            errorMessage) && (
            <div className="booking-dialog-error">
              {validationError ||
                errorMessage}
            </div>
          )}

          <div className="booking-dialog-actions">
            <button
              type="button"
              className="booking-dialog-cancel"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="booking-dialog-create"
            >
              <CalendarDays
                size={17}
              />

              Create Booking
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default BookingDialog;
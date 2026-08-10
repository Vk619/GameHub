import {
  useMemo,
  useState,
  type MouseEvent,
} from "react";

import {
  Banknote,
  CheckCircle2,
  CreditCard,
  ImageOff,
  Minus,
  Package,
  Plus,
  ReceiptText,
  ShoppingBag,
  Smartphone,
  Tag,
  UserRound,
  Utensils,
  X,
} from "lucide-react";

import {
  useShopContext,
} from "../../context/ShopContext";

import {
  useCouponContext,
} from "../../context/CouponContext";

import {
  useWalkInSaleContext,
} from "../../context/WalkInSaleContext";

import type {
  ShopProduct,
  ShopProductCategory,
} from "../../types/ShopProduct";

import type {
  ShopOrderItem,
} from "../../types/ShopOrder";

import type {
  PaymentMethod,
  PaymentStatus,
  WalkInSale,
} from "../../types/WalkInSale";

import "./WalkInSaleDialog.css";

interface WalkInSaleDialogProps {
  onClose: () => void;

  onSaleCreated?: (
    sale: WalkInSale,
  ) => void;
}

type ProductQuantities = Record<
  number,
  number
>;

const categoryOrder:
  ShopProductCategory[] = [
    "Snack",
    "Accessory",
  ];

function WalkInSaleDialog({
  onClose,
  onSaleCreated,
}: WalkInSaleDialogProps) {
  const {
    activeProducts,
  } = useShopContext();

  const {
    validateCoupon,
  } = useCouponContext();

  const {
    createWalkInSale,
  } = useWalkInSaleContext();

  const [
    quantities,
    setQuantities,
  ] = useState<ProductQuantities>(
    {},
  );

  const [
    activeCategory,
    setActiveCategory,
  ] = useState<
    ShopProductCategory | "All"
  >("All");

  const [
    customerName,
    setCustomerName,
  ] = useState("");

  const [
    couponCode,
    setCouponCode,
  ] = useState("");

  const [
    appliedCouponCode,
    setAppliedCouponCode,
  ] = useState("");

  const [
    discountAmount,
    setDiscountAmount,
  ] = useState(0);

  const [
    couponMessage,
    setCouponMessage,
  ] = useState("");

  const [
    paymentMethod,
    setPaymentMethod,
  ] = useState<PaymentMethod>(
    "Cash",
  );

  const [
    paymentStatus,
    setPaymentStatus,
  ] = useState<PaymentStatus>(
    "Paid",
  );

  const [
    errorMessage,
    setErrorMessage,
  ] = useState("");

  const [
    isSubmitting,
    setIsSubmitting,
  ] = useState(false);

  const availableProducts =
    useMemo(() => {
      return activeProducts.filter(
        (product) =>
          product.available,
      );
    }, [activeProducts]);

  const unavailableProducts =
    useMemo(() => {
      return activeProducts.filter(
        (product) =>
          !product.available,
      );
    }, [activeProducts]);

  const visibleProducts =
    useMemo(() => {
      if (
        activeCategory === "All"
      ) {
        return availableProducts;
      }

      return availableProducts.filter(
        (product) =>
          product.category ===
          activeCategory,
      );
    }, [
      activeCategory,
      availableProducts,
    ]);

  const groupedProducts =
    useMemo(() => {
      return categoryOrder
        .map((category) => ({
          category,

          products:
            visibleProducts.filter(
              (product) =>
                product.category ===
                category,
            ),
        }))
        .filter(
          (group) =>
            group.products.length > 0,
        );
    }, [visibleProducts]);

  const selectedItems =
    useMemo<ShopOrderItem[]>(
      () => {
        return availableProducts
          .filter(
            (product) =>
              (quantities[
                product.id
              ] ?? 0) > 0,
          )
          .map((product) => {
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
          });
      },
      [
        availableProducts,
        quantities,
      ],
    );

  const totalQuantity =
    useMemo(() => {
      return selectedItems.reduce(
        (total, item) =>
          total +
          item.quantity,
        0,
      );
    }, [selectedItems]);

  const subtotal =
    useMemo(() => {
      return selectedItems.reduce(
        (total, item) =>
          total +
          item.totalPrice,
        0,
      );
    }, [selectedItems]);

  const totalAmount =
    Math.max(
      0,
      subtotal -
        discountAmount,
    );

  function clearMessages() {
    setErrorMessage("");
    setCouponMessage("");
  }

  function resetAppliedCoupon() {
    setAppliedCouponCode("");
    setDiscountAmount(0);
    setCouponMessage("");
  }

  function getQuantity(
    productId: number,
  ) {
    return (
      quantities[productId] ?? 0
    );
  }

  function increaseQuantity(
    product: ShopProduct,
  ) {
    if (!product.available) {
      return;
    }

    clearMessages();

    /*
      The existing coupon must be
      revalidated whenever the bill
      subtotal changes.
    */
    resetAppliedCoupon();

    setQuantities(
      (currentQuantities) => ({
        ...currentQuantities,

        [product.id]:
          (currentQuantities[
            product.id
          ] ?? 0) + 1,
      }),
    );
  }

  function decreaseQuantity(
    productId: number,
  ) {
    clearMessages();
    resetAppliedCoupon();

    setQuantities(
      (currentQuantities) => {
        const currentQuantity =
          currentQuantities[
            productId
          ] ?? 0;

        if (
          currentQuantity <= 1
        ) {
          const updatedQuantities = {
            ...currentQuantities,
          };

          delete updatedQuantities[
            productId
          ];

          return updatedQuantities;
        }

        return {
          ...currentQuantities,

          [productId]:
            currentQuantity - 1,
        };
      },
    );
  }

  function removeSelectedItem(
    productId: number,
  ) {
    clearMessages();
    resetAppliedCoupon();

    setQuantities(
      (currentQuantities) => {
        const updatedQuantities = {
          ...currentQuantities,
        };

        delete updatedQuantities[
          productId
        ];

        return updatedQuantities;
      },
    );
  }

  function handleCouponCodeChange(
    value: string,
  ) {
    setCouponCode(
      value.toUpperCase(),
    );

    setErrorMessage("");

    if (
      appliedCouponCode
    ) {
      resetAppliedCoupon();
    }
  }

  function handleApplyCoupon() {
    setErrorMessage("");
    setCouponMessage("");

    const normalizedCode =
      couponCode
        .trim()
        .toUpperCase();

    if (!normalizedCode) {
      setCouponMessage(
        "Enter a coupon code.",
      );

      return;
    }

    if (subtotal <= 0) {
      setCouponMessage(
        "Add products before applying a coupon.",
      );

      return;
    }

    const result =
      validateCoupon(
        normalizedCode,
        subtotal,
      );

    if (
      !result.success ||
      !result.coupon
    ) {
      resetAppliedCoupon();

      setCouponMessage(
        result.message ??
          "Coupon could not be applied.",
      );

      return;
    }

    setAppliedCouponCode(
      result.coupon.code,
    );

    setCouponCode(
      result.coupon.code,
    );

    setDiscountAmount(
      result.discountAmount,
    );

    setCouponMessage(
      `${result.coupon.code} applied successfully.`,
    );
  }

  function handleRemoveCoupon() {
    setCouponCode("");
    resetAppliedCoupon();
  }

  function handleCreateSale() {
    if (
      selectedItems.length === 0
    ) {
      setErrorMessage(
        "Please select at least one product.",
      );

      return;
    }

    setErrorMessage("");
    setIsSubmitting(true);

    const result =
      createWalkInSale({
        customerName:
          customerName.trim() ||
          undefined,

        items:
          selectedItems,

        couponCode:
          appliedCouponCode ||
          undefined,

        paymentMethod,

        paymentStatus,
      });

    setIsSubmitting(false);

    if (
      !result.success ||
      !result.sale
    ) {
      setErrorMessage(
        result.message ??
          "Unable to create the walk-in sale.",
      );

      return;
    }

    onSaleCreated?.(
      result.sale,
    );

    onClose();
  }

  function handleOverlayClick(
    event: MouseEvent<
      HTMLDivElement
    >,
  ) {
    if (
      event.target ===
      event.currentTarget
    ) {
      onClose();
    }
  }

  function getCategoryTitle(
    category:
      ShopProductCategory,
  ) {
    if (
      category === "Snack"
    ) {
      return "Snacks & Drinks";
    }

    return "Gaming Accessories";
  }

  function getCategoryIcon(
    category:
      ShopProductCategory,
  ) {
    if (
      category === "Snack"
    ) {
      return (
        <Utensils size={18} />
      );
    }

    return (
      <Package size={18} />
    );
  }

  return (
    <div
      className="walk-in-dialog-overlay"
      onMouseDown={
        handleOverlayClick
      }
    >
      <div
        className="walk-in-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="walk-in-dialog-title"
      >
        <header className="walk-in-dialog-header">
          <div className="walk-in-dialog-heading">
            <div className="walk-in-dialog-heading-icon">
              <ReceiptText
                size={24}
              />
            </div>

            <div>
              <h2 id="walk-in-dialog-title">
                Walk-in Sale
              </h2>

              <p>
                Create a shop bill without
                starting a gaming session.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="walk-in-dialog-close-button"
            onClick={onClose}
            aria-label="Close walk-in sale dialog"
          >
            <X size={20} />
          </button>
        </header>

        <section className="walk-in-customer-section">
          <div className="walk-in-customer-icon">
            <UserRound
              size={20}
            />
          </div>

          <label className="walk-in-customer-field">
            <span>
              Customer Name
            </span>

            <input
              type="text"
              value={customerName}
              onChange={(event) =>
                setCustomerName(
                  event.target.value,
                )
              }
              placeholder="Optional"
              maxLength={80}
            />
          </label>

          <div className="walk-in-sale-type">
            <span>
              Sale Type
            </span>

            <strong>
              Walk-in Shop Sale
            </strong>
          </div>
        </section>

        <nav
          className="walk-in-category-filters"
          aria-label="Walk-in product categories"
        >
          <button
            type="button"
            className={
              activeCategory ===
              "All"
                ? "walk-in-category-filter active"
                : "walk-in-category-filter"
            }
            onClick={() =>
              setActiveCategory(
                "All",
              )
            }
          >
            <ShoppingBag
              size={16}
            />

            All Products
          </button>

          <button
            type="button"
            className={
              activeCategory ===
              "Snack"
                ? "walk-in-category-filter active"
                : "walk-in-category-filter"
            }
            onClick={() =>
              setActiveCategory(
                "Snack",
              )
            }
          >
            <Utensils
              size={16}
            />

            Snacks
          </button>

          <button
            type="button"
            className={
              activeCategory ===
              "Accessory"
                ? "walk-in-category-filter active"
                : "walk-in-category-filter"
            }
            onClick={() =>
              setActiveCategory(
                "Accessory",
              )
            }
          >
            <Package
              size={16}
            />

            Accessories
          </button>
        </nav>

        <div className="walk-in-dialog-content">
          <section className="walk-in-products-section">
            <div className="walk-in-section-title">
              <div>
                <h3>
                  Available Products
                </h3>

                <p>
                  {
                    availableProducts.length
                  }{" "}
                  product(s) currently
                  available
                </p>
              </div>
            </div>

            {groupedProducts.length ===
            0 ? (
              <div className="walk-in-products-empty">
                <ShoppingBag
                  size={38}
                />

                <h3>
                  No products available
                </h3>

                <p>
                  There are no available
                  products in this
                  category.
                </p>
              </div>
            ) : (
              <div className="walk-in-product-groups">
                {groupedProducts.map(
                  (group) => (
                    <div
                      className="walk-in-product-group"
                      key={
                        group.category
                      }
                    >
                      <div className="walk-in-product-group-title">
                        {getCategoryIcon(
                          group.category,
                        )}

                        <h3>
                          {getCategoryTitle(
                            group.category,
                          )}
                        </h3>

                        <span>
                          {
                            group
                              .products
                              .length
                          }
                        </span>
                      </div>

                      <div className="walk-in-product-grid">
                        {group.products.map(
                          (
                            product,
                          ) => {
                            const quantity =
                              getQuantity(
                                product.id,
                              );

                            return (
                              <article
                                className={
                                  quantity >
                                  0
                                    ? "walk-in-product-card selected"
                                    : "walk-in-product-card"
                                }
                                key={
                                  product.id
                                }
                              >
                                <div className="walk-in-product-image">
                                  {product.imageUrl ? (
                                    <img
                                      src={
                                        product.imageUrl
                                      }
                                      alt={
                                        product.name
                                      }
                                    />
                                  ) : (
                                    <ImageOff
                                      size={
                                        26
                                      }
                                    />
                                  )}
                                </div>

                                <div className="walk-in-product-details">
                                  <span className="walk-in-product-category">
                                    {
                                      product.category
                                    }
                                  </span>

                                  <h4>
                                    {
                                      product.name
                                    }
                                  </h4>

                                  <strong className="walk-in-product-price">
                                    ₹
                                    {
                                      product.price
                                    }
                                  </strong>
                                </div>

                                <div className="walk-in-product-quantity">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      decreaseQuantity(
                                        product.id,
                                      )
                                    }
                                    disabled={
                                      quantity ===
                                      0
                                    }
                                    aria-label={`Decrease ${product.name} quantity`}
                                  >
                                    <Minus
                                      size={
                                        15
                                      }
                                    />
                                  </button>

                                  <span>
                                    {
                                      quantity
                                    }
                                  </span>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      increaseQuantity(
                                        product,
                                      )
                                    }
                                    aria-label={`Increase ${product.name} quantity`}
                                  >
                                    <Plus
                                      size={
                                        15
                                      }
                                    />
                                  </button>
                                </div>
                              </article>
                            );
                          },
                        )}
                      </div>
                    </div>
                  ),
                )}
              </div>
            )}

            {unavailableProducts.length >
              0 && (
              <p className="walk-in-unavailable-note">
                {
                  unavailableProducts.length
                }{" "}
                active product(s) are
                currently unavailable and
                are not shown.
              </p>
            )}
          </section>

          <aside className="walk-in-order-summary">
            <div className="walk-in-summary-header">
              <div>
                <h3>
                  Bill Summary
                </h3>

                <p>
                  {totalQuantity} item(s)
                </p>
              </div>

              <ReceiptText
                size={20}
              />
            </div>

            <div className="walk-in-selected-items">
              {selectedItems.length ===
              0 ? (
                <div className="walk-in-selected-empty">
                  <ShoppingBag
                    size={34}
                  />

                  <h4>
                    Your bill is empty
                  </h4>

                  <p>
                    Select products to
                    create a walk-in bill.
                  </p>
                </div>
              ) : (
                selectedItems.map(
                  (item) => (
                    <div
                      className="walk-in-selected-item"
                      key={
                        item.productId
                      }
                    >
                      <div className="walk-in-selected-item-details">
                        <strong>
                          {
                            item.productName
                          }
                        </strong>

                        <span>
                          ₹
                          {
                            item.unitPrice
                          }{" "}
                          ×{" "}
                          {
                            item.quantity
                          }
                        </span>
                      </div>

                      <div className="walk-in-selected-item-total">
                        <strong>
                          ₹
                          {
                            item.totalPrice
                          }
                        </strong>

                        <button
                          type="button"
                          onClick={() =>
                            removeSelectedItem(
                              item.productId,
                            )
                          }
                          aria-label={`Remove ${item.productName}`}
                        >
                          <X
                            size={14}
                          />
                        </button>
                      </div>
                    </div>
                  ),
                )
              )}
            </div>

            <div className="walk-in-coupon-section">
              <label>
                <span>
                  <Tag size={14} />
                  Coupon Code
                </span>

                <div className="walk-in-coupon-input-row">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(event) =>
                      handleCouponCodeChange(
                        event.target.value,
                      )
                    }
                    placeholder="Enter coupon"
                    disabled={
                      Boolean(
                        appliedCouponCode,
                      )
                    }
                  />

                  {appliedCouponCode ? (
                    <button
                      type="button"
                      className="walk-in-coupon-remove"
                      onClick={
                        handleRemoveCoupon
                      }
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="walk-in-coupon-apply"
                      onClick={
                        handleApplyCoupon
                      }
                      disabled={
                        !couponCode.trim() ||
                        subtotal <= 0
                      }
                    >
                      Apply
                    </button>
                  )}
                </div>
              </label>

              {couponMessage && (
                <p
                  className={
                    appliedCouponCode
                      ? "walk-in-coupon-message success"
                      : "walk-in-coupon-message error"
                  }
                >
                  {appliedCouponCode && (
                    <CheckCircle2
                      size={14}
                    />
                  )}

                  {couponMessage}
                </p>
              )}
            </div>

            <div className="walk-in-payment-section">
              <div className="walk-in-form-group">
                <span className="walk-in-field-title">
                  Payment Method
                </span>

                <div className="walk-in-option-grid payment-methods">
                  <button
                    type="button"
                    className={
                      paymentMethod ===
                      "Cash"
                        ? "walk-in-option-button active"
                        : "walk-in-option-button"
                    }
                    onClick={() =>
                      setPaymentMethod(
                        "Cash",
                      )
                    }
                  >
                    <Banknote
                      size={17}
                    />
                    Cash
                  </button>

                  <button
                    type="button"
                    className={
                      paymentMethod ===
                      "UPI"
                        ? "walk-in-option-button active"
                        : "walk-in-option-button"
                    }
                    onClick={() =>
                      setPaymentMethod(
                        "UPI",
                      )
                    }
                  >
                    <Smartphone
                      size={17}
                    />
                    UPI
                  </button>

                  <button
                    type="button"
                    className={
                      paymentMethod ===
                      "Card"
                        ? "walk-in-option-button active"
                        : "walk-in-option-button"
                    }
                    onClick={() =>
                      setPaymentMethod(
                        "Card",
                      )
                    }
                  >
                    <CreditCard
                      size={17}
                    />
                    Card
                  </button>
                </div>
              </div>

              <div className="walk-in-form-group">
                <span className="walk-in-field-title">
                  Payment Status
                </span>

                <div className="walk-in-option-grid">
                  <button
                    type="button"
                    className={
                      paymentStatus ===
                      "Paid"
                        ? "walk-in-option-button active"
                        : "walk-in-option-button"
                    }
                    onClick={() =>
                      setPaymentStatus(
                        "Paid",
                      )
                    }
                  >
                    Paid
                  </button>

                  <button
                    type="button"
                    className={
                      paymentStatus ===
                      "Pending"
                        ? "walk-in-option-button active"
                        : "walk-in-option-button"
                    }
                    onClick={() =>
                      setPaymentStatus(
                        "Pending",
                      )
                    }
                  >
                    Pending
                  </button>
                </div>
              </div>
            </div>

            <div className="walk-in-order-total">
              <div>
                <span>
                  Items
                </span>

                <strong>
                  {totalQuantity}
                </strong>
              </div>

              <div>
                <span>
                  Subtotal
                </span>

                <strong>
                  ₹{subtotal}
                </strong>
              </div>

              <div>
                <span>
                  Discount
                </span>

                <strong className="walk-in-discount-value">
                  − ₹{discountAmount}
                </strong>
              </div>

              <div className="walk-in-grand-total">
                <span>
                  Total
                </span>

                <strong>
                  ₹{totalAmount}
                </strong>
              </div>
            </div>
          </aside>
        </div>

        <footer className="walk-in-dialog-footer">
          <div className="walk-in-footer-information">
            {errorMessage ? (
              <p className="walk-in-error-message">
                {errorMessage}
              </p>
            ) : (
              <>
                <span>
                  {totalQuantity} selected
                  item(s)
                </span>

                <strong>
                  ₹{totalAmount}
                </strong>
              </>
            )}
          </div>

          <div className="walk-in-footer-actions">
            <button
              type="button"
              className="walk-in-cancel-button"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>

            <button
              type="button"
              className="walk-in-submit-button"
              onClick={
                handleCreateSale
              }
              disabled={
                selectedItems.length ===
                  0 ||
                isSubmitting
              }
            >
              <ReceiptText
                size={17}
              />

              {isSubmitting
                ? "Creating..."
                : "Create Sale"}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default WalkInSaleDialog;
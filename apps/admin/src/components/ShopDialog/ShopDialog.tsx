import {
  useMemo,
  useState,
} from "react";

import {
  Gamepad2,
  ImageOff,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Utensils,
  X,
} from "lucide-react";

import {
  useShopContext,
} from "../../context/ShopContext";

import type {
  ShopProduct,
  ShopProductCategory,
} from "../../types/ShopProduct";

import type {
  ShopOrderItem,
} from "../../types/ShopOrder";

import "./ShopDialog.css";

interface ShopDialogProps {
  stationName: string;

  customer: string;

  onClose: () => void;

  onAddToSession: (
    items: ShopOrderItem[],
    totalAmount: number,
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

function ShopDialog({
  stationName,
  customer,
  onClose,
  onAddToSession,
}: ShopDialogProps) {
  const {
    activeProducts,
  } = useShopContext();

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

  const totalAmount =
    useMemo(() => {
      return selectedItems.reduce(
        (total, item) =>
          total +
          item.totalPrice,
        0,
      );
    }, [selectedItems]);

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

  function handleAddToSession() {
    if (
      selectedItems.length === 0
    ) {
      return;
    }

    onAddToSession(
      selectedItems,
      totalAmount,
    );
  }

  function handleOverlayClick(
    event: React.MouseEvent<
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
      className="shop-dialog-overlay"
      onMouseDown={
        handleOverlayClick
      }
    >
      <div
        className="shop-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="shop-dialog-title"
      >
        {/* =========================
            HEADER
        ========================== */}

        <header className="shop-dialog-header">
          <div className="shop-dialog-heading">
            <div className="shop-dialog-heading-icon">
              <ShoppingBag
                size={24}
              />
            </div>

            <div>
              <h2 id="shop-dialog-title">
                Add Products
              </h2>

              <p>
                Add snacks, drinks or
                accessories to the
                running session.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="shop-dialog-close-button"
            onClick={onClose}
            aria-label="Close shop dialog"
          >
            <X size={20} />
          </button>
        </header>

        {/* =========================
            SESSION INFORMATION
        ========================== */}

        <section className="shop-dialog-session">
          <div className="shop-dialog-session-icon">
            <Gamepad2
              size={20}
            />
          </div>

          <div>
            <span>
              Active Session
            </span>

            <strong>
              {stationName}
            </strong>
          </div>

          <div className="shop-dialog-customer">
            <span>
              Customer
            </span>

            <strong>
              {customer ||
                "Walk-in Customer"}
            </strong>
          </div>
        </section>

        {/* =========================
            CATEGORY FILTERS
        ========================== */}

        <nav
          className="shop-category-filters"
          aria-label="Shop product categories"
        >
          <button
            type="button"
            className={
              activeCategory ===
              "All"
                ? "shop-category-filter active"
                : "shop-category-filter"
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
                ? "shop-category-filter active"
                : "shop-category-filter"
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
                ? "shop-category-filter active"
                : "shop-category-filter"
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

        {/* =========================
            MAIN CONTENT
        ========================== */}

        <div className="shop-dialog-content">
          {/* PRODUCTS */}

          <section className="shop-products-section">
            <div className="shop-section-title">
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
              <div className="shop-products-empty">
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
              <div className="shop-product-groups">
                {groupedProducts.map(
                  (group) => (
                    <div
                      className="shop-product-group"
                      key={
                        group.category
                      }
                    >
                      <div className="shop-product-group-title">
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

                      <div className="shop-product-grid">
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
                                    ? "shop-product-card selected"
                                    : "shop-product-card"
                                }
                                key={
                                  product.id
                                }
                              >
                                <div className="shop-product-image">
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

                                <div className="shop-product-details">
                                  <span className="shop-product-category">
                                    {
                                      product.category
                                    }
                                  </span>

                                  <h4>
                                    {
                                      product.name
                                    }
                                  </h4>

                                  <strong className="shop-product-price">
                                    ₹
                                    {
                                      product.price
                                    }
                                  </strong>
                                </div>

                                <div className="shop-product-quantity">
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
              <p className="shop-unavailable-note">
                {
                  unavailableProducts.length
                }{" "}
                active product(s) are
                currently marked as
                unavailable and are not
                shown.
              </p>
            )}
          </section>

          {/* ORDER SUMMARY */}

          <aside className="shop-order-summary">
            <div className="shop-order-summary-header">
              <div>
                <h3>
                  Selected Items
                </h3>

                <p>
                  {totalQuantity}{" "}
                  item(s)
                </p>
              </div>

              <ShoppingBag
                size={20}
              />
            </div>

            <div className="shop-selected-items">
              {selectedItems.length ===
              0 ? (
                <div className="shop-selected-empty">
                  <ShoppingBag
                    size={34}
                  />

                  <h4>
                    Your order is empty
                  </h4>

                  <p>
                    Select products from
                    the menu to add them
                    to this session.
                  </p>
                </div>
              ) : (
                selectedItems.map(
                  (item) => (
                    <div
                      className="shop-selected-item"
                      key={
                        item.productId
                      }
                    >
                      <div className="shop-selected-item-details">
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

                      <div className="shop-selected-item-total">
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

            <div className="shop-order-total">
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
                  ₹{totalAmount}
                </strong>
              </div>

              <div className="shop-order-grand-total">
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

        {/* =========================
            FOOTER
        ========================== */}

        <footer className="shop-dialog-footer">
          <div className="shop-dialog-footer-summary">
            <span>
              {totalQuantity} selected
              item(s)
            </span>

            <strong>
              ₹{totalAmount}
            </strong>
          </div>

          <div className="shop-dialog-footer-actions">
            <button
              type="button"
              className="shop-dialog-cancel-button"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="button"
              className="shop-dialog-submit-button"
              onClick={
                handleAddToSession
              }
              disabled={
                selectedItems.length ===
                0
              }
            >
              <ShoppingBag
                size={17}
              />

              Add to Session
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default ShopDialog;
import "./ShopDialog.css";

import {
  useMemo,
  useState,
} from "react";

import {
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  UtensilsCrossed,
  X,
} from "lucide-react";

import type { GamingStation } from "../../types/GamingStation";
import type { StationSession } from "../../types/StationSession";
import type {
  ShopProduct,
  ShopProductCategory,
} from "../../types/ShopProduct";
import type { ShopOrderItem } from "../../types/ShopOrder";

import { useShopContext } from "../../context/ShopContext";

type ShopTab =
  | "Snack"
  | "Accessory";

interface ShopDialogProps {
  station: GamingStation;

  session: StationSession;

  onClose: () => void;

  onAddToBill: (
    items: ShopOrderItem[],
  ) => void;
}

function ShopDialog({
  station,
  session,
  onClose,
  onAddToBill,
}: ShopDialogProps) {
  const {
    activeProducts,
  } = useShopContext();

  const [
    selectedTab,
    setSelectedTab,
  ] = useState<ShopTab>(
    "Snack",
  );

  const [
    quantities,
    setQuantities,
  ] = useState<
    Record<number, number>
  >({});

  const [error, setError] =
    useState("");

  const visibleProducts =
    useMemo(() => {
      return activeProducts.filter(
        (product) =>
          product.category ===
          selectedTab,
      );
    }, [
      activeProducts,
      selectedTab,
    ]);

  const selectedItems =
    useMemo(() => {
      return activeProducts
        .filter(
          (product) =>
            (quantities[
              product.id
            ] ?? 0) > 0,
        )
        .map(
          (
            product,
          ): ShopOrderItem => {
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

  const subtotal =
    useMemo(() => {
      return selectedItems.reduce(
        (
          total,
          item,
        ) =>
          total +
          item.totalPrice,
        0,
      );
    }, [selectedItems]);

  const totalQuantity =
    useMemo(() => {
      return selectedItems.reduce(
        (
          total,
          item,
        ) =>
          total +
          item.quantity,
        0,
      );
    }, [selectedItems]);

  function increaseQuantity(
    product: ShopProduct,
  ) {
    if (
      !product.available
    ) {
      return;
    }

    setQuantities(
      (
        currentQuantities,
      ) => ({
        ...currentQuantities,

        [product.id]:
          (
            currentQuantities[
              product.id
            ] ?? 0
          ) + 1,
      }),
    );

    setError("");
  }

  function decreaseQuantity(
    productId: number,
  ) {
    setQuantities(
      (
        currentQuantities,
      ) => {
        const current =
          currentQuantities[
            productId
          ] ?? 0;

        return {
          ...currentQuantities,

          [productId]:
            Math.max(
              0,
              current - 1,
            ),
        };
      },
    );
  }

  function handleAddToBill() {
    if (
      selectedItems.length ===
      0
    ) {
      setError(
        "Please add at least one product.",
      );

      return;
    }

    setError("");

    onAddToBill(
      selectedItems,
    );
  }

  function renderProduct(
    product: ShopProduct,
  ) {
    const quantity =
      quantities[
        product.id
      ] ?? 0;

    return (
      <div
        className={
          product.available
            ? "shop-product-card"
            : "shop-product-card unavailable"
        }
        key={product.id}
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
            <div className="shop-product-placeholder">
              {product.category ===
              "Snack" ? (
                <UtensilsCrossed
                  size={30}
                />
              ) : (
                <ShoppingBag
                  size={30}
                />
              )}
            </div>
          )}

          {!product.available && (
            <span className="shop-out-of-stock">
              Out of Stock
            </span>
          )}
        </div>

        <div className="shop-product-info">
          <div className="shop-product-details">
            <strong>
              {product.name}
            </strong>

            <span>
              ₹{product.price}
            </span>
          </div>

          <div className="shop-quantity-control">
            <button
              type="button"
              onClick={() =>
                decreaseQuantity(
                  product.id,
                )
              }
              disabled={
                quantity === 0
              }
              aria-label={`Remove one ${product.name}`}
            >
              <Minus
                size={15}
              />
            </button>

            <strong>
              {quantity}
            </strong>

            <button
              type="button"
              onClick={() =>
                increaseQuantity(
                  product,
                )
              }
              disabled={
                !product.available
              }
              aria-label={`Add one ${product.name}`}
            >
              <Plus
                size={15}
              />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="shop-dialog-overlay"
      onMouseDown={
        onClose
      }
    >
      <div
        className="shop-dialog"
        onMouseDown={(
          event,
        ) =>
          event.stopPropagation()
        }
      >
        <div className="shop-dialog-header">
          <div>
            <div className="shop-dialog-title">
              <ShoppingCart
                size={22}
              />

              <h2>
                Shop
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
            className="shop-dialog-close"
            onClick={
              onClose
            }
            aria-label="Close shop"
          >
            <X size={20} />
          </button>
        </div>

        <div className="shop-tabs">
          <button
            type="button"
            className={
              selectedTab ===
              "Snack"
                ? "active"
                : ""
            }
            onClick={() =>
              setSelectedTab(
                "Snack",
              )
            }
          >
            <UtensilsCrossed
              size={17}
            />

            Menu
          </button>

          <button
            type="button"
            className={
              selectedTab ===
              "Accessory"
                ? "active"
                : ""
            }
            onClick={() =>
              setSelectedTab(
                "Accessory",
              )
            }
          >
            <ShoppingBag
              size={17}
            />

            Accessories
          </button>
        </div>

        <div className="shop-dialog-body">
          {visibleProducts.length ===
          0 ? (
            <div className="shop-empty">
              <ShoppingBag
                size={34}
              />

              <strong>
                No products
              </strong>

              <span>
                Products can
                later be added
                from Settings.
              </span>
            </div>
          ) : (
            <div className="shop-product-grid">
              {visibleProducts.map(
                renderProduct,
              )}
            </div>
          )}

          {selectedItems.length >
            0 && (
            <div className="shop-order-summary">
              <div className="shop-order-summary-title">
                <strong>
                  Current Order
                </strong>

                <span>
                  {
                    totalQuantity
                  }{" "}
                  item
                  {totalQuantity ===
                  1
                    ? ""
                    : "s"}
                </span>
              </div>

              <div className="shop-order-lines">
                {selectedItems.map(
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
            </div>
          )}

          {error && (
            <div className="shop-dialog-error">
              {error}
            </div>
          )}
        </div>

        <div className="shop-dialog-footer">
          <div className="shop-dialog-total">
            <span>
              Subtotal
            </span>

            <strong>
              ₹{subtotal}
            </strong>
          </div>

          <div className="shop-dialog-actions">
            <button
              type="button"
              className="shop-cancel-button"
              onClick={
                onClose
              }
            >
              Cancel
            </button>

            <button
              type="button"
              className="shop-add-button"
              onClick={
                handleAddToBill
              }
              disabled={
                selectedItems.length ===
                0
              }
            >
              <ShoppingCart
                size={16}
              />

              Add to Bill
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ShopDialog;
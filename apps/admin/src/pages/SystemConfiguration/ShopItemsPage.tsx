import {
  Boxes,
  FolderPlus,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";

import CategoryDialog from "./shop/components/CategoryDialog";
import InventoryCard from "./shop/components/InventoryCard";
import ProductDialog from "./shop/components/ProductDialog";
import ProductTable from "./shop/components/ProductTable";
import { ShopProvider, useShop } from "./shop/context/ShopContext";
import type {
  ProductCategory,
  ProductStatusFilter,
  ShopItem,
} from "./shop/types/shopTypes";
import "./ShopItemsPage.css";

interface Props {
  currencySymbol: string;
}

function Content({ currencySymbol }: Props) {
  const {
    state,
    upsertCategory,
    deleteCategory,
    upsertProduct,
    deleteProduct,
    duplicateProduct,
    resetShop,
  } = useShop();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<ProductStatusFilter>("all");
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ProductCategory | null>(null);
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ShopItem | null>(null);
  const [notice, setNotice] = useState<string>("");

  const metrics = useMemo(() => {
    const tracked = state.products.filter((item) => item.trackInventory);
    const availableUnits = tracked.reduce(
      (total, item) => total + Math.max(item.stockQuantity - item.reservedStock, 0),
      0,
    );
    const outOfStockCount = tracked.filter(
      (item) => item.stockQuantity - item.reservedStock <= 0,
    ).length;
    const lowStockCount = tracked.filter((item) => {
      const available = item.stockQuantity - item.reservedStock;
      return available > 0 && available <= item.lowStockThreshold;
    }).length;

    return {
      totalProducts: state.products.length,
      availableUnits,
      lowStockCount,
      outOfStockCount,
    };
  }, [state.products]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return state.products.filter((product) => {
      const available = product.stockQuantity - product.reservedStock;
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query) ||
        product.barcode.toLowerCase().includes(query);

      const matchesCategory =
        categoryFilter === "all" || product.categoryId === categoryFilter;

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && product.isActive) ||
        (statusFilter === "inactive" && !product.isActive) ||
        (statusFilter === "out-of-stock" &&
          product.trackInventory &&
          available <= 0) ||
        (statusFilter === "low-stock" &&
          product.trackInventory &&
          available > 0 &&
          available <= product.lowStockThreshold);

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [categoryFilter, search, state.products, statusFilter]);

  const confirmDeleteProduct = (product: ShopItem) => {
    if (!window.confirm(`Delete "${product.name}"?`)) return;
    deleteProduct(product.id);
    setNotice("Product deleted.");
  };

  const confirmDeleteCategory = (category: ProductCategory) => {
    if (!window.confirm(`Delete category "${category.name}"?`)) return;
    const result = deleteCategory(category.id);
    setNotice(result.ok ? "Category deleted." : result.message ?? "Unable to delete category.");
  };

  return (
    <section className="shop-items-page">
      <div className="shop-toolbar">
        <div>
          <p className="settings-card__eyebrow">Step 8.3</p>
          <h2>Shop Items Configuration</h2>
          <span>Manage the master product catalogue used across the café.</span>
        </div>

        <div className="button-row">
          <button
            type="button"
            className="settings-button settings-button--secondary"
            onClick={() => {
              setEditingCategory(null);
              setCategoryDialogOpen(true);
            }}
          >
            <FolderPlus size={17} />
            Add category
          </button>
          <button
            type="button"
            className="settings-button settings-button--primary"
            onClick={() => {
              setEditingProduct(null);
              setProductDialogOpen(true);
            }}
          >
            <Plus size={17} />
            Add product
          </button>
        </div>
      </div>

      {notice && (
        <div className="shop-notice">
          {notice}
          <button type="button" onClick={() => setNotice("")}>Dismiss</button>
        </div>
      )}

      <InventoryCard {...metrics} />

      <div className="shop-layout">
        <aside className="category-panel">
          <div className="category-panel__header">
            <div>
              <strong>Categories</strong>
              <span>{state.categories.length} total</span>
            </div>
            <button
              className="icon-button"
              type="button"
              aria-label="Add category"
              onClick={() => {
                setEditingCategory(null);
                setCategoryDialogOpen(true);
              }}
            >
              <Plus size={18} />
            </button>
          </div>

          <button
            type="button"
            className={`category-row ${categoryFilter === "all" ? "active" : ""}`}
            onClick={() => setCategoryFilter("all")}
          >
            <span>All products</span>
            <strong>{state.products.length}</strong>
          </button>

          {state.categories.map((category) => {
            const count = state.products.filter(
              (product) => product.categoryId === category.id,
            ).length;

            return (
              <div className={`category-row ${categoryFilter === category.id ? "active" : ""}`} key={category.id}>
                <button type="button" onClick={() => setCategoryFilter(category.id)}>
                  <span>{category.name}</span>
                  <strong>{count}</strong>
                </button>
                <div className="category-actions">
                  <button
                    type="button"
                    aria-label={`Edit ${category.name}`}
                    onClick={() => {
                      setEditingCategory(category);
                      setCategoryDialogOpen(true);
                    }}
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${category.name}`}
                    onClick={() => confirmDeleteCategory(category)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}

          <button
            type="button"
            className="reset-shop-button"
            onClick={() => {
              if (window.confirm("Reset categories and products to sample data?")) {
                resetShop();
                setNotice("Shop catalogue reset.");
              }
            }}
          >
            <RotateCcw size={15} />
            Reset sample data
          </button>
        </aside>

        <div className="catalogue-panel">
          <div className="catalogue-filters">
            <label className="search-box">
              <Search size={18} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search product, SKU or barcode"
              />
            </label>

            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              <option value="all">All categories</option>
              {state.categories.map((category) => (
                <option value={category.id} key={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as ProductStatusFilter)}
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="low-stock">Low stock</option>
              <option value="out-of-stock">Out of stock</option>
            </select>
          </div>

          <div className="catalogue-summary">
            <Boxes size={18} />
            Showing {filteredProducts.length} of {state.products.length} products
          </div>

          <ProductTable
            products={filteredProducts}
            categories={state.categories}
            currencySymbol={currencySymbol}
            onEdit={(product) => {
              setEditingProduct(product);
              setProductDialogOpen(true);
            }}
            onDelete={confirmDeleteProduct}
            onDuplicate={(product) => {
              duplicateProduct(product.id);
              setNotice("Product duplicated.");
            }}
          />
        </div>
      </div>

      <CategoryDialog
        open={categoryDialogOpen}
        category={editingCategory}
        categories={state.categories}
        onClose={() => setCategoryDialogOpen(false)}
        onSave={(category) => {
          upsertCategory(category);
          setNotice(editingCategory ? "Category updated." : "Category added.");
        }}
      />

      <ProductDialog
        open={productDialogOpen}
        product={editingProduct}
        products={state.products}
        categories={state.categories}
        onClose={() => setProductDialogOpen(false)}
        onSave={(product) => {
          upsertProduct(product);
          setNotice(editingProduct ? "Product updated." : "Product added.");
        }}
        onError={setNotice}
      />
    </section>
  );
}

export default function ShopItemsPage({ currencySymbol }: Props) {
  return (
    <ShopProvider>
      <Content currencySymbol={currencySymbol} />
    </ShopProvider>
  );
}

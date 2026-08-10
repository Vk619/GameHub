import { AlertTriangle, Boxes, PackageCheck, PackageX } from "lucide-react";

interface Props {
  totalProducts: number;
  availableUnits: number;
  lowStockCount: number;
  outOfStockCount: number;
}

export default function InventoryCard({
  totalProducts,
  availableUnits,
  lowStockCount,
  outOfStockCount,
}: Props) {
  const cards = [
    { label: "Products", value: totalProducts, icon: Boxes },
    { label: "Available units", value: availableUnits, icon: PackageCheck },
    { label: "Low stock", value: lowStockCount, icon: AlertTriangle },
    { label: "Out of stock", value: outOfStockCount, icon: PackageX },
  ];

  return (
    <section className="inventory-grid">
      {cards.map(({ label, value, icon: Icon }) => (
        <article className="inventory-card" key={label}>
          <Icon size={20} />
          <div>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        </article>
      ))}
    </section>
  );
}

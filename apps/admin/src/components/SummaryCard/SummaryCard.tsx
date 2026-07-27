import "./SummaryCard.css";

import type { ReactNode } from "react";

interface SummaryCardProps {
  icon: ReactNode;
  title: string;
  value: string | number;
}

function SummaryCard({
  icon,
  title,
  value,
}: SummaryCardProps) {
  return (
    <div className="summary-card">
      <div className="summary-card-shine" />

      <div className="summary-icon">
        {icon}
      </div>

      <div className="summary-content">
        <h2>{value}</h2>

        <p>{title}</p>
      </div>
    </div>
  );
}

export default SummaryCard;
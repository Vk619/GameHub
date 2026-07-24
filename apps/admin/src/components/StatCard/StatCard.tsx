import "./StatCard.css";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color?: string;
}

function StatCard({
  title,
  value,
  icon,
  color = "#D4AF37",
}: StatCardProps) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <div className="stat-icon">{icon}</div>
      </div>

      <h3>{title}</h3>

      <h2 style={{ color }}>{value}</h2>
    </div>
  );
}

export default StatCard;
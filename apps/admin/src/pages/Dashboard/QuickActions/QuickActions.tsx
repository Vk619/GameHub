import {
  CalendarPlus,
  Gamepad2,
  Monitor,
  ReceiptText,
  TrendingUp,
  WalletCards,
} from "lucide-react";

import "./QuickActions.css";

interface QuickActionsProps {
  onStartSession: () => void;
  onCreateBooking: () => void;
  onWalkInSale: () => void;
  onOpenLiveFloor: () => void;
  onOpenReports: () => void;
}

interface QuickActionItem {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  onClick?: () => void;
  comingSoon?: boolean;
}

function QuickActions({
  onStartSession,
  onCreateBooking,
  onWalkInSale,
  onOpenLiveFloor,
  onOpenReports,
}: QuickActionsProps) {
  const actions: QuickActionItem[] = [
    {
      id: "start-session",
      title: "Start Session",
      description: "Choose a system and begin play.",
      icon: <Gamepad2 size={22} />,
      onClick: onStartSession,
    },
    {
      id: "create-booking",
      title: "Create Booking",
      description: "Reserve a station for a customer.",
      icon: <CalendarPlus size={22} />,
      onClick: onCreateBooking,
    },
    {
      id: "walk-in-sale",
      title: "Walk-in Sale",
      description: "Create a counter sale and receipt.",
      icon: <ReceiptText size={22} />,
      onClick: onWalkInSale,
    },
    {
      id: "live-floor",
      title: "Live Floor",
      description: "View every station's live status.",
      icon: <Monitor size={22} />,
      onClick: onOpenLiveFloor,
    },
    {
      id: "reports",
      title: "Reports",
      description: "Review revenue and performance.",
      icon: <TrendingUp size={22} />,
      onClick: onOpenReports,
    },
    {
      id: "expenses",
      title: "Expenses",
      description: "Track operating costs and payments.",
      icon: <WalletCards size={22} />,
      comingSoon: true,
    },
  ];

  return (
    <section
      className="dashboard-panel quick-actions"
      aria-labelledby="quick-actions-title"
    >
      <div className="dashboard-panel-header quick-actions-header">
        <div>
          <h2 id="quick-actions-title">Quick Actions</h2>
          <p>Open common café operations with one click.</p>
        </div>

        <Gamepad2 size={22} />
      </div>

      <div className="quick-actions-grid">
        {actions.map((action) => (
          <button
            key={action.id}
            type="button"
            className={`quick-action-card${
              action.comingSoon ? " coming-soon" : ""
            }`}
            onClick={action.onClick}
            disabled={action.comingSoon}
            aria-label={
              action.comingSoon
                ? `${action.title}, coming soon`
                : action.title
            }
          >
            <span className="quick-action-icon" aria-hidden="true">
              {action.icon}
            </span>

            <span className="quick-action-copy">
              <span className="quick-action-title-row">
                <strong>{action.title}</strong>

                {action.comingSoon && (
                  <small>Coming soon</small>
                )}
              </span>

              <span>{action.description}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

export default QuickActions;

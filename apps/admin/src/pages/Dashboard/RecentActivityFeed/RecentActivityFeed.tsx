import {
  CalendarCheck2,
  Gamepad2,
  LogOut,
  ReceiptText,
  ShoppingBag,
} from "lucide-react";

import "./RecentActivityFeed.css";

export type DashboardActivityTone =
  | "session-started"
  | "session-ended"
  | "walk-in-sale"
  | "booking";

export interface DashboardActivityItem {
  id: string;
  tone: DashboardActivityTone;
  title: string;
  description: string;
  amount?: number;
  occurredAt: Date;
}

interface RecentActivityFeedProps {
  activities: DashboardActivityItem[];
  now: Date;
  formatCurrency: (amount: number) => string;
}

function getRelativeTime(
  occurredAt: Date,
  now: Date,
): string {
  const differenceSeconds =
    Math.max(
      0,
      Math.floor(
        (
          now.getTime() -
          occurredAt.getTime()
        ) /
          1000,
      ),
    );

  if (differenceSeconds < 10) {
    return "Just now";
  }

  if (differenceSeconds < 60) {
    return `${differenceSeconds}s ago`;
  }

  const differenceMinutes =
    Math.floor(
      differenceSeconds / 60,
    );

  if (differenceMinutes < 60) {
    return `${differenceMinutes} min ago`;
  }

  const differenceHours =
    Math.floor(
      differenceMinutes / 60,
    );

  if (differenceHours < 24) {
    return `${differenceHours} hr ago`;
  }

  const differenceDays =
    Math.floor(
      differenceHours / 24,
    );

  return differenceDays === 1
    ? "Yesterday"
    : `${differenceDays} days ago`;
}

function getActivityIcon(
  tone: DashboardActivityTone,
) {
  if (tone === "session-started") {
    return <Gamepad2 size={18} />;
  }

  if (tone === "session-ended") {
    return <LogOut size={18} />;
  }

  if (tone === "walk-in-sale") {
    return <ReceiptText size={18} />;
  }

  return <CalendarCheck2 size={18} />;
}

function RecentActivityFeed({
  activities,
  now,
  formatCurrency,
}: RecentActivityFeedProps) {
  return (
    <section
      className="dashboard-panel recent-activity-feed"
      aria-labelledby="recent-activity-title"
    >
      <div className="dashboard-panel-header">
        <div>
          <h2 id="recent-activity-title">
            Recent Activity
          </h2>

          <p>
            Latest sessions, bookings, and
            walk-in sales.
          </p>
        </div>

        <ShoppingBag size={22} />
      </div>

      {activities.length === 0 ? (
        <div className="dashboard-empty">
          No recent activity available.
        </div>
      ) : (
        <div className="recent-activity-list">
          {activities.map(
            (activity) => (
              <article
                className="recent-activity-item"
                key={activity.id}
              >
                <span
                  className={
                    `recent-activity-icon ${activity.tone}`
                  }
                  aria-hidden="true"
                >
                  {getActivityIcon(
                    activity.tone,
                  )}
                </span>

                <div className="recent-activity-copy">
                  <div className="recent-activity-title-row">
                    <strong>
                      {activity.title}
                    </strong>

                    <time
                      dateTime={
                        activity.occurredAt.toISOString()
                      }
                    >
                      {getRelativeTime(
                        activity.occurredAt,
                        now,
                      )}
                    </time>
                  </div>

                  <div className="recent-activity-description-row">
                    <span>
                      {activity.description}
                    </span>

                    {typeof activity.amount ===
                      "number" && (
                      <strong>
                        {formatCurrency(
                          activity.amount,
                        )}
                      </strong>
                    )}
                  </div>
                </div>
              </article>
            ),
          )}
        </div>
      )}
    </section>
  );
}

export default RecentActivityFeed;

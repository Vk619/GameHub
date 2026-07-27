import "./Activity.css";

import { useMemo } from "react";
import { Activity as ActivityIcon } from "lucide-react";

import { usePcContext } from "../../context/PcContext";

function Activity() {
  const { sessions } = usePcContext();

  const sortedSessions = useMemo(() => {
    return [...sessions].sort(
      (a, b) =>
        b.startedAt.getTime() - a.startedAt.getTime(),
    );
  }, [sessions]);

  function formatDateTime(date: Date | null) {
    if (!date) {
      return "--";
    }

    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  }

  return (
    <div className="activity-page">
      <div className="activity-heading">
        <div>
          <h1>Activity</h1>
          <p>
            View gaming session activity and completed transactions.
          </p>
        </div>

        <div className="activity-icon-box">
          <ActivityIcon size={24} />
        </div>
      </div>

      <div className="activity-table-wrapper">
        {sortedSessions.length === 0 ? (
          <div className="activity-empty">
            <ActivityIcon size={42} />

            <h2>No activity yet</h2>

            <p>
              Start a session from Live Floor and it will appear here.
            </p>
          </div>
        ) : (
          <table className="activity-table">
            <thead>
              <tr>
                <th>PC</th>
                <th>Customer</th>
                <th>Package</th>
                <th>Started</th>
                <th>Ended</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {sortedSessions.map((session) => (
                <tr key={session.id}>
                  <td>{session.pcName}</td>

                  <td>{session.customer}</td>

                  <td>{session.packageName}</td>

                  <td>{formatDateTime(session.startedAt)}</td>

                  <td>{formatDateTime(session.endedAt)}</td>

                  <td>₹{session.amount}</td>

                  <td>
                    <span
                      className={
                        session.status === "Active"
                          ? "activity-status active"
                          : "activity-status completed"
                      }
                    >
                      {session.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Activity;
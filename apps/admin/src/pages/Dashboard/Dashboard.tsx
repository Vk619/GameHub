import "./Dashboard.css";

import { useMemo } from "react";

import {
  Monitor,
  Wifi,
  Users,
  Timer,
  CalendarDays,
  IndianRupee,
  Activity,
} from "lucide-react";

import SummaryCard from "../../components/SummaryCard/SummaryCard";

import { usePcContext } from "../../context/PcContext";
import { useBookingContext } from "../../context/BookingContext";

function getTodayDate(): string {
  const today = new Date();

  const year = today.getFullYear();

  const month = String(
    today.getMonth() + 1,
  ).padStart(2, "0");

  const day = String(
    today.getDate(),
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDateTime(date: Date | null) {
  if (!date) {
    return "--";
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function Dashboard() {
  const {
    pcs,
    sessions,
  } = usePcContext();

  const {
    bookings,
  } = useBookingContext();

  const today = getTodayDate();

  const totalPcs =
    pcs.length;

  const onlinePcs =
    pcs.filter(
      (pc) =>
        pc.status === "Online",
    ).length;

  const availablePcs =
    pcs.filter(
      (pc) =>
        pc.status === "Offline",
    ).length;

  const activeSessions =
    sessions.filter(
      (session) =>
        session.status === "Active",
    ).length;

  const todaysRevenue =
    useMemo(() => {
      return sessions
        .filter((session) => {
          const sessionDate =
            getTodayDateFromDate(
              session.startedAt,
            );

          return (
            sessionDate === today
          );
        })
        .reduce(
          (
            total,
            session,
          ) =>
            total +
            session.amount,
          0,
        );
    }, [
      sessions,
      today,
    ]);

  const todaysBookings =
    useMemo(() => {
      return bookings.filter(
        (booking) =>
          booking.bookingDate ===
          today &&
          booking.status !==
            "Cancelled" &&
          booking.status !==
            "Expired",
      ).length;
    }, [
      bookings,
      today,
    ]);

  const recentSessions =
    useMemo(() => {
      return [...sessions]
        .sort(
          (a, b) =>
            b.startedAt.getTime() -
            a.startedAt.getTime(),
        )
        .slice(0, 5);
    }, [sessions]);

  const recentBookings =
    useMemo(() => {
      return [...bookings]
        .sort(
          (a, b) =>
            b.id - a.id,
        )
        .slice(0, 5);
    }, [bookings]);

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <h1>Dashboard</h1>

          <p>
            Overview of ZAMZ Gaming
            operations.
          </p>
        </div>
      </div>

      <div className="dashboard-summary-grid">
        <SummaryCard
          icon={
            <Monitor size={28} />
          }
          title="Total PCs"
          value={totalPcs}
        />

        <SummaryCard
          icon={
            <Wifi size={28} />
          }
          title="Online PCs"
          value={onlinePcs}
        />

        <SummaryCard
          icon={
            <Users size={28} />
          }
          title="Available PCs"
          value={availablePcs}
        />

        <SummaryCard
          icon={
            <Timer size={28} />
          }
          title="Active Sessions"
          value={activeSessions}
        />

        <SummaryCard
          icon={
            <IndianRupee
              size={28}
            />
          }
          title="Today's Revenue"
          value={`₹${todaysRevenue}`}
        />

        <SummaryCard
          icon={
            <CalendarDays
              size={28}
            />
          }
          title="Today's Bookings"
          value={todaysBookings}
        />
      </div>

      <div className="dashboard-content-grid">
        <section className="dashboard-panel">
          <div className="dashboard-panel-header">
            <div>
              <h2>
                Recent Sessions
              </h2>

              <p>
                Latest gaming
                activity.
              </p>
            </div>

            <Activity
              size={22}
            />
          </div>

          {recentSessions.length ===
          0 ? (
            <div className="dashboard-empty">
              No sessions yet.
            </div>
          ) : (
            <div className="dashboard-table-wrapper">
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>PC</th>
                    <th>
                      Customer
                    </th>
                    <th>
                      Package
                    </th>
                    <th>
                      Amount
                    </th>
                    <th>
                      Status
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {recentSessions.map(
                    (session) => (
                      <tr
                        key={
                          session.id
                        }
                      >
                        <td>
                          {
                            session.pcName
                          }
                        </td>

                        <td>
                          {
                            session.customer
                          }
                        </td>

                        <td>
                          {
                            session.packageName
                          }
                        </td>

                        <td>
                          ₹
                          {
                            session.amount
                          }
                        </td>

                        <td>
                          <span
                            className={`dashboard-status ${session.status.toLowerCase()}`}
                          >
                            {
                              session.status
                            }
                          </span>
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel-header">
            <div>
              <h2>
                Recent Bookings
              </h2>

              <p>
                Latest reservations.
              </p>
            </div>

            <CalendarDays
              size={22}
            />
          </div>

          {recentBookings.length ===
          0 ? (
            <div className="dashboard-empty">
              No bookings yet.
            </div>
          ) : (
            <div className="dashboard-booking-list">
              {recentBookings.map(
                (booking) => (
                  <div
                    className="dashboard-booking-item"
                    key={
                      booking.id
                    }
                  >
                    <div>
                      <strong>
                        {
                          booking.customerName
                        }
                      </strong>

                      <span>
                        {
                          booking.pcName
                        }{" "}
                        •{" "}
                        {
                          booking.bookingDate
                        }{" "}
                        {
                          booking.startTime
                        }
                      </span>
                    </div>

                    <span
                      className={`dashboard-status ${booking.status
                        .toLowerCase()
                        .replace(
                          " ",
                          "-",
                        )}`}
                    >
                      {
                        booking.status
                      }
                    </span>
                  </div>
                ),
              )}
            </div>
          )}
        </section>
      </div>

      <section className="dashboard-panel dashboard-session-details">
        <div className="dashboard-panel-header">
          <div>
            <h2>
              Session Timeline
            </h2>

            <p>
              Recent session start and end times.
            </p>
          </div>
        </div>

        {recentSessions.length ===
        0 ? (
          <div className="dashboard-empty">
            No session history available.
          </div>
        ) : (
          <div className="dashboard-timeline">
            {recentSessions.map(
              (session) => (
                <div
                  className="dashboard-timeline-item"
                  key={
                    session.id
                  }
                >
                  <div className="dashboard-timeline-dot" />

                  <div>
                    <strong>
                      {
                        session.pcName
                      }{" "}
                      —{" "}
                      {
                        session.customer
                      }
                    </strong>

                    <span>
                      Started:{" "}
                      {formatDateTime(
                        session.startedAt,
                      )}
                    </span>

                    <span>
                      Ended:{" "}
                      {formatDateTime(
                        session.endedAt,
                      )}
                    </span>
                  </div>
                </div>
              ),
            )}
          </div>
        )}
      </section>
    </div>
  );
}

function getTodayDateFromDate(
  date: Date,
): string {
  const year =
    date.getFullYear();

  const month =
    String(
      date.getMonth() + 1,
    ).padStart(
      2,
      "0",
    );

  const day =
    String(
      date.getDate(),
    ).padStart(
      2,
      "0",
    );

  return `${year}-${month}-${day}`;
}

export default Dashboard;
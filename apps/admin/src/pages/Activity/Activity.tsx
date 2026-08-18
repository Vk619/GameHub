import "./Activity.css";

import {
  useMemo,
  useState,
} from "react";
import {
  Activity as ActivityIcon,
} from "lucide-react";

import ExportToolbar from "../../components/ExportToolbar/ExportToolbar";
import type { ExportColumn } from "../../utils/export/exportTypes";

import {
  useStationSessionContext,
} from "../../context/StationSessionContext";

function Activity() {
  const {
    sessions,
  } =
    useStationSessionContext();

  const [
    exportVisibleSessions,
    setExportVisibleSessions,
  ] =
    useState<typeof sessions>(
      [],
    );

  const sortedSessions =
    useMemo(() => {
      return [...sessions].sort(
        (a, b) =>
          b.startedAt.getTime() -
          a.startedAt.getTime(),
      );
    }, [sessions]);

  function formatDateTime(
    date: Date | null,
  ) {
    if (!date) {
      return "--";
    }

    return new Intl.DateTimeFormat(
      "en-IN",
      {
        dateStyle: "medium",
        timeStyle: "short",
      },
    ).format(date);
  }

  function formatDuration(
    seconds: number,
  ) {
    const totalMinutes =
      Math.max(
        0,
        Math.round(
          seconds / 60,
        ),
      );

    const hours =
      Math.floor(
        totalMinutes / 60,
      );

    const minutes =
      totalMinutes % 60;

    if (
      hours > 0 &&
      minutes > 0
    ) {
      return `${hours}h ${minutes}m`;
    }

    if (hours > 0) {
      return `${hours}h`;
    }

    return `${minutes}m`;
  }

  const activityExportColumns =
    useMemo<
      ExportColumn<
        (typeof sessions)[number]
      >[]
    >(
      () => [
        {
          header: "Session ID",
          value: (session) =>
            session.id,
        },
        {
          header: "Source",
          value: (session) =>
            session.bookingId
              ? "Booking"
              : "Live Floor",
        },
        {
          header: "Booking ID",
          value: (session) =>
            session.bookingId ?? "",
        },
        {
          header: "Station",
          value: (session) =>
            session.stationName,
        },
        {
          header: "Customer",
          value: (session) =>
            session.customer,
        },
        {
          header: "Package",
          value: (session) =>
            session.packageName,
        },
        {
          header: "Duration",
          value: (session) =>
            formatDuration(
              session.durationSeconds,
            ),
        },
        {
          header: "Started",
          value: (session) =>
            formatDateTime(
              session.startedAt,
            ),
        },
        {
          header: "Expected End",
          value: (session) =>
            formatDateTime(
              session.expectedEndAt,
            ),
        },
        {
          header: "Ended",
          value: (session) =>
            formatDateTime(
              session.endedAt,
            ),
        },
        {
          header: "Gaming Amount",
          value: (session) =>
            Number(
              session.gamingAmount ?? 0,
            ).toFixed(2),
        },
        {
          header: "Extension Amount",
          value: (session) =>
            Number(
              session.extensionAmount ?? 0,
            ).toFixed(2),
        },
        {
          header: "Shop Amount",
          value: (session) =>
            Number(
              session.shopAmount ?? 0,
            ).toFixed(2),
        },
        {
          header: "Coupon Code",
          value: (session) =>
            session.couponCode ?? "",
        },
        {
          header: "Discount Amount",
          value: (session) =>
            Number(
              session.discountAmount ?? 0,
            ).toFixed(2),
        },
        {
          header: "Total Amount",
          value: (session) =>
            Number(
              session.totalAmount ?? 0,
            ).toFixed(2),
        },
        {
          header: "Status",
          value: (session) =>
            session.status,
        },
      ],
      [],
    );

  return (
    <div className="activity-page">
      <div className="activity-heading">
        <div>
          <h1>
            Activity
          </h1>

          <p>
            View gaming sessions from
            Live Floor and checked-in
            bookings.
          </p>
        </div>

        <div className="activity-icon-box">
          <ActivityIcon
            size={24}
          />
        </div>
      </div>

      <div className="activity-export-wrapper">
        <ExportToolbar
          rows={
            sortedSessions
          }
          columns={
            activityExportColumns
          }
          moduleName="Activity"
          sheetName="Activity"
          initialPreset="all"
          getRowDate={(
            session,
          ) =>
            session.startedAt
          }
          onFilteredRowsChange={
            setExportVisibleSessions
          }
        />
      </div>

      <div className="activity-table-wrapper">
        {exportVisibleSessions.length ===
        0 ? (
          <div className="activity-empty">
            <ActivityIcon
              size={42}
            />

            <h2>
              No activity found
            </h2>

            <p>
              Start a session from
              Live Floor, check in a
              booking, or adjust the
              export period.
            </p>
          </div>
        ) : (
          <table className="activity-table">
            <thead>
              <tr>
                <th>
                  Source
                </th>
                <th>
                  Station
                </th>
                <th>
                  Customer
                </th>
                <th>
                  Package
                </th>
                <th>
                  Started
                </th>
                <th>
                  Ended
                </th>
                <th>
                  Gaming
                </th>
                <th>
                  Shop
                </th>
                <th>
                  Discount
                </th>
                <th>
                  Total
                </th>
                <th>
                  Status
                </th>
              </tr>
            </thead>

            <tbody>
              {exportVisibleSessions.map(
                (session) => (
                  <tr
                    key={
                      session.id
                    }
                  >
                    <td>
                      <span className="activity-source">
                        {
                          session.bookingId
                            ? "Booking"
                            : "Live Floor"
                        }
                      </span>
                    </td>

                    <td>
                      {
                        session.stationName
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
                      {formatDateTime(
                        session.startedAt,
                      )}
                    </td>

                    <td>
                      {formatDateTime(
                        session.endedAt,
                      )}
                    </td>

                    <td>
                      ₹
                      {
                        session.gamingAmount
                      }
                    </td>

                    <td>
                      ₹
                      {
                        session.shopAmount
                      }
                    </td>

                    <td>
                      -₹
                      {
                        session.discountAmount
                      }
                    </td>

                    <td className="activity-total-cell">
                      ₹
                      {
                        session.totalAmount
                      }
                    </td>

                    <td>
                      <span
                        className={
                          session.status ===
                          "Active"
                            ? "activity-status active"
                            : "activity-status completed"
                        }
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
        )}
      </div>
    </div>
  );
}

export default Activity;
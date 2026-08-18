import "./Bookings.css";

import {
  useMemo,
  useState,
} from "react";

import {
  CalendarDays,
  Search,
  Clock3,
  User,
  Gamepad2,
  IndianRupee,
  LogIn,
  X,
  ShoppingBag,
  BadgePercent,
} from "lucide-react";

import BookingDialog, {
  type CreateBookingData,
} from "../../components/BookingDialog/BookingDialog";

import ExportToolbar from "../../components/ExportToolbar/ExportToolbar";
import type { ExportColumn } from "../../utils/export/exportTypes";

import type {
  BookingStatus,
} from "../../types/Booking";

import {
  useStationContext,
} from "../../context/StationContext";

import {
  useStationSessionContext,
} from "../../context/StationSessionContext";

import {
  useBookingContext,
} from "../../context/BookingContext";

import {
  useUserContext,
} from "../../context/UserContext";

import {
  hasPermission,
} from "../../permissions/permissions";

type BookingFilter =
  | "All"
  | BookingStatus;

function Bookings() {
  /*
    All gaming stations:

    PC
    PS5
    Private PS5
    Simulator
    Arcade
    etc.
  */
  const {
    stations,
  } = useStationContext();

  /*
    Booking check-in now uses
    startSessionFromBooking.

    This transfers the complete
    booking bill into Live Floor.
  */
  const {
    startSessionFromBooking,
  } =
    useStationSessionContext();

  const {
    bookings,
    createBooking,
    updateBookingStatus,
    cancelBooking,
  } = useBookingContext();

  const {
    currentUser,
  } = useUserContext();

  const canCreateBooking =
    hasPermission(
      currentUser.role,
      "create_booking",
    );

  const canCheckInBooking =
    hasPermission(
      currentUser.role,
      "check_in_booking",
    );

  const canCancelBooking =
    hasPermission(
      currentUser.role,
      "cancel_booking",
    );

  const canExportBookings =
    hasPermission(
      currentUser.role,
      "export_data",
    );

  const [
    search,
    setSearch,
  ] = useState("");

  const [
    filter,
    setFilter,
  ] =
    useState<BookingFilter>(
      "All",
    );

  const [
    showBookingDialog,
    setShowBookingDialog,
  ] = useState(false);

  const [
    bookingError,
    setBookingError,
  ] = useState("");

  const [
    exportVisibleBookings,
    setExportVisibleBookings,
  ] = useState<typeof bookings>([]);

  const bookingExportColumns =
    useMemo<
      ExportColumn<
        (typeof bookings)[number]
      >[]
    >(
      () => [
        { header: "Booking ID", value: (booking) => booking.id },
        { header: "Customer", value: (booking) => booking.customerName },
        { header: "Phone Number", value: (booking) => booking.phoneNumber },
        { header: "Station", value: (booking) => booking.stationName },
        { header: "Category", value: (booking) => booking.categoryName },
        { header: "Package", value: (booking) => booking.packageName },
        { header: "Booking Date", value: (booking) => booking.bookingDate },
        { header: "Start Time", value: (booking) => booking.startTime },
        {
          header: "Duration (Minutes)",
          value: (booking) => booking.durationMinutes,
        },
        {
          header: "Gaming Amount",
          value: (booking) => booking.gamingAmount.toFixed(2),
        },
        {
          header: "Shop Amount",
          value: (booking) => booking.shopAmount.toFixed(2),
        },
        {
          header: "Shop Quantity",
          value: (booking) =>
            booking.shopItems.reduce(
              (total, item) => total + item.quantity,
              0,
            ),
        },
        {
          header: "Discount Amount",
          value: (booking) => booking.discountAmount.toFixed(2),
        },
        {
          header: "Coupon Code",
          value: (booking) => booking.couponCode || "",
        },
        {
          header: "Final Amount",
          value: (booking) => booking.finalAmount.toFixed(2),
        },
        { header: "Status", value: (booking) => booking.status },
      ],
      [],
    );

  /* =====================================
     FILTERED BOOKINGS
  ===================================== */

  const filteredBookings =
    useMemo(() => {
      const normalizedSearch =
        search
          .trim()
          .toLowerCase();

      return bookings.filter(
        (booking) => {
          const matchesSearch =
            booking.customerName
              .toLowerCase()
              .includes(
                normalizedSearch,
              ) ||
            booking.stationName
              .toLowerCase()
              .includes(
                normalizedSearch,
              ) ||
            booking.categoryName
              .toLowerCase()
              .includes(
                normalizedSearch,
              ) ||
            booking.packageName
              .toLowerCase()
              .includes(
                normalizedSearch,
              ) ||
            booking.phoneNumber.includes(
              normalizedSearch,
            );

          const matchesFilter =
            filter === "All" ||
            booking.status ===
              filter;

          return (
            matchesSearch &&
            matchesFilter
          );
        },
      );
    }, [
      bookings,
      search,
      filter,
    ]);

  const visibleBookings =
    canExportBookings
      ? exportVisibleBookings
      : filteredBookings;

  /* =====================================
     SUMMARY COUNTS
  ===================================== */

  const upcomingCount =
    bookings.filter(
      (booking) =>
        booking.status ===
        "Upcoming",
    ).length;

  const checkedInCount =
    bookings.filter(
      (booking) =>
        booking.status ===
        "Checked In",
    ).length;

  /*
    Total value of all valid bookings.

    Cancelled and Expired bookings
    are excluded.
  */
  const bookingRevenue =
    useMemo(() => {
      return bookings
        .filter(
          (booking) =>
            booking.status !==
              "Cancelled" &&
            booking.status !==
              "Expired",
        )
        .reduce(
          (
            total,
            booking,
          ) =>
            total +
            booking.finalAmount,
          0,
        );
    }, [bookings]);

  /* =====================================
     BOOKING DIALOG
  ===================================== */

  function handleOpenDialog() {
    if (!canCreateBooking) {
      window.alert(
        "You do not have permission to create bookings.",
      );
      return;
    }

    setBookingError("");

    setShowBookingDialog(
      true,
    );
  }

  function handleCloseDialog() {
    setBookingError("");

    setShowBookingDialog(
      false,
    );
  }

  function handleCreateBooking(
    bookingData:
      CreateBookingData,
  ) {
    if (!canCreateBooking) {
      setBookingError(
        "You do not have permission to create bookings.",
      );
      return;
    }

    const result =
      createBooking(
        bookingData,
      );

    if (!result.success) {
      setBookingError(
        result.message ??
          "Unable to create booking.",
      );

      return;
    }

    setBookingError("");

    setShowBookingDialog(
      false,
    );
  }

  /* =====================================
     CHECK IN
  ===================================== */

  function handleCheckIn(
    bookingId: number,
  ) {
    if (!canCheckInBooking) {
      window.alert(
        "You do not have permission to check in bookings.",
      );
      return;
    }

    /*
      Find booking.
    */
    const booking =
      bookings.find(
        (item) =>
          item.id ===
          bookingId,
      );

    if (!booking) {
      window.alert(
        "Booking could not be found.",
      );

      return;
    }

    /*
      Find the gaming station
      assigned to this booking.
    */
    const station =
      stations.find(
        (item) =>
          item.id ===
          booking.stationId,
      );

    if (!station) {
      window.alert(
        "The selected gaming station could not be found.",
      );

      return;
    }

    /*
      Station must still be
      available when customer
      checks in.

      Example:

      A PS5 may have been booked
      earlier but another walk-in
      session could currently be
      using it.
    */
    if (
      station.status !==
      "Available"
    ) {
      window.alert(
        `${station.name} is currently ${station.status}.`,
      );

      return;
    }

    /*
      Start session from booking.

      Unlike a normal walk-in
      startSession(), this transfers:

      - Gaming amount
      - Pre-booked shop amount
      - Coupon
      - Discount
      - Final bill
      - Booking ID
    */
    const result =
      startSessionFromBooking({
        bookingId:
          booking.id,

        stationId:
          booking.stationId,

        customer:
          booking.customerName,

        packageId:
          booking.packageId,

        packageName:
          booking.packageName,

        durationSeconds:
          booking.durationMinutes *
          60,

        gamingAmount:
          booking.gamingAmount,

        shopAmount:
          booking.shopAmount,

        couponId:
          booking.couponId,

        couponCode:
          booking.couponCode,

        discountAmount:
          booking.discountAmount,

        finalAmount:
          booking.finalAmount,
      });

    /*
      Do NOT change booking status
      if session creation failed.
    */
    if (!result.success) {
      window.alert(
        result.message ??
          "Unable to start the booking session.",
      );

      return;
    }

    /*
      Session successfully started.

      Booking now becomes
      Checked In.
    */
    updateBookingStatus(
      booking.id,
      "Checked In",
    );
  }

  /* =====================================
     CANCEL BOOKING
  ===================================== */

  function handleCancelBooking(
    bookingId: number,
  ) {
    if (!canCancelBooking) {
      window.alert(
        "You do not have permission to cancel bookings.",
      );
      return;
    }

    const confirmed =
      window.confirm(
        "Are you sure you want to cancel this booking?",
      );

    if (!confirmed) {
      return;
    }

    cancelBooking(
      bookingId,
    );
  }

  return (
    <div className="bookings-page">
      {/* =================================
          PAGE HEADER
      ================================== */}

      <div className="bookings-top">
        <div>
          <h1>
            Bookings
          </h1>

          <p>
            Manage gaming
            reservations, packages,
            shop orders and customer
            bookings.
          </p>
        </div>

        {canCreateBooking && (
          <button
            type="button"
            className="new-booking-button"
            onClick={
              handleOpenDialog
            }
          >
            <CalendarDays
              size={18}
            />

            New Booking
          </button>
        )}
      </div>

      {/* =================================
          SUMMARY CARDS
      ================================== */}

      <div className="booking-summary-grid">
        <div className="booking-summary-card">
          <CalendarDays
            size={24}
          />

          <h2>
            {bookings.length}
          </h2>

          <span>
            Total Bookings
          </span>
        </div>

        <div className="booking-summary-card">
          <Clock3
            size={24}
          />

          <h2>
            {upcomingCount}
          </h2>

          <span>
            Upcoming
          </span>
        </div>

        <div className="booking-summary-card">
          <User
            size={24}
          />

          <h2>
            {checkedInCount}
          </h2>

          <span>
            Checked In
          </span>
        </div>

        <div className="booking-summary-card">
          <IndianRupee
            size={24}
          />

          <h2>
            ₹{bookingRevenue}
          </h2>

          <span>
            Booking Value
          </span>
        </div>
      </div>

      {/* =================================
          SEARCH + FILTERS
      ================================== */}

      <div className="bookings-toolbar">
        <div className="booking-search">
          <Search
            size={18}
          />

          <input
            type="text"
            placeholder="Search customer, phone, station or package..."
            value={search}
            onChange={(
              event,
            ) =>
              setSearch(
                event.target
                  .value,
              )
            }
          />
        </div>

        <div className="booking-filters">
          {[
            "All",
            "Upcoming",
            "Checked In",
            "Completed",
            "Cancelled",
            "Expired",
          ].map(
            (status) => (
              <button
                key={status}
                type="button"
                className={
                  filter ===
                  status
                    ? "booking-filter active"
                    : "booking-filter"
                }
                onClick={() =>
                  setFilter(
                    status as BookingFilter,
                  )
                }
              >
                {status}
              </button>
            ),
          )}
        </div>
      </div>

      {canExportBookings && (
        <div className="bookings-export-wrapper">
          <ExportToolbar
            rows={filteredBookings}
            columns={bookingExportColumns}
            moduleName="Bookings"
            sheetName="Bookings"
            initialPreset="all"
            getRowDate={(booking) => booking.bookingDate}
            onFilteredRowsChange={setExportVisibleBookings}
          />
        </div>
      )}

      {/* =================================
          BOOKINGS TABLE
      ================================== */}

      <div className="bookings-table-wrapper">
        {visibleBookings.length ===
        0 ? (
          <div className="bookings-empty">
            <CalendarDays
              size={42}
            />

            <h2>
              No bookings found
            </h2>

            <p>
              Create a new booking
              or adjust your filters.
            </p>
          </div>
        ) : (
          <table className="bookings-table">
            <thead>
              <tr>
                <th>
                  Customer
                </th>

                <th>
                  Station
                </th>

                <th>
                  Package
                </th>

                <th>
                  Date / Time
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

                <th>
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {visibleBookings.map(
                (booking) => (
                  <tr
                    key={
                      booking.id
                    }
                  >
                    {/* CUSTOMER */}

                    <td>
                      <div className="booking-customer">
                        <strong>
                          {
                            booking.customerName
                          }
                        </strong>

                        <span>
                          {
                            booking.phoneNumber
                          }
                        </span>
                      </div>
                    </td>

                    {/* STATION */}

                    <td>
                      <div className="booking-station">
                        <div className="booking-station-name">
                          <Gamepad2
                            size={15}
                          />

                          <strong>
                            {
                              booking.stationName
                            }
                          </strong>
                        </div>

                        <span>
                          {
                            booking.categoryName
                          }
                        </span>
                      </div>
                    </td>

                    {/* PACKAGE */}

                    <td>
                      <div className="booking-package">
                        <strong>
                          {
                            booking.packageName
                          }
                        </strong>

                        <span>
                          {
                            booking.durationMinutes
                          }{" "}
                          min
                        </span>
                      </div>
                    </td>

                    {/* DATE / TIME */}

                    <td>
                      <div className="booking-date-time">
                        <strong>
                          {
                            booking.bookingDate
                          }
                        </strong>

                        <span>
                          {
                            booking.startTime
                          }
                        </span>
                      </div>
                    </td>

                    {/* GAMING AMOUNT */}

                    <td>
                      <span className="booking-money">
                        ₹
                        {
                          booking.gamingAmount
                        }
                      </span>
                    </td>

                    {/* SHOP */}

                    <td>
                      {booking.shopAmount >
                      0 ? (
                        <div className="booking-shop-cell">
                          <span className="booking-money">
                            ₹
                            {
                              booking.shopAmount
                            }
                          </span>

                          <small>
                            <ShoppingBag
                              size={11}
                            />

                            {
                              booking.shopItems.reduce(
                                (
                                  total,
                                  item,
                                ) =>
                                  total +
                                  item.quantity,
                                0,
                              )
                            }{" "}
                            item(s)
                          </small>
                        </div>
                      ) : (
                        <span className="booking-muted">
                          —
                        </span>
                      )}
                    </td>

                    {/* DISCOUNT */}

                    <td>
                      {booking.discountAmount >
                      0 ? (
                        <div className="booking-discount-cell">
                          <span>
                            -₹
                            {
                              booking.discountAmount
                            }
                          </span>

                          {booking.couponCode && (
                            <small>
                              <BadgePercent
                                size={11}
                              />

                              {
                                booking.couponCode
                              }
                            </small>
                          )}
                        </div>
                      ) : (
                        <span className="booking-muted">
                          —
                        </span>
                      )}
                    </td>

                    {/* FINAL TOTAL */}

                    <td>
                      <span className="booking-final-amount">
                        <IndianRupee
                          size={14}
                        />

                        {
                          booking.finalAmount
                        }
                      </span>
                    </td>

                    {/* STATUS */}

                    <td>
                      <span
                        className={`booking-status ${booking.status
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
                    </td>

                    {/* ACTION */}

                    <td>
                      {booking.status ===
                      "Upcoming" ? (
                        <div className="booking-actions">
                          {canCheckInBooking && (
                            <button
                              type="button"
                              className="check-in-button"
                              onClick={() =>
                                handleCheckIn(
                                  booking.id,
                                )
                              }
                            >
                              <LogIn
                                size={15}
                              />

                              Check In
                            </button>
                          )}

                          {canCancelBooking && (
                            <button
                              type="button"
                              className="cancel-booking-button"
                              onClick={() =>
                                handleCancelBooking(
                                  booking.id,
                                )
                              }
                            >
                              <X
                                size={15}
                              />

                              Cancel
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="booking-no-action">
                          —
                        </span>
                      )}
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* =================================
          BOOKING DIALOG
      ================================== */}

      {showBookingDialog &&
        canCreateBooking && (
        <BookingDialog
          stations={
            stations
          }
          errorMessage={
            bookingError
          }
          onClose={
            handleCloseDialog
          }
          onCreate={
            handleCreateBooking
          }
        />
      )}
    </div>
  );
}

export default Bookings;
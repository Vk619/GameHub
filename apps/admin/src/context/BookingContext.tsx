import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type {
  Booking,
  BookingStatus,
} from "../types/Booking";

import { usePcContext } from "./PcContext";

interface CreateBookingInput {
  customerName: string;
  phoneNumber: string;

  pcId: number;
  pcName: string;

  bookingDate: string;
  startTime: string;

  durationMinutes: number;
  amount: number;
}

interface BookingContextType {
  bookings: Booking[];

  createBooking: (
    input: CreateBookingInput,
  ) => {
    success: boolean;
    message?: string;
  };

  updateBookingStatus: (
    bookingId: number,
    status: BookingStatus,
  ) => void;

  cancelBooking: (
    bookingId: number,
  ) => void;
}

const STORAGE_KEY = "zamz-bookings";

const initialBookings: Booking[] = [];

const BookingContext =
  createContext<BookingContextType | undefined>(
    undefined,
  );

interface BookingProviderProps {
  children: ReactNode;
}

function convertTimeToMinutes(
  time: string,
): number {
  const [hours, minutes] = time
    .split(":")
    .map(Number);

  return hours * 60 + minutes;
}

function bookingsOverlap(
  existingBooking: Booking,
  newStartTime: string,
  newDurationMinutes: number,
): boolean {
  const existingStart =
    convertTimeToMinutes(
      existingBooking.startTime,
    );

  const existingEnd =
    existingStart +
    existingBooking.durationMinutes;

  const newStart =
    convertTimeToMinutes(
      newStartTime,
    );

  const newEnd =
    newStart +
    newDurationMinutes;

  return (
    newStart < existingEnd &&
    newEnd > existingStart
  );
}

/*
  Creates the actual date/time when
  a booking finishes.

  Example:

  Date: 2026-07-27
  Start: 18:00
  Duration: 120 minutes

  End:
  2026-07-27 20:00
*/
function getBookingEndDate(
  booking: Booking,
): Date {
  const startDate =
    new Date(
      `${booking.bookingDate}T${booking.startTime}:00`,
    );

  return new Date(
    startDate.getTime() +
      booking.durationMinutes *
        60 *
        1000,
  );
}

function loadBookings(): Booking[] {
  try {
    const savedBookings =
      localStorage.getItem(
        STORAGE_KEY,
      );

    if (!savedBookings) {
      return initialBookings;
    }

    const parsedBookings =
      JSON.parse(savedBookings);

    if (
      !Array.isArray(
        parsedBookings,
      )
    ) {
      return initialBookings;
    }

    return parsedBookings;
  } catch (error) {
    console.error(
      "Failed to load bookings:",
      error,
    );

    return initialBookings;
  }
}

export function BookingProvider({
  children,
}: BookingProviderProps) {
  const { sessions } =
    usePcContext();

  const [bookings, setBookings] =
    useState<Booking[]>(
      loadBookings,
    );

  /*
    Save bookings whenever
    anything changes.
  */
  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(bookings),
    );
  }, [bookings]);

  /*
    Automatically complete bookings
    whose linked gaming session finished.
  */
  useEffect(() => {
    setBookings(
      (currentBookings) => {
        let changed = false;

        const updated =
          currentBookings.map(
            (booking) => {
              if (
                booking.status !==
                "Checked In"
              ) {
                return booking;
              }

              const completedSession =
                sessions.find(
                  (session) =>
                    session.bookingId ===
                      booking.id &&
                    session.status ===
                      "Completed",
                );

              if (
                !completedSession
              ) {
                return booking;
              }

              changed = true;

              return {
                ...booking,
                status:
                  "Completed" as const,
              };
            },
          );

        return changed
          ? updated
          : currentBookings;
      },
    );
  }, [sessions]);

  /*
    Automatically expire bookings
    whose complete reserved time
    has already passed.

    Example:

    Yesterday 6 PM → 8 PM
    Today = automatically Expired.
  */
  useEffect(() => {
    function expireOldBookings() {
      const now =
        new Date();

      setBookings(
        (currentBookings) => {
          let changed = false;

          const updated =
            currentBookings.map(
              (booking) => {
                if (
                  booking.status !==
                  "Upcoming"
                ) {
                  return booking;
                }

                const bookingEnd =
                  getBookingEndDate(
                    booking,
                  );

                if (
                  bookingEnd.getTime() >=
                  now.getTime()
                ) {
                  return booking;
                }

                changed = true;

                return {
                  ...booking,
                  status:
                    "Expired" as const,
                };
              },
            );

          return changed
            ? updated
            : currentBookings;
        },
      );
    }

    /*
      Check immediately when
      application loads.
    */
    expireOldBookings();

    /*
      Re-check once per minute
      while the application is open.
    */
    const intervalId =
      window.setInterval(
        expireOldBookings,
        60_000,
      );

    return () => {
      window.clearInterval(
        intervalId,
      );
    };
  }, []);

  function createBooking(
    input: CreateBookingInput,
  ) {
    const conflictingBooking =
      bookings.find(
        (booking) => {
          const samePc =
            booking.pcId ===
            input.pcId;

          const sameDate =
            booking.bookingDate ===
            input.bookingDate;

          const blocksPc =
            booking.status ===
              "Upcoming" ||
            booking.status ===
              "Checked In";

          const overlapping =
            bookingsOverlap(
              booking,
              input.startTime,
              input.durationMinutes,
            );

          return (
            samePc &&
            sameDate &&
            blocksPc &&
            overlapping
          );
        },
      );

    if (conflictingBooking) {
      return {
        success: false,

        message:
          `${input.pcName} is already booked during the selected time.`,
      };
    }

    const newBooking: Booking =
      {
        id: Date.now(),

        ...input,

        status: "Upcoming",
      };

    setBookings(
      (currentBookings) => [
        newBooking,
        ...currentBookings,
      ],
    );

    return {
      success: true,
    };
  }

  function updateBookingStatus(
    bookingId: number,
    status: BookingStatus,
  ) {
    setBookings(
      (currentBookings) =>
        currentBookings.map(
          (booking) =>
            booking.id ===
            bookingId
              ? {
                  ...booking,
                  status,
                }
              : booking,
        ),
    );
  }

  function cancelBooking(
    bookingId: number,
  ) {
    setBookings(
      (currentBookings) =>
        currentBookings.map(
          (booking) => {
            if (
              booking.id !==
              bookingId
            ) {
              return booking;
            }

            /*
              Only upcoming bookings
              may be cancelled.
            */
            if (
              booking.status !==
              "Upcoming"
            ) {
              return booking;
            }

            return {
              ...booking,
              status:
                "Cancelled",
            };
          },
        ),
    );
  }

  const value = useMemo(
    () => ({
      bookings,
      createBooking,
      updateBookingStatus,
      cancelBooking,
    }),
    [bookings],
  );

  return (
    <BookingContext.Provider
      value={value}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBookingContext():
  BookingContextType {
  const context =
    useContext(
      BookingContext,
    );

  if (!context) {
    throw new Error(
      "useBookingContext must be used inside BookingProvider",
    );
  }

  return context;
}
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { StationSession } from "../types/StationSession";

import { useStationContext } from "./StationContext";

/* =====================================
   INPUT TYPES
===================================== */

interface StartStationSessionInput {
  stationId: number;

  customer: string;

  packageId: number;
  packageName: string;

  durationSeconds: number;

  gamingAmount: number;

  bookingId?: number;
}

interface StartSessionFromBookingInput {
  bookingId: number;

  stationId: number;

  customer: string;

  packageId: number;
  packageName: string;

  durationSeconds: number;

  gamingAmount: number;

  /*
    Shop products already added
    while creating the booking.
  */
  shopAmount: number;

  /*
    Coupon snapshot from booking.
  */
  couponId?: number;
  couponCode?: string;

  discountAmount: number;

  /*
    Final amount saved on booking.

    We will still calculate it again
    defensively below.
  */
  finalAmount: number;
}

interface ExtendStationSessionInput {
  stationId: number;

  additionalSeconds: number;
  additionalAmount: number;
}

interface ApplyCouponInput {
  stationId: number;

  couponId: number;
  couponCode: string;

  discountAmount: number;
}

/* =====================================
   CONTEXT TYPE
===================================== */

interface StationSessionContextType {
  sessions: StationSession[];

  startSession: (
    input: StartStationSessionInput,
  ) => {
    success: boolean;
    message?: string;
  };

  startSessionFromBooking: (
    input: StartSessionFromBookingInput,
  ) => {
    success: boolean;
    message?: string;
  };

  endSession: (
    stationId: number,
  ) => StationSession | null;

  extendSession: (
    input: ExtendStationSessionInput,
  ) => {
    success: boolean;
    message?: string;
  };

  addShopAmountToSession: (
    stationId: number,
    amount: number,
  ) => {
    success: boolean;
    message?: string;
  };

  applyCouponToSession: (
    input: ApplyCouponInput,
  ) => {
    success: boolean;
    message?: string;
  };

  removeCouponFromSession: (
    stationId: number,
  ) => {
    success: boolean;
    message?: string;
  };

  getActiveSessionByStationId: (
    stationId: number,
  ) => StationSession | undefined;
}

/* =====================================
   CONTEXT
===================================== */

const STORAGE_KEY =
  "zamz-station-sessions";

const StationSessionContext =
  createContext<
    StationSessionContextType | undefined
  >(undefined);

interface StationSessionProviderProps {
  children: ReactNode;
}

/* =====================================
   LOAD SAVED SESSIONS
===================================== */

function loadSessions(): StationSession[] {
  try {
    const saved =
      localStorage.getItem(
        STORAGE_KEY,
      );

    if (!saved) {
      return [];
    }

    const parsed =
      JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.map(
      (session) => ({
        ...session,

        /*
          These fallbacks keep older
          saved sessions compatible.
        */
        extensionAmount:
          session.extensionAmount ??
          0,

        shopAmount:
          session.shopAmount ??
          0,

        discountAmount:
          session.discountAmount ??
          0,

        totalAmount:
          session.totalAmount ??
          session.gamingAmount ??
          0,

        startedAt:
          new Date(
            session.startedAt,
          ),

        expectedEndAt:
          new Date(
            session.expectedEndAt,
          ),

        endedAt:
          session.endedAt
            ? new Date(
                session.endedAt,
              )
            : null,
      }),
    );
  } catch (error) {
    console.error(
      "Failed to load station sessions:",
      error,
    );

    return [];
  }
}

/* =====================================
   PROVIDER
===================================== */

export function StationSessionProvider({
  children,
}: StationSessionProviderProps) {
  const {
    stations,
    updateStationSessionState,
    clearStationSession,
  } = useStationContext();

  const [
    sessions,
    setSessions,
  ] = useState<StationSession[]>(
    loadSessions,
  );

  /*
    Save sessions whenever
    something changes.
  */
  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(
        sessions,
      ),
    );
  }, [sessions]);

  /* =====================================
     GET ACTIVE SESSION
  ===================================== */

  function getActiveSessionByStationId(
    stationId: number,
  ) {
    return sessions.find(
      (session) =>
        session.stationId ===
          stationId &&
        session.status ===
          "Active",
    );
  }

  /* =====================================
     NORMAL WALK-IN SESSION
  ===================================== */

  function startSession(
    input: StartStationSessionInput,
  ) {
    const station =
      stations.find(
        (item) =>
          item.id ===
          input.stationId,
      );

    if (!station) {
      return {
        success: false,

        message:
          "Gaming station could not be found.",
      };
    }

    if (
      station.status !==
      "Available"
    ) {
      return {
        success: false,

        message:
          `${station.name} is not currently available.`,
      };
    }

    const existingSession =
      getActiveSessionByStationId(
        station.id,
      );

    if (existingSession) {
      return {
        success: false,

        message:
          `${station.name} already has an active session.`,
      };
    }

    const startedAt =
      new Date();

    const expectedEndAt =
      new Date(
        startedAt.getTime() +
          input.durationSeconds *
            1000,
      );

    const newSession:
      StationSession = {
        id: Date.now(),

        stationId:
          station.id,

        stationName:
          station.name,

        customer:
          input.customer,

        packageId:
          input.packageId,

        packageName:
          input.packageName,

        durationSeconds:
          input.durationSeconds,

        gamingAmount:
          input.gamingAmount,

        extensionAmount: 0,

        shopAmount: 0,

        couponId:
          undefined,

        couponCode:
          undefined,

        discountAmount: 0,

        totalAmount:
          input.gamingAmount,

        status:
          "Active",

        startedAt,

        expectedEndAt,

        endedAt: null,

        bookingId:
          input.bookingId,
      };

    setSessions(
      (currentSessions) => [
        ...currentSessions,
        newSession,
      ],
    );

    updateStationSessionState(
      station.id,
      {
        customer:
          input.customer,

        remainingSeconds:
          input.durationSeconds,

        currentAmount:
          input.gamingAmount,

        status:
          "In Use",
      },
    );

    return {
      success: true,
    };
  }

  /* =====================================
     START FROM BOOKING
  ===================================== */

  function startSessionFromBooking(
    input: StartSessionFromBookingInput,
  ) {
    const station =
      stations.find(
        (item) =>
          item.id ===
          input.stationId,
      );

    if (!station) {
      return {
        success: false,

        message:
          "The booked gaming station could not be found.",
      };
    }

    if (
      station.status !==
      "Available"
    ) {
      return {
        success: false,

        message:
          `${station.name} is currently ${station.status}.`,
      };
    }

    const existingSession =
      getActiveSessionByStationId(
        station.id,
      );

    if (existingSession) {
      return {
        success: false,

        message:
          `${station.name} already has an active session.`,
      };
    }

    /*
      Prevent accidentally checking
      the same booking in twice.
    */
    const bookingSessionAlreadyExists =
      sessions.some(
        (session) =>
          session.bookingId ===
          input.bookingId &&
          session.status ===
            "Active",
      );

    if (
      bookingSessionAlreadyExists
    ) {
      return {
        success: false,

        message:
          "This booking is already checked in.",
      };
    }

    const startedAt =
      new Date();

    const expectedEndAt =
      new Date(
        startedAt.getTime() +
          input.durationSeconds *
            1000,
      );

    /*
      Defensive bill calculation.

      We do not blindly trust the
      finalAmount received from UI.
    */
    const safeGamingAmount =
      Math.max(
        0,
        input.gamingAmount,
      );

    const safeShopAmount =
      Math.max(
        0,
        input.shopAmount,
      );

    const subtotal =
      safeGamingAmount +
      safeShopAmount;

    const safeDiscountAmount =
      Math.max(
        0,
        Math.min(
          input.discountAmount,
          subtotal,
        ),
      );

    const calculatedFinalAmount =
      Math.max(
        0,
        subtotal -
          safeDiscountAmount,
      );

    const newSession:
      StationSession = {
        id: Date.now(),

        stationId:
          station.id,

        stationName:
          station.name,

        customer:
          input.customer,

        packageId:
          input.packageId,

        packageName:
          input.packageName,

        durationSeconds:
          input.durationSeconds,

        gamingAmount:
          safeGamingAmount,

        /*
          No extension exists yet
          when checking in.
        */
        extensionAmount: 0,

        /*
          Carry pre-ordered products
          into the active session bill.
        */
        shopAmount:
          safeShopAmount,

        /*
          Carry the booking coupon
          into the session.
        */
        couponId:
          input.couponId,

        couponCode:
          input.couponCode,

        discountAmount:
          safeDiscountAmount,

        totalAmount:
          calculatedFinalAmount,

        status:
          "Active",

        startedAt,

        expectedEndAt,

        endedAt: null,

        bookingId:
          input.bookingId,
      };

    setSessions(
      (currentSessions) => [
        ...currentSessions,
        newSession,
      ],
    );

    updateStationSessionState(
      station.id,
      {
        customer:
          input.customer,

        remainingSeconds:
          input.durationSeconds,

        currentAmount:
          calculatedFinalAmount,

        status:
          "In Use",
      },
    );

    return {
      success: true,
    };
  }

  /* =====================================
     EXTEND SESSION
  ===================================== */

  function extendSession(
    input: ExtendStationSessionInput,
  ) {
    const activeSession =
      getActiveSessionByStationId(
        input.stationId,
      );

    if (!activeSession) {
      return {
        success: false,

        message:
          "No active session was found for this station.",
      };
    }

    const updatedExpectedEndAt =
      new Date(
        activeSession
          .expectedEndAt
          .getTime() +
          input.additionalSeconds *
            1000,
      );

    const updatedExtensionAmount =
      activeSession.extensionAmount +
      input.additionalAmount;

    const subtotal =
      activeSession.gamingAmount +
      updatedExtensionAmount +
      activeSession.shopAmount;

    const updatedTotalAmount =
      Math.max(
        0,
        subtotal -
          activeSession.discountAmount,
      );

    setSessions(
      (currentSessions) =>
        currentSessions.map(
          (session) =>
            session.id ===
            activeSession.id
              ? {
                  ...session,

                  durationSeconds:
                    session.durationSeconds +
                    input.additionalSeconds,

                  extensionAmount:
                    updatedExtensionAmount,

                  totalAmount:
                    updatedTotalAmount,

                  expectedEndAt:
                    updatedExpectedEndAt,
                }
              : session,
        ),
    );

    updateStationSessionState(
      input.stationId,
      {
        customer:
          activeSession.customer,

        remainingSeconds:
          Math.max(
            0,
            Math.ceil(
              (
                updatedExpectedEndAt.getTime() -
                Date.now()
              ) /
                1000,
            ),
          ),

        currentAmount:
          updatedTotalAmount,

        status:
          "In Use",
      },
    );

    return {
      success: true,
    };
  }

  /* =====================================
     ADD SHOP AMOUNT
  ===================================== */

  function addShopAmountToSession(
    stationId: number,
    amount: number,
  ) {
    if (
      amount <= 0
    ) {
      return {
        success: false,

        message:
          "Shop amount must be greater than zero.",
      };
    }

    const activeSession =
      getActiveSessionByStationId(
        stationId,
      );

    if (!activeSession) {
      return {
        success: false,

        message:
          "No active session was found for this station.",
      };
    }

    const updatedShopAmount =
      activeSession.shopAmount +
      amount;

    const subtotal =
      activeSession.gamingAmount +
      activeSession.extensionAmount +
      updatedShopAmount;

    const updatedTotalAmount =
      Math.max(
        0,
        subtotal -
          activeSession.discountAmount,
      );

    setSessions(
      (currentSessions) =>
        currentSessions.map(
          (session) =>
            session.id ===
            activeSession.id
              ? {
                  ...session,

                  shopAmount:
                    updatedShopAmount,

                  totalAmount:
                    updatedTotalAmount,
                }
              : session,
        ),
    );

    const remainingSeconds =
      Math.max(
        0,
        Math.ceil(
          (
            activeSession
              .expectedEndAt
              .getTime() -
            Date.now()
          ) /
            1000,
        ),
      );

    updateStationSessionState(
      stationId,
      {
        customer:
          activeSession.customer,

        remainingSeconds,

        currentAmount:
          updatedTotalAmount,

        status:
          "In Use",
      },
    );

    return {
      success: true,
    };
  }

  /* =====================================
     APPLY COUPON
  ===================================== */

  function applyCouponToSession(
    input: ApplyCouponInput,
  ) {
    const activeSession =
      getActiveSessionByStationId(
        input.stationId,
      );

    if (!activeSession) {
      return {
        success: false,

        message:
          "No active session was found for this station.",
      };
    }

    const subtotal =
      activeSession.gamingAmount +
      activeSession.extensionAmount +
      activeSession.shopAmount;

    const safeDiscount =
      Math.max(
        0,
        Math.min(
          input.discountAmount,
          subtotal,
        ),
      );

    const updatedTotalAmount =
      Math.max(
        0,
        subtotal -
          safeDiscount,
      );

    setSessions(
      (currentSessions) =>
        currentSessions.map(
          (session) =>
            session.id ===
            activeSession.id
              ? {
                  ...session,

                  couponId:
                    input.couponId,

                  couponCode:
                    input.couponCode,

                  discountAmount:
                    safeDiscount,

                  totalAmount:
                    updatedTotalAmount,
                }
              : session,
        ),
    );

    const remainingSeconds =
      Math.max(
        0,
        Math.ceil(
          (
            activeSession
              .expectedEndAt
              .getTime() -
            Date.now()
          ) /
            1000,
        ),
      );

    updateStationSessionState(
      input.stationId,
      {
        customer:
          activeSession.customer,

        remainingSeconds,

        currentAmount:
          updatedTotalAmount,

        status:
          "In Use",
      },
    );

    return {
      success: true,
    };
  }

  /* =====================================
     REMOVE COUPON
  ===================================== */

  function removeCouponFromSession(
    stationId: number,
  ) {
    const activeSession =
      getActiveSessionByStationId(
        stationId,
      );

    if (!activeSession) {
      return {
        success: false,

        message:
          "No active session was found for this station.",
      };
    }

    const subtotal =
      activeSession.gamingAmount +
      activeSession.extensionAmount +
      activeSession.shopAmount;

    setSessions(
      (currentSessions) =>
        currentSessions.map(
          (session) =>
            session.id ===
            activeSession.id
              ? {
                  ...session,

                  couponId:
                    undefined,

                  couponCode:
                    undefined,

                  discountAmount:
                    0,

                  totalAmount:
                    subtotal,
                }
              : session,
        ),
    );

    const remainingSeconds =
      Math.max(
        0,
        Math.ceil(
          (
            activeSession
              .expectedEndAt
              .getTime() -
            Date.now()
          ) /
            1000,
        ),
      );

    updateStationSessionState(
      stationId,
      {
        customer:
          activeSession.customer,

        remainingSeconds,

        currentAmount:
          subtotal,

        status:
          "In Use",
      },
    );

    return {
      success: true,
    };
  }

  /* =====================================
     END SESSION
  ===================================== */

  function endSession(
    stationId: number,
  ): StationSession | null {
    const activeSession =
      getActiveSessionByStationId(
        stationId,
      );

    if (!activeSession) {
      return null;
    }

    const endedAt =
      new Date();

    const completedSession:
      StationSession = {
        ...activeSession,

        status:
          "Completed",

        endedAt,
      };

    setSessions(
      (currentSessions) =>
        currentSessions.map(
          (session) =>
            session.id ===
            activeSession.id
              ? completedSession
              : session,
        ),
    );

    clearStationSession(
      stationId,
    );

    return completedSession;
  }

  /* =====================================
     TIMER + AUTO EXPIRY
  ===================================== */

  useEffect(() => {
    function updateTimers() {
      const now =
        Date.now();

      const activeSessions =
        sessions.filter(
          (session) =>
            session.status ===
            "Active",
        );

      for (
        const session of
        activeSessions
      ) {
        const remainingMilliseconds =
          session.expectedEndAt.getTime() -
          now;

        const remainingSeconds =
          Math.max(
            0,
            Math.ceil(
              remainingMilliseconds /
                1000,
            ),
          );

        if (
          remainingSeconds <=
          0
        ) {
          setSessions(
            (currentSessions) =>
              currentSessions.map(
                (
                  currentSession,
                ) =>
                  currentSession.id ===
                  session.id
                    ? {
                        ...currentSession,

                        status:
                          "Completed",

                        endedAt:
                          session.expectedEndAt,
                      }
                    : currentSession,
              ),
          );

          clearStationSession(
            session.stationId,
          );

          continue;
        }

        updateStationSessionState(
          session.stationId,
          {
            customer:
              session.customer,

            remainingSeconds,

            currentAmount:
              session.totalAmount,

            status:
              "In Use",
          },
        );
      }
    }

    updateTimers();

    const intervalId =
      window.setInterval(
        updateTimers,
        1000,
      );

    return () => {
      window.clearInterval(
        intervalId,
      );
    };
  }, [sessions]);

  /* =====================================
     CONTEXT VALUE
  ===================================== */

  const value =
    useMemo(
      () => ({
        sessions,

        startSession,

        startSessionFromBooking,

        endSession,

        extendSession,

        addShopAmountToSession,

        applyCouponToSession,

        removeCouponFromSession,

        getActiveSessionByStationId,
      }),
      [sessions],
    );

  return (
    <StationSessionContext.Provider
      value={value}
    >
      {children}
    </StationSessionContext.Provider>
  );
}

/* =====================================
   HOOK
===================================== */

export function useStationSessionContext():
  StationSessionContextType {
  const context =
    useContext(
      StationSessionContext,
    );

  if (!context) {
    throw new Error(
      "useStationSessionContext must be used inside StationSessionProvider",
    );
  }

  return context;
}
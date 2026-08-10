import type {
  RevenueChartItem,
} from "../../components/charts/RevenueChart/RevenueChart";

/* =====================================
   DASHBOARD DATA TYPES
===================================== */

interface PcDashboardSession {
  id: number;
  status: string;
  amount: number;
  startedAt: Date;
}

interface StationDashboardSession {
  id: number;
  status: string;
  totalAmount: number;
  startedAt: Date;
}

interface DashboardStation {
  id: number;
  active: boolean;
  status: string;
}

interface DashboardPc {
  id: number;
  status: string;
}

interface DashboardBooking {
  bookingDate: string;
  status: string;
}

interface DashboardWalkInSale {
  createdAt: Date;
  totalAmount: number;
  paymentStatus: string;
}

/* =====================================
   DATE HELPERS
===================================== */

export function getLocalDateKey(
  date: Date,
): string {
  const year =
    date.getFullYear();

  const month =
    String(
      date.getMonth() + 1,
    ).padStart(2, "0");

  const day =
    String(
      date.getDate(),
    ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function isToday(
  date: Date,
  now = new Date(),
): boolean {
  return (
    getLocalDateKey(date) ===
    getLocalDateKey(now)
  );
}

function getStartOfDay(
  date: Date,
): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );
}

/* =====================================
   GREETING
===================================== */

export function getGreeting(
  date = new Date(),
): string {
  const hour =
    date.getHours();

  if (hour < 12) {
    return "Good Morning";
  }

  if (hour < 17) {
    return "Good Afternoon";
  }

  return "Good Evening";
}

/* =====================================
   FORMATTING
===================================== */

export function formatDashboardDate(
  date: Date,
): string {
  return new Intl.DateTimeFormat(
    "en-IN",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    },
  ).format(date);
}

export function formatDashboardTime(
  date: Date,
): string {
  return new Intl.DateTimeFormat(
    "en-IN",
    {
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    },
  ).format(date);
}

export function formatCurrency(
  amount: number,
): string {
  return new Intl.NumberFormat(
    "en-IN",
    {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    },
  ).format(amount);
}

/* =====================================
   SYSTEM METRICS
===================================== */

export function shouldUseStationSystem(
  stations: DashboardStation[],
): boolean {
  return stations.some(
    (station) =>
      station.active,
  );
}

export function getTotalSystems(
  stations: DashboardStation[],
  pcs: DashboardPc[],
): number {
  if (
    shouldUseStationSystem(
      stations,
    )
  ) {
    return stations.filter(
      (station) =>
        station.active,
    ).length;
  }

  return pcs.length;
}

export function getAvailableSystems(
  stations: DashboardStation[],
  pcs: DashboardPc[],
): number {
  if (
    shouldUseStationSystem(
      stations,
    )
  ) {
    return stations.filter(
      (station) =>
        station.active &&
        statusMatches(
          station.status,
          [
            "available",
            "ready",
            "idle",
            "online",
          ],
        ),
    ).length;
  }

  return pcs.filter(
    (pc) =>
      pc.status === "Offline",
  ).length;
}

function normaliseStatus(
  status: string,
): string {
  return status
    .trim()
    .toLowerCase()
    .replaceAll("_", " ")
    .replaceAll("-", " ");
}

function statusMatches(
  status: string,
  acceptedStatuses: string[],
): boolean {
  return acceptedStatuses.includes(
    normaliseStatus(status),
  );
}

export function getReservedSystemCount(
  stations: DashboardStation[],
): number {
  if (!shouldUseStationSystem(stations)) {
    return 0;
  }

  return stations.filter(
    (station) =>
      station.active &&
      statusMatches(
        station.status,
        [
          "reserved",
          "booked",
          "booking",
        ],
      ),
  ).length;
}

export function getOfflineSystemCount(
  stations: DashboardStation[],
): number {
  if (!shouldUseStationSystem(stations)) {
    return 0;
  }

  return stations.filter(
    (station) =>
      station.active &&
      statusMatches(
        station.status,
        [
          "offline",
          "maintenance",
          "disabled",
          "out of service",
          "unavailable",
        ],
      ),
  ).length;
}

export function getActiveSessionCount(
  stationSessions:
    StationDashboardSession[],
  pcSessions:
    PcDashboardSession[],
  stations: DashboardStation[],
): number {
  if (
    shouldUseStationSystem(
      stations,
    )
  ) {
    return stationSessions.filter(
      (session) =>
        session.status ===
        "Active",
    ).length;
  }

  return pcSessions.filter(
    (session) =>
      session.status ===
      "Active",
  ).length;
}

/* =====================================
   DAILY REVENUE
===================================== */

export function getTodaysGamingRevenue(
  stationSessions:
    StationDashboardSession[],
  pcSessions:
    PcDashboardSession[],
  stations: DashboardStation[],
  now = new Date(),
): number {
  if (
    shouldUseStationSystem(
      stations,
    )
  ) {
    return stationSessions
      .filter(
        (session) =>
          isToday(
            session.startedAt,
            now,
          ),
      )
      .reduce(
        (
          total,
          session,
        ) =>
          total +
          session.totalAmount,
        0,
      );
  }

  return pcSessions
    .filter(
      (session) =>
        isToday(
          session.startedAt,
          now,
        ),
    )
    .reduce(
      (
        total,
        session,
      ) =>
        total +
        session.amount,
      0,
    );
}

export function getTodaysPaidWalkInRevenue(
  sales: DashboardWalkInSale[],
  now = new Date(),
): number {
  return sales
    .filter(
      (sale) =>
        isToday(
          sale.createdAt,
          now,
        ) &&
        sale.paymentStatus ===
          "Paid",
    )
    .reduce(
      (
        total,
        sale,
      ) =>
        total +
        sale.totalAmount,
      0,
    );
}

export function getTodaysRevenue(
  stationSessions:
    StationDashboardSession[],
  pcSessions:
    PcDashboardSession[],
  stations: DashboardStation[],
  sales: DashboardWalkInSale[],
  now = new Date(),
): number {
  return (
    getTodaysGamingRevenue(
      stationSessions,
      pcSessions,
      stations,
      now,
    ) +
    getTodaysPaidWalkInRevenue(
      sales,
      now,
    )
  );
}

/* =====================================
   SEVEN-DAY REVENUE CHART
===================================== */

export function getSevenDayRevenueData(
  stationSessions:
    StationDashboardSession[],
  pcSessions:
    PcDashboardSession[],
  stations: DashboardStation[],
  sales: DashboardWalkInSale[],
  now = new Date(),
): RevenueChartItem[] {
  const useStations =
    shouldUseStationSystem(
      stations,
    );

  const today =
    getStartOfDay(now);

  return Array.from(
    { length: 7 },
    (_, index) => {
      const daysAgo =
        6 - index;

      const chartDate =
        new Date(today);

      chartDate.setDate(
        today.getDate() -
          daysAgo,
      );

      const dateKey =
        getLocalDateKey(
          chartDate,
        );

      const gamingRevenue =
        useStations
          ? stationSessions
              .filter(
                (session) =>
                  getLocalDateKey(
                    session.startedAt,
                  ) ===
                  dateKey,
              )
              .reduce(
                (
                  total,
                  session,
                ) =>
                  total +
                  session.totalAmount,
                0,
              )
          : pcSessions
              .filter(
                (session) =>
                  getLocalDateKey(
                    session.startedAt,
                  ) ===
                  dateKey,
              )
              .reduce(
                (
                  total,
                  session,
                ) =>
                  total +
                  session.amount,
                0,
              );

      const walkInRevenue =
        sales
          .filter(
            (sale) =>
              getLocalDateKey(
                sale.createdAt,
              ) ===
                dateKey &&
              sale.paymentStatus ===
                "Paid",
          )
          .reduce(
            (
              total,
              sale,
            ) =>
              total +
              sale.totalAmount,
            0,
          );

      return {
        dateKey,

        label:
          new Intl.DateTimeFormat(
            "en-IN",
            {
              weekday:
                "short",
            },
          ).format(
            chartDate,
          ),

        gamingRevenue,

        walkInRevenue,

        totalRevenue:
          gamingRevenue +
          walkInRevenue,
      };
    },
  );
}

/* =====================================
   ORDERS AND PAYMENTS
===================================== */

export function getTodaysOrderCount(
  sales: DashboardWalkInSale[],
  now = new Date(),
): number {
  return sales.filter(
    (sale) =>
      isToday(
        sale.createdAt,
        now,
      ),
  ).length;
}

export function getTodaysPendingPaymentCount(
  sales: DashboardWalkInSale[],
  now = new Date(),
): number {
  return sales.filter(
    (sale) =>
      isToday(
        sale.createdAt,
        now,
      ) &&
      sale.paymentStatus ===
        "Pending",
  ).length;
}

/* =====================================
   BOOKINGS
===================================== */

export function getTodaysBookingCount(
  bookings: DashboardBooking[],
  now = new Date(),
): number {
  const today =
    getLocalDateKey(now);

  return bookings.filter(
    (booking) =>
      booking.bookingDate ===
        today &&
      booking.status !==
        "Cancelled" &&
      booking.status !==
        "Expired",
  ).length;
}

/* =====================================
   OCCUPANCY
===================================== */

export function getOccupancyPercentage(
  activeSessions: number,
  totalSystems: number,
): number {
  if (totalSystems <= 0) {
    return 0;
  }

  return Math.min(
    100,
    Math.max(
      0,
      Math.round(
        (
          activeSessions /
          totalSystems
        ) * 100,
      ),
    ),
  );
}

export type DashboardOccupancyTone =
  | "quiet"
  | "moderate"
  | "busy"
  | "full";

export function getOccupancyLabel(
  occupancyPercentage: number,
  totalSystems: number,
): string {
  if (totalSystems <= 0) {
    return "No systems";
  }

  if (occupancyPercentage >= 100) {
    return "Full capacity";
  }

  if (occupancyPercentage >= 75) {
    return "Busy";
  }

  if (occupancyPercentage >= 40) {
    return "Moderate";
  }

  return "Quiet";
}

export function getOccupancyTone(
  occupancyPercentage: number,
  totalSystems: number,
): DashboardOccupancyTone {
  if (
    totalSystems <= 0 ||
    occupancyPercentage < 40
  ) {
    return "quiet";
  }

  if (occupancyPercentage < 75) {
    return "moderate";
  }

  if (occupancyPercentage < 100) {
    return "busy";
  }

  return "full";
}


/* =====================================
   SESSIONS ENDING SOON
===================================== */

interface EndingSoonPcSession {
  id: number;
  status: string;
  pcName: string;
  customer: string;
  packageName: string;
  expectedEndAt: Date;
}

interface EndingSoonStationSession {
  id: number;
  status: string;
  stationName: string;
  customer: string;
  packageName: string;
  expectedEndAt: Date;
}

export interface DashboardEndingSoonSession {
  id: number;
  systemName: string;
  customer: string;
  packageName: string;
  expectedEndAt: Date;
  remainingSeconds: number;
}

export function getSessionsEndingSoon(
  stationSessions: EndingSoonStationSession[],
  pcSessions: EndingSoonPcSession[],
  stations: DashboardStation[],
  now = new Date(),
  thresholdSeconds = 30 * 60,
  maximumItems = 5,
): DashboardEndingSoonSession[] {
  const currentTime = now.getTime();
  const useStations = shouldUseStationSystem(stations);

  const sourceSessions = useStations
    ? stationSessions.map((session) => ({
        id: session.id,
        status: session.status,
        systemName: session.stationName,
        customer: session.customer,
        packageName: session.packageName,
        expectedEndAt: session.expectedEndAt,
      }))
    : pcSessions.map((session) => ({
        id: session.id,
        status: session.status,
        systemName: session.pcName,
        customer: session.customer,
        packageName: session.packageName,
        expectedEndAt: session.expectedEndAt,
      }));

  return sourceSessions
    .filter((session) => session.status === "Active")
    .map((session) => ({
      ...session,
      remainingSeconds: Math.max(
        0,
        Math.ceil((session.expectedEndAt.getTime() - currentTime) / 1000),
      ),
    }))
    .filter(
      (session) =>
        session.remainingSeconds > 0 &&
        session.remainingSeconds <= thresholdSeconds,
    )
    .sort(
      (firstSession, secondSession) =>
        firstSession.remainingSeconds - secondSession.remainingSeconds,
    )
    .slice(0, Math.max(0, maximumItems));
}


/* =====================================
   RECENT ACTIVITY FEED
===================================== */

interface ActivityPcSession {
  id: number;
  status: string;
  pcName: string;
  customer: string;
  packageName: string;
  amount: number;
  startedAt: Date;
  endedAt: Date | null;
}

interface ActivityStationSession {
  id: number;
  status: string;
  stationName: string;
  customer: string;
  packageName: string;
  totalAmount: number;
  startedAt: Date;
  endedAt: Date | null;
}

interface ActivityWalkInSale {
  id: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: Date;
}

interface ActivityBooking {
  id: number;
  customerName: string;
  bookingDate: string;
  startTime: string;
  status: string;
}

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

function parseBookingDateTime(
  bookingDate: string,
  startTime: string,
): Date | null {
  const value =
    new Date(
      `${bookingDate}T${startTime}`,
    );

  return Number.isNaN(
    value.getTime(),
  )
    ? null
    : value;
}

export function getRecentDashboardActivities(
  stationSessions:
    ActivityStationSession[],
  pcSessions:
    ActivityPcSession[],
  stations: DashboardStation[],
  sales: ActivityWalkInSale[],
  bookings: ActivityBooking[],
  maximumItems = 12,
): DashboardActivityItem[] {
  const useStations =
    shouldUseStationSystem(
      stations,
    );

  const sessionActivities:
    DashboardActivityItem[] =
    (
      useStations
        ? stationSessions.map(
            (session) => ({
              id:
                session.id,
              systemName:
                session.stationName,
              customer:
                session.customer,
              packageName:
                session.packageName,
              amount:
                session.totalAmount,
              startedAt:
                session.startedAt,
              endedAt:
                session.endedAt,
            }),
          )
        : pcSessions.map(
            (session) => ({
              id:
                session.id,
              systemName:
                session.pcName,
              customer:
                session.customer,
              packageName:
                session.packageName,
              amount:
                session.amount,
              startedAt:
                session.startedAt,
              endedAt:
                session.endedAt,
            }),
          )
    ).flatMap(
      (session) => {
        const items:
          DashboardActivityItem[] = [
          {
            id:
              `session-started-${session.id}`,
            tone:
              "session-started",
            title:
              `${session.customer} started a session`,
            description:
              `${session.systemName} • ${session.packageName}`,
            amount:
              session.amount,
            occurredAt:
              session.startedAt,
          },
        ];

        if (session.endedAt) {
          items.push({
            id:
              `session-ended-${session.id}`,
            tone:
              "session-ended",
            title:
              `${session.customer}'s session ended`,
            description:
              session.systemName,
            amount:
              session.amount,
            occurredAt:
              session.endedAt,
          });
        }

        return items;
      },
    );

  const saleActivities:
    DashboardActivityItem[] =
    sales.map(
      (sale) => ({
        id:
          `walk-in-sale-${sale.id}`,
        tone:
          "walk-in-sale",
        title:
          `Walk-in sale #${sale.id}`,
        description:
          `${sale.paymentMethod} • ${sale.paymentStatus}`,
        amount:
          sale.totalAmount,
        occurredAt:
          sale.createdAt,
      }),
    );

  const bookingActivities:
    DashboardActivityItem[] =
    bookings.flatMap(
      (booking) => {
        const occurredAt =
          parseBookingDateTime(
            booking.bookingDate,
            booking.startTime,
          );

        if (!occurredAt) {
          return [];
        }

        return [
          {
            id:
              `booking-${booking.id}`,
            tone:
              "booking" as const,
            title:
              `${booking.customerName} booking`,
            description:
              `${booking.status} • ${booking.bookingDate} ${booking.startTime}`,
            occurredAt,
          },
        ];
      },
    );

  return [
    ...sessionActivities,
    ...saleActivities,
    ...bookingActivities,
  ]
    .sort(
      (
        firstActivity,
        secondActivity,
      ) =>
        secondActivity.occurredAt.getTime() -
        firstActivity.occurredAt.getTime(),
    )
    .slice(
      0,
      Math.max(
        0,
        maximumItems,
      ),
    );
}

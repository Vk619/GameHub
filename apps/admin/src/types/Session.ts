export type SessionStatus =
  | "Active"
  | "Completed";

export interface Session {
  id: number;

  pcId: number;
  pcName: string;

  customer: string;

  packageName: string;

  durationSeconds: number;

  amount: number;

  status: SessionStatus;

  startedAt: Date;

  /*
    Exact time when the session is
    expected to finish.
  */
  expectedEndAt: Date;

  endedAt: Date | null;

  /*
    Present only when the session
    came from a booking.
  */
  bookingId?: number;
}
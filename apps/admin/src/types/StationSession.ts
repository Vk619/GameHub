export type StationSessionStatus =
  | "Active"
  | "Completed";

export interface StationSession {
  id: number;

  stationId: number;
  stationName: string;

  customer: string;

  packageId: number;
  packageName: string;

  durationSeconds: number;

  /*
    Original gaming charge when
    the session starts.
  */
  gamingAmount: number;

  /*
    Extra gaming charges created
    by extending the session.
  */
  extensionAmount: number;

  /*
    Total amount of shop orders
    added during this session.
  */
  shopAmount: number;

  /*
    Coupon applied to this session.

    Empty when no coupon is applied.
  */
  couponId?: number;
  couponCode?: string;

  /*
    Discount created by the
    currently applied coupon.
  */
  discountAmount: number;

  /*
    Final running bill.

    gaming
    + extensions
    + shop
    - discount
  */
  totalAmount: number;

  status: StationSessionStatus;

  startedAt: Date;

  expectedEndAt: Date;

  endedAt: Date | null;

  /*
    Present when the session
    originated from a booking.
  */
  bookingId?: number;
}
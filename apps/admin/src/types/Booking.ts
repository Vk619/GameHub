export type BookingStatus =
  | "Upcoming"
  | "Checked In"
  | "Completed"
  | "Cancelled"
  | "Expired";

export interface BookingShopItem {
  productId: number;

  productName: string;

  category:
    | "Snack"
    | "Accessory";

  unitPrice: number;

  quantity: number;

  totalPrice: number;
}

export interface Booking {
  id: number;

  customerName: string;
  phoneNumber: string;

  /*
    Booking is now linked to any
    gaming station, not only PCs.
  */
  stationId: number;
  stationName: string;

  stationType:
    | "PC"
    | "PS5"
    | "Xbox"
    | "Car Simulator"
    | "RC Racing"
    | "Arcade";

  categoryId: number;
  categoryName: string;

  bookingDate: string;
  startTime: string;

  /*
    Selected gaming package.
  */
  packageId: number;
  packageName: string;

  durationMinutes: number;

  /*
    Original gaming charge.
  */
  gamingAmount: number;

  /*
    Snacks / accessories added
    during booking.
  */
  shopItems: BookingShopItem[];

  shopAmount: number;

  /*
    Optional coupon information.
  */
  couponId?: number;
  couponCode?: string;

  discountAmount: number;

  /*
    gamingAmount
    + shopAmount
  */
  subtotal: number;

  /*
    subtotal
    - discountAmount
  */
  finalAmount: number;

  status: BookingStatus;
}
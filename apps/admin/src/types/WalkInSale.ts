import type { ShopOrderItem } from "./ShopOrder";

export type PaymentMethod =
  | "Cash"
  | "UPI"
  | "Card";

export type PaymentStatus =
  | "Paid"
  | "Pending";

export interface WalkInSale {
  id: number;

  billNumber: string;

  customerName?: string;

  items: ShopOrderItem[];

  subtotal: number;

  couponId?: number;

  couponCode?: string;

  discountAmount: number;

  totalAmount: number;

  paymentMethod: PaymentMethod;

  paymentStatus: PaymentStatus;

  createdAt: Date;
}
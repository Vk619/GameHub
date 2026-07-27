export interface ShopOrderItem {
  productId: number;

  productName: string;

  category:
    | "Snack"
    | "Accessory";

  /*
    Price of one item at the time
    the order was placed.
  */
  unitPrice: number;

  quantity: number;

  /*
    unitPrice × quantity
  */
  totalPrice: number;
}

export interface ShopOrder {
  id: number;

  sessionId: number;

  stationId: number;

  stationName: string;

  customer: string;

  items: ShopOrderItem[];

  subtotal: number;

  /*
    Coupons will be connected later.
  */
  discountAmount: number;

  totalAmount: number;

  createdAt: Date;
}
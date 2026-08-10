export type PaymentMethod =
  | "Cash"
  | "UPI"
  | "Card";

export type PaymentStatus =
  | "Paid"
  | "Pending"
  | "Partially Paid"
  | "Refunded";

export interface PaymentAllocation {
  id: string;
  method: PaymentMethod;
  amount: number;
  paidAt: string;
}

export interface BillingAuditEntry {
  id: string;
  action:
    | "Bill Created"
    | "Payment Collected"
    | "Discount Applied"
    | "Refund Issued";
  note: string;
  createdAt: string;
}

export interface BillingRecord {
  id: string;
  receiptNumber: string;
  customerName: string;
  pcNumber: string;
  sessionStart: string;
  sessionEnd: string;
  durationMinutes: number;
  hourlyRate: number;
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  couponCode: string;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  refundAmount: number;
  refundReason: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  payments: PaymentAllocation[];
  auditLog: BillingAuditEntry[];
  paymentTime: string;
  createdAt: string;
}

export interface CreateBillingRecordInput {
  customerName: string;
  pcNumber: string;
  sessionStart: string;
  sessionEnd: string;
  durationMinutes: number;
  hourlyRate: number;
  taxAmount?: number;
  paymentMethod: PaymentMethod;
  paymentStatus?: PaymentStatus;
}

export interface CollectPaymentInput {
  allocations: Array<{
    method: PaymentMethod;
    amount: number;
  }>;
}

export interface ApplyDiscountInput {
  amount: number;
  couponCode?: string;
}

export interface RefundPaymentInput {
  amount: number;
  reason: string;
}

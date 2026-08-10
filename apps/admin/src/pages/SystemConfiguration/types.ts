export type CurrencyCode = "INR" | "USD" | "EUR" | "GBP" | "AED";

export interface CafeProfileSettings {
  cafeName: string;
  ownerName: string;
  gstNumber: string;
  phoneNumber: string;
  emailAddress: string;
  website: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  currency: CurrencyCode;
  timeZone: string;
  logoDataUrl: string;
  receiptHeader: string;
  receiptFooter: string;
  thankYouMessage: string;
}

export type PricingUnit = "hour" | "30-minutes" | "session";

export interface GamingPricingSettings {
  standardPcRate: number;
  premiumPcRate: number;
  consoleRate: number;
  vrRate: number;
  pricingUnit: PricingUnit;
  minimumSessionMinutes: number;
  gracePeriodMinutes: number;
  taxPercentage: number;
  weekendMarkupPercentage: number;
  happyHourEnabled: boolean;
  happyHourStart: string;
  happyHourEnd: string;
  happyHourDiscountPercentage: number;
  roundBillingToMinutes: number;
  allowManualRateOverride: boolean;
  autoApplyWeekendPricing: boolean;
  pricesIncludeTax: boolean;
}

export interface SystemConfigurationState {
  cafeProfile: CafeProfileSettings;
  gamingPricing: GamingPricingSettings;
  updatedAt: string;
}

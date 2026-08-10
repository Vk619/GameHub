import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

import type {
  CafeProfileSettings,
  GamingPricingSettings,
  SystemConfigurationState,
} from "./types";

const STORAGE_KEY = "zamz-system-configuration-v1";

export const DEFAULT_CAFE_PROFILE: CafeProfileSettings = {
  cafeName: "ZAMZ Gaming",
  ownerName: "",
  gstNumber: "",
  phoneNumber: "",
  emailAddress: "",
  website: "",
  addressLine1: "",
  addressLine2: "",
  city: "Hyderabad",
  state: "Telangana",
  postalCode: "",
  country: "India",
  currency: "INR",
  timeZone: "Asia/Kolkata",
  logoDataUrl: "",
  receiptHeader: "ZAMZ Gaming",
  receiptFooter: "Thank you for visiting us.",
  thankYouMessage: "Game. Compete. Repeat.",
};

export const DEFAULT_GAMING_PRICING: GamingPricingSettings = {
  standardPcRate: 80,
  premiumPcRate: 120,
  consoleRate: 150,
  vrRate: 250,
  pricingUnit: "hour",
  minimumSessionMinutes: 30,
  gracePeriodMinutes: 5,
  taxPercentage: 18,
  weekendMarkupPercentage: 10,
  happyHourEnabled: false,
  happyHourStart: "10:00",
  happyHourEnd: "14:00",
  happyHourDiscountPercentage: 15,
  roundBillingToMinutes: 5,
  allowManualRateOverride: false,
  autoApplyWeekendPricing: true,
  pricesIncludeTax: false,
};

interface SettingsContextValue {
  state: SystemConfigurationState;
  updateCafeProfile: (profile: CafeProfileSettings) => void;
  updateGamingPricing: (pricing: GamingPricingSettings) => void;
  resetCafeProfile: () => void;
  resetGamingPricing: () => void;
}

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

function createDefaultState(): SystemConfigurationState {
  return {
    cafeProfile: DEFAULT_CAFE_PROFILE,
    gamingPricing: DEFAULT_GAMING_PRICING,
    updatedAt: new Date().toISOString(),
  };
}

function loadState(): SystemConfigurationState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();

    const parsed = JSON.parse(raw) as Partial<SystemConfigurationState>;

    return {
      cafeProfile: {
        ...DEFAULT_CAFE_PROFILE,
        ...(parsed.cafeProfile ?? {}),
      },
      gamingPricing: {
        ...DEFAULT_GAMING_PRICING,
        ...(parsed.gamingPricing ?? {}),
      },
      updatedAt: parsed.updatedAt ?? new Date().toISOString(),
    };
  } catch {
    return createDefaultState();
  }
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SystemConfigurationState>(loadState);

  const saveState = useCallback((nextState: SystemConfigurationState) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    setState(nextState);
  }, []);

  const updateCafeProfile = useCallback(
    (profile: CafeProfileSettings) => {
      saveState({
        ...state,
        cafeProfile: profile,
        updatedAt: new Date().toISOString(),
      });
    },
    [saveState, state],
  );

  const updateGamingPricing = useCallback(
    (pricing: GamingPricingSettings) => {
      saveState({
        ...state,
        gamingPricing: pricing,
        updatedAt: new Date().toISOString(),
      });
    },
    [saveState, state],
  );

  const resetCafeProfile = useCallback(() => {
    saveState({
      ...state,
      cafeProfile: DEFAULT_CAFE_PROFILE,
      updatedAt: new Date().toISOString(),
    });
  }, [saveState, state]);

  const resetGamingPricing = useCallback(() => {
    saveState({
      ...state,
      gamingPricing: DEFAULT_GAMING_PRICING,
      updatedAt: new Date().toISOString(),
    });
  }, [saveState, state]);

  const value = useMemo(
    () => ({
      state,
      updateCafeProfile,
      updateGamingPricing,
      resetCafeProfile,
      resetGamingPricing,
    }),
    [state, updateCafeProfile, updateGamingPricing, resetCafeProfile, resetGamingPricing],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used inside SettingsProvider.");
  }
  return context;
}

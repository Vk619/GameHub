import {
  Building2,
  CheckCircle2,
  Coins,
  RotateCcw,
  Save,
  Settings2,
  Store,
  Tag,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import BrandingCard from "./BrandingCard";
import BusinessInformationCard from "./BusinessInformationCard";
import CouponConfigurationPage from "./coupon/CouponConfigurationPage";
import GamingPricingCard from "./GamingPricingCard";
import ReceiptSettingsCard from "./ReceiptSettingsCard";
import {
  DEFAULT_CAFE_PROFILE,
  DEFAULT_GAMING_PRICING,
  SettingsProvider,
  useSettings,
} from "./SettingsContext";
import ShopItemsPage from "./ShopItemsPage";
import type {
  CafeProfileSettings,
  GamingPricingSettings,
} from "./types";
import "./SystemConfigurationPage.css";

type ActiveSection = "profile" | "pricing" | "shop" | "coupons";

const currencySymbols: Record<CafeProfileSettings["currency"], string> = {
  INR: "₹",
  USD: "$",
  EUR: "€",
  GBP: "£",
  AED: "AED ",
};

function validateProfile(profile: CafeProfileSettings) {
  const errors: Partial<Record<keyof CafeProfileSettings, string>> = {};

  if (!profile.cafeName.trim()) errors.cafeName = "Café name is required.";
  if (!profile.phoneNumber.trim()) errors.phoneNumber = "Phone number is required.";

  if (!profile.emailAddress.trim()) {
    errors.emailAddress = "Email address is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.emailAddress)) {
    errors.emailAddress = "Enter a valid email address.";
  }

  if (!profile.addressLine1.trim()) errors.addressLine1 = "Address is required.";
  if (!profile.city.trim()) errors.city = "City is required.";
  if (!profile.state.trim()) errors.state = "State is required.";
  if (!profile.postalCode.trim()) errors.postalCode = "Postal code is required.";
  if (!profile.country.trim()) errors.country = "Country is required.";

  return errors;
}

function validatePricing(pricing: GamingPricingSettings) {
  const errors: Partial<Record<keyof GamingPricingSettings, string>> = {};

  if (pricing.standardPcRate < 0) {
    errors.standardPcRate = "Rate cannot be negative.";
  }

  if (pricing.premiumPcRate < 0) {
    errors.premiumPcRate = "Rate cannot be negative.";
  }

  if (pricing.minimumSessionMinutes < 1) {
    errors.minimumSessionMinutes =
      "Minimum session must be at least 1 minute.";
  }

  if (pricing.taxPercentage < 0 || pricing.taxPercentage > 100) {
    errors.taxPercentage = "Tax must be between 0 and 100.";
  }

  return errors;
}

function Content() {
  const {
    state,
    updateCafeProfile,
    updateGamingPricing,
    resetCafeProfile,
    resetGamingPricing,
  } = useSettings();

  const [activeSection, setActiveSection] =
    useState<ActiveSection>("coupons");
  const [profileDraft, setProfileDraft] = useState(state.cafeProfile);
  const [pricingDraft, setPricingDraft] = useState(state.gamingPricing);
  const [profileErrors, setProfileErrors] = useState<
    Partial<Record<keyof CafeProfileSettings, string>>
  >({});
  const [pricingErrors, setPricingErrors] = useState<
    Partial<Record<keyof GamingPricingSettings, string>>
  >({});
  const [notice, setNotice] = useState("");

  useEffect(() => setProfileDraft(state.cafeProfile), [state.cafeProfile]);
  useEffect(() => setPricingDraft(state.gamingPricing), [state.gamingPricing]);

  const profileHasChanges = useMemo(
    () => JSON.stringify(profileDraft) !== JSON.stringify(state.cafeProfile),
    [profileDraft, state.cafeProfile],
  );

  const pricingHasChanges = useMemo(
    () => JSON.stringify(pricingDraft) !== JSON.stringify(state.gamingPricing),
    [pricingDraft, state.gamingPricing],
  );

  const hasChanges =
    activeSection === "profile"
      ? profileHasChanges
      : activeSection === "pricing"
        ? pricingHasChanges
        : false;

  const saveCurrent = () => {
    if (activeSection === "profile") {
      const errors = validateProfile(profileDraft);

      if (Object.keys(errors).length) {
        setProfileErrors(errors);
        setNotice("Correct the highlighted fields.");
        return;
      }

      updateCafeProfile(profileDraft);
      setNotice("Café profile saved.");
    }

    if (activeSection === "pricing") {
      const errors = validatePricing(pricingDraft);

      if (Object.keys(errors).length) {
        setPricingErrors(errors);
        setNotice("Correct the highlighted fields.");
        return;
      }

      updateGamingPricing(pricingDraft);
      setNotice("Gaming pricing saved.");
    }
  };

  const resetCurrent = () => {
    if (activeSection === "profile") {
      resetCafeProfile();
      setProfileDraft(DEFAULT_CAFE_PROFILE);
    } else if (activeSection === "pricing") {
      resetGamingPricing();
      setPricingDraft(DEFAULT_GAMING_PRICING);
    }
  };

  return (
    <main className="system-configuration-page">
      <header className="system-configuration-header">
        <div>
          <div className="system-configuration-title">
            <Settings2 size={27} />
            <div>
              <p>Admin settings</p>
              <h1>System Configuration</h1>
            </div>
          </div>

          <p className="system-configuration-subtitle">
            Configure café profile, gaming pricing, shop items and promotions.
          </p>
        </div>

        <div className="save-state">
          <span className={hasChanges ? "unsaved" : "saved"}>
            {hasChanges ? "Unsaved changes" : "All changes saved"}
          </span>
          <small>
            Last updated: {new Date(state.updatedAt).toLocaleString("en-IN")}
          </small>
        </div>
      </header>

      {notice && (
        <div className="notice notice--success">
          <CheckCircle2 size={18} />
          {notice}
        </div>
      )}

      <section className="configuration-progress">
        <button
          type="button"
          className={`progress-item ${activeSection === "profile" ? "active" : ""}`}
          onClick={() => setActiveSection("profile")}
        >
          <Building2 size={19} />
          <div>
            <strong>Café profile</strong>
            <span>Step 8.1</span>
          </div>
        </button>

        <button
          type="button"
          className={`progress-item ${activeSection === "pricing" ? "active" : ""}`}
          onClick={() => setActiveSection("pricing")}
        >
          <Coins size={19} />
          <div>
            <strong>Gaming pricing</strong>
            <span>Step 8.2</span>
          </div>
        </button>

        <button
          type="button"
          className={`progress-item ${activeSection === "shop" ? "active" : ""}`}
          onClick={() => setActiveSection("shop")}
        >
          <Store size={19} />
          <div>
            <strong>Shop items</strong>
            <span>Step 8.3</span>
          </div>
        </button>

        <button
          type="button"
          className={`progress-item ${activeSection === "coupons" ? "active" : ""}`}
          onClick={() => setActiveSection("coupons")}
        >
          <Tag size={19} />
          <div>
            <strong>Coupons</strong>
            <span>Step 8.4</span>
          </div>
        </button>
      </section>

      <div className="settings-content">
        {activeSection === "profile" && (
          <>
            <BusinessInformationCard
              value={profileDraft}
              errors={profileErrors}
              onChange={(field, value) => {
                setProfileDraft((current) => ({ ...current, [field]: value }));
                setProfileErrors((current) => ({
                  ...current,
                  [field]: undefined,
                }));
              }}
            />

            <BrandingCard
              cafeName={profileDraft.cafeName}
              logoDataUrl={profileDraft.logoDataUrl}
              onLogoChange={(value) =>
                setProfileDraft((current) => ({
                  ...current,
                  logoDataUrl: value,
                }))
              }
              onError={setNotice}
            />

            <ReceiptSettingsCard
              value={profileDraft}
              onChange={(field, value) =>
                setProfileDraft((current) => ({ ...current, [field]: value }))
              }
            />
          </>
        )}

        {activeSection === "pricing" && (
          <GamingPricingCard
            value={pricingDraft}
            currencySymbol={currencySymbols[profileDraft.currency]}
            errors={pricingErrors}
            onChange={(field, value) => {
              setPricingDraft((current) => ({ ...current, [field]: value }));
              setPricingErrors((current) => ({
                ...current,
                [field]: undefined,
              }));
            }}
          />
        )}

        {activeSection === "shop" && (
          <ShopItemsPage
            currencySymbol={currencySymbols[profileDraft.currency]}
          />
        )}

        {activeSection === "coupons" && (
          <CouponConfigurationPage
            currencySymbol={currencySymbols[profileDraft.currency]}
          />
        )}
      </div>

      {(activeSection === "profile" || activeSection === "pricing") && (
        <footer className="sticky-actions">
          <div>
            <strong>
              {hasChanges
                ? "You have unsaved changes."
                : "Settings are up to date."}
            </strong>
            <span>Saved settings are reused across the application.</span>
          </div>

          <div className="button-row">
            <button
              type="button"
              className="settings-button settings-button--secondary"
              onClick={resetCurrent}
            >
              <RotateCcw size={18} />
              Reset defaults
            </button>

            <button
              type="button"
              className="settings-button settings-button--primary"
              onClick={saveCurrent}
              disabled={!hasChanges}
            >
              <Save size={18} />
              Save configuration
            </button>
          </div>
        </footer>
      )}
    </main>
  );
}

export default function SystemConfigurationPage() {
  return (
    <SettingsProvider>
      <Content />
    </SettingsProvider>
  );
}

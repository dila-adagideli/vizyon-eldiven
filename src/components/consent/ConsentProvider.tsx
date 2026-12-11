"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  clearAnalyticsCookies,
  clearMarketingCookies,
  readConsentState,
  writeConsentPreferences,
  type ConsentChoice,
  type ConsentPreferences,
  type ConsentState,
} from "@/lib/consent";
import { grantMetaConsent, revokeMetaConsent } from "@/lib/meta-pixel";

type ConsentContextValue = {
  consent: ConsentState;
  analytics: ConsentChoice | "unknown";
  marketing: ConsentChoice | "unknown";
  bannerOpen: boolean;
  hydrated: boolean;
  acceptAll: () => void;
  rejectAll: () => void;
  savePreferences: (prefs: ConsentPreferences) => void;
  openSettings: () => void;
};

const ConsentContext = createContext<ConsentContextValue | null>(null);

function applyConsentSideEffects(
  previous: ConsentState,
  next: ConsentPreferences,
) {
  const wasAnalytics =
    previous !== "unknown" && previous.analytics === "granted";
  const wasMarketing =
    previous !== "unknown" && previous.marketing === "granted";

  if (next.marketing === "granted") {
    grantMetaConsent();
  } else {
    revokeMetaConsent();
    if (wasMarketing) clearMarketingCookies();
  }

  if (next.analytics === "denied" && wasAnalytics) {
    clearAnalyticsCookies();
  }
}

export function ConsentProvider({ children }: { children: ReactNode }) {
  const [consent, setConsent] = useState<ConsentState>("unknown");
  const [bannerOpen, setBannerOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const consentRef = useRef<ConsentState>("unknown");

  useEffect(() => {
    const id = window.setTimeout(() => {
      const current = readConsentState();
      consentRef.current = current;
      setConsent(current);
      setBannerOpen(current === "unknown");
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const persist = useCallback((prefs: ConsentPreferences) => {
    applyConsentSideEffects(consentRef.current, prefs);
    consentRef.current = prefs;
    writeConsentPreferences(prefs);
    setConsent(prefs);
    setBannerOpen(false);
  }, []);
  const acceptAll = useCallback(() => {
    persist({ analytics: "granted", marketing: "granted" });
  }, [persist]);

  const rejectAll = useCallback(() => {
    persist({ analytics: "denied", marketing: "denied" });
  }, [persist]);

  const savePreferences = useCallback(
    (prefs: ConsentPreferences) => {
      persist(prefs);
    },
    [persist],
  );

  const openSettings = useCallback(() => {
    setBannerOpen(true);
  }, []);

  const value = useMemo<ConsentContextValue>(
    () => ({
      consent,
      analytics: consent === "unknown" ? "unknown" : consent.analytics,
      marketing: consent === "unknown" ? "unknown" : consent.marketing,
      bannerOpen,
      hydrated,
      acceptAll,
      rejectAll,
      savePreferences,
      openSettings,
    }),
    [
      consent,
      bannerOpen,
      hydrated,
      acceptAll,
      rejectAll,
      savePreferences,
      openSettings,
    ],
  );

  return (
    <ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>
  );
}

export function useConsent() {
  const ctx = useContext(ConsentContext);
  if (!ctx) {
    throw new Error("useConsent must be used within ConsentProvider");
  }
  return ctx;
}

"use client";

import { ConsentGoogleAnalytics } from "@/components/analytics/ConsentGoogleAnalytics";
import { MetaPixel } from "@/components/analytics/MetaPixel";
import { ConsentProvider } from "@/components/consent/ConsentProvider";
import { CookieBanner } from "@/components/consent/CookieBanner";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import type { Locale } from "@/i18n";
import { gaMeasurementId } from "@/lib/analytics";
import type { ReactNode } from "react";

export function Providers({
  children,
  initialLocale,
  analyticsEnabled = false,
}: {
  children: ReactNode;
  initialLocale: Locale;
  analyticsEnabled?: boolean;
}) {
  return (
    <LanguageProvider initialLocale={initialLocale}>
      <ConsentProvider>
        {children}
        <CookieBanner />
        <ConsentGoogleAnalytics
          gaId={gaMeasurementId}
          enabled={analyticsEnabled}
        />
        <MetaPixel enabled={analyticsEnabled} />
      </ConsentProvider>
    </LanguageProvider>
  );
}

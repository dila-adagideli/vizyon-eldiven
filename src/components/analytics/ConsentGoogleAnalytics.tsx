"use client";

import { GoogleAnalytics } from "@next/third-parties/google";
import { useConsent } from "@/components/consent/ConsentProvider";

type ConsentGoogleAnalyticsProps = {
  gaId: string;
  enabled: boolean;
};

/** Loads GA4 only after analytics cookie consent is granted. */
export function ConsentGoogleAnalytics({
  gaId,
  enabled,
}: ConsentGoogleAnalyticsProps) {
  const { analytics } = useConsent();

  if (!enabled || !gaId || analytics !== "granted") return null;

  return <GoogleAnalytics gaId={gaId} />;
}

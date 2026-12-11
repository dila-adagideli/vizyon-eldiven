import { sendGAEvent } from "@next/third-parties/google";
import { isAnalyticsGranted, readConsentState } from "@/lib/consent";

export const gaMeasurementId =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || "G-XBK383CKTV";

/** GA4 event helper that no-ops unless analytics consent is granted. */
export function trackGAEvent(
  eventName: string,
  params: Record<string, string> = {},
) {
  if (!isAnalyticsGranted(readConsentState())) return;
  sendGAEvent("event", eventName, params);
}

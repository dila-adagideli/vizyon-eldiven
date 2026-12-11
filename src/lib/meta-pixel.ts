import { isMarketingGranted, readConsentState } from "@/lib/consent";

export const metaPixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() || "";

export type MetaPixelCustomEvent = "WhatsAppClick" | "EmailClick";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown;
  }
}

export function isMetaPixelReady() {
  return (
    Boolean(metaPixelId) &&
    typeof window !== "undefined" &&
    typeof window.fbq === "function" &&
    isMarketingGranted(readConsentState())
  );
}

/** Fire a Meta Pixel custom event only when marketing consent is granted. No PII. */
export function trackMetaEvent(
  eventName: MetaPixelCustomEvent,
  params?: Record<string, string>,
) {
  if (!isMetaPixelReady()) return;
  window.fbq?.("trackCustom", eventName, params);
}

export function trackMetaPageView() {
  if (!isMetaPixelReady()) return;
  window.fbq?.("track", "PageView");
}

export function grantMetaConsent() {
  if (typeof window !== "undefined" && typeof window.fbq === "function") {
    window.fbq("consent", "grant");
  }
}

export function revokeMetaConsent() {
  if (typeof window !== "undefined" && typeof window.fbq === "function") {
    window.fbq("consent", "revoke");
  }
}

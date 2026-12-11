export const consentCookie = "vizyon-cookie-consent";

export type ConsentChoice = "granted" | "denied";

export type ConsentPreferences = {
  analytics: ConsentChoice;
  marketing: ConsentChoice;
};

export type ConsentState = ConsentPreferences | "unknown";

const defaultDenied: ConsentPreferences = {
  analytics: "denied",
  marketing: "denied",
};

export function parseConsentState(
  value: string | null | undefined,
): ConsentState {
  if (!value) return "unknown";

  // Legacy single-value cookie from earlier marketing-only banner
  if (value === "granted") {
    return { analytics: "granted", marketing: "granted" };
  }
  if (value === "denied") {
    return { analytics: "denied", marketing: "denied" };
  }

  try {
    const parsed = JSON.parse(value) as Partial<ConsentPreferences>;
    if (
      (parsed.analytics === "granted" || parsed.analytics === "denied") &&
      (parsed.marketing === "granted" || parsed.marketing === "denied")
    ) {
      return {
        analytics: parsed.analytics,
        marketing: parsed.marketing,
      };
    }
  } catch {
    // ignore malformed cookie
  }

  return "unknown";
}

export function readConsentState(): ConsentState {
  if (typeof document === "undefined") return "unknown";
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${consentCookie}=`));
  if (!match) return "unknown";
  return parseConsentState(decodeURIComponent(match.split("=")[1] ?? ""));
}

function cookieSecuritySuffix() {
  return typeof window !== "undefined" && window.location.protocol === "https:"
    ? ";secure"
    : "";
}

export function writeConsentPreferences(prefs: ConsentPreferences) {
  if (typeof document === "undefined") return;
  const encoded = encodeURIComponent(JSON.stringify(prefs));
  document.cookie = `${consentCookie}=${encoded};path=/;max-age=31536000;samesite=lax${cookieSecuritySuffix()}`;
}

export function deleteBrowserCookie(name: string) {
  if (typeof document === "undefined") return;
  const secure = cookieSecuritySuffix();
  const host =
    typeof window !== "undefined" ? window.location.hostname : "";
  const domains = ["", host ? `;domain=${host}` : "", host ? `;domain=.${host}` : ""];

  for (const domain of domains) {
    document.cookie = `${name}=;path=/;max-age=0;samesite=lax${secure}${domain}`;
  }
}

/** Remove known GA cookies after analytics consent is withdrawn. */
export function clearAnalyticsCookies() {
  if (typeof document === "undefined") return;
  const names = document.cookie
    .split("; ")
    .map((row) => row.split("=")[0])
    .filter(Boolean);

  for (const name of names) {
    if (
      name === "_ga" ||
      name === "_gid" ||
      name === "_gat" ||
      name.startsWith("_ga_")
    ) {
      deleteBrowserCookie(name);
    }
  }
}

/** Remove known Meta Pixel cookies after marketing consent is withdrawn. */
export function clearMarketingCookies() {
  if (typeof document === "undefined") return;
  const names = document.cookie
    .split("; ")
    .map((row) => row.split("=")[0])
    .filter(Boolean);

  for (const name of names) {
    if (name === "_fbp" || name === "_fbc" || name.startsWith("_fb")) {
      deleteBrowserCookie(name);
    }
  }
}

export function isAnalyticsGranted(state: ConsentState) {
  return state !== "unknown" && state.analytics === "granted";
}

export function isMarketingGranted(state: ConsentState) {
  return state !== "unknown" && state.marketing === "granted";
}

export { defaultDenied };

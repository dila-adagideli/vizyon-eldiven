"use client";

import { useState } from "react";
import { useConsent } from "@/components/consent/ConsentProvider";
import { Container } from "@/components/ui/Container";
import { useLanguage } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/cn";
import type { ConsentState } from "@/lib/consent";

export function CookieBanner() {
  const {
    consent,
    bannerOpen,
    hydrated,
    acceptAll,
    rejectAll,
    savePreferences,
  } = useConsent();
  const { messages } = useLanguage();
  const copy = messages.cookieConsent;

  if (!hydrated || !bannerOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cookie-consent-title"
      aria-describedby="cookie-consent-body"
      className="fixed inset-x-0 bottom-0 z-[60] border-t border-border bg-background text-foreground shadow-[0_-8px_30px_rgba(17,17,20,0.06)]"
    >
      <Container className="flex flex-col gap-5 py-5 sm:py-6">
        <div className="min-w-0 max-w-3xl text-start">
          <p
            id="cookie-consent-title"
            className="t-label text-[0.7rem] tracking-[0.14em] text-muted-foreground"
          >
            {copy.title}
          </p>
          <p
            id="cookie-consent-body"
            className="t-small mt-2 max-w-[62ch] text-muted-foreground"
          >
            {copy.body}
          </p>
        </div>

        <CookiePreferenceForm
          key={preferenceFormKey(consent)}
          consent={consent}
          analyticsLabel={copy.analyticsLabel}
          analyticsDescription={copy.analyticsDescription}
          marketingLabel={copy.marketingLabel}
          marketingDescription={copy.marketingDescription}
          rejectLabel={copy.reject}
          saveLabel={copy.save}
          acceptLabel={copy.accept}
          onRejectAll={rejectAll}
          onAcceptAll={acceptAll}
          onSave={savePreferences}
        />
      </Container>
    </div>
  );
}

function preferenceFormKey(consent: ConsentState) {
  if (consent === "unknown") return "unknown";
  return `${consent.analytics}-${consent.marketing}`;
}

function CookiePreferenceForm({
  consent,
  analyticsLabel,
  analyticsDescription,
  marketingLabel,
  marketingDescription,
  rejectLabel,
  saveLabel,
  acceptLabel,
  onRejectAll,
  onAcceptAll,
  onSave,
}: {
  consent: ConsentState;
  analyticsLabel: string;
  analyticsDescription: string;
  marketingLabel: string;
  marketingDescription: string;
  rejectLabel: string;
  saveLabel: string;
  acceptLabel: string;
  onRejectAll: () => void;
  onAcceptAll: () => void;
  onSave: (prefs: {
    analytics: "granted" | "denied";
    marketing: "granted" | "denied";
  }) => void;
}) {
  const [analyticsOn, setAnalyticsOn] = useState(
    consent !== "unknown" && consent.analytics === "granted",
  );
  const [marketingOn, setMarketingOn] = useState(
    consent !== "unknown" && consent.marketing === "granted",
  );

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        <PreferenceToggle
          id="consent-analytics"
          label={analyticsLabel}
          description={analyticsDescription}
          checked={analyticsOn}
          onChange={setAnalyticsOn}
        />
        <PreferenceToggle
          id="consent-marketing"
          label={marketingLabel}
          description={marketingDescription}
          checked={marketingOn}
          onChange={setMarketingOn}
        />
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
        <button
          type="button"
          onClick={onRejectAll}
          className="inline-flex min-h-11 items-center justify-center rounded-[5px] border border-border px-4 text-[0.8125rem] tracking-[0.04em] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
        >
          {rejectLabel}
        </button>
        <button
          type="button"
          onClick={() =>
            onSave({
              analytics: analyticsOn ? "granted" : "denied",
              marketing: marketingOn ? "granted" : "denied",
            })
          }
          className="inline-flex min-h-11 items-center justify-center rounded-[5px] border border-border px-4 text-[0.8125rem] tracking-[0.04em] text-foreground transition-colors hover:border-foreground/40"
        >
          {saveLabel}
        </button>
        <button
          type="button"
          onClick={onAcceptAll}
          className="inline-flex min-h-11 items-center justify-center rounded-[5px] bg-charcoal px-4 text-[0.8125rem] tracking-[0.04em] text-background transition-opacity hover:opacity-90"
        >
          {acceptLabel}
        </button>
      </div>
    </>
  );
}

function PreferenceToggle({
  id,
  label,
  description,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-[5px] border border-border bg-background px-4 py-3 text-start",
        "transition-colors hover:border-foreground/25",
      )}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-1 size-4 shrink-0 accent-[var(--accent)]"
      />
      <span className="min-w-0">
        <span className="block text-[0.875rem] font-medium tracking-tight text-foreground">
          {label}
        </span>
        <span className="t-small mt-1 block text-muted-foreground">
          {description}
        </span>
      </span>
    </label>
  );
}

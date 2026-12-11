"use client";

import { useState } from "react";
import { useConsent } from "@/components/consent/ConsentProvider";
import { Container } from "@/components/ui/Container";
import { useLanguage } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/cn";
import type { ConsentState } from "@/lib/consent";

export function CookieBanner() {
  const { consent, bannerOpen, hydrated, acceptAll, rejectAll, savePreferences } =
    useConsent();
  const { messages } = useLanguage();
  const copy = messages.cookieConsent;

  if (!hydrated || !bannerOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cookie-consent-title"
      aria-describedby="cookie-consent-body"
      className="fixed inset-x-0 bottom-0 z-[60] border-t border-border bg-background text-foreground shadow-[0_-10px_28px_rgba(17,17,20,0.07)]"
    >
      <CookieBannerPanel
        key={consent === "unknown" ? "first-visit" : "reopen"}
        consent={consent}
        copy={copy}
        startInSettings={consent !== "unknown"}
        onAcceptAll={acceptAll}
        onRejectAll={rejectAll}
        onSave={savePreferences}
      />
    </div>
  );
}

type CookieCopy = {
  title: string;
  body: string;
  analyticsLabel: string;
  analyticsDescription: string;
  marketingLabel: string;
  marketingDescription: string;
  analyticsService: string;
  marketingService: string;
  servicesHeading: string;
  accept: string;
  reject: string;
  save: string;
  settings: string;
  back: string;
};

function CookieBannerPanel({
  consent,
  copy,
  startInSettings,
  onAcceptAll,
  onRejectAll,
  onSave,
}: {
  consent: ConsentState;
  copy: CookieCopy;
  startInSettings: boolean;
  onAcceptAll: () => void;
  onRejectAll: () => void;
  onSave: (prefs: {
    analytics: "granted" | "denied";
    marketing: "granted" | "denied";
  }) => void;
}) {
  const [view, setView] = useState<"summary" | "settings">(
    startInSettings ? "settings" : "summary",
  );

  return (
    <Container
      className={cn(
        "py-3.5 sm:py-4",
        view === "summary" ? "lg:py-3.5" : "sm:py-5",
      )}
    >
      {view === "summary" ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6 lg:min-h-[4.75rem]">
          <div className="min-w-0 max-w-2xl text-start">
            <p
              id="cookie-consent-title"
              className="font-display text-[1.05rem] font-medium tracking-[-0.02em] text-foreground sm:text-[1.125rem]"
            >
              {copy.title}
            </p>
            <p
              id="cookie-consent-body"
              className="t-small mt-1 max-w-[54ch] text-muted-foreground"
            >
              {copy.body}
            </p>
          </div>

          <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => setView("settings")}
              className="inline-flex min-h-10 items-center justify-center rounded-[5px] px-3 text-[0.8125rem] tracking-[0.03em] text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground sm:min-h-11 sm:px-4"
            >
              {copy.settings}
            </button>
            <button
              type="button"
              onClick={onRejectAll}
              className="inline-flex min-h-10 flex-1 items-center justify-center rounded-[5px] border border-charcoal/80 bg-background px-4 text-[0.8125rem] tracking-[0.03em] text-foreground transition-colors hover:bg-muted sm:min-h-11 sm:min-w-[7.5rem] sm:flex-none"
            >
              {copy.reject}
            </button>
            <button
              type="button"
              onClick={onAcceptAll}
              className="inline-flex min-h-10 flex-1 items-center justify-center rounded-[5px] border border-charcoal bg-charcoal px-4 text-[0.8125rem] tracking-[0.03em] text-background transition-opacity hover:opacity-90 sm:min-h-11 sm:min-w-[7.5rem] sm:flex-none"
            >
              {copy.accept}
            </button>
          </div>
        </div>
      ) : (
        <SettingsPanel
          consent={consent}
          copy={copy}
          onBack={() => setView("summary")}
          onRejectAll={onRejectAll}
          onAcceptAll={onAcceptAll}
          onSave={onSave}
        />
      )}
    </Container>
  );
}

function SettingsPanel({
  consent,
  copy,
  onBack,
  onRejectAll,
  onAcceptAll,
  onSave,
}: {
  consent: ConsentState;
  copy: CookieCopy;
  onBack: () => void;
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
  const [servicesOpen, setServicesOpen] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-4 text-start">
        <div className="min-w-0">
          <p
            id="cookie-consent-title"
            className="font-display text-[1.05rem] font-medium tracking-[-0.02em] text-foreground"
          >
            {copy.settings}
          </p>
          <p
            id="cookie-consent-body"
            className="t-small mt-1 max-w-[54ch] text-muted-foreground"
          >
            {copy.body}
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="shrink-0 rounded-[5px] px-2 py-1 text-[0.8125rem] text-muted-foreground transition-colors hover:text-foreground"
        >
          {copy.back}
        </button>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        <PreferenceToggle
          id="consent-analytics"
          label={copy.analyticsLabel}
          description={copy.analyticsDescription}
          checked={analyticsOn}
          onChange={setAnalyticsOn}
        />
        <PreferenceToggle
          id="consent-marketing"
          label={copy.marketingLabel}
          description={copy.marketingDescription}
          checked={marketingOn}
          onChange={setMarketingOn}
        />
      </div>

      <div className="text-start">
        <button
          type="button"
          aria-expanded={servicesOpen}
          onClick={() => setServicesOpen((open) => !open)}
          className="t-small text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground"
        >
          {copy.servicesHeading}
        </button>
        {servicesOpen ? (
          <ul className="t-small mt-2 space-y-1.5 text-muted-foreground">
            <li>{copy.analyticsService}</li>
            <li>{copy.marketingService}</li>
          </ul>
        ) : null}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
        <button
          type="button"
          onClick={onRejectAll}
          className="inline-flex min-h-10 items-center justify-center rounded-[5px] border border-charcoal/80 bg-background px-4 text-[0.8125rem] tracking-[0.03em] text-foreground transition-colors hover:bg-muted sm:min-h-11 sm:min-w-[7.5rem]"
        >
          {copy.reject}
        </button>
        <button
          type="button"
          onClick={() =>
            onSave({
              analytics: analyticsOn ? "granted" : "denied",
              marketing: marketingOn ? "granted" : "denied",
            })
          }
          className="inline-flex min-h-10 items-center justify-center rounded-[5px] border border-border px-4 text-[0.8125rem] tracking-[0.03em] text-foreground transition-colors hover:border-foreground/35 sm:min-h-11"
        >
          {copy.save}
        </button>
        <button
          type="button"
          onClick={onAcceptAll}
          className="inline-flex min-h-10 items-center justify-center rounded-[5px] border border-charcoal bg-charcoal px-4 text-[0.8125rem] tracking-[0.03em] text-background transition-opacity hover:opacity-90 sm:min-h-11 sm:min-w-[7.5rem]"
        >
          {copy.accept}
        </button>
      </div>
    </div>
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
        "flex cursor-pointer items-start gap-3 rounded-[5px] border border-border px-3.5 py-2.5 text-start",
        "transition-colors hover:border-foreground/20",
      )}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 size-4 shrink-0 accent-[var(--accent)]"
      />
      <span className="min-w-0">
        <span className="block text-[0.875rem] font-medium tracking-tight text-foreground">
          {label}
        </span>
        <span className="t-small mt-0.5 block text-muted-foreground">
          {description}
        </span>
      </span>
    </label>
  );
}

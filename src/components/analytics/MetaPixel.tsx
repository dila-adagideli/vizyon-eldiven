"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useConsent } from "@/components/consent/ConsentProvider";
import {
  metaPixelId,
  revokeMetaConsent,
  trackMetaPageView,
} from "@/lib/meta-pixel";

type MetaPixelProps = {
  enabled: boolean;
};

/**
 * Loads Meta Pixel only after marketing cookie consent.
 * No noscript image — that would bypass consent.
 * Initial PageView fires once in bootstrap; later App Router pathname
 * changes fire PageView without duplicating the first load.
 * Locale/language switches do not change pathname and do not re-fire.
 */
export function MetaPixel({ enabled }: MetaPixelProps) {
  const { marketing } = useConsent();
  const pathname = usePathname();
  const skipNextPageView = useRef(true);
  const wasGranted = useRef(false);

  const active =
    enabled && Boolean(metaPixelId) && marketing === "granted";

  useEffect(() => {
    if (marketing === "denied" && wasGranted.current) {
      revokeMetaConsent();
    }
    if (marketing === "granted") {
      wasGranted.current = true;
    }
  }, [marketing]);

  useEffect(() => {
    if (!active) {
      skipNextPageView.current = true;
      return;
    }
    if (skipNextPageView.current) {
      skipNextPageView.current = false;
      return;
    }
    trackMetaPageView();
  }, [active, pathname]);

  if (!active) return null;

  return (
    <Script
      id="meta-pixel"
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{
        __html: `
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('consent', 'grant');
fbq('init', '${metaPixelId}');
fbq('track', 'PageView');
        `.trim(),
      }}
    />
  );
}

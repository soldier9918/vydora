import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { onConsentChange, readChoice } from "@/lib/consent";
import { recordJourney, withdrawJourney, withdrawAdvertisingIdentifiers } from "@/lib/conversionTracking";

export default function ConversionJourneyTracker() {
  const { user } = useAuth();
  const { pathname, search } = useLocation();
  useEffect(() => {
    const run = async () => {
      if (readChoice("analytics") !== "granted") { withdrawJourney(); return; }
      if (readChoice("advertising") !== "granted") await withdrawAdvertisingIdentifiers();
      void recordJourney("identify");
      if (pathname === "/pricing" || pathname === "/billing") void recordJourney("pricing_page_viewed");
      if (pathname === "/billing" && new URLSearchParams(search).get("checkout") === "cancelled") void recordJourney("checkout_cancelled");
    };
    run();
    return onConsentChange(run);
  }, [user?.id, pathname, search]);
  return null;
}
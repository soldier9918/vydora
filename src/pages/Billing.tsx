import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import BillingHistory from "@/components/BillingHistory";
import InviteEarn from "@/components/InviteEarn";
import SubscriptionPlans from "@/components/SubscriptionPlans";
import TopUpSettings from "@/components/TopUpSettings";
import BillingHero from "@/components/billing/BillingHero";

export default function Billing() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="container max-w-5xl space-y-8 py-10 sm:py-14">
        <BillingHero />
        <BillingHistory part="summary" />
        <SubscriptionPlans />
        <TopUpSettings />
        <InviteEarn />
        <BillingHistory />
      </main>
      <SiteFooter />
    </div>
  );
}

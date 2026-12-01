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
      <main className="billing-page container max-w-6xl space-y-8 py-8 sm:py-10">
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

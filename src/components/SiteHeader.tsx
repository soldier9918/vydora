import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Coins, CreditCard, Gift, LogOut, Menu, Plus, Shield, Sparkles, UserRound, Waves, X, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { useAccount } from "@/lib/account";
import { scrollToSection } from "@/components/ScrollToTop";
import ProfileMenu, { planLabel } from "@/components/ProfileMenu";
import AdminTesting from "@/components/AdminTesting";
import { CurrencyPicker } from "@/components/CurrencyPreview";
import AnnouncementBanner from "@/components/announcements/AnnouncementBanner";
import { recordJourney } from "@/lib/conversionTracking";

export function Logo({ name = "Vydora" }: { name?: string }) {
  return (
    <Link to="/" className="flex items-center gap-2 font-display text-xl font-extrabold">
      <span className="grid h-8 w-8 place-items-center rounded-md bg-primary text-primary-foreground">
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current"><path d="M8 5v14l11-7z" /></svg>
      </span>
      {name}
    </Link>
  );
}

const navBtn = "h-9 px-4 text-sm whitespace-nowrap";
const mobileLink = "block rounded-md px-3 py-3 text-base font-medium hover:bg-muted";

type NavItem = { to: string; label: string; icon: React.ComponentType<{ className?: string }> };

function NavDropdown({ label, active, items, className = "" }: { label: string; active: boolean; items: NavItem[]; className?: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" aria-current={active ? "page" : undefined} className={`${navBtn} gap-1.5 ${active ? "text-primary" : ""} ${className}`}>
          {label}
          <ChevronDown className="h-3.5 w-3.5 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-60">
        {items.map((item) => (
          <DropdownMenuItem key={item.to} asChild>
            <Link to={item.to} className="cursor-pointer">
              <item.icon className="mr-2 h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MobileGroup({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mb-1">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={`${mobileLink} flex w-full items-center justify-between gap-2 text-muted-foreground`}
      >
        {label}
        <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="ml-3 border-l border-border/60 pl-2">{children}</div>}
    </div>
  );
}

const STUDIO_ITEMS: NavItem[] = [
  { to: "/character-studio", label: "Character Studio", icon: UserRound },
  { to: "/ambient-studio", label: "Ambient Sound Studio", icon: Waves },
];

const PRICING_ITEMS: NavItem[] = [
  { to: "/pricing", label: "Pricing & costs", icon: Sparkles },
  { to: "/billing", label: "Plans & Billing", icon: CreditCard },
];

export default function SiteHeader() {
  const { user, signOut } = useAuth();
  const { data: acct } = useAccount();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const on = (to: string) => (pathname === to || (to === "/dashboard" && pathname === "/my-videos") ? "text-primary" : "");
  const [open, setOpen] = useState(false);
  const low = acct ? !acct.isAdmin && acct.balance <= 5 : false;
  const balancePill = "inline-flex h-9 items-center gap-1.5 rounded-full border border-border/70 bg-card px-3 text-sm font-semibold tabular-nums";
  const close = () => setOpen(false);
  const doSignOut = async () => { close(); await signOut(); navigate("/"); };

  const studiosActive = pathname.startsWith("/character-studio") || pathname.startsWith("/ambient-studio");
  const pricingActive = pathname === "/pricing" || pathname === "/billing";

  // From Billing itself the hash link would be a no-op, so scroll by hand.
  const onTopUpClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    void recordJourney("topup_button_clicked", "topup");
    window.__lovableEvents?.track?.("project.topup_button_clicked", { product: "topup" });
    if (pathname !== "/billing") return;
    e.preventDefault();
    scrollToSection("top-ups", "smooth");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur">
      <AnnouncementBanner />
      <div className="container flex h-16 items-center justify-between gap-2">
        <Logo name="Vydora.ai" />
        <nav className="hidden items-center gap-1 min-[1150px]:flex">
          {user ? (
            <>
              <Button asChild className={`${navBtn} ${pathname === "/create" ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""}`}>
                <Link to="/create" className="inline-flex items-center gap-1.5">
                  <Plus className="h-4 w-4" />Create video
                </Link>
              </Button>
              <Button variant="ghost" asChild className={`${navBtn} ${on("/from-url")}`}><Link to="/from-url" aria-current={on("/from-url") ? "page" : undefined}>Article to video</Link></Button>
              <Button variant="ghost" asChild className={`${navBtn} ${on("/series")}`}><Link to="/series" aria-current={on("/series") ? "page" : undefined}>Series</Link></Button>
              <Button variant="ghost" asChild className={`${navBtn} ${on("/ads")}`}><Link to="/ads" aria-current={on("/ads") ? "page" : undefined}>Product Ads</Link></Button>
              <Button variant="ghost" asChild className={`${navBtn} ${on("/autopilot")}`}><Link to="/autopilot" aria-current={on("/autopilot") ? "page" : undefined}>Autopilot</Link></Button>
              <NavDropdown label="All" active={studiosActive} items={STUDIO_ITEMS} />
              <Button variant="ghost" asChild className={`${navBtn} ${on("/dashboard")}`}><Link to="/dashboard" aria-current={on("/dashboard") ? "page" : undefined}>My videos</Link></Button>
              <NavDropdown label="Pricing" active={pricingActive} items={PRICING_ITEMS} />
              <div className={`${balancePill} pr-1 ${low ? "border-primary/60 text-primary" : ""}`}>
                <Link to="/billing" aria-label="Credit balance" title={acct && !acct.isAdmin && acct.balance === 0 ? "Top up from £5 to start creating" : undefined} className="inline-flex items-center gap-1.5 hover:opacity-80">
                  <Coins className="h-4 w-4 text-primary" />
                  {acct ? (acct.isAdmin ? "Unlimited" : acct.balance) : "—"}<span className="font-medium text-muted-foreground">credits</span>
                </Link>
                <Link to="/billing#top-ups" onClick={onTopUpClick} aria-label="Top up credits" title="Top up credits" className="ml-1 grid h-7 w-7 place-items-center rounded-full bg-primary text-primary-foreground hover:bg-primary/90">
                  <Plus className="h-4 w-4" />
                </Link>
              </div>
              <ProfileMenu onSignOut={doSignOut} />
            </>
          ) : (
            <>
              <Button variant="ghost" asChild className={`${navBtn} ${on("/faceless-channel-ideas")}`}><Link to="/faceless-channel-ideas">Channel ideas</Link></Button>
              <Button variant="ghost" asChild className={`${navBtn} ${on("/community")}`}><Link to="/community" aria-current={on("/community") ? "page" : undefined}>Community</Link></Button>
              <NavDropdown label="Pricing" active={pricingActive} items={PRICING_ITEMS} />
              <CurrencyPicker />
              <Button variant="ghost" asChild className={`${navBtn} ${on("/auth")}`}><Link to="/auth" aria-current={on("/auth") ? "page" : undefined}>Sign in</Link></Button>
              <Button asChild className={navBtn}><Link to="/auth?mode=signup">Create Free Account</Link></Button>
            </>
          )}
        </nav>
        <div className="ml-auto flex items-center gap-1 min-[1150px]:hidden">
        <CurrencyPicker />
        <Button
          variant="ghost"
          size="icon"
          className="min-[1150px]:hidden"
          aria-label="Menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <Menu className="h-6 w-6" />
        </Button>
        </div>
      </div>
      {open && (
        <>
          <div className="fixed inset-0 top-16 z-30 bg-background/60 min-[1150px]:hidden" onClick={close} />
          <nav className="absolute inset-x-0 top-16 z-40 border-b border-border bg-background p-3 shadow-lg min-[1150px]:hidden">
            {user ? (
              <>
                <div className="mb-3 flex items-center gap-3 rounded-md border border-border/70 bg-card p-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-primary/60 font-display text-sm font-bold uppercase text-primary">{user.email?.charAt(0)}</span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{user.email}</p>
                    <p className="text-xs text-primary">{planLabel(acct)} plan</p>
                  </div>
                  <Link to="/billing#invite" onClick={close} className="ml-auto inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary"><Gift className="h-4 w-4" />Invite</Link>
                </div>
                <Link to="/create" onClick={close} className="mb-2 flex items-center justify-center gap-2 rounded-md bg-primary px-3 py-3 font-semibold text-primary-foreground">
                  <Plus className="h-4 w-4" />Create video
                </Link>
                <Link to="/from-url" onClick={close} className={`${mobileLink} ${on("/from-url")}`}>Article to video</Link>
                <Link to="/series" onClick={close} className={`${mobileLink} ${on("/series")}`}>Series generator</Link>
                <Link to="/ads" onClick={close} className={`${mobileLink} ${on("/ads")}`}>Product Ads</Link>
                <Link to="/autopilot" onClick={close} className={`${mobileLink} ${on("/autopilot")}`}>Autopilot</Link>
                <MobileGroup label="All studios">
                  <Link to="/character-studio" onClick={close} className={`${mobileLink} ${on("/character-studio")}`}>Character Studio</Link>
                  <Link to="/ambient-studio" onClick={close} className={`${mobileLink} ${on("/ambient-studio")}`}>Ambient Sound Studio</Link>
                </MobileGroup>
                <Link to="/dashboard" onClick={close} className={`${mobileLink} ${on("/dashboard")}`}>My videos</Link>
                <MobileGroup label="Pricing &amp; Billing">
                  <Link to="/pricing" onClick={close} className={`${mobileLink} ${on("/pricing")}`}>Pricing &amp; costs</Link>
                  <Link to="/billing" onClick={close} className={`${mobileLink} ${on("/billing")}`}>Plans &amp; Billing</Link>
                </MobileGroup>
                <Link to="/profile" onClick={close} className={`${mobileLink} ${on("/profile")}`}>My profile &amp; YouTube</Link>
                <Link to="/community" onClick={close} className={`${mobileLink} ${on("/community")}`}>Community showcase</Link>
                {acct?.isAdmin && <Link to="/admin-kb20" onClick={close} className={`${mobileLink} ${on("/admin-kb20")} flex items-center gap-2 text-primary`}><Shield className="h-4 w-4" />Admin dashboard</Link>}
                <div className="mb-2 flex items-center gap-2">
                  <Link to="/billing" onClick={close} className={`${balancePill} min-w-0 flex-1 justify-center ${low ? "border-primary/60 text-primary" : ""}`}>
                    <Coins className="h-4 w-4 text-primary" />
                    {acct ? (acct.isAdmin ? "Unlimited" : acct.balance) : "—"}<span className="font-medium text-muted-foreground">credits</span>
                  </Link>
                  <button onClick={close} aria-label="Close menu" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground hover:bg-primary/90">
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <Link to="/billing#top-ups" onClick={(e) => { close(); onTopUpClick(e); }} className="mb-2 flex items-center justify-center gap-2 rounded-md border border-primary/60 px-3 py-2 font-semibold text-primary"><Plus className="h-4 w-4" />Top up credits</Link>
                <button onClick={doSignOut} className={`${mobileLink} flex w-full items-center gap-2 text-left text-muted-foreground`}>
                  <LogOut className="h-4 w-4" />Sign out
                </button>
              </>
            ) : (
              <>
                <Link to="/faceless-channel-ideas" onClick={close} className={`${mobileLink} ${on("/faceless-channel-ideas")}`}>Channel ideas</Link>
                <Link to="/community" onClick={close} className={`${mobileLink} ${on("/community")}`}>Community</Link>
                <Link to="/pricing" onClick={close} className={`${mobileLink} ${on("/pricing")}`}>Pricing</Link>
                <Link to="/billing" onClick={close} className={`${mobileLink} ${on("/billing")}`}>Billing</Link>
                <Link to="/auth" onClick={close} className={`${mobileLink} ${on("/auth")}`}>Sign in</Link>
                <Link to="/auth?mode=signup" onClick={close} className="mt-2 block rounded-md bg-primary px-3 py-3 text-center font-semibold text-primary-foreground">Create Free Account</Link>
              </>
            )}
          </nav>
        </>
      )}
      <AdminTesting />
    </header>
  );
}

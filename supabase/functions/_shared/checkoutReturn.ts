/** Prepared Create/Series drafts may opt out of Billing; no arbitrary redirects. */
export function checkoutReturnUrls(origin: string, returnPath: unknown) {
  const path = returnPath === "/create" || returnPath === "/series" ? returnPath : "/billing";
  return {
    success_url: `${origin}${path}?checkout=success`,
    cancel_url: `${origin}${path}?checkout=cancelled`,
  };
}
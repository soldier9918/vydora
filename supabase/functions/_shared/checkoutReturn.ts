/** Only the Create flow may opt out of the existing Billing return. No arbitrary redirects. */
export function checkoutReturnUrls(origin: string, returnPath: unknown) {
  const path = returnPath === "/create" ? "/create" : "/billing";
  return {
    success_url: `${origin}${path}?checkout=success`,
    cancel_url: `${origin}${path}?checkout=cancelled`,
  };
}
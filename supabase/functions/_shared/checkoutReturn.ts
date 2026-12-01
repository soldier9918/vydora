/** Only explicitly supported prepared flows may opt out of Billing; no arbitrary redirects. */
export function checkoutReturnUrls(origin: string, returnPath: unknown) {
  const path = returnPath === "/create" || returnPath === "/series" || returnPath === "/ads" || returnPath === "/autopilot" || returnPath === "/from-url" || returnPath === "/character-studio/create" ? returnPath : "/billing";
  return {
    success_url: `${origin}${path}?checkout=success`,
    cancel_url: `${origin}${path}?checkout=cancelled`,
  };
}
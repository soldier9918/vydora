import { CREDITS_PER_GBP, TOP_UP_AMOUNTS, creditsFor } from "./topups";

export const additionalCredits = (balance: number, required: number) => Math.max(0, required - balance);

/** Keep the server's payment/promotion eligibility authoritative; balance is a separate check. */
export const canStartCreateGeneration = (account: { canGenerate?: boolean; balance: number }, required: number) =>
  account.canGenerate === true && account.balance >= required;

export function recommendedCreateTopup(balance: number, required: number): string {
  const needed = additionalCredits(balance, required);
  const preset = TOP_UP_AMOUNTS.find((amount) => creditsFor(amount) >= needed);
  return String(preset ?? Math.max(5, Math.ceil(needed / CREDITS_PER_GBP * 100) / 100));
}
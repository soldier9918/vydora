export const BLACK_FRIDAY_HERO = 5;
export const DREAM_HERO = 6;
export const INITIAL_HERO = BLACK_FRIDAY_HERO;

export function heroDuration(mode: number): number {
  return [12000, 8000, 8000, 9000, 9000, 5000, 8000][mode] ?? 8000;
}

export function nextHero(mode: number): number {
  return mode === BLACK_FRIDAY_HERO ? DREAM_HERO : mode === DREAM_HERO ? 2 : mode === 1 ? BLACK_FRIDAY_HERO : (mode + 1) % 5;
}
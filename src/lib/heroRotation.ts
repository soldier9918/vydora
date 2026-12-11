export const INITIAL_HERO = 2;

export function heroDuration(mode: number): number {
  return [12000, 8000, 8000, 9000, 9000][mode] ?? 8000;
}

export function nextHero(mode: number): number {
  return (mode + 1) % 5;
}
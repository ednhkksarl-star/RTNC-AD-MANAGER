// Coefficient horaire pour le prix des créneaux (prime 20h–22h)
export const HOUR_COEFFICIENTS: Record<number, number> = {
  6: 0.6,
  7: 0.6,
  8: 0.7,
  9: 0.8,
  10: 0.8,
  11: 0.9,
  12: 1,
  13: 0.9,
  14: 0.9,
  15: 0.9,
  16: 1,
  17: 1,
  18: 1.1,
  19: 1.2,
  20: 1.5,
  21: 1.5,
  22: 1.3,
  23: 1,
};

export const DEFAULT_COEFFICIENT = 1;

export function getHourCoefficient(hour: number): number {
  return HOUR_COEFFICIENTS[hour] ?? DEFAULT_COEFFICIENT;
}

import type { AddonKey, AppSettings, PriceBreakdown, PriceLine, TripType, Vehicle } from '../types';
import { daysInclusive } from './dates';

export const ADDON_KEYS: AddonKey[] = ['child_seat', 'meet_greet', 'english_guide', 'luggage_rack', 'highway_tolls'];

/** Charged once per day of the trip; every other add-on is charged once per trip. */
export const PER_DAY_ADDONS: AddonKey[] = ['english_guide'];

export interface QuoteInput {
  vehicle: Vehicle;
  settings: AppSettings;
  tripType: TripType;
  startDay: string;
  endDay: string;
  /** One-way driving distance between pickup and drop-off */
  distanceKm: number;
  addons: AddonKey[];
}

const line = (key: PriceLine['key'], qty: number, unit: number): PriceLine => ({
  key, qty, unit, amount: Math.round(qty * unit),
});

/**
 * All amounts are LKR. The same rules are implemented in price_booking() in supabase/migrations,
 * which is what actually sets the stored price. Change both together.
 */
export function calculateQuote(q: QuoteInput): PriceBreakdown {
  const { vehicle: v, settings: s, tripType } = q;
  const km = Math.round(q.distanceKm * 10) / 10;
  const days = tripType === 'one_way' ? 1 : daysInclusive(q.startDay, q.endDay);
  const lines: PriceLine[] = [];
  let drivenKm = km;

  if (tripType === 'daily') {
    lines.push(line('days', days, v.baseRatePerDay));
    const extra = Math.round(Math.max(0, km - days * s.includedKmPerDay) * 10) / 10;
    if (extra > 0) lines.push(line('extra_km', extra, v.ratePerKm));
  } else {
    const billable = Math.max(km, s.minBillableKm);
    lines.push(line('distance', billable, v.ratePerKm));
    if (tripType === 'round_trip') {
      lines.push(line('return_leg', billable, v.ratePerKm));
      drivenKm = km * 2;
    }
  }

  if (days > 1) lines.push(line('driver_allowance', days - 1, v.driverAllowancePerDay));

  for (const key of ADDON_KEYS) {
    if (q.addons.includes(key)) {
      lines.push(line(`addon_${key}`, PER_DAY_ADDONS.includes(key) ? days : 1, s.addonPrices[key]));
    }
  }

  return {
    lines,
    total: lines.reduce((sum, l) => sum + l.amount, 0),
    days,
    distance_km: km,
    fuel_estimate: Math.round((drivenKm / v.fuelEfficiencyKmPerL) * (v.fuelPricePerL ?? s.fuelPricePerL)),
  };
}

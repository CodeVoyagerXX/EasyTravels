/** App-side domain types (camelCase). Database rows live in ./supabase.ts and are converted in lib/mappers.ts. */

export type Lang = 'en' | 'si';
export type Currency = 'LKR' | 'USD' | 'EUR' | 'GBP';

export type VehicleCategory = 'local' | 'foreign' | 'airport' | 'vip';
export type TripType = 'one_way' | 'round_trip' | 'daily';
export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type PaymentMethod = 'pay_driver' | 'bank_deposit';
export type AddonKey =
  | 'child_seat'
  | 'meet_greet'
  | 'english_guide'
  | 'luggage_rack'
  | 'highway_tolls';

export interface Vehicle {
  id: string;
  slug: string;
  name: string;
  description: string;
  descriptionSi: string;
  category: VehicleCategory;
  passengers: number;
  luggageBags: number;
  features: string[];
  images: string[];
  badge: string | null;
  transmission: 'manual' | 'automatic';
  year: number | null;
  baseRatePerDay: number;
  ratePerKm: number;
  driverAllowancePerDay: number;
  fuelEfficiencyKmPerL: number;
  /** null = use the default fuel price from settings */
  fuelPricePerL: number | null;
  isAvailable: boolean;
  sortOrder: number;
}

export interface AppSettings {
  whatsappNumber: string;
  contactPhone: string;
  contactEmail: string;
  contactAddress: string;
  fuelPricePerL: number;
  includedKmPerDay: number;
  minBillableKm: number;
  /** LKR for one unit of the foreign currency */
  exchangeRates: Record<Exclude<Currency, 'LKR'>, number>;
  addonPrices: Record<AddonKey, number>;
}

export interface Place {
  /** Preset id, or null for a searched address */
  id: string | null;
  label: string;
  lat: number;
  lng: number;
}

export type LineKey =
  | 'distance'
  | 'return_leg'
  | 'days'
  | 'extra_km'
  | 'driver_allowance'
  | `addon_${AddonKey}`;

export interface PriceLine {
  key: LineKey;
  qty: number;
  unit: number;
  amount: number;
}

export interface PriceBreakdown {
  lines: PriceLine[];
  total: number;
  days: number;
  distance_km: number;
  fuel_estimate: number;
}

export interface Booking {
  id: string;
  ref: string;
  userId: string;
  vehicleId: string;
  vehicleName: string;
  vehicleImage: string | null;
  tripType: TripType;
  startDate: string;
  endDate: string;
  pickup: string;
  dropoff: string;
  passengers: number;
  distanceKm: number;
  flightNumber: string | null;
  addons: AddonKey[];
  breakdown: PriceBreakdown;
  totalPrice: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  notes: string | null;
  paymentMethod: PaymentMethod;
  driverName: string | null;
  driverPhone: string | null;
  status: BookingStatus;
  createdAt: string;
}

export type NewBooking = Omit<
  Booking,
  'id' | 'ref' | 'userId' | 'vehicleName' | 'vehicleImage' | 'driverName' | 'driverPhone' | 'status' | 'createdAt'
>;

export interface AppUser {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: 'customer' | 'admin';
}

export interface NewInquiry {
  name: string;
  email: string;
  phone: string;
  message: string;
}

export interface Inquiry extends NewInquiry {
  id: string;
  createdAt: string;
}

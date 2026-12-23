import type { AppSettings, Booking, NewBooking, Vehicle } from '../types';
import type { Database, Tables } from '../types/supabase';

type VehicleRow = Tables<'vehicles'>;
type BookingRow = Tables<'bookings'>;
type SettingsRow = Tables<'app_settings'>;

export const vehicleFromRow = (r: VehicleRow): Vehicle => ({
  id: r.id,
  slug: r.slug,
  name: r.name,
  description: r.description,
  descriptionSi: r.description_si,
  category: r.category as Vehicle['category'],
  passengers: r.passenger_capacity,
  luggageBags: r.luggage_bags,
  features: r.features,
  images: r.images,
  badge: r.badge,
  transmission: r.transmission as Vehicle['transmission'],
  year: r.year,
  baseRatePerDay: Number(r.base_rate_per_day),
  ratePerKm: Number(r.rate_per_km),
  driverAllowancePerDay: Number(r.driver_allowance_per_day),
  fuelEfficiencyKmPerL: Number(r.fuel_efficiency_km_per_l),
  fuelPricePerL: r.fuel_price_per_l === null ? null : Number(r.fuel_price_per_l),
  isAvailable: r.is_available,
  sortOrder: r.sort_order,
});

export const vehicleToRow = (v: Vehicle): Database['public']['Tables']['vehicles']['Insert'] => ({
  id: v.id,
  slug: v.slug,
  name: v.name,
  type: v.category,
  description: v.description,
  description_si: v.descriptionSi,
  category: v.category,
  passenger_capacity: v.passengers,
  luggage_bags: v.luggageBags,
  features: v.features,
  images: v.images,
  badge: v.badge,
  transmission: v.transmission,
  year: v.year,
  base_rate_per_day: v.baseRatePerDay,
  rate_per_km: v.ratePerKm,
  driver_allowance_per_day: v.driverAllowancePerDay,
  fuel_efficiency_km_per_l: v.fuelEfficiencyKmPerL,
  fuel_price_per_l: v.fuelPricePerL,
  is_available: v.isAvailable,
  sort_order: v.sortOrder,
});

export const bookingFromRow = (
  r: BookingRow & { vehicles: Pick<VehicleRow, 'name' | 'images'> | null },
): Booking => ({
  id: r.id,
  ref: r.booking_ref,
  userId: r.user_id,
  vehicleId: r.vehicle_id,
  vehicleName: r.vehicles?.name ?? '',
  vehicleImage: r.vehicles?.images[0] ?? null,
  tripType: r.trip_type as Booking['tripType'],
  startDate: r.start_date,
  endDate: r.end_date,
  pickup: r.pickup_location,
  dropoff: r.dropoff_location,
  passengers: r.passengers,
  distanceKm: Number(r.distance_km),
  flightNumber: r.flight_number,
  addons: r.addons,
  breakdown: r.price_breakdown,
  totalPrice: Number(r.total_price),
  customerName: r.customer_name,
  customerEmail: r.customer_email,
  customerPhone: r.customer_phone,
  notes: r.notes,
  paymentMethod: r.payment_method as Booking['paymentMethod'],
  driverName: r.driver_name,
  driverPhone: r.driver_phone,
  status: r.status as Booking['status'],
  createdAt: r.created_at,
});

export const bookingToInsert = (b: NewBooking): Database['public']['Tables']['bookings']['Insert'] => ({
  vehicle_id: b.vehicleId,
  trip_type: b.tripType,
  start_date: b.startDate,
  end_date: b.endDate,
  pickup_location: b.pickup,
  dropoff_location: b.dropoff,
  passengers: b.passengers,
  distance_km: b.distanceKm,
  flight_number: b.flightNumber,
  addons: b.addons,
  customer_name: b.customerName,
  customer_email: b.customerEmail,
  customer_phone: b.customerPhone,
  notes: b.notes,
  payment_method: b.paymentMethod,
});

export const settingsFromRow = (r: SettingsRow): AppSettings => ({
  whatsappNumber: r.whatsapp_number,
  contactPhone: r.contact_phone,
  contactEmail: r.contact_email,
  contactAddress: r.contact_address,
  fuelPricePerL: Number(r.fuel_price_per_l),
  includedKmPerDay: r.included_km_per_day,
  minBillableKm: r.min_billable_km,
  exchangeRates: r.exchange_rates,
  addonPrices: r.addon_prices,
});

export const settingsToRow = (s: AppSettings): Partial<SettingsRow> => ({
  whatsapp_number: s.whatsappNumber,
  contact_phone: s.contactPhone,
  contact_email: s.contactEmail,
  contact_address: s.contactAddress,
  fuel_price_per_l: s.fuelPricePerL,
  included_km_per_day: s.includedKmPerDay,
  min_billable_km: s.minBillableKm,
  exchange_rates: s.exchangeRates,
  addon_prices: s.addonPrices,
});

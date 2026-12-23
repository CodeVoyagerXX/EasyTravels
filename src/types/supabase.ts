/** Hand-written to match supabase/migrations. Regenerate with `supabase gen types typescript` once a project is linked. */
import type { AddonKey, AppSettings, PriceBreakdown } from './index';

type VehicleRow = {
  id: string;
  slug: string;
  name: string;
  type: string;
  description: string;
  description_si: string;
  category: string;
  passenger_capacity: number;
  luggage_bags: number;
  features: string[];
  images: string[];
  badge: string | null;
  transmission: string;
  year: number | null;
  base_rate_per_day: number;
  rate_per_km: number;
  driver_allowance_per_day: number;
  fuel_efficiency_km_per_l: number;
  fuel_price_per_l: number | null;
  is_available: boolean;
  maintenance_due: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

type BookingRow = {
  id: string;
  booking_ref: string;
  user_id: string;
  vehicle_id: string;
  trip_type: string;
  start_date: string;
  end_date: string;
  pickup_location: string;
  dropoff_location: string;
  passengers: number;
  distance_km: number;
  flight_number: string | null;
  addons: AddonKey[];
  price_breakdown: PriceBreakdown;
  total_price: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  notes: string | null;
  payment_method: string;
  driver_name: string | null;
  driver_phone: string | null;
  status: string;
  created_at: string;
  updated_at: string;
};

/** Price, reference, owner and status are set by the database, so the client never sends them. */
type BookingInsert = Pick<
  BookingRow,
  | 'vehicle_id' | 'trip_type' | 'start_date' | 'end_date' | 'pickup_location' | 'dropoff_location'
  | 'passengers' | 'distance_km' | 'flight_number' | 'addons' | 'customer_name' | 'customer_email'
  | 'customer_phone' | 'notes' | 'payment_method'
>;

type ProfileRow = {
  id: string;
  full_name: string;
  phone: string;
  role: string;
  created_at: string;
};

type InquiryRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  created_at: string;
};

type SettingsRow = {
  id: number;
  whatsapp_number: string;
  contact_phone: string;
  contact_email: string;
  contact_address: string;
  fuel_price_per_l: number;
  included_km_per_day: number;
  min_billable_km: number;
  exchange_rates: AppSettings['exchangeRates'];
  addon_prices: AppSettings['addonPrices'];
  updated_at: string;
};

type PaymentRow = {
  id: string;
  booking_id: string;
  amount: number;
  currency: string;
  status: string;
  payment_method: string;
  transaction_id: string | null;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      vehicles: { Row: VehicleRow; Insert: Partial<VehicleRow>; Update: Partial<VehicleRow>; Relationships: [] };
      bookings: {
        Row: BookingRow;
        Insert: BookingInsert;
        Update: Partial<Pick<BookingRow, 'status' | 'driver_name' | 'driver_phone'>>;
        Relationships: [
          {
            foreignKeyName: 'bookings_vehicle_id_fkey';
            columns: ['vehicle_id'];
            isOneToOne: false;
            referencedRelation: 'vehicles';
            referencedColumns: ['id'];
          },
        ];
      };
      profiles: {
        Row: ProfileRow;
        Insert: never;
        Update: Partial<Pick<ProfileRow, 'full_name' | 'phone'>>;
        Relationships: [];
      };
      inquiries: {
        Row: InquiryRow;
        Insert: Omit<InquiryRow, 'id' | 'created_at'>;
        Update: never;
        Relationships: [];
      };
      app_settings: { Row: SettingsRow; Insert: never; Update: Partial<SettingsRow>; Relationships: [] };
      payments: { Row: PaymentRow; Insert: Partial<PaymentRow>; Update: Partial<PaymentRow>; Relationships: [] };
    };
    Views: Record<never, never>;
    Functions: {
      cancel_booking: { Args: { p_booking_id: string }; Returns: undefined };
      is_admin: { Args: Record<never, never>; Returns: boolean };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};

export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row'];

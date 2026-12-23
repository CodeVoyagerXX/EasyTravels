import type {
  AppSettings, AppUser, Booking, BookingStatus, Inquiry, NewBooking, NewInquiry, Vehicle,
} from '../../types';

export interface BookingPatch {
  status?: BookingStatus;
  driverName?: string | null;
  driverPhone?: string | null;
}

/** One contract, two implementations: remote.ts (Supabase) and demo.ts (localStorage). */
export interface Api {
  /** Calls back now and on every sign-in/out. `recovery` is true after a password-reset link. */
  onAuthChange(cb: (user: AppUser | null, recovery: boolean) => void): () => void;
  signIn(email: string, password: string): Promise<void>;
  signUp(input: { email: string; password: string; fullName: string; phone: string }): Promise<{ needsConfirmation: boolean }>;
  signOut(): Promise<void>;
  requestPasswordReset(email: string): Promise<void>;
  updatePassword(password: string): Promise<void>;

  listVehicles(): Promise<Vehicle[]>;
  saveVehicle(vehicle: Vehicle): Promise<void>;
  getSettings(): Promise<AppSettings>;
  saveSettings(settings: AppSettings): Promise<void>;

  createBooking(booking: NewBooking): Promise<Booking>;
  listMyBookings(userId: string): Promise<Booking[]>;
  listAllBookings(): Promise<Booking[]>;
  cancelBooking(id: string): Promise<void>;
  updateBooking(id: string, patch: BookingPatch): Promise<void>;

  createInquiry(inquiry: NewInquiry): Promise<void>;
  listInquiries(): Promise<Inquiry[]>;
}

/** Codes the UI can translate; anything else is shown with its original message. */
export class ApiError extends Error {
  constructor(public code: string, message = code) {
    super(message);
    this.name = 'ApiError';
  }
}

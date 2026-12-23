import { defaultSettings } from '../../data/settings';
import { seedVehicles } from '../../data/vehicles';
import type { AppSettings, AppUser, Booking, Inquiry, Vehicle } from '../../types';
import { canCancel } from '../dates';
import { ApiError, type Api } from './types';

const KEY = 'easytravels.demo.';

function read<T>(name: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(KEY + name);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const write = (name: string, value: unknown) => localStorage.setItem(KEY + name, JSON.stringify(value));

const newRef = () => {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const code = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => alphabet[b % alphabet.length]).join('');
  return `ET-${new Date().getFullYear()}-${code}`;
};

/** randomUUID only exists on https and localhost; this also works when testing from a phone over LAN. */
export const newId = () =>
  '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
    (Number(c) ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(c) / 4)))).toString(16));

export const DEMO_ACCOUNTS: AppUser[] = [
  { id: 'demo-customer', email: 'customer@demo.easytravels', fullName: 'Demo Customer', phone: '+94 77 000 0000', role: 'customer' },
  { id: 'demo-admin', email: 'admin@demo.easytravels', fullName: 'Demo Admin', phone: '', role: 'admin' },
];

/** Browser-only stand-in for the backend. Passwords are never stored or checked. */
export function createDemoApi(): Api {
  const listeners = new Set<(user: AppUser | null, recovery: boolean) => void>();
  const users = () => [...DEMO_ACCOUNTS, ...read<AppUser[]>('users', [])];
  const current = () => users().find((u) => u.id === read<string | null>('session', null)) ?? null;
  const emit = () => listeners.forEach((cb) => cb(current(), false));
  const vehicles = () => read<Vehicle[]>('vehicles', seedVehicles);
  const bookings = () => read<Booking[]>('bookings', []);
  const requireUser = () => {
    const user = current();
    if (!user) throw new ApiError('not_signed_in');
    return user;
  };
  const patchBooking = (id: string, patch: Partial<Booking>) =>
    write('bookings', bookings().map((b) => (b.id === id ? { ...b, ...patch } : b)));

  return {
    onAuthChange(cb) {
      listeners.add(cb);
      queueMicrotask(() => listeners.has(cb) && cb(current(), false));
      return () => void listeners.delete(cb);
    },
    async signIn(email) {
      const user = users().find((u) => u.email === email.toLowerCase());
      if (!user) throw new ApiError('demo_no_account');
      write('session', user.id);
      emit();
    },
    async signUp({ email, fullName, phone }) {
      const address = email.toLowerCase();
      if (users().some((u) => u.email === address)) throw new ApiError('user_already_exists');
      const user: AppUser = { id: newId(), email: address, fullName, phone, role: 'customer' };
      write('users', [...read<AppUser[]>('users', []), user]);
      write('session', user.id);
      emit();
      return { needsConfirmation: false };
    },
    async signOut() {
      write('session', null);
      emit();
    },
    async requestPasswordReset() {
      throw new ApiError('demo_no_reset');
    },
    async updatePassword() {
      throw new ApiError('demo_no_reset');
    },

    async listVehicles() {
      return [...vehicles()].sort((a, b) => a.sortOrder - b.sortOrder);
    },
    async saveVehicle(vehicle) {
      const list = vehicles();
      if (list.some((v) => v.slug === vehicle.slug && v.id !== vehicle.id)) throw new ApiError('23505');
      write('vehicles', list.some((v) => v.id === vehicle.id)
        ? list.map((v) => (v.id === vehicle.id ? vehicle : v))
        : [...list, vehicle]);
    },
    async getSettings() {
      return { ...defaultSettings, ...read<Partial<AppSettings>>('settings', {}) };
    },
    async saveSettings(settings) {
      write('settings', settings);
    },

    async createBooking(input) {
      const user = requireUser();
      const vehicle = vehicles().find((v) => v.id === input.vehicleId);
      if (!vehicle?.isAvailable) throw new ApiError('vehicle_unavailable');
      const booking: Booking = {
        ...input,
        id: newId(),
        ref: newRef(),
        userId: user.id,
        vehicleName: vehicle.name,
        vehicleImage: vehicle.images[0] ?? null,
        driverName: null,
        driverPhone: null,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      write('bookings', [booking, ...bookings()]);
      return booking;
    },
    async listMyBookings(userId) {
      return bookings().filter((b) => b.userId === userId);
    },
    async listAllBookings() {
      return bookings();
    },
    async cancelBooking(id) {
      const user = requireUser();
      const booking = bookings().find((b) => b.id === id && b.userId === user.id);
      if (!booking || !canCancel(booking)) throw new ApiError('cannot_cancel');
      patchBooking(id, { status: 'cancelled' });
    },
    async updateBooking(id, patch) {
      patchBooking(id, patch);
    },

    async createInquiry(inquiry) {
      write('inquiries', [{ ...inquiry, id: newId(), createdAt: new Date().toISOString() }, ...read<Inquiry[]>('inquiries', [])]);
    },
    async listInquiries() {
      return read<Inquiry[]>('inquiries', []);
    },
  };
}

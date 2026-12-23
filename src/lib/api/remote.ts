import type { SupabaseClient, User } from '@supabase/supabase-js';
import type { AppUser } from '../../types';
import type { Database } from '../../types/supabase';
import {
  bookingFromRow, bookingToInsert, settingsFromRow, settingsToRow, vehicleFromRow, vehicleToRow,
} from '../mappers';
import { ApiError, type Api } from './types';

const BOOKING_SELECT = '*, vehicles(name, images)' as const;

const fail = (e: { message: string; code?: string }): never => {
  throw new ApiError(/failed to fetch|networkerror/i.test(e.message) ? 'network' : e.code ?? 'unknown', e.message);
};

export function createRemoteApi(sb: SupabaseClient<Database>): Api {
  const loadUser = async (u: User): Promise<AppUser> => {
    const { data } = await sb.from('profiles').select('*').eq('id', u.id).maybeSingle();
    return {
      id: u.id,
      email: u.email ?? '',
      fullName: data?.full_name ?? '',
      phone: data?.phone ?? '',
      role: data?.role === 'admin' ? 'admin' : 'customer',
    };
  };

  return {
    onAuthChange(cb) {
      let latest = 0;
      const { data } = sb.auth.onAuthStateChange((event, session) => {
        const seq = ++latest;
        // Supabase holds a lock during this callback, so further calls must wait until it returns.
        setTimeout(async () => {
          const user = session?.user ? await loadUser(session.user) : null;
          if (seq === latest) cb(user, event === 'PASSWORD_RECOVERY');
        }, 0);
      });
      return () => {
        latest = -1;
        data.subscription.unsubscribe();
      };
    },
    async signIn(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) fail(error);
    },
    async signUp({ email, password, fullName, phone }) {
      const { data, error } = await sb.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName, phone }, emailRedirectTo: window.location.origin },
      });
      if (error) fail(error);
      return { needsConfirmation: !data.session };
    },
    async signOut() {
      const { error } = await sb.auth.signOut();
      if (error) fail(error);
    },
    async requestPasswordReset(email) {
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
      if (error) fail(error);
    },
    async updatePassword(password) {
      const { error } = await sb.auth.updateUser({ password });
      if (error) fail(error);
    },

    async listVehicles() {
      const { data, error } = await sb.from('vehicles').select('*').order('sort_order');
      if (error) return fail(error);
      return data.map(vehicleFromRow);
    },
    async saveVehicle(vehicle) {
      const { error } = await sb.from('vehicles').upsert(vehicleToRow(vehicle));
      if (error) fail(error);
    },
    async getSettings() {
      const { data, error } = await sb.from('app_settings').select('*').eq('id', 1).single();
      if (error) return fail(error);
      return settingsFromRow(data);
    },
    async saveSettings(settings) {
      const { error } = await sb.from('app_settings').update(settingsToRow(settings)).eq('id', 1);
      if (error) fail(error);
    },

    async createBooking(booking) {
      const { data, error } = await sb.from('bookings').insert(bookingToInsert(booking)).select(BOOKING_SELECT).single();
      if (error) return fail(error);
      return bookingFromRow(data);
    },
    async listMyBookings(userId) {
      const { data, error } = await sb
        .from('bookings').select(BOOKING_SELECT).eq('user_id', userId).order('created_at', { ascending: false });
      if (error) return fail(error);
      return data.map(bookingFromRow);
    },
    async listAllBookings() {
      const { data, error } = await sb.from('bookings').select(BOOKING_SELECT).order('created_at', { ascending: false });
      if (error) return fail(error);
      return data.map(bookingFromRow);
    },
    async cancelBooking(id) {
      const { error } = await sb.rpc('cancel_booking', { p_booking_id: id });
      if (error) fail(error);
    },
    async updateBooking(id, patch) {
      const { error } = await sb.from('bookings').update({
        ...(patch.status && { status: patch.status }),
        ...(patch.driverName !== undefined && { driver_name: patch.driverName }),
        ...(patch.driverPhone !== undefined && { driver_phone: patch.driverPhone }),
      }).eq('id', id);
      if (error) fail(error);
    },

    async createInquiry(inquiry) {
      const { error } = await sb.from('inquiries').insert(inquiry);
      if (error) fail(error);
    },
    async listInquiries() {
      const { data, error } = await sb.from('inquiries').select('*').order('created_at', { ascending: false });
      if (error) return fail(error);
      return data.map(({ created_at, ...r }) => ({ ...r, createdAt: created_at }));
    },
  };
}

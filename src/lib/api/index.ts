import { supabase } from '../supabase';
import { createDemoApi } from './demo';
import { createRemoteApi } from './remote';
import type { Api } from './types';

export const api: Api = supabase ? createRemoteApi(supabase) : createDemoApi();
export { ApiError } from './types';
export type { BookingPatch } from './types';

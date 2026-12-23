import { create } from 'zustand';
import type { AppUser } from '../types';
import { api } from '../lib/api';

export type AuthMode = 'signin' | 'signup' | 'forgot' | 'update';

interface AuthState {
  user: AppUser | null;
  /** False until the saved session has been checked */
  ready: boolean;
  modal: AuthMode | null;
  openModal: (mode?: AuthMode) => void;
  closeModal: () => void;
  init: () => () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  ready: false,
  modal: null,
  openModal: (mode = 'signin') => set({ modal: mode }),
  closeModal: () => set({ modal: null }),
  init: () =>
    api.onAuthChange((user, recovery) => set({ user, ready: true, ...(recovery && { modal: 'update' as const }) })),
}));

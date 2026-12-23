import { create } from 'zustand';
import type { AppSettings, Vehicle } from '../types';
import { defaultSettings } from '../data/settings';
import { api } from '../lib/api';

interface CatalogState {
  vehicles: Vehicle[];
  settings: AppSettings;
  status: 'loading' | 'ready' | 'error';
  load: () => Promise<void>;
  /** Page context added to the floating WhatsApp message, e.g. the trip being quoted */
  whatsappContext: string | null;
  setWhatsappContext: (text: string | null) => void;
}

export const useCatalog = create<CatalogState>((set) => ({
  vehicles: [],
  settings: defaultSettings,
  status: 'loading',
  load: async () => {
    try {
      const [vehicles, settings] = await Promise.all([api.listVehicles(), api.getSettings()]);
      set({ vehicles, settings, status: 'ready' });
    } catch (e) {
      console.error('Could not load the fleet:', e);
      set({ status: 'error' });
    }
  },
  whatsappContext: null,
  setWhatsappContext: (whatsappContext) => set({ whatsappContext }),
}));

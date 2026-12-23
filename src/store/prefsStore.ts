import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Currency, Lang } from '../types';

interface PrefsState {
  lang: Lang;
  currency: Currency;
  setLang: (lang: Lang) => void;
  setCurrency: (currency: Currency) => void;
}

export const usePrefs = create<PrefsState>()(
  persist(
    (set) => ({
      lang: 'en',
      currency: 'LKR',
      setLang: (lang) => set({ lang }),
      setCurrency: (currency) => set({ currency }),
    }),
    { name: 'easytravels.prefs' },
  ),
);

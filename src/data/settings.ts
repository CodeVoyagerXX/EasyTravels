import type { AppSettings, Lang } from '../types';

/**
 * Starting values, all editable in Admin → Settings. Rates and fuel price are indicative.
 * WhatsApp and phone are blank on purpose: until a real number is set, WhatsApp links open the
 * contact picker instead of messaging a stranger, and the phone row stays hidden.
 */
export const defaultSettings: AppSettings = {
  whatsappNumber: '',
  contactPhone: '',
  contactEmail: 'hello@easytravels.example',
  contactAddress: 'Colombo, Sri Lanka',
  fuelPricePerL: 300,
  includedKmPerDay: 100,
  minBillableKm: 25,
  exchangeRates: { USD: 310, EUR: 360, GBP: 415 },
  addonPrices: {
    child_seat: 1500,
    meet_greet: 1000,
    english_guide: 6000,
    luggage_rack: 2500,
    highway_tolls: 2000,
  },
};

/** The default address has a Sinhala form; an address set by an admin is shown as typed. */
export const localizeAddress = (address: string, lang: Lang) =>
  lang === 'si' && address === defaultSettings.contactAddress ? 'කොළඹ, ශ්‍රී ලංකාව' : address;

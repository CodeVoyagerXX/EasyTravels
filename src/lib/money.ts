import type { AppSettings, Currency } from '../types';

export const CURRENCIES: Currency[] = ['LKR', 'USD', 'EUR', 'GBP'];

/** Prices are stored in LKR; other currencies are an indicative conversion at the configured rate. */
export function formatMoney(lkr: number, currency: Currency, rates: AppSettings['exchangeRates']) {
  const value = currency === 'LKR' ? lkr : lkr / rates[currency];
  const digits = currency === 'LKR' || value >= 100 ? 0 : 2;
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency, minimumFractionDigits: digits, maximumFractionDigits: digits,
  }).format(value);
}

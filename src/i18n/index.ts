import { useCallback } from 'react';
import { ApiError } from '../lib/api';
import { formatMoney } from '../lib/money';
import { useCatalog } from '../store/catalogStore';
import { usePrefs } from '../store/prefsStore';
import type { Currency, Lang } from '../types';
import { messages, type MessageKey } from './messages';

type Vars = Record<string, string | number>;
export type T = (key: MessageKey, vars?: Vars) => string;

export function translate(lang: Lang, key: MessageKey, vars?: Vars) {
  const text = messages[key][lang === 'en' ? 0 : 1];
  return vars ? text.replace(/\{(\w+)\}/g, (m, name: string) => String(vars[name] ?? m)) : text;
}

export function useT(): { t: T; lang: Lang } {
  const lang = usePrefs((s) => s.lang);
  const t = useCallback<T>((key, vars) => translate(lang, key, vars), [lang]);
  return { t, lang };
}

/** Labels for admin-editable values such as features: translated when known, shown as typed otherwise. */
export const labelFor = (t: T, prefix: string, value: string) => {
  const key = `${prefix}.${value}`;
  return key in messages ? t(key as MessageKey) : value;
};

export const errorText = (t: T, e: unknown) => {
  if (e instanceof ApiError) {
    const key = `error.${e.code}`;
    if (e.code !== 'unknown' && key in messages) return t(key as MessageKey);
  }
  return t('error.unknown', { message: e instanceof Error ? e.message : String(e) });
};

/** Formats an LKR amount in the chosen currency (or a fixed one). */
export function useMoney() {
  const currency = usePrefs((s) => s.currency);
  const rates = useCatalog((s) => s.settings.exchangeRates);
  return useCallback((lkr: number, fixed?: Currency) => formatMoney(lkr, fixed ?? currency, rates), [currency, rates]);
}

export const dayCount = (t: T, n: number) => (n === 1 ? t('common.day') : t('common.days', { n }));
export const paxCount = (t: T, n: number) => (n === 1 ? t('common.passenger') : t('common.passengers', { n }));

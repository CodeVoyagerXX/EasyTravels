import type { T } from '../i18n';

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
export const isPhone = (v: string) => /^[+\d\s()-]+$/.test(v) && /^\d{9,15}$/.test(v.replace(/\D/g, ''));

export const requiredError = (t: T, v: string) => (v.trim() ? null : t('error.required'));
export const emailError = (t: T, v: string) => requiredError(t, v) ?? (isEmail(v) ? null : t('error.email'));
export const phoneError = (t: T, v: string) => requiredError(t, v) ?? (isPhone(v) ? null : t('error.phone'));
export const passwordError = (t: T, v: string) => (v.length >= 8 ? null : t('error.password'));

export const hasErrors = (errors: Record<string, string | null | undefined>) => Object.values(errors).some(Boolean);

import type { Lang } from '../types';

/** Trips happen in Sri Lanka, so every date is entered and shown in Colombo time (UTC+5:30, no DST). */
const TZ = 'Asia/Colombo';
const OFFSET = '+05:30';

const isoDay = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });

export const today = () => isoDay.format(new Date());

export const addDays = (day: string, n: number) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export const isDay = (v: string | null): v is string =>
  !!v && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));

export const isTime = (v: string | null): v is string => !!v && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);

/** Calendar days covered, counting both ends: a same-day trip is 1 day. */
export const daysInclusive = (start: string, end: string) =>
  Math.max(1, Math.round((Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86_400_000) + 1);

export const toIso = (day: string, time: string) => new Date(`${day}T${time}:00${OFFSET}`).toISOString();

/** Browsers such as Chrome ship without Sinhala date data, so the month names are kept here. */
const MONTHS: Record<Lang, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  si: ['ජනවාරි', 'පෙබරවාරි', 'මාර්තු', 'අප්‍රේල්', 'මැයි', 'ජූනි', 'ජූලි', 'අගෝස්තු', 'සැප්තැම්බර්', 'ඔක්තෝබර්', 'නොවැම්බර්', 'දෙසැම්බර්'],
};

const clock = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });

export const formatDate = (iso: string, lang: Lang) => {
  const [year, month, day] = isoDay.format(new Date(iso)).split('-').map(Number);
  const name = MONTHS[lang][month - 1];
  return lang === 'si' ? `${year} ${name} ${day}` : `${day} ${name} ${year}`;
};

export const formatDateTime = (iso: string, lang: Lang) => `${formatDate(iso, lang)}, ${clock.format(new Date(iso))}`;

const HOUR = 3_600_000;

/** Pending: any time before pickup. Confirmed: up to 48 hours before. Mirrors cancel_booking() in the database. */
export const canCancel = (b: { status: string; startDate: string }) => {
  const left = new Date(b.startDate).getTime() - Date.now();
  return (b.status === 'pending' && left > 0) || (b.status === 'confirmed' && left >= 48 * HOUR);
};

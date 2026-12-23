import { localizeStoredPlace } from '../data/places';
import { paxCount, type T } from '../i18n';
import type { Booking, Lang } from '../types';
import { formatDate, formatDateTime } from './dates';
import { formatMoney } from './money';

/** Plain-text summary used in WhatsApp messages. The amount is always LKR, the currency that is charged. */
export const bookingText = (b: Booking, t: T, lang: Lang) =>
  [
    `${b.vehicleName}, ${t(`trip.${b.tripType}`)}`,
    `${localizeStoredPlace(b.pickup, lang)} → ${localizeStoredPlace(b.dropoff, lang)}`,
    b.tripType === 'one_way'
      ? formatDateTime(b.startDate, lang)
      : `${formatDateTime(b.startDate, lang)} – ${formatDate(b.endDate, lang)}`,
    paxCount(t, b.passengers),
    ...b.addons.map((a) => `+ ${t(`addon.${a}`)}`),
    `${t('sum.total')}: ${formatMoney(b.totalPrice, 'LKR', { USD: 1, EUR: 1, GBP: 1 })}`,
  ].join('\n');

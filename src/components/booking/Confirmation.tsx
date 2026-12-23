import { useEffect, useRef } from 'react';
import { CheckCircle2, MessageCircle, Printer } from 'lucide-react';
import { Link } from 'react-router-dom';
import { localizeStoredPlace } from '../../data/places';
import { paxCount, useT } from '../../i18n';
import { bookingText } from '../../lib/bookingText';
import { formatDate, formatDateTime } from '../../lib/dates';
import { whatsappLink } from '../../lib/whatsapp';
import { useCatalog } from '../../store/catalogStore';
import type { Booking } from '../../types';
import StatusBadge from '../ui/StatusBadge';
import PriceLines from './PriceLines';

export default function Confirmation({ booking: b }: { booking: Booking }) {
  const { t, lang } = useT();
  const number = useCatalog((s) => s.settings.whatsappNumber);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    heading.current?.focus({ preventScroll: true });
  }, []);

  const rows: [string, string][] = [
    [t('trip.label'), t(`trip.${b.tripType}`)],
    [t('field.pickup'), localizeStoredPlace(b.pickup, lang)],
    [t(b.tripType === 'daily' ? 'field.mainStop' : 'field.dropoff'), localizeStoredPlace(b.dropoff, lang)],
    [t('field.pickupDate'), formatDateTime(b.startDate, lang)],
    ...(b.tripType === 'one_way' ? [] : [[t('field.lastDay'), formatDate(b.endDate, lang)] as [string, string]]),
    [t('field.passengers'), paxCount(t, b.passengers)],
    ...(b.flightNumber ? [[t('field.flight'), b.flightNumber] as [string, string]] : []),
    [t('field.name'), b.customerName],
    [t('field.phone'), b.customerPhone],
    [t('pay.label'), t(`pay.${b.paymentMethod}`)],
    ...(b.notes ? [[t('field.notes'), b.notes] as [string, string]] : []),
  ];

  return (
    <div className="shell max-w-3xl py-10 sm:py-16">
      <CheckCircle2 className="h-12 w-12 text-brand-700" aria-hidden />
      <h1 ref={heading} tabIndex={-1} className="mt-4 text-3xl font-bold tracking-tight focus-visible:ring-0">{t('done.title')}</h1>
      <p className="mt-2 max-w-xl text-lg">{t('done.sub')}</p>

      <div className="card mt-8 p-5 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-5">
          <div>
            <p className="text-sm">{t('done.ref')}</p>
            <p className="text-2xl font-bold tracking-wide text-ink">{b.ref}</p>
            <p className="mt-1 font-medium">{b.vehicleName}</p>
          </div>
          <StatusBadge status={b.status} />
        </div>
        <dl className="grid gap-x-8 gap-y-4 py-5 text-sm sm:grid-cols-2">
          {rows.map(([label, value]) => (
            <div key={label}><dt className="text-slate-500">{label}</dt><dd className="mt-0.5 break-words font-medium text-ink">{value}</dd></div>
          ))}
        </dl>
        <div className="border-t border-slate-200 pt-5"><PriceLines breakdown={b.breakdown} /></div>
      </div>

      <div className="no-print mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <a href={whatsappLink(number, `${t('wa.confirm', { ref: b.ref })}\n${bookingText(b, t, lang)}`)} target="_blank" rel="noreferrer"
          className="btn bg-[#0B7A3E] text-white hover:bg-[#096433]">
          <MessageCircle className="h-5 w-5" aria-hidden /> {t('done.whatsapp')}
        </a>
        <Link to="/bookings" className="btn-primary">{t('done.view')}</Link>
        <button type="button" onClick={() => window.print()} className="btn-secondary"><Printer className="h-4 w-4" aria-hidden /> {t('done.print')}</button>
      </div>
    </div>
  );
}

import { useCallback, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import PriceLines from '../components/booking/PriceLines';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import SmartImage from '../components/ui/SmartImage';
import StatusBadge from '../components/ui/StatusBadge';
import { localizeStoredPlace } from '../data/places';
import { errorText, paxCount, useMoney, useT } from '../i18n';
import { api } from '../lib/api';
import { bookingText } from '../lib/bookingText';
import { canCancel, formatDate, formatDateTime } from '../lib/dates';
import { useLoad } from '../lib/useLoad';
import { whatsappLink } from '../lib/whatsapp';
import { useAuthStore } from '../store/authStore';
import { useCatalog } from '../store/catalogStore';
import type { AppUser, Booking, BookingStatus } from '../types';

const FILTERS: (BookingStatus | 'all')[] = ['all', 'pending', 'confirmed', 'completed', 'cancelled'];

export default function MyBookingsPage() {
  const { t } = useT();
  const { user, ready, openModal } = useAuthStore();
  return (
    <div className="shell max-w-5xl py-10 sm:py-14">
      <h1 className="text-3xl font-bold tracking-tight">{t('mine.title')}</h1>
      {!ready ? <div className="skeleton mt-8 h-48" /> : user ? <BookingList key={user.id} user={user} /> : (
        <div className="card mt-8 p-10 text-center">
          <p className="text-lg font-semibold text-ink">{t('mine.signIn')}</p>
          <button type="button" className="btn-primary mt-5" onClick={() => openModal()}>{t('nav.signIn')}</button>
        </div>
      )}
    </div>
  );
}

function BookingList({ user }: { user: AppUser }) {
  const { t, lang } = useT();
  const [filter, setFilter] = useState<BookingStatus | 'all'>('all');
  const [cancelling, setCancelling] = useState<Booking | null>(null);
  const load = useCallback(() => api.listMyBookings(user.id), [user.id]);
  const { data, failed, reload } = useLoad(load);

  if (failed && !data) {
    return (
      <div className="card mt-8 p-10 text-center">
        <p>{t('mine.error')}</p>
        <button type="button" className="btn-secondary mt-4" onClick={reload}>{t('common.retry')}</button>
      </div>
    );
  }
  if (!data) return <div className="mt-8 space-y-4"><div className="skeleton h-48" /><div className="skeleton h-48" /></div>;
  if (data.length === 0) {
    return (
      <div className="card mt-8 p-10 text-center">
        <p className="text-lg font-semibold text-ink">{t('mine.empty')}</p>
        <p className="mt-1">{t('mine.emptySub')}</p>
        <Link to="/#vehicles" className="btn-primary mt-5">{t('mine.browse')}</Link>
      </div>
    );
  }

  const cancel = async (b: Booking) => {
    try {
      await api.cancelBooking(b.id);
      toast.success(t('mine.cancelled'));
    } catch (e) {
      toast.error(errorText(t, e));
    }
    setCancelling(null);
    await reload();
  };
  const shown = filter === 'all' ? data : data.filter((b) => b.status === filter);

  return (
    <>
      <div role="group" aria-label={t('mine.filter')} className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0">
        {FILTERS.map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} className={`pill ${filter === f ? 'pill-on' : ''}`} onClick={() => setFilter(f)}>
            {t(`status.${f}`)}
            <span className="ml-1.5 tabular-nums opacity-75">{f === 'all' ? data.length : data.filter((b) => b.status === f).length}</span>
          </button>
        ))}
      </div>
      <div className="mt-6 space-y-5">
        {shown.length === 0 && <p className="card p-8 text-center">{t('mine.emptyFilter')}</p>}
        {shown.map((b) => <BookingCard key={b.id} booking={b} onCancel={() => setCancelling(b)} />)}
      </div>
      {cancelling && (
        <ConfirmDialog title={t('mine.cancelTitle', { ref: cancelling.ref })}
          body={t('mine.cancelBody', { vehicle: cancelling.vehicleName, date: formatDate(cancelling.startDate, lang) })}
          confirmLabel={t('mine.cancel')} cancelLabel={t('mine.keep')} onConfirm={() => cancel(cancelling)} onClose={() => setCancelling(null)} />
      )}
    </>
  );
}

function BookingCard({ booking: b, onCancel }: { booking: Booking; onCancel: () => void }) {
  const { t, lang } = useT();
  const money = useMoney();
  const number = useCatalog((s) => s.settings.whatsappNumber);
  const active = b.status === 'pending' || b.status === 'confirmed';
  return (
    <article className="card overflow-hidden sm:flex">
      <SmartImage src={b.vehicleImage} alt="" width={240} className="h-40 w-full shrink-0 object-cover sm:h-auto sm:w-52" />
      <div className="min-w-0 flex-1 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold tracking-wide text-ink">{b.ref}</p>
          <StatusBadge status={b.status} />
        </div>
        <h2 className="mt-2 text-lg font-bold">{localizeStoredPlace(b.pickup, lang)} → {localizeStoredPlace(b.dropoff, lang)}</h2>
        <p className="mt-1 text-sm">
          {formatDateTime(b.startDate, lang)}{b.tripType !== 'one_way' && ` – ${formatDate(b.endDate, lang)}`}
        </p>
        <p className="mt-0.5 text-sm">{b.vehicleName}, {t(`trip.${b.tripType}`)}, {paxCount(t, b.passengers)}</p>
        {active && (
          <p className="mt-3 text-sm">
            <span className="font-semibold text-ink">{t('mine.driver')}: </span>
            {b.driverName ? <>{b.driverName}{b.driverPhone && <>, <a className="font-semibold text-brand-800 underline" href={`tel:${b.driverPhone.replace(/[^\d+]/g, '')}`}>{b.driverPhone}</a></>}</> : t('mine.driverTbc')}
          </p>
        )}
        <details className="mt-3 border-t border-slate-200 pt-1">
          <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 text-sm font-semibold text-brand-800">
            {t('sum.show')} <span className="text-lg font-bold tabular-nums text-ink">{money(b.totalPrice)}</span>
          </summary>
          <div className="pb-2 pt-2"><PriceLines breakdown={b.breakdown} /></div>
        </details>
        {active && (
          <div className="mt-3 flex flex-wrap gap-2">
            <a href={whatsappLink(number, `${t('wa.change', { ref: b.ref })}\n${bookingText(b, t, lang)}`)} target="_blank" rel="noreferrer" className="btn-secondary !px-4">
              <MessageCircle className="h-4 w-4" aria-hidden /> {t('mine.change')}
            </a>
            {canCancel(b) && <button type="button" onClick={onCancel} className="btn !px-4 text-red-700 hover:bg-red-50">{t('mine.cancel')}</button>}
          </div>
        )}
      </div>
    </article>
  );
}

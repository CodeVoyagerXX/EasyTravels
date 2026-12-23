import { useState } from 'react';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { localizeStoredPlace } from '../../data/places';
import { errorText, paxCount, useMoney, useT } from '../../i18n';
import { api, type BookingPatch } from '../../lib/api';
import { formatDate, formatDateTime } from '../../lib/dates';
import type { Booking, BookingStatus } from '../../types';
import PriceLines from '../booking/PriceLines';
import ConfirmDialog from '../ui/ConfirmDialog';
import { TextField } from '../ui/Field';
import StatusBadge from '../ui/StatusBadge';

const FILTERS: (BookingStatus | 'all')[] = ['all', 'pending', 'confirmed', 'completed', 'cancelled'];

export default function BookingsQueue({ bookings, onChange }: { bookings: Booking[]; onChange: () => Promise<void> }) {
  const { t } = useT();
  const [filter, setFilter] = useState<BookingStatus | 'all'>('all');
  const [query, setQuery] = useState('');
  const [cancelling, setCancelling] = useState<Booking | null>(null);
  const q = query.trim().toLowerCase();
  const shown = bookings.filter((b) =>
    (filter === 'all' || b.status === filter) &&
    (!q || [b.ref, b.customerName, b.customerPhone, b.customerEmail, b.pickup, b.dropoff, b.vehicleName].join(' ').toLowerCase().includes(q)));

  const update = async (b: Booking, patch: BookingPatch) => {
    try {
      await api.updateBooking(b.id, patch);
      toast.success(t('admin.saved'));
      await onChange();
    } catch (e) {
      toast.error(errorText(t, e));
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative lg:w-96">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden />
          <input type="search" aria-label={t('admin.search')} placeholder={t('admin.search')} value={query} onChange={(e) => setQuery(e.target.value)} className="field !pl-10" />
        </div>
        <div role="group" aria-label={t('mine.filter')} className="no-scrollbar flex gap-2 overflow-x-auto py-1">
          {FILTERS.map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} className={`pill ${filter === f ? 'pill-on' : ''}`} onClick={() => setFilter(f)}>{t(`status.${f}`)}</button>
          ))}
        </div>
      </div>
      <div className="mt-5 space-y-4">
        {shown.length === 0 && <p className="card p-8 text-center">{t('admin.noBookings')}</p>}
        {shown.map((b) => (
          <BookingRow key={b.id} booking={b} onUpdate={(patch) => update(b, patch)} onCancel={() => setCancelling(b)} />
        ))}
      </div>
      {cancelling && (
        <ConfirmDialog title={t('admin.cancelTitle', { ref: cancelling.ref, name: cancelling.customerName })} body={t('admin.cancelBody')}
          confirmLabel={t('mine.cancel')} cancelLabel={t('mine.keep')} onClose={() => setCancelling(null)}
          onConfirm={async () => {
            await update(cancelling, { status: 'cancelled' });
            setCancelling(null);
          }} />
      )}
    </div>
  );
}

function BookingRow({ booking: b, onUpdate, onCancel }: {
  booking: Booking; onUpdate: (patch: BookingPatch) => Promise<void>; onCancel: () => void;
}) {
  const { t, lang } = useT();
  const money = useMoney();
  const [name, setName] = useState(b.driverName ?? '');
  const [phone, setPhone] = useState(b.driverPhone ?? '');
  const [busy, setBusy] = useState(false);
  const open = b.status === 'pending' || b.status === 'confirmed';
  const run = async (patch: BookingPatch) => {
    setBusy(true);
    await onUpdate(patch);
    setBusy(false);
  };
  return (
    <article className="card p-5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h3 className="font-bold tracking-wide">{b.ref}</h3>
        <StatusBadge status={b.status} />
        <span className="ml-auto text-lg font-bold tabular-nums text-ink">{money(b.totalPrice, 'LKR')}</span>
      </div>
      <div className="mt-3 grid gap-4 text-sm md:grid-cols-3">
        <div>
          <p className="font-semibold text-ink">{localizeStoredPlace(b.pickup, lang)} → {localizeStoredPlace(b.dropoff, lang)}</p>
          <p>{formatDateTime(b.startDate, lang)}{b.tripType !== 'one_way' && ` – ${formatDate(b.endDate, lang)}`}</p>
          <p>{b.vehicleName}, {t(`trip.${b.tripType}`)}</p>
          <p>{paxCount(t, b.passengers)}, {t('common.km', { n: b.distanceKm })}{b.flightNumber && `, ${b.flightNumber}`}</p>
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-ink">{b.customerName}</p>
          <p><a className="text-brand-800 underline" href={`tel:${b.customerPhone.replace(/[^\d+]/g, '')}`}>{b.customerPhone}</a></p>
          <p className="truncate"><a className="text-brand-800 underline" href={`mailto:${b.customerEmail}`}>{b.customerEmail}</a></p>
          <p>{t(`pay.${b.paymentMethod}`)}</p>
        </div>
        <div>
          {b.notes && <p className="mb-2 whitespace-pre-wrap break-words">{b.notes}</p>}
          <details><summary className="min-h-8 cursor-pointer font-semibold text-brand-800">{t('sum.show')}</summary><div className="pt-2"><PriceLines breakdown={b.breakdown} /></div></details>
        </div>
      </div>
      {open && (
        <form className="mt-4 flex flex-wrap items-end gap-3 border-t border-slate-200 pt-4"
          onSubmit={(e) => { e.preventDefault(); void run({ driverName: name.trim() || null, driverPhone: phone.trim() || null }); }}>
          <div className="w-full sm:w-48"><TextField label={t('admin.driverName')} value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div className="w-full sm:w-44"><TextField label={t('admin.driverPhone')} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
          <button type="submit" className="btn-secondary" disabled={busy}>{t('admin.saveDriver')}</button>
          <div className="flex flex-wrap gap-2 sm:ml-auto">
            <button type="button" className="btn !px-4 text-red-700 hover:bg-red-50" disabled={busy} onClick={onCancel}>{t('mine.cancel')}</button>
            {b.status === 'pending'
              ? <button type="button" className="btn-primary" disabled={busy} onClick={() => run({ status: 'confirmed' })}>{t('admin.confirm')}</button>
              : <button type="button" className="btn-primary" disabled={busy} onClick={() => run({ status: 'completed' })}>{t('admin.complete')}</button>}
          </div>
        </form>
      )}
    </article>
  );
}

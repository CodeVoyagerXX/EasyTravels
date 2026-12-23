import { useState } from 'react';
import { Briefcase, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { labelFor, useMoney, useT } from '../../i18n';
import type { Vehicle } from '../../types';
import SmartImage from '../ui/SmartImage';

interface Props {
  vehicle: Vehicle;
  /** Query string carrying the searched trip, with its leading "?" */
  search: string;
  tripPrice: number | null;
  compared: boolean;
  onCompare: () => void;
}

export default function VehicleCard({ vehicle: v, search, tripPrice, compared, onCompare }: Props) {
  const { t, lang } = useT();
  const money = useMoney();
  const [photo, setPhoto] = useState(0);
  const href = `/booking/${v.slug}${search}`;

  /** Moving the pointer across the photo steps through the gallery. */
  const preview = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || v.images.length < 2) return;
    const box = e.currentTarget.getBoundingClientRect();
    setPhoto(Math.min(v.images.length - 1, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * v.images.length))));
  };

  return (
    <article className="card flex flex-col overflow-hidden transition-shadow hover:shadow-lift">
      <Link to={href} className="relative block" onPointerMove={preview} onPointerLeave={() => setPhoto(0)} tabIndex={-1} aria-hidden>
        <SmartImage src={v.images[photo]} alt="" width={420} className="aspect-[16/10] w-full object-cover" />
        <span className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {v.badge && <span className="rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-ink">{labelFor(t, 'badge', v.badge)}</span>}
          <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-ink">{t('badge.driver')}</span>
        </span>
        {v.images.length > 1 && (
          <span className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
            {v.images.map((src, i) => <span key={src} className={`h-1.5 w-1.5 rounded-full ${i === photo ? 'bg-white' : 'bg-white/50'}`} />)}
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-bold">{v.name}</h3>
          <label className="-mr-1 -mt-1 flex min-h-10 shrink-0 cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" checked={compared} onChange={onCompare} className="h-4 w-4 accent-brand-700" />
            {t('fleet.compare')}
          </label>
        </div>
        <p className="mt-1 text-sm leading-relaxed">{lang === 'si' && v.descriptionSi ? v.descriptionSi : v.description}</p>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-ink">
          <li className="flex items-center gap-2"><Users className="h-4 w-4 text-brand-700" aria-hidden />{t('common.passengers', { n: v.passengers })}</li>
          <li className="flex items-center gap-2"><Briefcase className="h-4 w-4 text-brand-700" aria-hidden />{t('common.bags', { n: v.luggageBags })}</li>
        </ul>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {v.features.slice(0, 4).map((f) => (
            <li key={f} className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700">{labelFor(t, 'feat', f)}</li>
          ))}
        </ul>
        <div className="mt-auto pt-5">
          <p>
            <span className="text-xl font-bold tabular-nums text-ink">{money(tripPrice ?? v.baseRatePerDay)}</span>{' '}
            <span className="text-sm">{tripPrice === null ? t('common.perDay') : t('fleet.tripPrice')}</span>
          </p>
          {tripPrice === null && <p className="text-sm">{t('fleet.or', { price: money(v.ratePerKm) })}</p>}
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Link to={href} className="btn-secondary !px-3" aria-label={`${t('fleet.details')}: ${v.name}`}>{t('fleet.details')}</Link>
            {v.isAvailable ? (
              <Link to={`${href}#trip`} className="btn-primary !px-3" aria-label={`${t('fleet.book')}: ${v.name}`}>{t('fleet.book')}</Link>
            ) : (
              <span className="btn bg-slate-100 !px-3 text-slate-600">{t('fleet.unavailable')}</span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

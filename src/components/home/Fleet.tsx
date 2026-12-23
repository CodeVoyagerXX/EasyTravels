import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { placeLabel } from '../../data/places';
import { useT } from '../../i18n';
import { calculateQuote } from '../../lib/pricing';
import { tripFromParams, tripToParams } from '../../lib/trip';
import { useRoute } from '../../lib/useRoute';
import { useCatalog } from '../../store/catalogStore';
import type { VehicleCategory } from '../../types';
import CompareModal from './CompareModal';
import VehicleCard from './VehicleCard';

const categories: VehicleCategory[] = ['local', 'foreign', 'airport', 'vip'];
const MAX_COMPARE = 3;

export default function Fleet() {
  const { t, lang } = useT();
  const { vehicles, settings, status, load } = useCatalog();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [category, setCategory] = useState<VehicleCategory | null>(null);
  const [compared, setCompared] = useState<string[]>([]);
  const [comparing, setComparing] = useState(false);

  const trip = useMemo(() => (params.has('from') ? tripFromParams(params) : null), [params]);
  const { route } = useRoute(trip?.from ?? null, trip?.to ?? null);
  const search = trip ? `?${tripToParams(trip)}` : '';
  const shown = vehicles.filter((v) => (!category || v.category === category) && (!trip || v.passengers >= trip.pax));
  const chosen = vehicles.filter((v) => compared.includes(v.id));

  const toggleCompare = (id: string) => {
    if (compared.includes(id)) setCompared(compared.filter((x) => x !== id));
    else if (compared.length >= MAX_COMPARE) toast(t('fleet.compareMax'));
    else setCompared([...compared, id]);
  };

  return (
    <section id="vehicles" className="py-16 sm:py-24">
      <div className="shell">
        <h2 className="section-title">{t('fleet.title')}</h2>
        <p className="mt-3 max-w-2xl text-lg">{t('fleet.sub')}</p>

        {trip?.from && (
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl bg-brand-50 px-4 py-2 text-sm text-brand-800">
            <p className="py-1.5">{t('fleet.forGroup', { n: trip.pax, from: placeLabel(trip.from, lang) })}</p>
            <button type="button" className="min-h-10 font-semibold underline" onClick={() => navigate('/#vehicles')}>{t('fleet.clearTrip')}</button>
          </div>
        )}

        <div role="group" aria-label={t('fleet.filter')} className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
          <button type="button" aria-pressed={!category} className={`pill ${category ? '' : 'pill-on'}`} onClick={() => setCategory(null)}>{t('fleet.all')}</button>
          {categories.map((c) => (
            <button key={c} type="button" aria-pressed={category === c} className={`pill ${category === c ? 'pill-on' : ''}`} onClick={() => setCategory(c)}>
              {t(`cat.${c}`)}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {status === 'loading' && [0, 1, 2].map((i) => <div key={i} className="skeleton h-[32rem] !rounded-2xl" />)}
          {status === 'ready' && shown.map((v) => (
            <VehicleCard key={v.id} vehicle={v} search={search} compared={compared.includes(v.id)} onCompare={() => toggleCompare(v.id)}
              tripPrice={trip && route ? calculateQuote({
                vehicle: v, settings, tripType: trip.tripType, startDay: trip.start, endDay: trip.end, distanceKm: route.km, addons: [],
              }).total : null} />
          ))}
        </div>
        {status === 'error' && (
          <div className="card p-8 text-center">
            <p>{t('fleet.error')}</p>
            <button type="button" className="btn-secondary mt-4" onClick={load}>{t('common.retry')}</button>
          </div>
        )}
        {status === 'ready' && shown.length === 0 && (
          <div className="card p-8 text-center">
            <p>{t('fleet.empty')}</p>
            <button type="button" className="btn-secondary mt-4" onClick={() => { setCategory(null); if (trip) navigate('/#vehicles'); }}>{t('fleet.showAll')}</button>
          </div>
        )}
      </div>

      {chosen.length > 0 && (
        <div className="fixed inset-x-4 bottom-5 z-30 mr-16 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl bg-ink p-2 pl-4 text-sm text-white shadow-lift sm:left-1/2 sm:right-auto sm:mr-0 sm:-translate-x-1/2">
          <span role="status">{chosen.length < 2 ? t('fleet.compareMin') : t('fleet.compareBar', { n: chosen.length })}</span>
          <span className="ml-auto flex gap-1">
            <button type="button" className="min-h-11 rounded-lg px-3 hover:bg-white/10" onClick={() => setCompared([])}>{t('fleet.clear')}</button>
            <button type="button" className="min-h-11 rounded-xl bg-white px-4 font-semibold text-ink disabled:opacity-50" disabled={chosen.length < 2} onClick={() => setComparing(true)}>
              {t('fleet.compare')}
            </button>
          </span>
        </div>
      )}
      {comparing && <CompareModal vehicles={chosen} search={search} onClose={() => setComparing(false)} />}
    </section>
  );
}

import { useState } from 'react';
import { Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { placeById } from '../../data/places';
import { useT } from '../../i18n';
import { addDays, today, toIso } from '../../lib/dates';
import { tripToParams, type Trip } from '../../lib/trip';
import { hasErrors } from '../../lib/validate';
import PlaceInput from '../ui/PlaceInput';
import Stepper from '../ui/Stepper';
import { TextField } from '../ui/Field';

const tabs = [
  { id: 'airport', key: 'hero.tabAirport', tripType: 'one_way', days: 1 },
  { id: 'point', key: 'hero.tabPoint', tripType: 'one_way', days: 1 },
  { id: 'daily', key: 'hero.tabDaily', tripType: 'daily', days: 1 },
  { id: 'tour', key: 'hero.tabTour', tripType: 'daily', days: 5 },
] as const;

export default function SearchWidget() {
  const { t } = useT();
  const navigate = useNavigate();
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('airport');
  const [submitted, setSubmitted] = useState(false);
  const [trip, setTrip] = useState<Trip>(() => {
    const start = addDays(today(), 1);
    return { tripType: 'one_way', from: placeById('cmb-airport'), to: null, start, end: start, time: '09:00', pax: 2 };
  });
  const set = (patch: Partial<Trip>) => setTrip((prev) => ({ ...prev, ...patch }));
  const daily = trip.tripType === 'daily';

  const chooseTab = (next: (typeof tabs)[number]) => {
    setTab(next.id);
    setSubmitted(false);
    set({
      tripType: next.tripType,
      end: addDays(trip.start || today(), next.days - 1),
      ...(next.id === 'airport' && !trip.from && { from: placeById('cmb-airport') }),
    });
  };

  const errors = {
    from: trip.from ? null : t('error.place'),
    to: !trip.to ? t('error.place') : !daily && trip.from?.lat === trip.to.lat && trip.from.lng === trip.to.lng ? t('error.samePlace') : null,
    start: trip.start >= today() ? null : t('error.date'),
    time: !trip.time || (trip.start && new Date(toIso(trip.start, trip.time)) <= new Date()) ? t('error.time') : null,
    end: daily && trip.end < trip.start ? t('error.endDate') : null,
  };
  const show = submitted ? errors : ({} as Partial<typeof errors>);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (!hasErrors(errors)) navigate(`/?${tripToParams(trip)}#vehicles`);
  };

  return (
    <form noValidate onSubmit={submit} className="rounded-2xl bg-white p-4 shadow-lift sm:p-6">
      <div role="group" aria-label={t('hero.tabs')} className="no-scrollbar -mx-1 mb-5 flex gap-1 overflow-x-auto px-1 py-1">
        {tabs.map((x) => (
          <button key={x.id} type="button" aria-pressed={tab === x.id} onClick={() => chooseTab(x)}
            className={`min-h-11 shrink-0 rounded-lg px-4 text-sm font-semibold transition-colors ${tab === x.id ? 'bg-brand-100 text-brand-800' : 'text-slate-600 hover:bg-slate-100'}`}>
            {t(x.key)}
          </button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <PlaceInput label={t('field.pickup')} value={trip.from} onChange={(from) => set({ from })} error={show.from} />
        </div>
        <div className="lg:col-span-6">
          <PlaceInput label={t(daily ? 'field.mainStop' : 'field.dropoff')} value={trip.to} onChange={(to) => set({ to })} error={show.to} />
        </div>
        <div className={daily ? 'lg:col-span-3' : 'lg:col-span-4'}>
          <TextField label={t('field.pickupDate')} type="date" min={today()} value={trip.start} error={show.start}
            onChange={(e) => set({ start: e.target.value, ...(e.target.value > trip.end && { end: e.target.value }) })} />
        </div>
        <div className="lg:col-span-2">
          <TextField label={t('field.pickupTime')} type="time" value={trip.time} error={show.time} onChange={(e) => set({ time: e.target.value })} />
        </div>
        {daily && (
          <div className="lg:col-span-3">
            <TextField label={t('field.lastDay')} type="date" min={trip.start} value={trip.end} error={show.end}
              onChange={(e) => set({ end: e.target.value })} />
          </div>
        )}
        <div className={daily ? 'lg:col-span-2' : 'lg:col-span-3'}>
          <Stepper value={trip.pax} max={26} onChange={(pax) => set({ pax })} />
        </div>
        <div className={`flex items-end md:col-span-2 ${daily ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          <button type="submit" className="btn-primary min-h-12 w-full">
            <Search className="h-4 w-4 shrink-0" aria-hidden /> {t('hero.quote')}
          </button>
        </div>
      </div>
    </form>
  );
}

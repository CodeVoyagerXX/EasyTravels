import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Briefcase, Check, Loader2, Settings2, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import ChoiceCard from '../components/booking/ChoiceCard';
import Confirmation from '../components/booking/Confirmation';
import Gallery from '../components/booking/Gallery';
import PriceLines from '../components/booking/PriceLines';
import RouteMap from '../components/booking/RouteMap';
import { TextArea, TextField } from '../components/ui/Field';
import PlaceInput from '../components/ui/PlaceInput';
import Stepper from '../components/ui/Stepper';
import { isAirport, placeLabel } from '../data/places';
import { dayCount, errorText, labelFor, paxCount, useMoney, useT } from '../i18n';
import { api } from '../lib/api';
import { formatDate, today, toIso } from '../lib/dates';
import { ADDON_KEYS, calculateQuote, PER_DAY_ADDONS } from '../lib/pricing';
import { tripFromParams, tripToParams, type Trip } from '../lib/trip';
import { useRoute } from '../lib/useRoute';
import { emailError, hasErrors, phoneError, requiredError } from '../lib/validate';
import { useAuthStore } from '../store/authStore';
import { useCatalog } from '../store/catalogStore';
import type { AddonKey, Booking, PaymentMethod, TripType, Vehicle } from '../types';

const TRIP_TYPES: TripType[] = ['one_way', 'round_trip', 'daily'];
const PAYMENTS: PaymentMethod[] = ['pay_driver', 'bank_deposit'];
const STEPS = ['book.s1', 'book.s2', 'book.s3'] as const;

export default function BookingPage() {
  const { id } = useParams();
  const { t } = useT();
  const { vehicles, status, load } = useCatalog();
  const vehicle = vehicles.find((v) => v.slug === id || v.id === id);

  if (vehicle) return <BookingFlow key={vehicle.id} vehicle={vehicle} />;
  if (status === 'loading') {
    return (
      <div className="shell grid gap-8 py-10 lg:grid-cols-[1fr_22rem]" role="status" aria-label={t('common.loading')}>
        <div className="skeleton h-96" /><div className="skeleton h-64" />
      </div>
    );
  }
  return (
    <div className="shell py-24 text-center">
      <h1 className="text-3xl font-bold">{t(status === 'error' ? 'fleet.error' : 'book.notFound')}</h1>
      {status === 'error'
        ? <button type="button" className="btn-primary mt-6" onClick={load}>{t('common.retry')}</button>
        : <><p className="mt-3">{t('book.notFoundSub')}</p><Link to="/#vehicles" className="btn-primary mt-6">{t('book.back')}</Link></>}
    </div>
  );
}

function BookingFlow({ vehicle: v }: { vehicle: Vehicle }) {
  const { t, lang } = useT();
  const money = useMoney();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const settings = useCatalog((s) => s.settings);
  const setWhatsappContext = useCatalog((s) => s.setWhatsappContext);
  const { user, openModal } = useAuthStore();

  const [trip, setTrip] = useState<Trip>(() => tripFromParams(params));
  const [flight, setFlight] = useState('');
  const [addons, setAddons] = useState<AddonKey[]>([]);
  const [contact, setContact] = useState({ name: '', email: '', phone: '', notes: '' });
  const [payment, setPayment] = useState<PaymentMethod>('pay_driver');
  const [terms, setTerms] = useState(false);
  const [step, setStep] = useState(0);
  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(null);
  const formTop = useRef<HTMLDivElement>(null);
  const startAtForm = useRef(location.hash === '#trip');

  const set = (patch: Partial<Trip>) => setTrip((prev) => ({ ...prev, ...patch }));
  const { route, loading: measuring } = useRoute(trip.from, trip.to);
  const daily = trip.tripType === 'daily';
  const oneWay = trip.tripType === 'one_way';
  const airport = isAirport(trip.from) || isAirport(trip.to);

  const quote = useMemo(
    () => route && trip.start && (oneWay || trip.end >= trip.start)
      ? calculateQuote({
          vehicle: v, settings, tripType: trip.tripType, startDay: trip.start, endDay: trip.end, distanceKm: route.km, addons,
        })
      : null,
    [route, v, settings, trip.tripType, trip.start, trip.end, oneWay, addons],
  );

  useEffect(() => {
    if (startAtForm.current) formTop.current?.scrollIntoView({ behavior: 'instant' });
  }, []);

  // Keep the URL shareable: reloading or sending the link restores the same trip.
  const query = tripToParams(trip).toString();
  useEffect(() => {
    if (query !== params.toString()) setParams(query, { replace: true });
    // Only trip edits should rewrite the URL.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  // Fill blanks from the account without overwriting anything typed.
  useEffect(() => {
    if (user) {
      setContact((c) => ({ ...c, name: c.name || user.fullName, email: c.email || user.email, phone: c.phone || user.phone }));
    }
  }, [user]);

  const summary = [
    v.name,
    trip.from && trip.to ? `${placeLabel(trip.from, lang)} → ${placeLabel(trip.to, lang)}` : null,
    trip.start ? `${formatDate(toIso(trip.start, '12:00'), lang)}${oneWay || !trip.end ? '' : ` – ${formatDate(toIso(trip.end, '12:00'), lang)}`}` : null,
    `${t(`trip.${trip.tripType}`)}, ${paxCount(t, trip.pax)}`,
  ].filter((x): x is string => !!x);
  const context = [...summary, quote && `${t('sum.total')}: ${money(quote.total, 'LKR')}`].filter(Boolean).join('\n');
  useEffect(() => {
    setWhatsappContext(context);
    return () => setWhatsappContext(null);
  }, [context, setWhatsappContext]);

  const tripErrors = {
    from: trip.from ? null : t('error.place'),
    to: !trip.to ? t('error.place') : !daily && trip.from?.lat === trip.to.lat && trip.from.lng === trip.to.lng ? t('error.samePlace') : null,
    start: trip.start >= today() ? null : t('error.date'),
    time: !trip.time || (trip.start && new Date(toIso(trip.start, trip.time)) <= new Date()) ? t('error.time') : null,
    end: !oneWay && trip.end < trip.start ? t('error.endDate') : null,
    pax: trip.pax > v.passengers ? t('error.capacity', { n: v.passengers }) : null,
  };
  const contactErrors = {
    name: requiredError(t, contact.name),
    email: emailError(t, contact.email),
    phone: phoneError(t, contact.phone),
    terms: terms ? null : t('error.terms'),
  };
  const showTrip: Partial<typeof tripErrors> = tried ? tripErrors : { pax: tripErrors.pax };
  const showContact: Partial<typeof contactErrors> = tried ? contactErrors : {};

  const goTo = (n: number) => {
    setStep(n);
    setTried(false);
    formTop.current?.scrollIntoView({ behavior: 'instant' });
    formTop.current?.focus({ preventScroll: true });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (hasErrors(tripErrors)) {
      if (step !== 0) {
        goTo(0);
        setTried(true);
      }
      toast.error(t('error.fix'));
      return;
    }
    if (step < 2) {
      if (quote) goTo(step + 1);
      return;
    }
    if (hasErrors(contactErrors)) {
      toast.error(t('error.fix'));
      return;
    }
    if (!user) {
      openModal();
      return;
    }
    if (!quote || !trip.from || !trip.to || saving) return;
    setSaving(true);
    try {
      const startDate = toIso(trip.start, trip.time);
      setBooking(await api.createBooking({
        vehicleId: v.id,
        tripType: trip.tripType,
        startDate,
        endDate: oneWay || trip.end === trip.start ? startDate : toIso(trip.end, '23:59'),
        pickup: trip.from.label,
        dropoff: trip.to.label,
        passengers: trip.pax,
        distanceKm: quote.distance_km,
        flightNumber: airport && flight.trim() ? flight.trim().toUpperCase() : null,
        addons,
        breakdown: quote,
        totalPrice: quote.total,
        customerName: contact.name.trim(),
        customerEmail: contact.email.trim(),
        customerPhone: contact.phone.trim(),
        notes: contact.notes.trim() || null,
        paymentMethod: payment,
      }));
    } catch (err) {
      toast.error(errorText(t, err));
    } finally {
      setSaving(false);
    }
  };

  if (booking) return <Confirmation booking={booking} />;

  const nextLabel = step < 2 ? t('book.next') : user ? t('book.confirm') : t('book.signInConfirm');
  const nextDisabled = !v.isAvailable || saving || measuring;
  const nextButton = (
    <button type="submit" form="booking-form" disabled={nextDisabled} className="btn-primary min-h-12 whitespace-nowrap">
      {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} {nextLabel}
    </button>
  );
  const contactField = (key: 'name' | 'email' | 'phone') => ({
    value: contact[key],
    error: showContact[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setContact({ ...contact, [key]: e.target.value }),
  });

  return (
    <div className="shell pb-32 pt-6 lg:pb-20">
      <Link to="/#vehicles" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand-800 hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden /> {t('book.back')}
      </Link>
      <div className="mt-2 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0">
          <Gallery images={v.images} name={v.name} />
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">{v.name}</h1>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${v.isAvailable ? 'bg-brand-100 text-brand-800' : 'bg-slate-200 text-slate-800'}`}>
              {t(v.isAvailable ? 'fleet.available' : 'fleet.unavailable')}
            </span>
          </div>
          <p className="mt-2 max-w-2xl leading-relaxed">{lang === 'si' && v.descriptionSi ? v.descriptionSi : v.description}</p>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-ink">
            <li className="flex items-center gap-2"><Users className="h-4 w-4 text-brand-700" aria-hidden />{t('common.passengers', { n: v.passengers })}</li>
            <li className="flex items-center gap-2"><Briefcase className="h-4 w-4 text-brand-700" aria-hidden />{t('common.bags', { n: v.luggageBags })}</li>
            <li className="flex items-center gap-2"><Settings2 className="h-4 w-4 text-brand-700" aria-hidden />{t(`trans.${v.transmission}`)}{v.year && `, ${v.year}`}</li>
          </ul>
          <ul className="mt-4 flex flex-wrap gap-2">
            {v.features.map((f) => <li key={f} className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-sm">{labelFor(t, 'feat', f)}</li>)}
          </ul>

          <div ref={formTop} id="trip" tabIndex={-1} className="mt-10 scroll-mt-20 focus-visible:ring-0">
            <ol aria-label={t('book.steps')} className="flex gap-2">
              {STEPS.map((key, i) => (
                <li key={key} className="flex-1">
                  <button type="button" disabled={i >= step} aria-current={i === step ? 'step' : undefined} onClick={() => goTo(i)}
                    className={`flex min-h-11 w-full items-center gap-2 border-t-4 pt-2 text-left text-sm font-semibold ${i <= step ? 'border-brand-700 text-ink' : 'border-slate-200 text-slate-500'}`}>
                    {i < step ? <Check className="h-4 w-4 shrink-0 text-brand-700" aria-hidden /> : <span className="tabular-nums">{i + 1}.</span>}
                    <span className={i === step ? '' : 'hidden sm:inline'}>{t(key)}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <form id="booking-form" noValidate onSubmit={submit} className="card mt-4 p-5 sm:p-7">
            <p className="text-sm">{t('book.step', { n: step + 1 })}</p>
            <h2 className="mb-6 text-2xl font-bold">{t(STEPS[step])}</h2>

            {step === 0 && (
              <div className="space-y-5">
                <fieldset>
                  <legend className="label">{t('trip.label')}</legend>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {TRIP_TYPES.map((type) => (
                      <ChoiceCard key={type} type="radio" name="trip" title={t(`trip.${type}`)} checked={trip.tripType === type}
                        onChange={() => set({ tripType: type, ...(trip.end < trip.start && { end: trip.start }) })} />
                    ))}
                  </div>
                  <p className="mt-2 text-sm">
                    {daily ? t('trip.dailyHint', { n: settings.includedKmPerDay }) : t('trip.minHint', { n: settings.minBillableKm })}
                  </p>
                </fieldset>
                <div className="grid gap-4 sm:grid-cols-2">
                  <PlaceInput label={t('field.pickup')} value={trip.from} onChange={(from) => set({ from })} error={showTrip.from} />
                  <PlaceInput label={t(daily ? 'field.mainStop' : 'field.dropoff')} value={trip.to} onChange={(to) => set({ to })} error={showTrip.to} />
                </div>
                <RouteMap from={trip.from} to={trip.to} route={route} loading={measuring} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField label={t('field.pickupDate')} type="date" min={today()} value={trip.start} error={showTrip.start}
                    onChange={(e) => set({ start: e.target.value, ...(e.target.value > trip.end && { end: e.target.value }) })} />
                  <TextField label={t('field.pickupTime')} type="time" value={trip.time} error={showTrip.time} onChange={(e) => set({ time: e.target.value })} />
                  {!oneWay && (
                    <TextField label={t(daily ? 'field.lastDay' : 'field.returnDate')} type="date" min={trip.start} value={trip.end} error={showTrip.end}
                      hint={quote ? dayCount(t, quote.days) : undefined} onChange={(e) => set({ end: e.target.value })} />
                  )}
                  <Stepper value={trip.pax} max={v.passengers} error={showTrip.pax} onChange={(pax) => set({ pax })} />
                  {airport && (
                    <TextField label={t('field.flight')} optional hint={t('field.flightHint')} maxLength={10} value={flight} onChange={(e) => setFlight(e.target.value)} />
                  )}
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="grid gap-3">
                {!daily && (
                  <ChoiceCard type="checkbox" title={t('addon.roundTrip')} description={t('addon.roundTrip.d')} checked={!oneWay}
                    onChange={() => set({ tripType: oneWay ? 'round_trip' : 'one_way', ...(oneWay && { end: trip.start }) })} />
                )}
                {ADDON_KEYS.map((key) => (
                  <ChoiceCard key={key} type="checkbox" title={t(`addon.${key}`)} description={t(`addon.${key}.d`)} checked={addons.includes(key)}
                    onChange={() => setAddons(addons.includes(key) ? addons.filter((a) => a !== key) : [...addons, key])}
                    aside={<><strong className="block tabular-nums text-ink">{money(settings.addonPrices[key])}</strong>{t(PER_DAY_ADDONS.includes(key) ? 'addon.perDay' : 'addon.perTrip')}</>} />
                ))}
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField label={t('field.name')} autoComplete="name" maxLength={120} {...contactField('name')} />
                  <TextField label={t('field.phone')} type="tel" autoComplete="tel" maxLength={40} {...contactField('phone')} />
                  <div className="sm:col-span-2">
                    <TextField label={t('field.email')} type="email" autoComplete="email" maxLength={254} {...contactField('email')} />
                  </div>
                </div>
                <TextArea label={t('field.notes')} optional hint={t('field.notesHint')} maxLength={1000} rows={3} value={contact.notes}
                  onChange={(e) => setContact({ ...contact, notes: e.target.value })} />
                <fieldset>
                  <legend className="label">{t('pay.label')}</legend>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {PAYMENTS.map((p) => (
                      <ChoiceCard key={p} type="radio" name="payment" title={t(`pay.${p}`)} description={t(`pay.${p}.d`)} checked={payment === p}
                        onChange={() => setPayment(p)}
                        aside={p === 'bank_deposit' && quote ? <strong className="tabular-nums text-ink">{money(Math.round(quote.total * 0.2))}</strong> : undefined} />
                    ))}
                  </div>
                </fieldset>
                <div>
                  <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2 text-sm">
                    <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} aria-invalid={!!showContact.terms}
                      className="h-5 w-5 shrink-0 accent-brand-700" />
                    <span>
                      {t('terms.before')}{' '}
                      <Link to="/legal/terms" target="_blank" className="font-semibold text-brand-800 underline">{t('legal.terms')}</Link>{' '}{t('terms.and')}{' '}
                      <Link to="/legal/cancellation" target="_blank" className="font-semibold text-brand-800 underline">{t('legal.cancellation')}</Link>
                    </span>
                  </label>
                  {showContact.terms && <p className="text-sm text-red-700">{showContact.terms}</p>}
                </div>
                {!user && <p className="rounded-xl bg-slate-100 p-4 text-sm">{t('book.signInNote')}</p>}
              </div>
            )}

            <div className={`mt-8 items-center justify-between gap-3 ${step > 0 ? 'flex' : 'hidden lg:flex'}`}>
              {step > 0 ? <button type="button" className="btn-secondary min-h-12" onClick={() => goTo(step - 1)}>{t('common.back')}</button> : <span />}
              <div className="hidden lg:block">{nextButton}</div>
            </div>
          </form>
        </div>

        <aside aria-label={t('sum.title')} className="card p-5 sm:p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold">{t('sum.title')}</h2>
          <ul className="mt-3 space-y-1 text-sm">{summary.map((s, i) => <li key={i} className={i === 0 ? 'font-semibold text-ink' : ''}>{s}</li>)}</ul>
          <div className="mt-5 border-t border-slate-200 pt-5" aria-live="polite">
            {quote ? (
              <>
                <PriceLines breakdown={quote} />
                <ul className="mt-4 space-y-1 text-sm text-slate-600">
                  {quote.fuel_estimate > 0 && <li>{t('sum.fuel', { price: money(quote.fuel_estimate) })}</li>}
                  {!addons.includes('highway_tolls') && <li>{t('sum.tolls')}</li>}
                  <CurrencyNote total={quote.total} />
                </ul>
              </>
            ) : measuring ? <div className="space-y-2" role="status" aria-label={t('map.measuring')}><div className="skeleton h-4" /><div className="skeleton h-4 w-2/3" /><div className="skeleton h-8" /></div>
              : <p className="text-sm">{t('sum.empty')}</p>}
          </div>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs">{t('sum.total')}</p>
            <p className="truncate text-lg font-bold tabular-nums text-ink">{quote ? money(quote.total) : '–'}</p>
          </div>
          {nextButton}
        </div>
      </div>
    </div>
  );
}

function CurrencyNote({ total }: { total: number }) {
  const { t } = useT();
  const money = useMoney();
  const lkr = money(total, 'LKR');
  return money(total) === lkr ? null : <li>{t('sum.fx', { price: lkr })}</li>;
}

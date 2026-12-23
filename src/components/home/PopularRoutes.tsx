import { ArrowRight, Clock, Route } from 'lucide-react';
import { Link } from 'react-router-dom';
import { placeById } from '../../data/places';
import { popularRoutes, type PopularRoute } from '../../data/routes';
import { dayCount, useMoney, useT } from '../../i18n';
import { addDays, today } from '../../lib/dates';
import { calculateQuote } from '../../lib/pricing';
import { tripToParams } from '../../lib/trip';
import { useCatalog } from '../../store/catalogStore';
import SmartImage from '../ui/SmartImage';

export default function PopularRoutes() {
  const { t, lang } = useT();
  const money = useMoney();
  const { vehicles, settings } = useCatalog();
  const start = addDays(today(), 1);

  /** Cheapest available van for the route. */
  const best = (r: PopularRoute) =>
    vehicles
      .filter((v) => v.isAvailable)
      .map((v) => ({
        slug: v.slug,
        total: calculateQuote({
          vehicle: v, settings, tripType: r.tripType, startDay: start, endDay: addDays(start, r.days - 1), distanceKm: r.km, addons: [],
        }).total,
      }))
      .sort((a, b) => a.total - b.total)[0];

  return (
    <section id="routes" className="bg-white py-16 sm:py-24">
      <div className="shell">
        <h2 className="section-title">{t('routes.title')}</h2>
        <p className="mt-3 max-w-2xl text-lg">{t('routes.sub')}</p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {popularRoutes.map((r) => {
            const offer = best(r);
            const params = tripToParams({
              tripType: r.tripType, from: placeById(r.from), to: placeById(r.to), start, end: addDays(start, r.days - 1), time: '09:00', pax: 2,
            });
            return (
              <article key={r.id} className="card flex flex-col overflow-hidden transition-shadow hover:shadow-lift">
                <SmartImage src={r.image} alt="" width={420} className="aspect-[3/2] w-full object-cover" />
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-lg font-bold">{r.title[lang]}</h3>
                  <p className="mt-1 text-sm leading-relaxed">{r.blurb[lang]}</p>
                  <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-ink">
                    <li className="flex items-center gap-2"><Route className="h-4 w-4 text-brand-700" aria-hidden />{t('common.km', { n: r.km })}</li>
                    <li className="flex items-center gap-2"><Clock className="h-4 w-4 text-brand-700" aria-hidden />
                      {r.days > 1 ? dayCount(t, r.days) : t('routes.drive', { t: r.hours })}</li>
                  </ul>
                  <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-5">
                    {offer && (
                      <p className="text-sm">{t('routes.from')}<span className="block text-lg font-bold tabular-nums text-ink">{money(offer.total)}</span></p>
                    )}
                    <Link to={offer ? `/booking/${offer.slug}?${params}` : `/?${params}#vehicles`} className="btn-secondary !px-4"
                      aria-label={`${t('routes.book')}: ${r.title[lang]}`}>
                      {t('routes.book')} <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

import { Languages, PlaneLanding, ReceiptText, ShieldCheck, Star } from 'lucide-react';
import { faqs } from '../../data/faq';
import { unsplash } from '../../data/images';
import { chauffeurs, isSample, reviews } from '../../data/people';
import { useT } from '../../i18n';
import SmartImage from '../ui/SmartImage';

const points = [
  { icon: ReceiptText, t: 'about.1t', d: 'about.1d' },
  { icon: Languages, t: 'about.2t', d: 'about.2d' },
  { icon: ShieldCheck, t: 'about.3t', d: 'about.3d' },
  { icon: PlaneLanding, t: 'about.4t', d: 'about.4d' },
] as const;

const steps = [['how.1t', 'how.1d'], ['how.2t', 'how.2d'], ['how.3t', 'how.3d']] as const;

const SampleTag = () => {
  const { t } = useT();
  return <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">{t('common.sample')}</span>;
};

export function HowItWorks() {
  const { t } = useT();
  return (
    <section id="how-it-works" className="py-16 sm:py-24">
      <div className="shell">
        <h2 className="section-title">{t('how.title')}</h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {steps.map(([title, desc], i) => (
            <li key={title} className="relative border-l-2 border-brand-200 pl-6 md:border-l-0 md:border-t-2 md:pl-0 md:pt-8">
              <span className="absolute -left-[1.1rem] top-0 grid h-8 w-8 place-items-center rounded-full bg-brand-700 text-sm font-bold text-white md:-top-[1.05rem] md:left-0">{i + 1}</span>
              <h3 className="text-lg font-bold">{t(title)}</h3>
              <p className="mt-1.5 max-w-sm leading-relaxed">{t(desc)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function About() {
  const { t, lang } = useT();
  return (
    <section id="about" className="bg-white py-16 sm:py-24">
      <div className="shell">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <SmartImage src={unsplash('1544015759-237f87d55ef3')} alt="" width={620} className="aspect-[4/3] w-full rounded-2xl object-cover" />
          <div>
            <h2 className="section-title">{t('about.title')}</h2>
            <ul className="mt-8 space-y-6">
              {points.map(({ icon: Icon, t: title, d }) => (
                <li key={title} className="flex gap-4">
                  <Icon className="mt-0.5 h-6 w-6 shrink-0 text-brand-700" aria-hidden />
                  <div>
                    <h3 className="font-bold">{t(title)}</h3>
                    <p className="mt-1 leading-relaxed">{t(d)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <h2 className="mt-20 text-2xl font-bold tracking-tight">{t('drivers.title')}</h2>
        {isSample && <p className="mt-2 text-sm">{t('drivers.sample')}</p>}
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {chauffeurs.map((c) => (
            <article key={c.name} className="card flex gap-4 p-5">
              <span aria-hidden className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-ink text-lg font-bold text-white">
                {c.name.split(' ').map((w) => w[0]).join('')}
              </span>
              <div className="min-w-0">
                <h3 className="flex flex-wrap items-center gap-2 font-bold">{c.name}{isSample && <SampleTag />}</h3>
                <p className="mt-0.5 text-sm">{c.languages[lang]}</p>
                <p className="mt-2 text-sm">{t('drivers.years', { n: c.years })}</p>
                <p className="flex flex-wrap items-center gap-x-3 text-sm">
                  {t('drivers.trips', { n: c.trips.toLocaleString('en-US') })}
                  <span className="flex items-center gap-1 font-semibold text-ink"><Star className="h-4 w-4 fill-amber-500 text-amber-500" aria-hidden />{c.rating}</span>
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Reviews() {
  const { t, lang } = useT();
  return (
    <section className="py-16 sm:py-24">
      <div className="shell">
        <h2 className="section-title">{t('reviews.title')}</h2>
        {isSample && <p className="mt-3 text-sm">{t('reviews.sample')}</p>}
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {reviews.map((r) => (
            <figure key={r.name} className="card flex flex-col p-6">
              <div className="flex items-center justify-between">
                <span role="img" aria-label={t('reviews.stars', { n: r.rating })} className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} aria-hidden className={`h-4 w-4 ${n <= r.rating ? 'fill-amber-500 text-amber-500' : 'text-slate-300'}`} />
                  ))}
                </span>
                {isSample && <SampleTag />}
              </div>
              <blockquote className="mt-4 flex-1 leading-relaxed text-ink">{r.text[lang]}</blockquote>
              <figcaption className="mt-5 text-sm"><strong className="block text-ink">{r.name}</strong>{r.trip[lang]}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  const { t, lang } = useT();
  return (
    <section id="faq" className="bg-white py-16 sm:py-24">
      <div className="shell grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <h2 className="section-title">{t('faq.title')}</h2>
        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {faqs.map((f, i) => (
            <details key={f.q.en} name="faq" open={i === 0} className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold text-ink [&::-webkit-details-marker]:hidden">
                {f.q[lang]}
                <span aria-hidden className="text-2xl font-normal leading-none text-brand-700 transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="max-w-2xl pb-5 leading-relaxed">{f.a[lang]}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

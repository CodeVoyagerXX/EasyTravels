import { useParams } from 'react-router-dom';
import { legal, type LegalSlug } from '../data/legal';
import { useT } from '../i18n';
import NotFoundPage from './NotFoundPage';

export default function LegalPage() {
  const { slug = '' } = useParams();
  const { t, lang } = useT();
  if (!Object.keys(legal).includes(slug)) return <NotFoundPage />;
  const page = slug as LegalSlug;
  return (
    <div className="shell max-w-3xl py-12 sm:py-16">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t(`legal.${page}`)}</h1>
      {legal[page].map((s) => (
        <section key={s.h.en} className="mt-8">
          <h2 className="text-xl font-bold">{s.h[lang]}</h2>
          <p className="mt-2 leading-relaxed">{s.p[lang]}</p>
        </section>
      ))}
    </div>
  );
}

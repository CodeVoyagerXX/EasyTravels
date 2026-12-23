import { BadgeCheck, CalendarX2, MessageCircle, ReceiptText } from 'lucide-react';
import { unsplash } from '../../data/images';
import { useT } from '../../i18n';
import SmartImage from '../ui/SmartImage';
import SearchWidget from './SearchWidget';

const trust = [
  { icon: CalendarX2, key: 'hero.trust1' },
  { icon: BadgeCheck, key: 'hero.trust2' },
  { icon: ReceiptText, key: 'hero.trust3' },
  { icon: MessageCircle, key: 'hero.trust4' },
] as const;

export default function Hero() {
  const { t } = useT();
  return (
    <section className="relative isolate bg-ink">
      <SmartImage src={unsplash('1552055642-554ec085233a')} alt="" width={1440} loading="eager"
        className="absolute inset-0 -z-10 h-full w-full object-cover object-[50%_60%]" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-ink/80 via-ink/40 to-ink/60" />
      <div className="shell pb-8 pt-14 sm:pt-24 lg:pt-28">
        <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight !text-white sm:text-5xl lg:text-6xl">{t('hero.title')}</h1>
        <p className="mt-4 max-w-xl text-lg text-slate-100">{t('hero.sub')}</p>
        <div className="mt-8 sm:mt-10"><SearchWidget /></div>
        <ul className="mt-6 grid gap-x-6 gap-y-3 text-sm font-medium text-white sm:grid-cols-2 lg:grid-cols-4">
          {trust.map(({ icon: Icon, key }) => (
            <li key={key} className="flex items-center gap-2.5">
              <Icon className="h-5 w-5 shrink-0 text-amber-400" aria-hidden /> {t(key)}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

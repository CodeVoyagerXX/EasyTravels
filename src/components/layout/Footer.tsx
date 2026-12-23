import { Link } from 'react-router-dom';
import { localizeAddress } from '../../data/settings';
import { SECTION_LINKS } from '../../data/sections';
import { useT } from '../../i18n';
import { useCatalog } from '../../store/catalogStore';
import Brand from './Brand';

const legalLinks = [
  { to: '/legal/terms', key: 'legal.terms' },
  { to: '/legal/privacy', key: 'legal.privacy' },
  { to: '/legal/cancellation', key: 'legal.cancellation' },
] as const;

export default function Footer() {
  const { t, lang } = useT();
  const s = useCatalog((c) => c.settings);
  const link = 'inline-flex min-h-10 items-center text-sm text-slate-300 hover:text-white';
  return (
    <footer className="bg-ink pb-24 pt-14 text-slate-300 lg:pb-10">
      <div className="shell grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Brand dark />
          <p className="mt-3 max-w-xs text-sm leading-relaxed">{t('footer.tagline')}</p>
        </div>
        <div>
          <h2 className="mb-2 text-sm font-semibold !text-white">{t('footer.explore')}</h2>
          <ul>{SECTION_LINKS.map((l) => <li key={l.to}><Link className={link} to={l.to}>{t(l.key)}</Link></li>)}</ul>
        </div>
        <div>
          <h2 className="mb-2 text-sm font-semibold !text-white">{t('footer.legal')}</h2>
          <ul>{legalLinks.map((l) => <li key={l.to}><Link className={link} to={l.to}>{t(l.key)}</Link></li>)}</ul>
        </div>
        <div>
          <h2 className="mb-2 text-sm font-semibold !text-white">{t('nav.contact')}</h2>
          <ul>
            {s.contactPhone && <li><a className={link} href={`tel:${s.contactPhone.replace(/[^\d+]/g, '')}`}>{s.contactPhone}</a></li>}
            {s.contactEmail && <li><a className={link} href={`mailto:${s.contactEmail}`}>{s.contactEmail}</a></li>}
            <li className={link}>{localizeAddress(s.contactAddress, lang)}</li>
          </ul>
        </div>
      </div>
      <div className="shell mt-10">
        <div className="flex flex-wrap gap-x-6 gap-y-1 border-t border-slate-700 pt-6 text-sm">
          <p className="mr-auto py-2">{t('footer.rights', { year: new Date().getFullYear() })}</p>
          <a className="py-2 hover:text-white" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">{t('footer.map')}</a>
          <a className="py-2 hover:text-white" href="https://unsplash.com" target="_blank" rel="noreferrer">{t('footer.photos')}</a>
        </div>
      </div>
    </footer>
  );
}

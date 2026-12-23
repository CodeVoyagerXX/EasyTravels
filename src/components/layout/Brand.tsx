import { Link } from 'react-router-dom';
import { useT } from '../../i18n';

export default function Brand({ dark = false }: { dark?: boolean }) {
  const { t } = useT();
  return (
    <Link to="/" aria-label={t('nav.home')} className="flex min-h-11 items-center gap-2.5 rounded-lg">
      <img src="/favicon.svg" alt="" width={34} height={34} />
      <span className={`text-lg font-extrabold tracking-tight ${dark ? 'text-white' : 'text-ink'}`}>EasyTravels</span>
    </Link>
  );
}

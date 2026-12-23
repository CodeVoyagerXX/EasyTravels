import { Link } from 'react-router-dom';
import { useT } from '../i18n';

export default function NotFoundPage() {
  const { t } = useT();
  return (
    <div className="shell py-24 text-center sm:py-36">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t('404.title')}</h1>
      <p className="mx-auto mt-3 max-w-md text-lg">{t('404.sub')}</p>
      <Link to="/" className="btn-primary mt-8">{t('404.home')}</Link>
    </div>
  );
}

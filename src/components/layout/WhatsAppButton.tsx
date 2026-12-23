import { MessageCircle } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useT } from '../../i18n';
import { whatsappLink } from '../../lib/whatsapp';
import { useCatalog } from '../../store/catalogStore';

export default function WhatsAppButton() {
  const { t } = useT();
  const { pathname } = useLocation();
  const context = useCatalog((s) => s.whatsappContext);
  const number = useCatalog((s) => s.settings.whatsappNumber);
  if (pathname === '/admin') return null;
  // The booking page has a price bar along the bottom on small screens.
  const raised = pathname.startsWith('/booking/') ? 'bottom-24 lg:bottom-5' : 'bottom-5';
  return (
    <a href={whatsappLink(number, context ? `${t('wa.trip')}\n${context}` : t('wa.general'))} target="_blank" rel="noreferrer"
      aria-label={t('wa.button')}
      className={`no-print fixed right-4 z-30 flex h-14 items-center gap-2 rounded-full bg-[#0B7A3E] px-4 font-semibold text-white shadow-lift transition-colors hover:bg-[#096433] sm:right-5 ${raised}`}>
      <MessageCircle className="h-6 w-6" aria-hidden />
      <span className="hidden text-sm lg:inline">{t('wa.button')}</span>
    </a>
  );
}

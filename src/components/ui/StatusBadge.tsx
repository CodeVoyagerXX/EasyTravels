import { useT } from '../../i18n';
import type { BookingStatus } from '../../types';

const styles: Record<BookingStatus, string> = {
  pending: 'bg-amber-100 text-amber-900',
  confirmed: 'bg-brand-100 text-brand-800',
  completed: 'bg-slate-200 text-slate-800',
  cancelled: 'bg-red-100 text-red-800',
};

export default function StatusBadge({ status }: { status: BookingStatus }) {
  const { t } = useT();
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}>
      {t(`status.${status}`)}
    </span>
  );
}

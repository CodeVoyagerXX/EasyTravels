import { useState } from 'react';
import BookingsQueue from '../components/admin/BookingsQueue';
import FleetManager from '../components/admin/FleetManager';
import SettingsForm from '../components/admin/SettingsForm';
import { useMoney, useT } from '../i18n';
import { api } from '../lib/api';
import { formatDateTime } from '../lib/dates';
import { useLoad } from '../lib/useLoad';
import { useAuthStore } from '../store/authStore';
import { useCatalog } from '../store/catalogStore';

const TABS = ['bookings', 'fleet', 'inquiries', 'settings'] as const;
const loadAll = () => Promise.all([api.listAllBookings(), api.listInquiries()]);

export default function AdminPage() {
  const { t } = useT();
  const { user, ready, openModal } = useAuthStore();
  if (!ready) return <div className="shell py-14"><div className="skeleton h-64" /></div>;
  if (user?.role !== 'admin') {
    return (
      <div className="shell py-24 text-center">
        <h1 className="text-3xl font-bold">{t('admin.denied')}</h1>
        <p className="mt-3">{t('admin.deniedSub')}</p>
        <button type="button" className="btn-primary mt-6" onClick={() => openModal()}>{t('nav.signIn')}</button>
      </div>
    );
  }
  return <Dashboard />;
}

function Dashboard() {
  const { t, lang } = useT();
  const money = useMoney();
  const [tab, setTab] = useState<(typeof TABS)[number]>('bookings');
  const catalogStatus = useCatalog((s) => s.status);
  const { data, failed, reload } = useLoad(loadAll);
  const [bookings, inquiries] = data ?? [[], []];
  const count = (status: string) => bookings.filter((b) => b.status === status).length;
  const revenue = bookings.filter((b) => b.status === 'confirmed' || b.status === 'completed').reduce((n, b) => n + b.totalPrice, 0);
  const kpis: [string, string | number][] = [
    [t('admin.kpiTotal'), bookings.length],
    [t('admin.kpiPending'), count('pending')],
    [t('admin.kpiConfirmed'), count('confirmed')],
    [t('admin.kpiRevenue'), money(revenue, 'LKR')],
  ];

  return (
    <div className="shell py-10">
      <h1 className="text-3xl font-bold tracking-tight">{t('admin.title')}</h1>
      <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map(([label, value]) => (
          <div key={label} className="card flex flex-col justify-between p-4 sm:p-5">
            <dt className="text-sm">{label}</dt>
            <dd className="mt-2 text-xl font-bold tabular-nums text-ink sm:text-2xl">{data ? value : '–'}</dd>
          </div>
        ))}
      </dl>
      <div role="group" aria-label={t('admin.tabs')} className="no-scrollbar mt-8 flex gap-1 overflow-x-auto border-b border-slate-200">
        {TABS.map((x) => (
          <button key={x} type="button" aria-pressed={tab === x} onClick={() => setTab(x)}
            className={`min-h-12 shrink-0 border-b-2 px-4 text-sm font-semibold ${tab === x ? 'border-brand-700 text-ink' : 'border-transparent text-slate-600 hover:text-ink'}`}>
            {t(`admin.${x}`)}
          </button>
        ))}
      </div>
      <div className="mt-6">
        {failed && !data ? (
          <div className="card p-8 text-center"><p>{t('admin.loadError')}</p><button type="button" className="btn-secondary mt-4" onClick={reload}>{t('common.retry')}</button></div>
        ) : !data || catalogStatus === 'loading' ? <div className="skeleton h-64" /> : (
          <>
            {tab === 'bookings' && <BookingsQueue bookings={bookings} onChange={reload} />}
            {tab === 'fleet' && <FleetManager />}
            {tab === 'settings' && <SettingsForm />}
            {tab === 'inquiries' && (inquiries.length === 0 ? <p className="card p-8 text-center">{t('admin.noInquiries')}</p> : (
              <ul className="space-y-3">
                {inquiries.map((q) => (
                  <li key={q.id} className="card p-5 text-sm">
                    <p className="flex flex-wrap justify-between gap-2"><strong className="text-ink">{q.name}</strong><span>{formatDateTime(q.createdAt, lang)}</span></p>
                    <p className="mt-0.5 break-words">{q.email}{q.phone && `, ${q.phone}`}</p>
                    <p className="mt-3 whitespace-pre-wrap break-words text-ink">{q.message}</p>
                    <a href={`mailto:${q.email}`} className="mt-2 inline-flex min-h-11 items-center font-semibold text-brand-800 underline">{t('admin.reply')}</a>
                  </li>
                ))}
              </ul>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

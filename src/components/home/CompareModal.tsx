import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { labelFor, useMoney, useT } from '../../i18n';
import type { Vehicle } from '../../types';
import Modal from '../ui/Modal';
import SmartImage from '../ui/SmartImage';

export default function CompareModal({ vehicles, search, onClose }: { vehicles: Vehicle[]; search: string; onClose: () => void }) {
  const { t } = useT();
  const money = useMoney();
  const rows: [string, (v: Vehicle) => ReactNode][] = [
    [t('spec.perDay'), (v) => <strong className="text-ink">{money(v.baseRatePerDay)}</strong>],
    [t('spec.perKm'), (v) => money(v.ratePerKm)],
    [t('spec.driver'), (v) => money(v.driverAllowancePerDay)],
    [t('spec.passengers'), (v) => v.passengers],
    [t('spec.bags'), (v) => v.luggageBags],
    [t('spec.transmission'), (v) => t(`trans.${v.transmission}`)],
    [t('spec.year'), (v) => v.year ?? '-'],
    [t('spec.features'), (v) => v.features.map((f) => labelFor(t, 'feat', f)).join(', ')],
  ];
  return (
    <Modal title={t('fleet.compareTitle')} onClose={onClose} className="max-w-4xl">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[34rem] table-fixed text-left text-sm">
          <thead>
            <tr className="align-top">
              <td className="w-28 sm:w-36" />
              {vehicles.map((v) => (
                <th key={v.id} scope="col" className="p-2">
                  <SmartImage src={v.images[0]} alt="" width={240} className="aspect-[4/3] w-full rounded-xl object-cover" />
                  <span className="mt-2 block font-bold text-ink">{v.name}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, cell]) => (
              <tr key={label} className="border-t border-slate-200 align-top">
                <th scope="row" className="py-3 pr-2 font-medium text-slate-600">{label}</th>
                {vehicles.map((v) => <td key={v.id} className="p-3 tabular-nums">{cell(v)}</td>)}
              </tr>
            ))}
            <tr>
              <td />
              {vehicles.map((v) => (
                <td key={v.id} className="p-2">
                  <Link to={`/booking/${v.slug}${search}`} className="btn-primary w-full !px-2">{t('fleet.book')}</Link>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </Modal>
  );
}

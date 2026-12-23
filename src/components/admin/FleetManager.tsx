import { useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { errorText, labelFor, useMoney, useT } from '../../i18n';
import { api } from '../../lib/api';
import { newId } from '../../lib/api/demo';
import { hasErrors, requiredError } from '../../lib/validate';
import { useCatalog } from '../../store/catalogStore';
import type { Vehicle, VehicleCategory } from '../../types';
import { SelectField, TextArea, TextField } from '../ui/Field';
import Modal from '../ui/Modal';
import SmartImage from '../ui/SmartImage';

const FEATURES = ['ac', 'bluetooth', 'reverse_camera', 'tv', 'wifi', 'usb', 'reclining', 'curtains', 'cooler', 'mic', 'captain_seats'];
const BADGES = ['most_popular', 'best_value', 'luxury', 'large_groups'];
const CATEGORIES: VehicleCategory[] = ['local', 'foreign', 'airport', 'vip'];

const blankVehicle = (sortOrder: number): Vehicle => ({
  id: newId(), slug: '', name: '', description: '', descriptionSi: '', category: 'local', passengers: 8, luggageBags: 5,
  features: ['ac'], images: [], badge: null, transmission: 'manual', year: null, baseRatePerDay: 18000, ratePerKm: 130,
  driverAllowancePerDay: 3000, fuelEfficiencyKmPerL: 9, fuelPricePerL: null, isAvailable: true, sortOrder,
});

export default function FleetManager() {
  const { t } = useT();
  const money = useMoney();
  const { vehicles, load } = useCatalog();
  const [editing, setEditing] = useState<Vehicle | null>(null);

  const save = async (v: Vehicle) => {
    try {
      await api.saveVehicle(v);
      await load();
      toast.success(t('admin.saved'));
      return true;
    } catch (e) {
      toast.error(errorText(t, e));
      return false;
    }
  };

  return (
    <div>
      <button type="button" className="btn-primary" onClick={() => setEditing(blankVehicle(vehicles.length + 1))}><Plus className="h-4 w-4" aria-hidden /> {t('admin.addVehicle')}</button>
      <ul className="mt-5 space-y-3">
        {vehicles.map((v) => (
          <li key={v.id} className="card flex flex-wrap items-center gap-4 p-4">
            <SmartImage src={v.images[0]} alt="" width={96} className="h-16 w-24 rounded-lg object-cover" />
            <div className="min-w-48 flex-1">
              <p className="font-bold text-ink">{v.name}</p>
              <p className="text-sm tabular-nums">{money(v.baseRatePerDay, 'LKR')} {t('common.perDay')}, {money(v.ratePerKm, 'LKR')} {t('common.perKm')}</p>
            </div>
            <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium">
              <input type="checkbox" className="h-5 w-5 accent-brand-700" checked={v.isAvailable} onChange={() => save({ ...v, isAvailable: !v.isAvailable })} />
              {t('vf.available')}
            </label>
            <button type="button" className="btn-secondary !px-4" aria-label={t('admin.editVehicle', { name: v.name })} onClick={() => setEditing(v)}><Pencil className="h-4 w-4" aria-hidden /> {t('admin.edit')}</button>
          </li>
        ))}
      </ul>
      {editing && <VehicleForm key={editing.id} vehicle={editing} onClose={() => setEditing(null)} onSave={async (v) => { if (await save(v)) setEditing(null); }} />}
    </div>
  );
}

type NumberKey = 'passengers' | 'luggageBags' | 'baseRatePerDay' | 'ratePerKm' | 'driverAllowancePerDay' | 'fuelEfficiencyKmPerL' | 'sortOrder';
const NUMBERS: [NumberKey, Parameters<ReturnType<typeof useT>['t']>[0], number][] = [
  ['baseRatePerDay', 'vf.baseRate', 0],
  ['ratePerKm', 'vf.kmRate', 0],
  ['driverAllowancePerDay', 'vf.allowance', 0],
  ['fuelEfficiencyKmPerL', 'vf.efficiency', 1],
  ['passengers', 'spec.passengers', 1],
  ['luggageBags', 'spec.bags', 0],
  ['sortOrder', 'vf.order', 0],
];

function VehicleForm({ vehicle, onSave, onClose }: { vehicle: Vehicle; onSave: (v: Vehicle) => Promise<void>; onClose: () => void }) {
  const { t } = useT();
  const [v, setV] = useState(vehicle);
  const [numbers, setNumbers] = useState(() => Object.fromEntries(NUMBERS.map(([k]) => [k, String(vehicle[k])])) as Record<NumberKey, string>);
  const [year, setYear] = useState(vehicle.year?.toString() ?? '');
  const [fuel, setFuel] = useState(vehicle.fuelPricePerL?.toString() ?? '');
  const [images, setImages] = useState(vehicle.images.join('\n'));
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const links = images.split('\n').map((s) => s.trim()).filter(Boolean);
  const set = (patch: Partial<Vehicle>) => setV({ ...v, ...patch });

  const wholeOnly: NumberKey[] = ['passengers', 'luggageBags', 'sortOrder'];
  const numberError = (raw: string, min: number, whole = false) =>
    raw.trim() !== '' && Number(raw) >= min && (!whole || Number.isInteger(Number(raw))) ? null : t('vf.number', { n: min });
  const errors: Record<string, string | null> = {
    name: requiredError(t, v.name),
    slug: /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v.slug) ? null : t('vf.slugHint'),
    images: links.every((l) => l.startsWith('https://')) ? null : t('vf.url'),
    year: year ? numberError(year, 1980, true) : null,
    fuel: fuel ? numberError(fuel, 1) : null,
    ...Object.fromEntries(NUMBERS.map(([k, , min]) => [k, numberError(numbers[k], min, wholeOnly.includes(k))])),
  };
  const show = tried ? errors : {};

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (hasErrors(errors)) return;
    setBusy(true);
    await onSave({
      ...v,
      ...(Object.fromEntries(NUMBERS.map(([k]) => [k, Number(numbers[k])])) as Record<NumberKey, number>),
      name: v.name.trim(), images: links, year: year ? Number(year) : null, fuelPricePerL: fuel ? Number(fuel) : null,
    });
    setBusy(false);
  };

  return (
    <Modal title={vehicle.name ? t('admin.editVehicle', { name: vehicle.name }) : t('admin.addVehicle')} onClose={onClose} className="max-w-3xl">
      <form noValidate onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label={t('vf.name')} value={v.name} error={show.name} onChange={(e) => set({ name: e.target.value })} />
          <TextField label={t('vf.slug')} value={v.slug} error={show.slug} hint={t('vf.slugHint')} onChange={(e) => set({ slug: e.target.value })} />
          <TextArea label={t('vf.desc')} rows={3} value={v.description} onChange={(e) => set({ description: e.target.value })} />
          <TextArea label={t('vf.descSi')} rows={3} value={v.descriptionSi} onChange={(e) => set({ descriptionSi: e.target.value })} />
          <SelectField label={t('vf.category')} value={v.category} onChange={(e) => set({ category: e.target.value as VehicleCategory })}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{t(`cat.${c}`)}</option>)}
          </SelectField>
          <SelectField label={t('vf.badge')} value={v.badge ?? ''} onChange={(e) => set({ badge: e.target.value || null })}>
            <option value="">{t('vf.none')}</option>
            {BADGES.map((b) => <option key={b} value={b}>{labelFor(t, 'badge', b)}</option>)}
          </SelectField>
          {NUMBERS.map(([key, label]) => (
            <TextField key={key} label={t(label)} type="number" inputMode="decimal" value={numbers[key]} error={show[key]} onChange={(e) => setNumbers({ ...numbers, [key]: e.target.value })} />
          ))}
          <TextField label={t('vf.fuelPrice')} type="number" inputMode="decimal" optional hint={t('vf.fuelHint')} value={fuel} error={show.fuel} onChange={(e) => setFuel(e.target.value)} />
          <SelectField label={t('spec.transmission')} value={v.transmission} onChange={(e) => set({ transmission: e.target.value as Vehicle['transmission'] })}>
            <option value="manual">{t('trans.manual')}</option><option value="automatic">{t('trans.automatic')}</option>
          </SelectField>
          <TextField label={t('spec.year')} type="number" optional value={year} error={show.year} onChange={(e) => setYear(e.target.value)} />
        </div>
        <TextArea label={t('vf.images')} rows={3} value={images} error={show.images} onChange={(e) => setImages(e.target.value)} />
        <fieldset>
          <legend className="label">{t('vf.features')}</legend>
          <div className="flex flex-wrap gap-x-5">
            {[...new Set([...FEATURES, ...v.features])].map((f) => (
              <label key={f} className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
                <input type="checkbox" className="h-5 w-5 accent-brand-700" checked={v.features.includes(f)}
                  onChange={() => set({ features: v.features.includes(f) ? v.features.filter((x) => x !== f) : [...v.features, f] })} />
                {labelFor(t, 'feat', f)}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>{t('common.cancel')}</button>
          <button type="submit" className="btn-primary" disabled={busy}>{t('common.save')}</button>
        </div>
      </form>
    </Modal>
  );
}

import { useState } from 'react';
import toast from 'react-hot-toast';
import { errorText, useT } from '../../i18n';
import { api } from '../../lib/api';
import { ADDON_KEYS } from '../../lib/pricing';
import { emailError, hasErrors, isPhone } from '../../lib/validate';
import { useCatalog } from '../../store/catalogStore';
import type { AddonKey, AppSettings } from '../../types';
import { TextField } from '../ui/Field';

const FX = ['USD', 'EUR', 'GBP'] as const;

const toForm = (s: AppSettings) => ({
  whatsappNumber: s.whatsappNumber, contactPhone: s.contactPhone, contactEmail: s.contactEmail, contactAddress: s.contactAddress,
  fuel: String(s.fuelPricePerL), included: String(s.includedKmPerDay), min: String(s.minBillableKm),
  ...(Object.fromEntries(FX.map((c) => [c, String(s.exchangeRates[c])])) as Record<(typeof FX)[number], string>),
  ...(Object.fromEntries(ADDON_KEYS.map((k) => [k, String(s.addonPrices[k])])) as Record<AddonKey, string>),
});
type Form = ReturnType<typeof toForm>;

export default function SettingsForm() {
  const { t } = useT();
  const { settings, load } = useCatalog();
  const [form, setForm] = useState<Form>(() => toForm(settings));
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);

  const atLeast = (key: keyof Form, min: number, whole = false) =>
    form[key].trim() !== '' && Number(form[key]) >= min && (!whole || Number.isInteger(Number(form[key]))) ? null : t('vf.number', { n: min });
  const errors: Partial<Record<keyof Form, string | null>> = {
    whatsappNumber: form.whatsappNumber.trim() && !isPhone(form.whatsappNumber) ? t('error.phone') : null,
    contactPhone: form.contactPhone.trim() && !isPhone(form.contactPhone) ? t('error.phone') : null,
    contactEmail: form.contactEmail.trim() ? emailError(t, form.contactEmail) : null,
    fuel: atLeast('fuel', 1), included: atLeast('included', 0, true), min: atLeast('min', 0, true),
    ...Object.fromEntries(FX.map((c) => [c, atLeast(c, 1)])),
    ...Object.fromEntries(ADDON_KEYS.map((k) => [k, atLeast(k, 0)])),
  };
  const bind = (key: keyof Form) => ({
    value: form[key],
    error: tried ? errors[key] : null,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value }),
  });
  const num = { type: 'number', inputMode: 'decimal' } as const;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (hasErrors(errors)) return;
    setBusy(true);
    try {
      await api.saveSettings({
        whatsappNumber: form.whatsappNumber.replace(/\D/g, ''),
        contactPhone: form.contactPhone.trim(), contactEmail: form.contactEmail.trim(), contactAddress: form.contactAddress.trim(),
        fuelPricePerL: Number(form.fuel), includedKmPerDay: Number(form.included), minBillableKm: Number(form.min),
        exchangeRates: { USD: Number(form.USD), EUR: Number(form.EUR), GBP: Number(form.GBP) },
        addonPrices: Object.fromEntries(ADDON_KEYS.map((k) => [k, Number(form[k])])) as Record<AddonKey, number>,
      });
      await load();
      toast.success(t('admin.saved'));
    } catch (err) {
      toast.error(errorText(t, err));
    } finally {
      setBusy(false);
    }
  };

  const heading = 'mb-4 text-lg font-bold';
  return (
    <form noValidate onSubmit={submit} className="card max-w-3xl space-y-8 p-5 sm:p-7">
      <section>
        <h2 className={heading}>{t('set.contact')}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label={t('set.whatsapp')} type="tel" hint={t('set.whatsappHint')} {...bind('whatsappNumber')} />
          <TextField label={t('set.phone')} type="tel" {...bind('contactPhone')} />
          <TextField label={t('field.email')} type="email" {...bind('contactEmail')} />
          <TextField label={t('contact.address')} {...bind('contactAddress')} />
        </div>
      </section>
      <section>
        <h2 className={heading}>{t('set.pricing')}</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField label={t('set.fuel')} {...num} {...bind('fuel')} />
          <TextField label={t('set.included')} {...num} {...bind('included')} />
          <TextField label={t('set.min')} {...num} {...bind('min')} />
        </div>
      </section>
      <section>
        <h2 className={heading}>{t('set.rates')}</h2>
        <div className="grid gap-4 sm:grid-cols-3">{FX.map((c) => <TextField key={c} label={c} {...num} {...bind(c)} />)}</div>
      </section>
      <section>
        <h2 className={heading}>{t('set.addons')}</h2>
        <div className="grid items-end gap-4 sm:grid-cols-2">{ADDON_KEYS.map((k) => <TextField key={k} label={t(`addon.${k}`)} {...num} {...bind(k)} />)}</div>
      </section>
      <button type="submit" className="btn-primary" disabled={busy}>{t('common.save')}</button>
    </form>
  );
}

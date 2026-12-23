import { useId } from 'react';
import { Minus, Plus } from 'lucide-react';
import { useT } from '../../i18n';

export default function Stepper({ value, max, onChange, error }:
  { value: number; max: number; onChange: (n: number) => void; error?: string | null }) {
  const { t } = useT();
  const id = useId();
  const button = 'grid h-11 w-11 place-items-center rounded-lg text-ink hover:bg-slate-100 disabled:text-slate-300 disabled:hover:bg-transparent';
  return (
    <div>
      <span id={id} className="label">{t('field.passengers')}</span>
      <div role="group" aria-labelledby={id}
        className={`flex min-h-12 items-center justify-between rounded-xl border bg-white ${error ? 'border-red-600' : 'border-slate-300'}`}>
        <button type="button" className={button} aria-label={t('field.fewer')} disabled={value <= 1} onClick={() => onChange(value - 1)}>
          <Minus className="h-4 w-4" />
        </button>
        <output className="min-w-8 text-center font-semibold tabular-nums text-ink">{value}</output>
        <button type="button" className={button} aria-label={t('field.more')} disabled={value >= max} onClick={() => onChange(value + 1)}>
          <Plus className="h-4 w-4" />
        </button>
      </div>
      {error && <p className="mt-1.5 text-sm text-red-700">{error}</p>}
    </div>
  );
}

import { useMoney, useT, type T } from '../../i18n';
import type { AddonKey, PriceBreakdown, PriceLine } from '../../types';

const lineLabel = (t: T, l: PriceLine) => {
  if (l.key.startsWith('addon_')) {
    const name = t(`addon.${l.key.slice(6) as AddonKey}`);
    return l.qty > 1 ? `${name} × ${l.qty}` : name;
  }
  return t(`line.${l.key as Exclude<PriceLine['key'], `addon_${AddonKey}`>}`, { n: l.qty });
};

export default function PriceLines({ breakdown }: { breakdown: PriceBreakdown }) {
  const { t } = useT();
  const money = useMoney();
  return (
    <dl className="space-y-2 text-sm">
      {breakdown.lines.map((l) => (
        <div key={l.key} className="flex justify-between gap-4">
          <dt>{lineLabel(t, l)}</dt>
          <dd className="shrink-0 tabular-nums text-ink">{money(l.amount)}</dd>
        </div>
      ))}
      <div className="flex items-baseline justify-between gap-4 border-t border-slate-200 pt-3 text-base font-bold text-ink">
        <dt>{t('sum.total')}</dt>
        <dd className="text-xl tabular-nums">{money(breakdown.total)}</dd>
      </div>
    </dl>
  );
}

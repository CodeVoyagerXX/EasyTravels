import { useT } from '../../i18n';
import { CURRENCIES } from '../../lib/money';
import { usePrefs } from '../../store/prefsStore';
import type { Currency, Lang } from '../../types';

export function CurrencySelect() {
  const { t } = useT();
  const { currency, setCurrency } = usePrefs();
  return (
    <select aria-label={t('nav.currency')} value={currency} onChange={(e) => setCurrency(e.target.value as Currency)}
      className="h-10 cursor-pointer rounded-lg border border-slate-300 bg-white px-2 text-sm font-semibold text-ink hover:border-slate-400">
      {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
    </select>
  );
}

const languages: { id: Lang; label: string; name: string }[] = [
  { id: 'en', label: 'EN', name: 'English' },
  { id: 'si', label: 'සිං', name: 'සිංහල' },
];

export function LanguageToggle() {
  const { t } = useT();
  const { lang, setLang } = usePrefs();
  return (
    <div role="group" aria-label={t('nav.language')} className="flex h-10 rounded-lg border border-slate-300 bg-white p-0.5">
      {languages.map((l) => (
        <button key={l.id} type="button" lang={l.id} aria-label={l.name} aria-pressed={lang === l.id} onClick={() => setLang(l.id)}
          className={`min-w-10 rounded-md px-2 text-sm font-semibold transition-colors ${lang === l.id ? 'bg-ink text-white' : 'text-slate-700 hover:bg-slate-100'}`}>
          {l.label}
        </button>
      ))}
    </div>
  );
}

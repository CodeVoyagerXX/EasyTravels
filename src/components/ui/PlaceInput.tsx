import { useEffect, useId, useRef, useState } from 'react';
import { Loader2, MapPin, Plane, X } from 'lucide-react';
import { isAirport, placeLabel, presetPlaces, quickPicks, toPlace } from '../../data/places';
import { useT } from '../../i18n';
import { searchPlaces } from '../../lib/geo';
import type { Place } from '../../types';

interface Props {
  label: string;
  value: Place | null;
  onChange: (place: Place | null) => void;
  error?: string | null;
}

const MIN_CHARS = 3;
const DEBOUNCE_MS = 600;

/** Combobox: known places match instantly; the map is searched only when few of them match. */
export default function PlaceInput({ label, value, onChange, error }: Props) {
  const { t, lang } = useT();
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState<string | null>(null);
  const [active, setActive] = useState(-1);
  const [remote, setRemote] = useState<{ q: string; places: Place[]; failed: boolean } | null>(null);
  const [attempt, setAttempt] = useState(0);

  const text = query ?? (value ? placeLabel(value, lang) : '');
  const q = (query ?? '').trim();
  const local = q
    ? presetPlaces.filter((p) => `${p.en} ${p.si}`.toLowerCase().includes(q.toLowerCase())).map(toPlace)
    : quickPicks.map(toPlace);
  const needsMap = open && q.length >= MIN_CHARS && local.length < 2;
  const searching = needsMap && remote?.q !== q;
  const options = needsMap && remote?.q === q ? [...local, ...remote.places] : local;

  useEffect(() => {
    if (!needsMap) return;
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const places = await searchPlaces(q, lang, ctrl.signal);
        if (!ctrl.signal.aborted) setRemote({ q, places, failed: false });
      } catch {
        if (!ctrl.signal.aborted) setRemote({ q, places: [], failed: true });
      }
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [needsMap, q, lang, attempt]);

  const close = () => {
    setOpen(false);
    setQuery(null);
    setActive(-1);
  };

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) close();
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  const pick = (place: Place) => {
    onChange(place);
    close();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && open) {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setOpen(true);
      if (options.length) {
        setActive((i) => (e.key === 'ArrowDown' ? (i + 1) % options.length : (i <= 0 ? options.length : i) - 1));
      }
    } else if (e.key === 'Enter' && open) {
      e.preventDefault();
      const choice = options[active] ?? (q ? options[0] : undefined);
      if (choice) pick(choice);
    } else if (e.key === 'Tab') {
      close();
    }
  };

  return (
    <div ref={root} className="relative">
      <label htmlFor={id} className="label">{label}</label>
      <div className="relative">
        <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-700" aria-hidden />
        <input
          id={id} type="text" role="combobox" autoComplete="off" className="field !pl-10 !pr-11"
          aria-expanded={open} aria-controls={`${id}-list`} aria-autocomplete="list" aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          aria-activedescendant={open && active >= 0 ? `${id}-${active}` : undefined}
          placeholder={t('place.placeholder')} value={text}
          onFocus={(e) => {
            setOpen(true);
            e.target.select();
          }}
          onClick={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(-1);
            if (value) onChange(null);
          }}
          onKeyDown={onKeyDown}
        />
        {searching ? (
          <Loader2 className="absolute right-3.5 top-1/2 -mt-2 h-4 w-4 animate-spin text-slate-500" aria-hidden />
        ) : text ? (
          <button type="button" aria-label={t('place.clear')} onClick={() => { onChange(null); setQuery(null); }}
            className="absolute right-0.5 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-lg text-slate-500 hover:text-ink">
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm text-red-700">{error}</p>}

      {open && (
        <div className="absolute inset-x-0 top-full z-30 mt-1 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lift sm:min-w-72">
          {!q && <p className="px-4 pb-1 pt-3 text-xs font-semibold text-slate-500">{t('place.popular')}</p>}
          <ul id={`${id}-list`} role="listbox" aria-label={label} className="max-h-64 overflow-y-auto py-1">
            {options.map((p, i) => (
              <li key={`${p.lat},${p.lng},${p.label}`} id={`${id}-${i}`} role="option" aria-selected={i === active}
                className={`flex min-h-11 cursor-pointer items-center gap-3 px-4 py-2 text-sm text-ink ${i === active ? 'bg-brand-50' : 'hover:bg-slate-50'}`}
                onPointerMove={() => setActive(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(p)}>
                {isAirport(p)
                  ? <Plane className="h-4 w-4 shrink-0 text-slate-500" aria-hidden />
                  : <MapPin className="h-4 w-4 shrink-0 text-slate-500" aria-hidden />}
                <span className="line-clamp-2">{placeLabel(p, lang)}</span>
              </li>
            ))}
          </ul>
          <div role="status">
            {searching && <p className="px-4 pb-3 text-sm text-slate-600">{t('place.searching')}</p>}
            {!searching && needsMap && remote?.failed && (
              <div className="px-4 pb-3 text-sm text-red-700">
                {t('place.error')}{' '}
                <button type="button" className="font-semibold underline" onMouseDown={(e) => e.preventDefault()}
                  onClick={() => { setRemote(null); setAttempt((n) => n + 1); }}>
                  {t('common.retry')}
                </button>
              </div>
            )}
            {!searching && !remote?.failed && q.length >= MIN_CHARS && options.length === 0 && (
              <p className="px-4 pb-3 text-sm text-slate-600">{t('place.none')}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

import type { ReactNode } from 'react';

interface Props {
  type: 'radio' | 'checkbox';
  name?: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  description?: string;
  aside?: ReactNode;
}

export default function ChoiceCard({ type, name, checked, onChange, title, description, aside }: Props) {
  return (
    <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-600 ${checked ? 'border-brand-700 bg-brand-50' : 'border-slate-300 bg-white hover:border-slate-400'}`}>
      <input type={type} name={name} checked={checked} onChange={onChange} className="mt-0.5 h-5 w-5 shrink-0 accent-brand-700 focus-visible:ring-0" />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-ink">{title}</span>
        {description && <span className="mt-0.5 block text-sm">{description}</span>}
      </span>
      {aside && <span className="shrink-0 text-right text-sm">{aside}</span>}
    </label>
  );
}

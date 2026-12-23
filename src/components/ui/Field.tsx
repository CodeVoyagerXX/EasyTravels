import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { useT } from '../../i18n';

interface Shared {
  label: string;
  error?: string | null;
  hint?: string;
  optional?: boolean;
}

interface ControlProps {
  id: string;
  className: string;
  'aria-invalid': boolean;
  'aria-describedby': string | undefined;
}

function Wrap({ label, error, hint, optional, render }: Shared & { render: (p: ControlProps) => ReactNode }) {
  const id = useId();
  const { t } = useT();
  const note = error || hint;
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
        {optional && <span className="font-normal text-slate-500"> ({t('common.optional')})</span>}
      </label>
      {render({ id, className: 'field', 'aria-invalid': !!error, 'aria-describedby': note ? `${id}-note` : undefined })}
      {note && (
        <p id={`${id}-note`} className={`mt-1.5 text-sm ${error ? 'text-red-700' : 'text-slate-500'}`}>{note}</p>
      )}
    </div>
  );
}

export const TextField = ({ label, error, hint, optional, trailing, ...input }:
  Shared & { trailing?: ReactNode } & InputHTMLAttributes<HTMLInputElement>) => (
  <Wrap label={label} error={error} hint={hint} optional={optional} render={(p) => (
    <div className="relative">
      <input {...input} {...p} className={`${p.className} ${trailing ? 'pr-12' : ''}`} />
      {trailing && <div className="absolute inset-y-0 right-0.5 flex items-center">{trailing}</div>}
    </div>
  )} />
);

export const TextArea = ({ label, error, hint, optional, ...input }: Shared & TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <Wrap label={label} error={error} hint={hint} optional={optional} render={(p) => <textarea rows={4} {...input} {...p} />} />
);

export const SelectField = ({ label, error, hint, optional, children, ...input }:
  Shared & SelectHTMLAttributes<HTMLSelectElement>) => (
  <Wrap label={label} error={error} hint={hint} optional={optional}
    render={(p) => <select {...input} {...p}>{children}</select>} />
);

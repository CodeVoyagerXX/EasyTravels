import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import Modal from './Modal';

export default function ConfirmDialog({ title, body, confirmLabel, cancelLabel, onConfirm, onClose }: {
  title: string; body: string; confirmLabel: string; cancelLabel: string; onConfirm: () => Promise<void>; onClose: () => void;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <Modal title={title} onClose={onClose}>
      <p className="leading-relaxed">{body}</p>
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" className="btn-secondary" onClick={onClose}>{cancelLabel}</button>
        <button type="button" className="btn-danger" disabled={busy}
          onClick={async () => {
            setBusy(true);
            await onConfirm();
            setBusy(false);
          }}>
          {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

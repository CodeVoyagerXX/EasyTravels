import { useState } from 'react';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { errorText, useT } from '../../i18n';
import { api } from '../../lib/api';
import { DEMO_ACCOUNTS } from '../../lib/api/demo';
import { isSupabaseConfigured } from '../../lib/supabase';
import { emailError, hasErrors, passwordError, phoneError, requiredError } from '../../lib/validate';
import { useAuthStore, type AuthMode } from '../../store/authStore';
import { TextField } from '../ui/Field';
import Modal from '../ui/Modal';

const titles = {
  signin: 'auth.signInTitle', signup: 'auth.signUpTitle', forgot: 'auth.forgotTitle', update: 'auth.updateTitle',
} as const;
const actions = {
  signin: 'auth.tabSignIn', signup: 'auth.tabSignUp', forgot: 'auth.sendReset', update: 'auth.updateButton',
} as const;

export default function AuthModal() {
  const mode = useAuthStore((s) => s.modal);
  return mode ? <AuthDialog mode={mode} /> : null;
}

function AuthDialog({ mode }: { mode: AuthMode }) {
  const { t } = useT();
  const { openModal, closeModal } = useAuthStore();
  const [form, setForm] = useState({ fullName: '', phone: '', email: '', password: '' });
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);
  const [failure, setFailure] = useState<unknown>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const errors = {
    fullName: mode === 'signup' ? requiredError(t, form.fullName) : null,
    phone: mode === 'signup' && form.phone.trim() ? phoneError(t, form.phone) : null,
    email: mode === 'update' ? null : emailError(t, form.email),
    password: mode === 'forgot' ? null : mode === 'signin' ? requiredError(t, form.password) : passwordError(t, form.password),
  };
  const show: Partial<typeof errors> = tried ? errors : {};
  const bind = (key: keyof typeof form) => ({
    value: form[key],
    error: show[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value }),
  });

  const switchTo = (next: AuthMode) => {
    setTried(false);
    setFailure(null);
    setNotice(null);
    openModal(next);
  };

  /** Runs an auth call. The dialog closes only when it succeeds. */
  const run = async (action: () => Promise<string | null>) => {
    setBusy(true);
    setFailure(null);
    try {
      const doneMessage = await action();
      if (doneMessage) {
        toast.success(doneMessage);
        closeModal();
      }
    } catch (e) {
      setFailure(e);
    } finally {
      setBusy(false);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (busy || hasErrors(errors)) return;
    const email = form.email.trim();
    void run(async () => {
      if (mode === 'signin') {
        await api.signIn(email, form.password);
        return t('auth.welcome');
      }
      if (mode === 'signup') {
        const { needsConfirmation } = await api.signUp({
          email, password: form.password, fullName: form.fullName.trim(), phone: form.phone.trim(),
        });
        if (!needsConfirmation) return t('auth.welcome');
        setNotice(t('auth.checkEmail', { email }));
        return null;
      }
      if (mode === 'forgot') {
        await api.requestPasswordReset(email);
        setNotice(t('auth.resetSent', { email }));
        return null;
      }
      await api.updatePassword(form.password);
      return t('auth.updated');
    });
  };

  return (
    <Modal title={t(titles[mode])} onClose={closeModal}>
      {(mode === 'signin' || mode === 'signup') && !notice && (
        <div role="group" aria-label={t('nav.account')} className="mb-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
          {(['signin', 'signup'] as const).map((m) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => switchTo(m)}
              className={`min-h-10 rounded-lg px-2 text-sm font-semibold ${mode === m ? 'bg-white text-ink shadow-card' : 'text-slate-600 hover:text-ink'}`}>
              {t(m === 'signin' ? 'auth.tabSignIn' : 'auth.tabSignUp')}
            </button>
          ))}
        </div>
      )}

      {notice ? (
        <div role="status">
          <p className="leading-relaxed">{notice}</p>
          <button type="button" className="btn-secondary mt-5 w-full" onClick={() => switchTo('signin')}>{t('auth.backToSignIn')}</button>
        </div>
      ) : (
        <form noValidate onSubmit={submit} className="space-y-4">
          {mode === 'signup' && (
            <>
              <TextField label={t('field.name')} autoComplete="name" maxLength={120} {...bind('fullName')} />
              <TextField label={t('field.phone')} type="tel" autoComplete="tel" maxLength={40} optional {...bind('phone')} />
            </>
          )}
          {mode !== 'update' && <TextField label={t('field.email')} type="email" autoComplete="email" {...bind('email')} />}
          {mode !== 'forgot' && (
            <TextField label={t(mode === 'update' ? 'field.newPassword' : 'field.password')} type={visible ? 'text' : 'password'}
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              hint={mode === 'signin' ? undefined : t('error.password')} {...bind('password')}
              trailing={
                <button type="button" aria-label={t(visible ? 'field.hidePassword' : 'field.showPassword')} onClick={() => setVisible(!visible)}
                  className="grid h-11 w-11 place-items-center rounded-lg text-slate-600 hover:text-ink">
                  {visible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              } />
          )}
          {failure !== null && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{errorText(t, failure)}</p>}
          <button type="submit" disabled={busy} className="btn-primary min-h-12 w-full">
            {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} {t(actions[mode])}
          </button>
          {mode === 'signin' && <button type="button" className="min-h-11 w-full text-sm font-semibold text-brand-800 hover:underline" onClick={() => switchTo('forgot')}>{t('auth.forgot')}</button>}
          {mode === 'forgot' && <button type="button" className="min-h-11 w-full text-sm font-semibold text-brand-800 hover:underline" onClick={() => switchTo('signin')}>{t('auth.backToSignIn')}</button>}
        </form>
      )}

      {!isSupabaseConfigured && (
        <div className="mt-4 border-t border-slate-200 pt-4">
          <p className="text-sm">{t('auth.demoNote')}</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((a) => (
              <button key={a.id} type="button" disabled={busy} className="btn-secondary !px-2"
                onClick={() => run(async () => { await api.signIn(a.email, ''); return t('auth.welcome'); })}>
                {t(a.role === 'admin' ? 'auth.demoAdmin' : 'auth.demoCustomer')}
              </button>
            ))}
          </div>
        </div>
      )}
    </Modal>
  );
}

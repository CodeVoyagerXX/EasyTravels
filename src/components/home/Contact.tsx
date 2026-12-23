import { useState } from 'react';
import { Clock, Loader2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import { localizeAddress } from '../../data/settings';
import { errorText, useT } from '../../i18n';
import { api } from '../../lib/api';
import { emailError, hasErrors, phoneError, requiredError } from '../../lib/validate';
import { whatsappLink } from '../../lib/whatsapp';
import { useCatalog } from '../../store/catalogStore';
import { TextArea, TextField } from '../ui/Field';

const blank = { name: '', email: '', phone: '', message: '' };

export default function Contact() {
  const { t, lang } = useT();
  const s = useCatalog((c) => c.settings);
  const [form, setForm] = useState(blank);
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const errors = {
    name: requiredError(t, form.name),
    email: emailError(t, form.email),
    phone: form.phone.trim() ? phoneError(t, form.phone) : null,
    message: requiredError(t, form.message),
  };
  const show: Partial<typeof errors> = submitted ? errors : {};
  const bind = (key: keyof typeof blank) => ({
    value: form[key],
    error: show[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [key]: e.target.value }),
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (hasErrors(errors)) return;
    setSending(true);
    try {
      await api.createInquiry({
        name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), message: form.message.trim(),
      });
      toast.success(t('contact.sent'));
      setForm(blank);
      setSubmitted(false);
    } catch (err) {
      toast.error(errorText(t, err));
    } finally {
      setSending(false);
    }
  };

  const row = 'flex min-h-11 items-center gap-3 text-ink';
  return (
    <section id="contact" className="py-16 sm:py-24">
      <div className="shell grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="section-title">{t('contact.title')}</h2>
          <p className="mt-3 max-w-md text-lg">{t('contact.sub')}</p>
          <a href={whatsappLink(s.whatsappNumber, t('wa.general'))} target="_blank" rel="noreferrer" className="btn mt-6 bg-[#0B7A3E] text-white hover:bg-[#096433]">
            <MessageCircle className="h-5 w-5" aria-hidden /> {t('contact.whatsapp')}
          </a>
          <ul className="mt-6">
            {s.contactPhone && <li><a className={`${row} hover:underline`} href={`tel:${s.contactPhone.replace(/[^\d+]/g, '')}`}><Phone className="h-5 w-5 text-brand-700" aria-hidden />{s.contactPhone}</a></li>}
            {s.contactEmail && <li><a className={`${row} hover:underline`} href={`mailto:${s.contactEmail}`}><Mail className="h-5 w-5 text-brand-700" aria-hidden />{s.contactEmail}</a></li>}
            <li className={row}><MapPin className="h-5 w-5 text-brand-700" aria-hidden /><span className="sr-only">{t('contact.address')}: </span>{localizeAddress(s.contactAddress, lang)}</li>
            <li className={row}><Clock className="h-5 w-5 text-brand-700" aria-hidden />{t('contact.hours')}</li>
          </ul>
        </div>
        <form noValidate onSubmit={submit} className="card space-y-4 p-5 sm:p-7">
          <TextField label={t('field.name')} autoComplete="name" maxLength={120} {...bind('name')} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label={t('field.email')} type="email" autoComplete="email" maxLength={254} {...bind('email')} />
            <TextField label={t('field.phone')} type="tel" autoComplete="tel" maxLength={40} optional {...bind('phone')} />
          </div>
          <TextArea label={t('field.message')} maxLength={2000} {...bind('message')} />
          <button type="submit" disabled={sending} className="btn-primary min-h-12 w-full">
            {sending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} {t('contact.send')}
          </button>
        </form>
      </div>
    </section>
  );
}

import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, Menu, UserRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { SECTION_LINKS } from '../../data/sections';
import { errorText, useT } from '../../i18n';
import { api } from '../../lib/api';
import { useAuthStore } from '../../store/authStore';
import Modal from '../ui/Modal';
import Brand from './Brand';
import { CurrencySelect, LanguageToggle } from './Preferences';

export default function Navigation() {
  const { t } = useT();
  const { user, ready, openModal } = useAuthStore();
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setDrawer(false);
    setMenu(false);
  }, [location]);

  useEffect(() => {
    if (!menu) return;
    const onPointer = (e: PointerEvent) => !menuRef.current?.contains(e.target as Node) && setMenu(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [menu]);

  const signOut = async () => {
    setDrawer(false);
    setMenu(false);
    try {
      await api.signOut();
      toast.success(t('auth.bye'));
      navigate('/');
    } catch (e) {
      toast.error(errorText(t, e));
    }
  };

  const accountLinks = user
    ? [
        { to: '/bookings', key: 'nav.bookings' as const },
        ...(user.role === 'admin' ? [{ to: '/admin', key: 'nav.admin' as const }] : []),
      ]
    : [];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <a href="#main" className="btn-primary absolute left-4 top-2 z-10 -translate-y-20 focus:translate-y-0">{t('nav.skip')}</a>
      <div className="shell flex h-16 items-center justify-between gap-4">
        <Brand />
        <nav className="hidden items-center lg:flex">
          {SECTION_LINKS.map((l) => (
            <Link key={l.to} to={l.to}
              className="whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-ink">
              {t(l.key)}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <div className="hidden sm:block"><CurrencySelect /></div>
          <LanguageToggle />
          <div className="hidden lg:block">
            {user ? (
              <div className="relative" ref={menuRef}>
                <button type="button" aria-expanded={menu} aria-label={t('nav.account')} onClick={() => setMenu(!menu)}
                  className="flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-ink hover:border-slate-400">
                  <UserRound className="h-4 w-4" aria-hidden />
                  <span className="max-w-28 truncate">{user.fullName.split(' ')[0] || user.email}</span>
                  <ChevronDown className="h-4 w-4" aria-hidden />
                </button>
                {menu && (
                  <div className="absolute right-0 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lift">
                    <p className="truncate px-3 py-2 text-sm text-slate-500">{user.email}</p>
                    {accountLinks.map((l) => (
                      <Link key={l.to} to={l.to} className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-ink hover:bg-slate-100">
                        {t(l.key)}
                      </Link>
                    ))}
                    <button type="button" onClick={signOut}
                      className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-sm font-medium text-ink hover:bg-slate-100">
                      <LogOut className="h-4 w-4" aria-hidden /> {t('nav.signOut')}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button type="button" disabled={!ready} onClick={() => openModal()} className="btn-primary !min-h-10 whitespace-nowrap !rounded-lg !px-4 !py-0">
                {t('nav.signIn')}
              </button>
            )}
          </div>
          <button type="button" aria-label={t('nav.openMenu')} onClick={() => setDrawer(true)}
            className="-mr-2 grid h-11 w-11 place-items-center rounded-lg text-ink hover:bg-slate-100 lg:hidden">
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </div>

      {drawer && (
        <Modal variant="drawer" title="EasyTravels" onClose={() => setDrawer(false)}>
          <nav className="-mx-3 flex flex-col">
            {[...SECTION_LINKS, ...accountLinks].map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setDrawer(false)}
                className="flex min-h-12 items-center rounded-lg px-3 font-medium text-ink hover:bg-slate-100">
                {t(l.key)}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4">
            <span className="text-sm font-medium">{t('nav.currency')}</span>
            <CurrencySelect />
          </div>
          <div className="mt-5">
            {user ? (
              <>
                <p className="mb-2 truncate text-sm text-slate-500">{user.email}</p>
                <button type="button" onClick={signOut} className="btn-secondary w-full">
                  <LogOut className="h-4 w-4" aria-hidden /> {t('nav.signOut')}
                </button>
              </>
            ) : (
              <button type="button" onClick={() => { setDrawer(false); openModal(); }} className="btn-primary w-full">
                {t('nav.signIn')}
              </button>
            )}
          </div>
        </Modal>
      )}
    </header>
  );
}

import { lazy, Suspense, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AuthModal from './components/auth/AuthModal';
import ErrorBoundary from './components/layout/ErrorBoundary';
import Footer from './components/layout/Footer';
import Navigation from './components/layout/Navigation';
import ScrollManager from './components/layout/ScrollManager';
import WhatsAppButton from './components/layout/WhatsAppButton';
import { useT } from './i18n';
import { isSupabaseConfigured } from './lib/supabase';
import HomePage from './pages/HomePage';
import LegalPage from './pages/LegalPage';
import NotFoundPage from './pages/NotFoundPage';
import { useAuthStore } from './store/authStore';
import { useCatalog } from './store/catalogStore';

const BookingPage = lazy(() => import('./pages/BookingPage'));
const MyBookingsPage = lazy(() => import('./pages/MyBookingsPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));

export default function App() {
  const { t, lang } = useT();
  const initAuth = useAuthStore((s) => s.init);
  const loadCatalog = useCatalog((s) => s.load);

  useEffect(() => initAuth(), [initAuth]);
  useEffect(() => void loadCatalog(), [loadCatalog]);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t('meta.title');
  }, [lang, t]);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ScrollManager />
        <Navigation />
        {!isSupabaseConfigured && <p className="no-print bg-amber-100 px-4 py-2 text-center text-sm text-amber-950">{t('demo.banner')}</p>}
        <main id="main" tabIndex={-1} className="min-h-[60vh] focus-visible:ring-0">
          <Suspense fallback={<div className="shell py-14"><div className="skeleton h-96" /></div>}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/booking/:id" element={<BookingPage />} />
              <Route path="/booking-form" element={<Navigate to="/#vehicles" replace />} />
              <Route path="/bookings" element={<MyBookingsPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/legal/:slug" element={<LegalPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
        <WhatsAppButton />
        <AuthModal />
        <Toaster position="top-center" toastOptions={{ duration: 4000 }} containerStyle={{ top: 76 }} />
      </BrowserRouter>
    </ErrorBoundary>
  );
}

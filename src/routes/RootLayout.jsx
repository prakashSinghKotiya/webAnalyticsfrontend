import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AppProviders } from '../context';
import { ErrorBoundary, FullScreenLoader } from '../components';

/** Scrolls to top on every navigation (respects the browser's back button). */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppNoIndexMeta() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (typeof document === 'undefined') return;
    let robotsEl = document.querySelector('meta[name="robots"]');
    if (!robotsEl) {
      robotsEl = document.createElement('meta');
      robotsEl.setAttribute('name', 'robots');
      document.head.appendChild(robotsEl);
    }
    robotsEl.setAttribute('content', 'noindex, nofollow, noarchive');
    document.querySelector('link[rel="canonical"]')?.remove();
    document.querySelectorAll('script[type="application/ld+json"]').forEach((s) => s.remove());
  }, [pathname]);
  return null;
}

/**
 * RootLayout — wraps every route:
 *  providers → error boundary → suspense → outlet
 *
 * - AppProviders: theme, toasts, socket status, auth session bootstrap.
 * - ErrorBoundary: catches provider-level crashes.
 * - Suspense: single fallback for ALL lazy-loaded route elements.
 */
export default function RootLayout() {
  return (
    <AppProviders>
      <ErrorBoundary>
        <ScrollToTop />
        <AppNoIndexMeta />
        <Suspense fallback={<FullScreenLoader label="Loading module…" />}>
          <Outlet />
        </Suspense>
      </ErrorBoundary>
    </AppProviders>
  );
}

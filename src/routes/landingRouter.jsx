import { useEffect } from 'react';
import { createBrowserRouter, Navigate, useLocation, useParams } from 'react-router-dom';
import { RouteErrorElement } from '../components/ErrorBoundary';
import PublicLayout from './PublicLayout';
import FullScreenLoader from '../components/FullScreenLoader';
import { getAppUrl } from '../utils/subdomainNav';

// Public feature pages
import LandingPage from '../pages/Access/LandingPage';
import DemoTTFBPage from '../pages/Demo/DemoTTFBPage';
import DemoLighthousePage from '../pages/Demo/DemoLighthousePage';
import DemoDnsPage from '../pages/Demo/DemoDnsPage';
import DemoRedirectsPage from '../pages/Demo/DemoRedirectsPage';
import DemoWhoisPage from '../pages/Demo/DemoWhoisPage';
import UptimeMonitorPage from '../pages/UptimeMonitor/UptimeMonitorPage';
import AboutPage from '../pages/Access/AboutPage';
import ContactPage from '../pages/Access/ContactPage';
import PrivacyPolicyPage from '../pages/Access/PrivacyPolicyPage';
import TermsPage from '../pages/Access/TermsPage';
import HostingReviewsListPage from '../pages/HostingReviews/HostingReviewsListPage';
import HostingReviewDetailPage from '../pages/HostingReviews/HostingReviewDetailPage';
import NotFound from '../pages/Errors/NotFound';

/**
 * Backward-compatible redirect from /hosting-reviews/:slug to /reviews/:slug,
 * preserving slug and query parameters.
 */
function HostingReviewSlugRedirect() {
  const { slug } = useParams();
  const location = useLocation();
  return <Navigate to={`/reviews/${slug || ''}${location.search}`} replace />;
}

/**
 * Redirects visitors who landed on an app route (e.g. /login, /dashboard)
 * while on the landing subdomain over to the MonitorMyHost app subdomain.
 */
function RedirectToApp() {
  const location = useLocation();

  useEffect(() => {
    const targetUrl = getAppUrl(`${location.pathname}${location.search}`);
    window.location.replace(targetUrl);
  }, [location]);

  return <FullScreenLoader label="Redirecting to MonitorMyHost..." />;
}

/**
 * Preserves query parameters across internal redirects.
 */
function RedirectWithSearch({ to }) {
  const location = useLocation();
  return <Navigate to={`${to}${location.search}`} replace />;
}

/**
 * Landing Domain Router (monitormyhost.com)
 * Serves only public marketing, home, and demo experiences.
 * Any request to authenticated routes is seamlessly redirected to the app subdomain.
 */
export const landingRouter = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    errorElement: <RouteErrorElement />,
    children: [
      // ── PUBLIC LANDING & MARKETING PAGES ──────────────────────────────
      { index: true, element: <LandingPage /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'about-us', element: <Navigate to="/about" replace /> },
      { path: 'contact', element: <ContactPage /> },
      { path: 'contact-me', element: <Navigate to="/contact" replace /> },
      { path: 'contact-us', element: <Navigate to="/contact" replace /> },
      { path: 'privacy', element: <PrivacyPolicyPage /> },
      { path: 'privacy-policy', element: <Navigate to="/privacy" replace /> },
      { path: 'terms', element: <TermsPage /> },
      { path: 'terms-of-service', element: <Navigate to="/terms" replace /> },
      { path: 'terms-of-use', element: <Navigate to="/terms" replace /> },
      // ── HOSTING REVIEWS PUBLIC ROUTES (CANONICAL /reviews) ────────────
      { path: 'reviews', element: <HostingReviewsListPage /> },
      { path: 'reviews/:slug', element: <HostingReviewDetailPage /> },

      // Backward compatibility permanent redirects: /hosting-reviews -> /reviews
      { path: 'hosting-reviews', element: <RedirectWithSearch to="/reviews" /> },
      { path: 'hosting-reviews/:slug', element: <HostingReviewSlugRedirect /> },
      // ── CANONICAL SERVICE TOOL DEMO ROUTES ─────────────────────────────
      { path: 'ttfb-test', element: <DemoTTFBPage /> },
      { path: 'fullsite-report', element: <DemoLighthousePage /> },
      { path: 'dns-checker', element: <DemoDnsPage /> },
      { path: 'redirection-checker', element: <DemoRedirectsPage /> },
      { path: 'whois-lookup', element: <DemoWhoisPage /> },
      { path: 'uptime-monitor', element: <UptimeMonitorPage /> },

      // Underscore aliases and common typos redirected to canonical hyphenated slugs
      { path: 'ttfb_test', element: <RedirectWithSearch to="/ttfb-test" /> },
      { path: 'fullsite_report', element: <RedirectWithSearch to="/fullsite-report" /> },
      { path: 'dns_checker', element: <RedirectWithSearch to="/dns-checker" /> },
      { path: 'redirection_checker', element: <RedirectWithSearch to="/redirection-checker" /> },
      { path: 'whois_lookup', element: <RedirectWithSearch to="/whois-lookup" /> },

      // Backward compatibility redirects from /tools/* and /demo/* to canonical slugs (preserving search params)
      { path: 'tools', element: <RedirectWithSearch to="/ttfb-test" /> },
      { path: 'tools/ttfb', element: <RedirectWithSearch to="/ttfb-test" /> },
      { path: 'tools/lighthouse', element: <RedirectWithSearch to="/fullsite-report" /> },
      { path: 'tools/dns', element: <RedirectWithSearch to="/dns-checker" /> },
      { path: 'tools/redirects', element: <RedirectWithSearch to="/redirection-checker" /> },
      { path: 'tools/whois', element: <RedirectWithSearch to="/whois-lookup" /> },

      { path: 'demo', element: <RedirectWithSearch to="/ttfb-test" /> },
      { path: 'demo/ttfb', element: <RedirectWithSearch to="/ttfb-test" /> },
      { path: 'demo/lighthouse', element: <RedirectWithSearch to="/fullsite-report" /> },
      { path: 'demo/dns', element: <RedirectWithSearch to="/dns-checker" /> },
      { path: 'demo/redirects', element: <RedirectWithSearch to="/redirection-checker" /> },
      { path: 'demo/whois', element: <RedirectWithSearch to="/whois-lookup" /> },
      { path: 'demo/*', element: <RedirectWithSearch to="/ttfb-test" /> },

      // ── SEAMLESS REDIRECTS TO APP SUBDOMAIN ────────────────────────────
      { path: 'login', element: <RedirectToApp /> },
      { path: 'register', element: <RedirectToApp /> },
      { path: 'forgot-password', element: <RedirectToApp /> },
      { path: 'reset-password', element: <RedirectToApp /> },
      { path: 'dashboard', element: <RedirectToApp /> },
      { path: 'dashboard/*', element: <RedirectToApp /> },
      { path: 'home', element: <RedirectToApp /> },
      { path: 'uptime', element: <RedirectWithSearch to="/uptime-monitor" /> },
      { path: 'uptime_monitor', element: <RedirectWithSearch to="/uptime-monitor" /> },
      { path: 'ttfb', element: <RedirectWithSearch to="/ttfb-test" /> },
      { path: 'lighthouse', element: <RedirectWithSearch to="/fullsite-report" /> },
      { path: 'whois', element: <RedirectWithSearch to="/whois-lookup" /> },
      { path: 'dns', element: <RedirectWithSearch to="/dns-checker" /> },
      { path: 'redirects', element: <RedirectWithSearch to="/redirection-checker" /> },
      { path: 'admin', element: <RedirectToApp /> },

      // ── ERROR HANDLING ────────────────────────────────────────────────
      { path: '404', element: <NotFound /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

export default landingRouter;


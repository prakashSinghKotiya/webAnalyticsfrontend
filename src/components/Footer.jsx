import { Link } from 'react-router-dom';
import { ROUTES } from '../constants';
import { getAppUrl } from '../utils/subdomainNav';
import Logo from './Logo';

/**
 * Smart Footer Service Links
 * Direct links for available demo tools; dynamic conversion redirect to register for upcoming/auth features.
 */
const SERVICES_NAV = [
  { name: 'Free TTFB Speed Test', path: '/ttfb-test', isDemo: true },
  { name: 'Core Web Vitals & Lighthouse', path: '/fullsite-report', isDemo: true },
  { name: 'Free DNS Checker', path: '/dns-checker', isDemo: true },
  { name: 'HTTP Redirect Checker', path: '/redirection-checker', isDemo: true },
  { name: 'Free WHOIS Lookup', path: '/whois-lookup', isDemo: true },
  { name: 'Hosting Reviews & Speed Data', path: '/reviews', isDemo: true },
  { name: 'Free Website Uptime Monitor', path: ROUTES.REGISTER, isDemo: false, badge: 'App' },
];

const COMPANY_NAV = [
  { name: 'About MonitorMyHost', path: ROUTES.ABOUT, isLink: true },
  { name: 'Hosting Reviews', path: '/reviews', isLink: true },
  { name: 'Platform Capabilities', href: '/#features', internal: true },
  { name: 'Diagnostic Tools', href: '/#tools', internal: true },
  { name: 'Uptime Monitoring Guide', href: '/#uptime-guide', internal: true },
  { name: 'Pricing Plans', href: '/#pricing', internal: true },
  { name: 'Contact MonitorMyHost', path: ROUTES.CONTACT, isLink: true },
];

export default function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--bg-deep)] text-[var(--text)] py-12 lg:py-16 transition-colors">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Main Grid: 5 columns on desktop */}
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
          {/* Column 1: Brand & Mission */}
          <div className="sm:col-span-2 md:col-span-3 lg:col-span-1">
            <Logo to={ROUTES.PUBLIC_HOME} />
            <p className="mt-4 text-xs sm:text-[13px] leading-6 text-[var(--muted-2)] max-w-sm">
              High-precision synthetic uptime monitoring, multi-region TTFB telemetry, and instant website diagnostics. Built for developers who demand zero surprises.
            </p>

            {/* Live Infrastructure Status Pill */}
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[var(--border-mid)] bg-[var(--surface-2)] px-3 py-1.5 text-[11px] font-medium text-[var(--text-2)] shadow-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--green)] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--green)]"></span>
              </span>
              <span>MonitorMyHost Global Probes</span>
              <span className="font-['JetBrains_Mono',monospace] text-[9px] text-[var(--muted)]">· Uptime &amp; Speed</span>
            </div>
          </div>

          {/* Column 2: Diagnostic & Monitoring Services (Smart Navigation) */}
          <div>
            <h3 className="font-['Outfit',sans-serif] text-xs font-bold uppercase tracking-wider text-[var(--text)] mb-4">
              Services &amp; Tools
            </h3>
            <ul className="space-y-2.5">
              {SERVICES_NAV.map((service) => (
                <li key={service.name}>
                  {service.isDemo ? (
                    <Link
                      to={service.path}
                      className="inline-flex items-center gap-1.5 text-xs text-[var(--muted-2)] transition hover:text-[var(--cyan)]"
                    >
                      {service.name}
                    </Link>
                  ) : (
                    <a
                      href={getAppUrl(service.path)}
                      suppressHydrationWarning
                      className="inline-flex items-center gap-1.5 text-xs text-[var(--muted-2)] transition hover:text-[var(--cyan)] group"
                    >
                      <span>{service.name}</span>
                      {service.badge && (
                        <span className="font-['JetBrains_Mono',monospace] rounded-sm bg-[var(--cyan-dim)] px-1.5 py-0.2 text-[9px] font-semibold text-[var(--cyan)] border border-[var(--cyan-mid)]">
                          {service.badge}
                        </span>
                      )}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Company */}
          <div>
            <h3 className="font-['Outfit',sans-serif] text-xs font-bold uppercase tracking-wider text-[var(--text)] mb-4">
              Company
            </h3>
            <ul className="space-y-2.5">
              {COMPANY_NAV.map((item) => (
                <li key={item.name}>
                  {item.isLink ? (
                    <Link
                      to={item.path}
                      className="text-xs text-[var(--muted-2)] transition hover:text-[var(--cyan)]"
                    >
                      {item.name}
                    </Link>
                  ) : (
                    <a
                      href={item.href}
                      className="text-xs text-[var(--muted-2)] transition hover:text-[var(--cyan)]"
                    >
                      {item.name}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>



         
        </div>

        {/* Bottom Bar: Copyright & Compliance */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[var(--border)] pt-6 sm:flex-row text-center sm:text-left">
          <p className="font-['JetBrains_Mono',monospace] text-[11px] leading-5 text-[var(--muted)]">
            &copy; 2026 MonitorMyHost. Built for developers and infrastructure teams who care about uptime and speed.
          </p>
          <div className="flex items-center gap-4 text-[11px] text-[var(--muted)] font-['JetBrains_Mono',monospace]">
            <Link to={ROUTES.TERMS} className="transition hover:text-[var(--cyan)]">
              Terms of Use
            </Link>
            <span className="text-[var(--border-mid)]" aria-hidden="true">·</span>
            <Link to={ROUTES.PRIVACY} className="transition hover:text-[var(--cyan)]">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

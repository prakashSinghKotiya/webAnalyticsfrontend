import { Link } from 'react-router-dom';
import { ROUTES } from '../../constants';
import { getAppUrl } from '../../utils/subdomainNav';
import { getRouteMetadata } from '../../seo/routes';
import { PublicHeader, Footer } from '../../components';
import UptimeDashboardPreview from './components/UptimeDashboardPreview';
import UptimeFaqAccordion from './components/UptimeFaqAccordion';
import {
  HERO_SAMPLE_MONITOR,
  MONITORING_STEPS,
  RELATED_DIAGNOSTIC_TOOLS,
  SUPPORTED_FEATURES,
  UPTIME_FLOW_NODES,
  WHY_UPTIME_MATTERS,
} from './uptimeMonitorData';

const TONE_MAP = {
  cyan: {
    text: 'text-[var(--cyan)]',
    bg: 'bg-[var(--cyan-dim)]',
    border: 'border-[var(--cyan-mid)]',
  },
  green: {
    text: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/25',
  },
  orange: {
    text: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/25',
  },
};

function FeatureIcon({ name, size = 18 }) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.9',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
  };

  switch (name) {
    case 'globe':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      );
    case 'alert':
      return (
        <svg {...props}>
          <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      );
    case 'chart':
      return (
        <svg {...props}>
          <path d="M3 3v18h18" />
          <path d="m7 15 4-4 4 3 5-7" />
        </svg>
      );
    case 'mail':
      return (
        <svg {...props}>
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-10 6L2 7" />
        </svg>
      );
    case 'clock':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );
    case 'shield':
      return (
        <svg {...props}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case 'zap':
      return (
        <svg {...props}>
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      );
    case 'history':
      return (
        <svg {...props}>
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
          <path d="M3 3v5h5" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case 'activity':
    default:
      return (
        <svg {...props}>
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
      );
  }
}

function HeroSnapshotCard() {
  const m = HERO_SAMPLE_MONITOR;
  const total = m.dnsMs + m.tcpMs + m.serverWaitMs + m.downloadMs;
  return (
    <div className="rounded-3xl border border-[var(--border-bright)] bg-[var(--surface)] p-5 shadow-[var(--hero-shadow)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-4">
        <div className="min-w-0">
          <span className="font-['JetBrains_Mono',monospace] text-[10px] uppercase tracking-wider text-[var(--muted)]">
            Illustrative Monitor Snapshot
          </span>
          <p className="mt-1 truncate font-['Outfit',sans-serif] text-lg font-extrabold text-[var(--text)] sm:text-xl">
            {m.url}
          </p>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
            <span>{m.status}</span>
          </span>
          <span className="font-['JetBrains_Mono',monospace] rounded-md border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5 text-[10px] text-[var(--muted-2)]">
            {m.httpStatus}
          </span>
        </div>
      </div>

      {/* Metrics Grid */}
      <dl className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)]/70 p-3">
          <dt className="text-[11px] text-[var(--muted-2)]">Uptime</dt>
          <dd className="mt-1 font-['JetBrains_Mono',monospace] text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {m.uptime}
          </dd>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)]/70 p-3">
          <dt className="text-[11px] text-[var(--muted-2)]">Response Time</dt>
          <dd className="mt-1 font-['JetBrains_Mono',monospace] text-xl font-extrabold text-[var(--cyan)]">
            {m.responseTime}
          </dd>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)]/70 p-3">
          <dt className="text-[11px] text-[var(--muted-2)]">Monitoring Interval</dt>
          <dd className="mt-1 font-['JetBrains_Mono',monospace] text-xs font-bold text-[var(--text)] sm:text-sm">
            {m.interval}
          </dd>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)]/70 p-3">
          <dt className="text-[11px] text-[var(--muted-2)]">Last Checked</dt>
          <dd className="mt-1 font-['JetBrains_Mono',monospace] text-xs font-bold text-[var(--text)] sm:text-sm">
            {m.lastChecked}
          </dd>
        </div>
      </dl>

      {/* Latency Breakdown Strip */}
      <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3.5">
        <div className="mb-2 flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[var(--text)]">Response Breakdown</span>
          <span className="font-['JetBrains_Mono',monospace] text-[var(--muted-2)]">
            {m.responseTime} total
          </span>
        </div>
        <div className="flex h-2 w-full overflow-hidden rounded-full bg-[var(--bar-track)]">
          <div className="bg-[#3b82f6]" style={{ width: `${(m.dnsMs / total) * 100}%` }} />
          <div className="bg-[#a855f7]" style={{ width: `${(m.tcpMs / total) * 100}%` }} />
          <div className="bg-[#059669]" style={{ width: `${(m.serverWaitMs / total) * 100}%` }} />
          <div className="bg-[#eab308]" style={{ width: `${(m.downloadMs / total) * 100}%` }} />
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-['JetBrains_Mono',monospace] text-[10px] text-[var(--muted-2)]">
          <span>DNS {m.dnsMs}ms</span>
          <span>TCP {m.tcpMs}ms</span>
          <span>Server {m.serverWaitMs}ms</span>
          <span>Download {m.downloadMs}ms</span>
        </div>
      </div>

      <p className="mt-3 text-center text-[11px] text-[var(--muted)]">
        Sample data for illustration · Sign in to monitor your live websites.
      </p>
    </div>
  );
}

export default function UptimeMonitorPage() {
  const seoData = getRouteMetadata('/uptime-monitor');
  const faqs = seoData?.faqs || [];

  const registerTarget = getAppUrl(`/register?from=${encodeURIComponent(ROUTES.UPTIME)}`);
  const loginTarget = getAppUrl(`/login?from=${encodeURIComponent(ROUTES.UPTIME)}`);

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[var(--bg)] font-['Inter',sans-serif] text-[var(--text)] transition-colors">
      <a
        href="#main-content"
        className="fixed top-2 left-2 z-[100] -translate-y-24 rounded-lg bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--text)] shadow-md focus:translate-y-0"
      >
        Skip to content
      </a>

      <PublicHeader activeKey="Uptime Monitor" />

      <main id="main-content" tabIndex={-1} className="flex-1">
        {/* ── Section 1: Hero ────────────────────────────────────────────── */}
        <section className="relative border-b border-[var(--border)] py-12 sm:py-16 lg:py-20">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_25%,var(--glow-bg),transparent_65%)]" />
          <div className="relative mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-[var(--muted-2)]">
              <Link to={ROUTES.PUBLIC_HOME} className="transition hover:text-[var(--cyan)]">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span className="font-medium text-[var(--text)]">Free Website Uptime Monitor</span>
            </nav>

            <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.95fr] lg:gap-12">
              <div>
                <span className="font-['JetBrains_Mono',monospace] inline-flex items-center gap-2 rounded-full border border-[var(--cyan-mid)] bg-[var(--cyan-dim)] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--cyan)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--green)]" aria-hidden="true" />
                  FREE WEBSITE UPTIME MONITORING
                </span>

                <h1 className="font-['Outfit',sans-serif] mt-6 text-3xl font-extrabold leading-[1.08] tracking-tight text-[var(--text)] sm:text-5xl">
                  Free Website Uptime Monitor –{' '}
                  <span className="bg-gradient-to-r from-[var(--cyan)] to-[var(--green)] bg-clip-text text-transparent">
                    Monitor Your Website 24/7
                  </span>
                </h1>

                <p className="mt-5 max-w-xl text-sm leading-7 text-[var(--muted-2)] sm:text-base">
                  Monitor your website&apos;s availability, detect downtime, track uptime history, and receive email alerts when your website becomes unavailable. MonitorMyHost makes website uptime monitoring simple and accessible.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <a
                    href={registerTarget}
                    suppressHydrationWarning
                    className="font-['Outfit',sans-serif] inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-[var(--cyan)] to-[var(--action-end)] px-6 py-3 text-sm font-bold text-white shadow-[0_0_24px_var(--cyan-dim)] transition hover:brightness-110 active:scale-95"
                  >
                    <span>Start Monitoring for Free</span>
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </a>

                  <a
                    href="#features"
                    className="font-['Outfit',sans-serif] inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-mid)] bg-[var(--surface)] px-6 py-3 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--border-bright)] hover:bg-[var(--surface-2)]"
                  >
                    Explore Features
                  </a>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[var(--muted-2)]">
                  <span>Free plan includes up to 2 monitors</span>
                  <span aria-hidden="true">·</span>
                  <span>No credit card required</span>
                  <span aria-hidden="true">·</span>
                  <a
                    href={loginTarget}
                    suppressHydrationWarning
                    className="font-semibold text-[var(--cyan)] hover:underline"
                  >
                    Already registered? Sign in
                  </a>
                </div>
              </div>

              <HeroSnapshotCard />
            </div>
          </div>
        </section>

        {/* ── Section 2: What Is a Website Uptime Monitor? ───────────────── */}
        <section
          aria-labelledby="what-is-uptime-heading"
          className="border-b border-[var(--border)] bg-[var(--surface)]/50 py-12 sm:py-16 lg:py-20"
        >
          <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="font-['JetBrains_Mono',monospace] inline-flex items-center rounded-full border border-[var(--border-bright)] bg-[var(--green-dim)] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--green)]">
                UPTIME BASICS
              </span>
              <h2
                id="what-is-uptime-heading"
                className="font-['Outfit',sans-serif] mt-4 text-2xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl"
              >
                What Is a Website Uptime Monitor?
              </h2>
              <p className="mt-4 text-sm leading-7 text-[var(--muted-2)] sm:text-base">
                A website uptime monitor is an automated tool that regularly checks whether your website is reachable and functioning normally. <strong className="text-[var(--text)]">Uptime</strong> refers to the time your website is online and serving valid responses, while <strong className="text-[var(--text)]">downtime</strong> occurs whenever visitors cannot reach your site because of server crashes, timeouts, DNS errors, or expired certificates.
              </p>
            </div>

            {/* Visual Flow: Website -> Monitoring Server -> HTTP Request -> Response Check -> UP/DOWN Status -> Email Alert */}
            <div className="mt-10 rounded-3xl border border-[var(--border-mid)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)] sm:p-8">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-['Outfit',sans-serif] text-base font-bold text-[var(--text)] sm:text-lg">
                  How an Uptime Check Cycle Works
                </h3>
                <span className="font-['JetBrains_Mono',monospace] text-[11px] text-[var(--muted-2)]">
                  Automated HTTP Verification Flow
                </span>
              </div>

              <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
                {UPTIME_FLOW_NODES.map((node, index) => {
                  const tone = TONE_MAP[node.tone] || TONE_MAP.cyan;
                  return (
                    <li
                      key={node.label}
                      className="relative flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/70 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-['JetBrains_Mono',monospace] rounded-md border px-2 py-0.5 text-[10px] font-bold ${tone.text} ${tone.bg} ${tone.border}`}
                        >
                          {node.step}
                        </span>
                        {index < UPTIME_FLOW_NODES.length - 1 && (
                          <span
                            className="hidden text-xs font-bold text-[var(--muted)] lg:inline"
                            aria-hidden="true"
                          >
                            →
                          </span>
                        )}
                      </div>
                      <div className="mt-3">
                        <p className="font-['Outfit',sans-serif] text-sm font-bold text-[var(--text)]">
                          {node.label}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--muted-2)]">
                          {node.sub}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>

              <div className="mt-6 grid gap-4 border-t border-[var(--border)] pt-6 md:grid-cols-3">
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)]/70 p-4">
                  <h3 className="font-['Outfit',sans-serif] text-sm font-bold text-[var(--text)]">
                    Automated HTTP Requests
                  </h3>
                  <p className="mt-1.5 text-xs leading-6 text-[var(--muted-2)]">
                    On each scheduled interval, the monitoring server opens a fresh connection, resolves DNS, completes the TCP/TLS handshake, and sends an HTTP or HTTPS GET request to verify your site responds.
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)]/70 p-4">
                  <h3 className="font-['Outfit',sans-serif] text-sm font-bold text-[var(--text)]">
                    Failure &amp; Recovery Detection
                  </h3>
                  <p className="mt-1.5 text-xs leading-6 text-[var(--muted-2)]">
                    If the server times out, refuses connections, fails TLS validation, or returns a 4xx/5xx error, the check fails. Email notifications let website owners act right away instead of hearing about outages from customers.
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)]/70 p-4">
                  <h3 className="font-['Outfit',sans-serif] text-sm font-bold text-[var(--text)]">
                    What Uptime Percentage Means
                  </h3>
                  <p className="mt-1.5 text-xs leading-6 text-[var(--muted-2)]">
                    Uptime percentage represents the proportion of monitored time that your website remains available. For example, 99.9% uptime over 30 days equals roughly 43 minutes of downtime, while 100% means zero recorded outages.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Section 3: How MonitorMyHost Uptime Monitoring Works ──────── */}
        <section
          aria-labelledby="how-it-works-heading"
          className="py-12 sm:py-16 lg:py-20"
        >
          <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <span className="font-['JetBrains_Mono',monospace] inline-flex items-center rounded-full border border-[var(--cyan-mid)] bg-[var(--cyan-dim)] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--cyan)]">
                STEP-BY-STEP WORKFLOW
              </span>
              <h2
                id="how-it-works-heading"
                className="font-['Outfit',sans-serif] mt-4 text-2xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl"
              >
                How MonitorMyHost Uptime Monitoring Works
              </h2>
              <p className="mt-3 text-sm text-[var(--muted-2)] sm:text-base">
                Set up agentless website availability monitoring in five straightforward steps without modifying your server or code.
              </p>
            </div>

            <ol className="grid gap-5 md:grid-cols-2 lg:grid-cols-5">
              {MONITORING_STEPS.map((step) => (
                <li
                  key={step.number}
                  className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)] transition hover:border-[var(--border-bright)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--cyan-mid)] bg-[var(--cyan-dim)] text-[var(--cyan)]">
                      <FeatureIcon name={step.icon} size={18} />
                    </span>
                    <span className="font-['JetBrains_Mono',monospace] text-xs font-bold text-[var(--muted)]">
                      {step.number}
                    </span>
                  </div>
                  <h3 className="font-['Outfit',sans-serif] mt-4 text-base font-bold text-[var(--text)]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs leading-6 text-[var(--muted-2)]">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── Section 4: Realistic Uptime Monitoring Dashboard Preview ───── */}
        <UptimeDashboardPreview />

        {/* ── Section 5: Supported Features ────────────────────────────── */}
        <section
          id="features"
          aria-labelledby="features-heading"
          className="border-y border-[var(--border)] bg-[var(--surface)]/60 py-12 sm:py-16 lg:py-20 scroll-mt-20"
        >
          <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <span className="font-['JetBrains_Mono',monospace] inline-flex items-center rounded-full border border-[var(--border-bright)] bg-[var(--green-dim)] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--green)]">
                INCLUDED CAPABILITIES
              </span>
              <h2
                id="features-heading"
                className="font-['Outfit',sans-serif] mt-4 text-2xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl"
              >
                Built-In Website Uptime Monitoring Features
              </h2>
              <p className="mt-3 text-sm text-[var(--muted-2)] sm:text-base">
                Every feature listed below reflects active functionality in the MonitorMyHost uptime monitoring dashboard.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {SUPPORTED_FEATURES.map((feat) => {
                const tone = TONE_MAP[feat.tone] || TONE_MAP.cyan;
                return (
                  <article
                    key={feat.title}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)] transition hover:border-[var(--border-bright)]"
                  >
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-xl border ${tone.text} ${tone.bg} ${tone.border}`}
                    >
                      <FeatureIcon name={feat.icon} size={19} />
                    </span>
                    <h3 className="font-['Outfit',sans-serif] mt-4 text-lg font-bold text-[var(--text)]">
                      {feat.title}
                    </h3>
                    <p className="mt-2 text-xs leading-6 text-[var(--muted-2)] sm:text-sm">
                      {feat.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── Section 6: Why Website Uptime Monitoring Matters ─────────── */}
        <section
          aria-labelledby="why-uptime-heading"
          className="py-12 sm:py-16 lg:py-20"
        >
          <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr]">
              <div>
                <span className="font-['JetBrains_Mono',monospace] inline-flex items-center rounded-full border border-[var(--cyan-mid)] bg-[var(--cyan-dim)] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--cyan)]">
                  WHY UPTIME MATTERS
                </span>
                <h2
                  id="why-uptime-heading"
                  className="font-['Outfit',sans-serif] mt-4 text-2xl font-extrabold leading-tight tracking-tight text-[var(--text)] sm:text-4xl"
                >
                  Why Website Uptime Monitoring Matters for Your Business
                </h2>
                <p className="mt-4 text-sm leading-7 text-[var(--muted-2)] sm:text-base">
                  Whether you run an ecommerce storefront, SaaS application, portfolio, or backend API, unplanned outages happen when you least expect them. Continuous monitoring helps you catch outages and hosting regressions early.
                </p>

                <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                  <h3 className="font-['Outfit',sans-serif] text-sm font-bold text-[var(--text)]">
                    Pair Uptime Monitoring with Free Diagnostics
                  </h3>
                  <p className="mt-1.5 text-xs leading-6 text-[var(--muted-2)]">
                    When an alert arrives, diagnose the root cause immediately with our public web performance and DNS tools:
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {RELATED_DIAGNOSTIC_TOOLS.map((tool) => (
                      <Link
                        key={tool.to}
                        to={tool.to}
                        className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)]/60 p-2.5 text-xs transition hover:border-[var(--cyan)]"
                      >
                        <span className="block font-semibold text-[var(--cyan)]">
                          {tool.title} →
                        </span>
                        <span className="mt-0.5 block text-[11px] text-[var(--muted-2)]">
                          {tool.desc}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {WHY_UPTIME_MATTERS.map((reason, idx) => (
                  <article
                    key={reason.title}
                    className="flex gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]"
                  >
                    <span className="font-['JetBrains_Mono',monospace] flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      0{idx + 1}
                    </span>
                    <div>
                      <h3 className="font-['Outfit',sans-serif] text-base font-bold text-[var(--text)]">
                        {reason.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-6 text-[var(--muted-2)] sm:text-sm">
                        {reason.description}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── Section 7: Accessible FAQ Accordion ──────────────────────── */}
        <UptimeFaqAccordion faqs={faqs} />

        {/* ── Section 8: Final CTA ─────────────────────────────────────── */}
        <section className="border-t border-[var(--border)] bg-[var(--surface)]/60 py-12 sm:py-16">
          <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl border border-[var(--border-bright)] bg-[var(--surface)] p-8 text-center shadow-[var(--shadow-card)] sm:p-12">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--glow-bg),transparent_70%)]" />
              <div className="relative">
                <span className="font-['JetBrains_Mono',monospace] inline-flex items-center rounded-full border border-[var(--cyan-mid)] bg-[var(--cyan-dim)] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--cyan)]">
                  START FOR FREE
                </span>
                <h2 className="font-['Outfit',sans-serif] mt-4 text-2xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl">
                  Ready to Monitor Your Website 24/7?
                </h2>
                <p className="mx-auto mt-3 max-w-xl text-xs leading-relaxed text-[var(--muted-2)] sm:text-sm">
                  Create a free MonitorMyHost account to configure live uptime monitors, view real check history, and receive email downtime alerts.
                </p>
                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={registerTarget}
                    suppressHydrationWarning
                    className="font-['Outfit',sans-serif] inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-[var(--cyan)] to-[var(--action-end)] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-110"
                  >
                    Start Monitoring for Free
                  </a>
                  <a
                    href={loginTarget}
                    suppressHydrationWarning
                    className="font-['Outfit',sans-serif] inline-flex items-center justify-center rounded-xl border border-[var(--border-mid)] bg-[var(--surface-2)] px-6 py-3 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--cyan)] hover:text-[var(--cyan)]"
                  >
                    Log In to Dashboard
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

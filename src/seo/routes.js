/**
 * MonitorMyHost SEO Routes Configuration
 * Single source of truth for:
 *  - Prerendering canonical public routes
 *  - Per-route <head> metadata (title, description, canonical, OG, Twitter, robots)
 *  - Structured Data (Organization, WebSite, WebPage, WebApplication, BreadcrumbList)
 *  - Rich explanatory content, troubleshooting guides, and visible FAQs for tool pages
 *  - robots.txt and sitemap.xml generation
 */

import { SEED_REVIEWS_MAP } from '../data/seedReviews.js';

export const CANONICAL_HOST = 'https://monitormyhost.com';
export const APP_HOST = 'https://dashboard.monitormyhost.com';

const ORGANIZATION_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${CANONICAL_HOST}/#organization`,
  name: 'MonitorMyHost',
  alternateName: ['MonitorMyHost.com', 'Monitor My Host'],
  url: CANONICAL_HOST,
  logo: {
    '@type': 'ImageObject',
    url: `${CANONICAL_HOST}/favicon.svg`,
  },
  image: `${CANONICAL_HOST}/og-image.png`,
  email: 'support@monitormyhost.com',
  description:
    'MonitorMyHost is a website uptime monitoring and web performance diagnostics platform offering a free TTFB test, Core Web Vitals and Lighthouse speed test, DNS lookup, redirect checker, and WHOIS lookup.',
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer support',
    email: 'support@monitormyhost.com',
    url: `${CANONICAL_HOST}/contact`,
    availableLanguage: ['English'],
  },
};

function makeBreadcrumb(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

function truncateAtWord(text, maxLen) {
  if (!text || text.length <= maxLen) return text;
  const sliced = text.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace > maxLen * 0.6 ? sliced.slice(0, lastSpace) : sliced).trim();
}

const UPTIME_MONITOR_FAQS = [
  {
    question: 'What is a website uptime monitor?',
    answer:
      'A website uptime monitor is an automated service that checks whether your website or web application is reachable and responding properly on a recurring schedule. It records uptime percentages, response times, and outage events so you know immediately when your site goes offline.',
  },
  {
    question: 'Is MonitorMyHost uptime monitoring free?',
    answer:
      'Yes. MonitorMyHost includes a forever-free plan with up to 2 uptime monitors at check intervals of 15 minutes and above, with no credit card required. If you need higher monitor capacity or faster check intervals as they roll out, you can upgrade to the Pro plan at any time.',
  },
  {
    question: 'How does website uptime monitoring work?',
    answer:
      'MonitorMyHost sends automated HTTP or HTTPS GET requests to your configured URL from our monitoring runner. Each check measures DNS lookup, TCP connection, Time to First Byte (TTFB), and total response time while checking the returned HTTP status code to classify the target as Up, Slow, or Down.',
  },
  {
    question: 'How frequently is my website checked?',
    answer:
      'You can currently choose 15-minute, 30-minute (default), or 1-hour monitoring intervals when creating or editing a monitor. Shorter 1-minute and 5-minute intervals are listed as coming soon in the monitor configuration.',
  },
  {
    question: 'What happens when my website goes down?',
    answer:
      'When a target fails due to a timeout, DNS error, connection error, TLS issue, or unsuccessful HTTP error status, MonitorMyHost retries transient network failures before confirming an outage. Confirmed downtime is logged in your check history, reflected in your uptime metrics, and triggers an email alert.',
  },
  {
    question: 'Can I monitor multiple websites?',
    answer:
      'Yes. Free accounts can monitor up to 2 websites or endpoints simultaneously from one dashboard, while the Pro plan supports up to 20 uptime monitors.',
  },
  {
    question: 'Will I receive email notifications when my website goes down?',
    answer:
      'Yes. MonitorMyHost sends email notifications when your monitored website becomes unavailable so you can investigate server, hosting, or DNS issues quickly.',
  },
  {
    question: 'What does 99.9% uptime mean?',
    answer:
      'Uptime percentage is the proportion of monitored time that a website stays available and responsive. Achieving 99.9% uptime over a 30-day month means roughly 43 minutes of cumulative downtime (or about 8.76 hours across a 365-day year).',
  },
  {
    question: 'Can I monitor APIs using an uptime monitor?',
    answer:
      'Yes. Any publicly reachable HTTP or HTTPS URL—including API health-check endpoints such as https://api.example.com/health—can be monitored as long as it responds to standard HTTP GET requests.',
  },
  {
    question: 'Do I need to keep my browser open for uptime monitoring?',
    answer:
      'No. Once you add a monitor to your MonitorMyHost account, checks execute automatically on our backend monitoring schedule 24/7, even when your browser is closed or your computer is turned off.',
  },
];

export const PUBLIC_ROUTES = [
  {
    path: '/',
    canonical: CANONICAL_HOST,
    title: 'MonitorMyHost — Free Website Uptime Monitor, TTFB Test & Speed Tools',
    ogTitle: 'MonitorMyHost — Free Website Uptime Monitor, TTFB Test & Speed Tools',
    twitterTitle: 'MonitorMyHost — Free Website Uptime Monitor, TTFB Test & Speed Tools',
    description:
      'MonitorMyHost offers a free website uptime monitor, global TTFB test, Core Web Vitals speed test, DNS checker, redirect checker, and WHOIS lookup.',
    keywords:
      'MonitorMyHost, free website uptime monitor, website uptime checker, free uptime monitoring, free TTFB test, website speed test, Core Web Vitals checker, DNS lookup, redirect checker, WHOIS lookup',
    h1: 'MonitorMyHost: Free Website Uptime Monitoring & Speed Tools',
    summary:
      'Monitor website uptime, test global Time to First Byte (TTFB), run Google Lighthouse Core Web Vitals audits, and inspect DNS, redirects, and WHOIS records.',
    sitemap: {
      changefreq: 'daily',
      priority: 1.0,
    },
    structuredData: [
      ORGANIZATION_SCHEMA,
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        '@id': `${CANONICAL_HOST}/#website`,
        name: 'MonitorMyHost',
        alternateName: ['MonitorMyHost.com', 'Monitor My Host'],
        url: CANONICAL_HOST,
        inLanguage: 'en',
        publisher: { '@id': `${CANONICAL_HOST}/#organization` },
        description:
          'MonitorMyHost provides free website uptime monitoring, global TTFB testing, Lighthouse performance audits, DNS lookups, redirect tracing, and WHOIS domain checks.',
        potentialAction: {
          '@type': 'SearchAction',
          target: `${CANONICAL_HOST}/ttfb-test?url={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        '@id': `${CANONICAL_HOST}/#webpage`,
        url: CANONICAL_HOST,
        name: 'MonitorMyHost — Free Website Uptime Monitor, TTFB Test & Speed Tools',
        isPartOf: { '@id': `${CANONICAL_HOST}/#website` },
        about: { '@id': `${CANONICAL_HOST}/#organization` },
        inLanguage: 'en',
      },
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'MonitorMyHost',
        url: CANONICAL_HOST,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'All',
        browserRequirements: 'Requires JavaScript. Requires HTML5.',
        description:
          'Website uptime monitoring service and free online diagnostic toolkit for TTFB, Core Web Vitals, Lighthouse audits, DNS records, HTTP redirects, and WHOIS.',
        image: `${CANONICAL_HOST}/og-image.png`,
        screenshot: `${CANONICAL_HOST}/og-image.png`,
        provider: { '@id': `${CANONICAL_HOST}/#organization` },
        featureList: [
          'Free Website Uptime Monitoring & Downtime Alerts',
          'Multi-Region Global TTFB Test',
          'Google Lighthouse & Core Web Vitals Checker',
          'Authoritative DNS Record Lookup (A, AAAA, CNAME, MX, TXT, NS, SOA, PTR, SPF, CAA, DS, DNSKEY)',
          'HTTP 301/302 Redirect Chain Checker',
          'WHOIS & RDAP Domain Expiration Lookup',
        ],
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
        },
      },
    ],
  },
  {
    path: '/ttfb-test',
    canonical: `${CANONICAL_HOST}/ttfb-test`,
    toolId: 'ttfb',
    title: 'Free TTFB Test — Global Time to First Byte Checker | MonitorMyHost',
    ogTitle: 'Free TTFB Test — Global Time to First Byte Checker | MonitorMyHost',
    twitterTitle: 'Free TTFB Test — Global Time to First Byte Checker | MonitorMyHost',
    description:
      'Run a free online TTFB test with MonitorMyHost. Check website response time, DNS, TCP, TLS handshake, and Time to First Byte across global probe regions.',
    keywords:
      'free TTFB test, TTFB checker, online TTFB test, global TTFB test, website response time checker, server response time test, time to first byte test, MonitorMyHost',
    h1: 'Free Global Time to First Byte (TTFB) Test',
    summary:
      'Measure server response time, DNS lookup, TCP connection, TLS handshake, and Time to First Byte (TTFB) from global probe nodes in India, Singapore, and Canada.',
    sitemap: {
      changefreq: 'weekly',
      priority: 0.9,
    },
    structuredData: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'MonitorMyHost Free TTFB Test & Server Response Time Checker',
        url: `${CANONICAL_HOST}/ttfb-test`,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'All',
        browserRequirements: 'Requires JavaScript. Requires HTML5.',
        description:
          'Free online TTFB checker measuring Time to First Byte, DNS resolution, TCP/TLS handshake timing, and origin server response time from multiple probe regions.',
        image: `${CANONICAL_HOST}/og-image.png`,
        screenshot: `${CANONICAL_HOST}/og-image.png`,
        provider: { '@id': `${CANONICAL_HOST}/#organization` },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
        },
      },
      makeBreadcrumb([
        { name: 'MonitorMyHost', url: CANONICAL_HOST },
        { name: 'Free TTFB Test', url: `${CANONICAL_HOST}/ttfb-test` },
      ]),
    ],
    explanation: {
      overview:
        'Time to First Byte (TTFB) measures how many milliseconds elapse from the moment a client sends an HTTP request until the first byte of the HTML response arrives from the server. Our free online TTFB test measures real network and backend latency without browser cache interference, helping you pinpoint slow origin servers, cold CDN edges, or costly TLS handshakes.',
      howItWorksTitle: 'How to Run & Use the Global TTFB Checker',
      howItWorks: [
        {
          title: '1. Choose Probe Scope',
          detail:
            'Test from a single probe region (India, Singapore, or Canada) or run "All Global Nodes" simultaneously to compare regional latency and CDN cache behavior.',
        },
        {
          title: '2. Enter Your Website URL',
          detail:
            'Paste any HTTP or HTTPS URL (for example, https://example.com) and click Run Check. No agent installation or account signup is required for guest checks.',
        },
        {
          title: '3. Review Timing & Regional Variance',
          detail:
            'Compare fastest, slowest, and average TTFB across nodes alongside HTTP status codes. A large gap between regions usually indicates missing edge caching or distant origin hosting.',
        },
      ],
      breakdownTitle: 'What Affects TTFB & How to Interpret Results',
      breakdownItems: [
        {
          name: 'DNS Lookup Time',
          detail:
            'Before connecting, the probe resolves your domain via DNS. Slow authoritative nameservers or long CNAME chains delay the request before TCP even begins.',
        },
        {
          name: 'TCP & TLS Handshake',
          detail:
            'Network distance between the visitor and your server governs TCP round-trips and TLS encryption setup. HTTP/2, HTTP/3, and TLS 1.3 cut handshake round-trips significantly.',
        },
        {
          name: 'Origin Server Processing',
          detail:
            'Uncached dynamic pages wait on PHP/Node/Python execution, database queries, and upstream API calls. High origin processing time pushes TTFB above 800 ms.',
        },
        {
          name: 'Geographic Distance & CDN Caching',
          detail:
            'A server hosted in North America may respond in under 80 ms from Canada but exceed 250 ms from India or Singapore unless a CDN caches HTML or routes via edge PoPs.',
        },
        {
          name: 'How to Improve Slow TTFB',
          detail:
            'Enable full-page or micro-caching at your CDN edge, index slow database queries, upgrade overloaded shared hosting, enable compression, and keep TLS 1.3 + HTTP/2/HTTP/3 active.',
        },
        {
          name: 'Example Interpretation',
          detail:
            'If Canada returns 65 ms (200 OK) while Singapore returns 480 ms, your origin is likely in North America without regional edge caching for Asia-Pacific visitors.',
        },
      ],
      importance: [
        'Protects Core Web Vitals: A slow TTFB delays First Contentful Paint (FCP) and Largest Contentful Paint (LCP), because browsers cannot render content until HTML arrives.',
        'Improves Crawl Efficiency: Lower server response time allows Googlebot and other search crawlers to fetch pages faster without hitting crawl timeouts.',
        'Validates CDN & Hosting Upgrades: Comparing multi-region TTFB before and after CDN or server changes proves whether edge caching actually reduced latency.',
      ],
      benchmarks: [
        {
          label: 'Ideal / Edge Cached',
          range: '< 200 ms',
          color: '#00ff88',
          note: 'Fast edge CDN hit or nearby low-latency origin server',
        },
        {
          label: 'Google Good Threshold',
          range: '<= 800 ms',
          color: '#00e5ff',
          note: 'Within web.dev recommended TTFB target; 200–800 ms leaves room to optimize dynamic pages',
        },
        {
          label: 'Poor / Bottlenecked',
          range: '> 1,800 ms',
          color: '#ff4d4d',
          note: 'Severe server, database, or routing bottleneck degrading LCP and UX',
        },
      ],
      relatedTools: [
        {
          to: '/fullsite-report',
          label: 'Website Speed & Core Web Vitals Test',
          desc: 'See how your TTFB affects LCP, CLS, FCP, and overall Google Lighthouse scores.',
        },
        {
          to: '/dns-checker',
          label: 'Free DNS Checker',
          desc: 'Inspect A, AAAA, CNAME, and NS records if DNS resolution is slowing down first-byte timing.',
        },
        {
          to: '/redirection-checker',
          label: 'HTTP Redirect Checker',
          desc: 'Verify that extra 301/302 redirect hops are not doubling your response latency.',
        },
      ],
    },
    faqs: [
      {
        question: 'What is Time to First Byte (TTFB) and why does it matter?',
        answer:
          'TTFB is the total time from sending an HTTP request to receiving the first byte of the server response, covering DNS lookup, TCP connection, TLS handshake, and backend processing. Fast TTFB lets browsers start downloading CSS, fonts, and images sooner, directly supporting better Largest Contentful Paint (LCP).',
      },
      {
        question: 'What is considered a good TTFB score?',
        answer:
          'Google’s web.dev Core Web Vitals documentation recommends a TTFB of 800 ms or less as Good, 800 ms to 1,800 ms as Needs Improvement, and above 1,800 ms as Poor. For static or CDN-cached pages, aiming under 200 ms delivers the snappiest user experience.',
      },
      {
        question: 'Why does TTFB vary by geographical location?',
        answer:
          'Network packets travel across physical fiber routes, so round-trip time increases with distance from the origin server. Testing from multiple regions (such as India, Singapore, and Canada) reveals whether regional visitors hit a local CDN cache or travel all the way to the origin.',
      },
      {
        question: 'How does MonitorMyHost run an online TTFB test?',
        answer:
          'MonitorMyHost dispatches live HTTP/HTTPS requests from external probe nodes in India, Singapore, and Canada and streams real-time latency readings back to your browser without local caching interference.',
      },
      {
        question: 'How can I reduce high server response time?',
        answer:
          'Eliminate unnecessary redirect chains, enable CDN page caching or object caching (Redis/Memcached), optimize heavy database queries, upgrade underpowered hosting, and enable HTTP/2 or HTTP/3 with TLS 1.3.',
      },
    ],
  },
  {
    path: '/fullsite-report',
    canonical: `${CANONICAL_HOST}/fullsite-report`,
    toolId: 'lighthouse',
    title: 'Free Website Speed Test & Core Web Vitals Checker | MonitorMyHost',
    ogTitle: 'Free Website Speed Test & Core Web Vitals Checker | MonitorMyHost',
    twitterTitle: 'Free Website Speed Test & Core Web Vitals Checker | MonitorMyHost',
    description:
      'Run a free website speed test and Core Web Vitals checker powered by Google Lighthouse. Audit LCP, CLS, TBT, INP readiness, Accessibility, Best Practices, and SEO.',
    keywords:
      'Core Web Vitals checker, free website speed test, website performance checker, Lighthouse SEO test, Google PageSpeed checker, website performance audit, LCP INP CLS checker, MonitorMyHost',
    h1: 'Core Web Vitals Checker & Free Website Speed Test',
    summary:
      'Run an automated Google Lighthouse audit on mobile or desktop to inspect Performance, Accessibility, Best Practices, SEO scores, and Core Web Vitals.',
    sitemap: {
      changefreq: 'weekly',
      priority: 0.9,
    },
    structuredData: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'MonitorMyHost Core Web Vitals & Lighthouse Speed Test',
        url: `${CANONICAL_HOST}/fullsite-report`,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'All',
        browserRequirements: 'Requires JavaScript. Requires HTML5.',
        description:
          'Free Google Lighthouse website performance audit and Core Web Vitals checker analyzing LCP, CLS, FCP, TBT, Accessibility, Best Practices, and SEO on mobile and desktop.',
        image: `${CANONICAL_HOST}/og-image.png`,
        screenshot: `${CANONICAL_HOST}/og-image.png`,
        provider: { '@id': `${CANONICAL_HOST}/#organization` },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
        },
      },
      makeBreadcrumb([
        { name: 'MonitorMyHost', url: CANONICAL_HOST },
        { name: 'Core Web Vitals & Lighthouse Test', url: `${CANONICAL_HOST}/fullsite-report` },
      ]),
    ],
    explanation: {
      overview:
        'MonitorMyHost’s FullSite Report combines a free website speed test, Core Web Vitals checker, and technical SEO audit powered by Google Lighthouse. Choose either a throttled Mobile profile (Moto G4 / 4G) or a Desktop profile to evaluate Performance, Accessibility, Best Practices, and SEO scores in seconds.',
      howItWorksTitle: 'How to Run a Lighthouse & Core Web Vitals Audit',
      howItWorks: [
        {
          title: '1. Select Mobile or Desktop Profile',
          detail:
            'Choose Mobile to test constrained CPU and 4G network conditions (matching Google’s mobile-first indexing focus) or Desktop for high-bandwidth diagnostics.',
        },
        {
          title: '2. Enter the Target Page URL',
          detail:
            'Submit any publicly reachable URL. Our worker executes a clean Google Lighthouse run and streams back the four category scores.',
        },
        {
          title: '3. Diagnose Metrics & Sign In for Deep Details',
          detail:
            'Guest mode shows your instant Performance, Accessibility, Best Practices, and SEO snapshot. Free registered accounts unlock full lab metrics, issue breakdowns, and history.',
        },
      ],
      breakdownTitle: 'Understanding Core Web Vitals (LCP, INP, CLS) & How to Improve Them',
      breakdownItems: [
        {
          name: 'LCP — Largest Contentful Paint',
          detail:
            'Measures loading performance: how quickly the largest above-the-fold image or heading renders. Good: <= 2.5s. Needs Improvement: 2.5s–4.0s. Poor: > 4.0s. Improve LCP by lowering TTFB, preloading the hero image, serving WebP/AVIF, and removing render-blocking CSS/JS.',
        },
        {
          name: 'INP — Interaction to Next Paint (Lab Proxy: TBT)',
          detail:
            'Measures responsiveness to clicks, taps, and keystrokes. Good: <= 200 ms. Needs Improvement: 200–500 ms. Poor: > 500 ms. Because Lighthouse runs in a lab without live user clicks, Total Blocking Time (TBT <= 200 ms Good) highlights long main-thread JS tasks that hurt INP. Fix by code-splitting and deferring heavy third-party scripts.',
        },
        {
          name: 'CLS — Cumulative Layout Shift',
          detail:
            'Measures visual stability: unexpected layout jumps while loading. Good: <= 0.1. Needs Improvement: 0.1–0.25. Poor: > 0.25. Fix CLS by setting explicit width/height on images and embeds, reserving ad/banner space, and using font-display: swap with matched fallback fonts.',
        },
        {
          name: 'Lighthouse SEO, Accessibility & Best Practices',
          detail:
            'Checks crawlable links, meta descriptions, valid canonical/status codes, color contrast, ARIA labels, HTTPS security, and console errors so technical issues do not block rankings or usability.',
        },
      ],
      importance: [
        'Google Page Experience Alignment: Core Web Vitals (LCP, INP, CLS) are real ranking signals alongside helpful content and mobile usability.',
        'Higher Conversion & Lower Bounce Rates: Faster loading and responsive interactions keep visitors engaged on landing and checkout pages.',
        'Mobile-First Readiness: Simulating mid-tier mobile hardware exposes JavaScript bloat and layout shifts invisible on fast office laptops.',
      ],
      benchmarks: [
        {
          label: 'LCP (Loading)',
          range: '<= 2.5 s (Good)',
          color: '#00ff88',
          note: 'Needs Improvement: 2.5s – 4.0s · Poor: > 4.0s',
        },
        {
          label: 'INP (Responsiveness)',
          range: '<= 200 ms (Good)',
          color: '#00e5ff',
          note: 'Needs Improvement: 200 – 500 ms · Poor: > 500 ms (Lab proxy: TBT <= 200 ms)',
        },
        {
          label: 'CLS (Visual Stability)',
          range: '<= 0.1 (Good)',
          color: '#ffb700',
          note: 'Needs Improvement: 0.1 – 0.25 · Poor: > 0.25',
        },
      ],
      relatedTools: [
        {
          to: '/ttfb-test',
          label: 'Free Global TTFB Test',
          desc: 'Measure origin server response time across regions to diagnose slow LCP.',
        },
        {
          to: '/redirection-checker',
          label: 'Redirect Chain Checker',
          desc: 'Eliminate extra redirect hops that delay initial page paint and Lighthouse scores.',
        },
        {
          to: '/reviews',
          label: 'Real Hosting Speed & Uptime Reviews',
          desc: 'Compare hosting providers measured continuously by MonitorMyHost.',
        },
      ],
    },
    faqs: [
      {
        question: 'What is the difference between Core Web Vitals and Lighthouse scores?',
        answer:
          'Core Web Vitals are three specific user-experience metrics (LCP, INP, and CLS) used by Google. Lighthouse is the open-source auditing engine that produces 0–100 scores across Performance, Accessibility, Best Practices, and SEO plus lab diagnostics like FCP, LCP, CLS, Speed Index, and TBT.',
      },
      {
        question: 'Why does Lighthouse show TBT instead of INP?',
        answer:
          'INP (Interaction to Next Paint) is measured from real user interactions in the field, whereas Lighthouse runs an automated lab load without user clicks. Total Blocking Time (TBT) strongly correlates with INP by measuring main-thread JavaScript blocking.',
      },
      {
        question: 'Why are mobile website speed scores lower than desktop scores?',
        answer:
          'Mobile Lighthouse audits throttle CPU speed and simulate a 4G connection, exposing large JavaScript bundles, unoptimized images, and slow server responses that high-speed desktop hardware hides.',
      },
      {
        question: 'How often should I run a website performance audit?',
        answer:
          'Run a Lighthouse performance test before and after major theme, plugin, script, or infrastructure deployments, and pair periodic audits with continuous uptime monitoring to catch regressions early.',
      },
    ],
  },
  {
    path: '/dns-checker',
    canonical: `${CANONICAL_HOST}/dns-checker`,
    toolId: 'dns',
    title: 'Free DNS Checker & Online DNS Lookup Tool | MonitorMyHost',
    ogTitle: 'Free DNS Checker & Online DNS Lookup Tool | MonitorMyHost',
    twitterTitle: 'Free DNS Checker & Online DNS Lookup Tool | MonitorMyHost',
    description:
      'Use MonitorMyHost’s free DNS checker and online DNS lookup tool to inspect A, AAAA, CNAME, MX, TXT, NS, SOA, PTR, SPF, CAA, DS, and DNSKEY records instantly.',
    keywords:
      'free DNS checker, DNS lookup, DNS propagation checker, DNS record checker, online DNS lookup tool, MX record lookup, TXT SPF check, MonitorMyHost',
    h1: 'Free DNS Checker & Authoritative DNS Lookup Tool',
    summary:
      'Inspect live A, AAAA, CNAME, MX, NS, PTR, SOA, SPF, TXT, CAA, DS, and DNSKEY records to verify DNS routing, propagation, email authentication, and DNSSEC.',
    sitemap: {
      changefreq: 'weekly',
      priority: 0.9,
    },
    structuredData: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'MonitorMyHost Free DNS Checker & Record Lookup',
        url: `${CANONICAL_HOST}/dns-checker`,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'All',
        browserRequirements: 'Requires JavaScript. Requires HTML5.',
        description:
          'Free online DNS lookup tool inspecting A, AAAA, CNAME, MX, NS, PTR, SOA, SPF, TXT, CAA, DS, and DNSKEY records for domain troubleshooting and propagation checks.',
        image: `${CANONICAL_HOST}/og-image.png`,
        screenshot: `${CANONICAL_HOST}/og-image.png`,
        provider: { '@id': `${CANONICAL_HOST}/#organization` },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
        },
      },
      makeBreadcrumb([
        { name: 'MonitorMyHost', url: CANONICAL_HOST },
        { name: 'Free DNS Checker', url: `${CANONICAL_HOST}/dns-checker` },
      ]),
    ],
    explanation: {
      overview:
        'The Domain Name System (DNS) translates domain names like monitormyhost.com into IPv4/IPv6 addresses, mail servers, and security policies. MonitorMyHost’s free DNS checker queries live DNS records across all 12 essential record types so you can confirm propagation after migrations, debug email delivery failures, and audit DNSSEC and SSL authorization.',
      howItWorksTitle: 'How to Run a DNS Record Lookup',
      howItWorks: [
        {
          title: '1. Enter Your Domain Name',
          detail:
            'Type a root domain or subdomain (e.g., example.com or app.example.com) and click Run Check.',
        },
        {
          title: '2. Inspect All 12 Supported DNS Record Types',
          detail:
            'Our DNS record checker retrieves A, AAAA, CNAME, MX, NS, PTR, SOA, SPF, TXT, CAA, DS, and DNSKEY records along with TTL (Time to Live) values.',
        },
        {
          title: '3. Verify Routing, Email & Security',
          detail:
            'Check that A/AAAA or CNAME targets match your host or CDN, confirm MX priority and SPF/DMARC TXT syntax, and verify NS delegation.',
        },
      ],
      breakdownTitle: 'Supported DNS Records & Common Troubleshooting Scenarios',
      breakdownItems: [
        {
          name: 'A & AAAA Records (IPv4 / IPv6 Routing)',
          detail:
            'Maps hostnames to IPv4 (A) and IPv6 (AAAA) server addresses. If a site fails to load after moving hosts, verify these records point to the new IP and old cached TTLs have expired.',
        },
        {
          name: 'CNAME & NS Records (Aliases & Nameservers)',
          detail:
            'CNAME aliases a subdomain (like www) to another hostname; NS delegates your DNS zone to authoritative nameservers (e.g., Cloudflare or Route 53). Mismatched NS records are the top cause of failed DNS updates.',
        },
        {
          name: 'MX, SPF & TXT Records (Email Deliverability)',
          detail:
            'MX directs incoming mail with priority numbers; TXT stores SPF (v=spf1), DKIM, DMARC (v=DMARC1), and Google/Microsoft domain verification tokens. Typos or duplicate SPF records often cause bounced emails.',
        },
        {
          name: 'SOA, PTR, CAA, DS & DNSKEY (Authority & Security)',
          detail:
            'SOA tracks zone serial numbers and refresh timers; PTR handles reverse DNS; CAA restricts which Certificate Authorities can issue SSL certs; DS and DNSKEY validate DNSSEC cryptographic signatures.',
        },
      ],
      importance: [
        'Prevent Migration Outages: Lower TTL values before switching hosts and confirm updated A/CNAME/NS records immediately.',
        'Fix Email Delivery & Spam Issues: Verify MX priorities and SPF/DMARC TXT records are cleanly formatted and free of syntax errors.',
        'Strengthen Domain Security: Confirm CAA policies and DNSSEC (DS/DNSKEY) records protect against unauthorized SSL issuance and DNS spoofing.',
      ],
      benchmarks: [
        {
          label: 'A / AAAA / CNAME',
          range: 'Routing & CDN',
          color: '#00e5ff',
          note: 'Maps domain traffic to origin IPv4/IPv6 servers or CDN hostnames',
        },
        {
          label: 'MX / SPF / TXT',
          range: 'Mail & Verification',
          color: '#00ff88',
          note: 'Controls mail routing, SPF/DKIM/DMARC policies, and domain ownership proofs',
        },
        {
          label: 'NS / SOA / CAA / DS',
          range: 'Zone & Security',
          color: '#aa3bff',
          note: 'Authoritative delegation, zone timers, SSL CA rules, and DNSSEC trust',
        },
      ],
      relatedTools: [
        {
          to: '/whois-lookup',
          label: 'Free WHOIS Lookup',
          desc: 'Confirm registrar nameserver delegation and domain lock/expiration status.',
        },
        {
          to: '/ttfb-test',
          label: 'Free TTFB Test',
          desc: 'Test whether your resolved server IP responds quickly across global locations.',
        },
        {
          to: '/redirection-checker',
          label: 'Redirect Checker',
          desc: 'Verify www-to-apex and HTTP-to-HTTPS forwarding once DNS resolves.',
        },
      ],
    },
    faqs: [
      {
        question: 'Which DNS record types can I check with MonitorMyHost?',
        answer:
          'MonitorMyHost’s online DNS lookup tool checks 12 record types: A, AAAA, CNAME, MX, NS, PTR, SOA, SPF, TXT, CAA, DS, and DNSKEY.',
      },
      {
        question: 'How long does DNS propagation take after changing records?',
        answer:
          'DNS updates typically propagate within minutes to 48 hours depending on the previous record’s TTL (Time to Live) and ISP resolver caching. Lowering TTL to 300 seconds ahead of a migration speeds up cutovers.',
      },
      {
        question: 'Why are my new DNS changes not showing up?',
        answer:
          'Common reasons include editing DNS at your old registrar instead of the active NS provider, high TTL values still cached by recursive resolvers, or a missing trailing/apex configuration.',
      },
      {
        question: 'How do I check SPF and DMARC records for email?',
        answer:
          'Run a lookup on your domain and review the SPF and TXT sections. MonitorMyHost automatically extracts v=spf1 policies and classifies DMARC (v=DMARC1) and site verification TXT entries.',
      },
    ],
  },
  {
    path: '/redirection-checker',
    canonical: `${CANONICAL_HOST}/redirection-checker`,
    toolId: 'redirects',
    title: 'Free Redirect Checker — 301/302 URL Redirect Chain Tracer | MonitorMyHost',
    ogTitle: 'Free Redirect Checker — 301/302 URL Redirect Chain Tracer | MonitorMyHost',
    twitterTitle: 'Free Redirect Checker — 301/302 URL Redirect Chain Tracer | MonitorMyHost',
    description:
      'Trace full HTTP redirect chains with MonitorMyHost’s free redirect checker. Inspect 301, 302, 307, and 308 status codes, detect redirect loops, and protect SEO.',
    keywords:
      'free redirect checker, URL redirect checker, HTTP status checker, redirect chain checker, 301 redirect checker, 302 redirect checker, redirect loop test, MonitorMyHost',
    h1: 'Free HTTP Redirect Checker & URL Status Tracer',
    summary:
      'Trace every hop in an HTTP redirect chain, check 301 vs 302 status codes, spot infinite redirect loops, and verify final 200 OK landing URLs.',
    sitemap: {
      changefreq: 'weekly',
      priority: 0.9,
    },
    structuredData: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'MonitorMyHost Free Redirect Chain & HTTP Status Checker',
        url: `${CANONICAL_HOST}/redirection-checker`,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'All',
        browserRequirements: 'Requires JavaScript. Requires HTML5.',
        description:
          'Free URL redirect checker tracing HTTP 301, 302, 303, 307, and 308 redirect hops, total redirect time, HTTPS upgrades, and redirect loops.',
        image: `${CANONICAL_HOST}/og-image.png`,
        screenshot: `${CANONICAL_HOST}/og-image.png`,
        provider: { '@id': `${CANONICAL_HOST}/#organization` },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
        },
      },
      makeBreadcrumb([
        { name: 'MonitorMyHost', url: CANONICAL_HOST },
        { name: 'Free Redirect Checker', url: `${CANONICAL_HOST}/redirection-checker` },
      ]),
    ],
    explanation: {
      overview:
        'Every HTTP redirect adds a full network round-trip before the destination page can begin loading, and misconfigured status codes or multi-hop chains weaken SEO signals. MonitorMyHost’s free redirect checker follows each URL hop-by-hop, recording status codes, destination URLs, and timing so you can keep migrations clean and fast.',
      howItWorksTitle: 'How to Use the URL Redirect Checker',
      howItWorks: [
        {
          title: '1. Enter Any Source URL',
          detail:
            'Paste an HTTP, HTTPS, www, or legacy URL (for instance http://example.com) into the checker and click Run Check.',
        },
        {
          title: '2. Inspect Every Hop & Status Code',
          detail:
            'View each intermediate hop (301, 302, 303, 307, or 308), per-hop latency, and the final HTTP status code (200 OK or 4xx/5xx errors).',
        },
        {
          title: '3. Fix Chains, Loops & Wrong Status Codes',
          detail:
            'Collapse multi-hop chains (like http -> https://www -> https://apex) into one direct 301 redirect and replace unintended 302 temporary redirects on permanent URLs.',
        },
      ],
      breakdownTitle: '301 vs 302 Redirects, Loops & SEO Implications',
      breakdownItems: [
        {
          name: '301 & 308 Permanent Redirects vs 302 & 307 Temporary',
          detail:
            'Use 301 (or 308 to preserve HTTP method) when a page has moved permanently—this tells Google to consolidate canonical signals and link equity at the destination URL. Use 302 or 307 only for short-term A/B tests or maintenance.',
        },
        {
          name: 'Redirect Chains & Crawl Budget',
          detail:
            'A chain of 2 or more hops (e.g., /old -> /temp -> /new) forces search bots and visitors through multiple DNS/TLS/HTTP round-trips, hurting TTFB and risking crawler drop-off.',
        },
        {
          name: 'Diagnosing Redirect Loops',
          detail:
            'Infinite loops (ERR_TOO_MANY_REDIRECTS) commonly happen when CDN SSL is set to Flexible while the origin forces HTTPS, or when trailing-slash rules in .htaccess/Nginx conflict with application routing.',
        },
        {
          name: 'HTTP-to-HTTPS & Trailing Slash Normalization',
          detail:
            'Always verify that http:// and www variants resolve in a single 301 hop straight to your canonical URL without passing through intermediate URLs or downgrading HTTPS back to HTTP.',
        },
      ],
      importance: [
        'Preserve SEO Canonical Signals: Direct 301 redirects prevent signal dilution and tell Googlebot which URL belongs in the index.',
        'Cut Unnecessary Page Latency: Eliminating extra redirect hops saves hundreds of milliseconds before HTML download starts.',
        'Catch Broken Destinations Early: Spot redirects that terminate on 404 Not Found, 403 Forbidden, or 5xx errors after site updates.',
      ],
      benchmarks: [
        {
          label: '301 / 308 Permanent',
          range: '1 Hop -> 200 OK',
          color: '#00ff88',
          note: 'Ideal canonical redirect transferring search ranking signals cleanly',
        },
        {
          label: '302 / 307 Temporary',
          range: 'Short-Term Only',
          color: '#00e5ff',
          note: 'Keeps original URL indexed; switch to 301 for permanent moves',
        },
        {
          label: 'Chain >= 2 Hops or Loop',
          range: 'Needs Fix',
          color: '#ffb700',
          note: 'Adds latency and wastes crawl budget; flatten to one direct redirect',
        },
      ],
      relatedTools: [
        {
          to: '/ttfb-test',
          label: 'Free TTFB Test',
          desc: 'Measure the server response speed of your final destination URL after redirects.',
        },
        {
          to: '/fullsite-report',
          label: 'Lighthouse SEO & Speed Audit',
          desc: 'Check canonical tags, crawlability, and Core Web Vitals on the landing page.',
        },
        {
          to: '/dns-checker',
          label: 'DNS Record Checker',
          desc: 'Verify A/CNAME records if a domain redirects unexpectedly or fails to resolve.',
        },
      ],
    },
    faqs: [
      {
        question: 'What is the difference between a 301 and a 302 redirect for SEO?',
        answer:
          'A 301 redirect signals a permanent URL move so search engines index the destination URL and consolidate ranking signals there. A 302 redirect indicates a temporary move and usually keeps the source URL in search results.',
      },
      {
        question: 'How many redirect hops are acceptable?',
        answer:
          'Zero redirects on internal links is best, and at most 1 direct 301 hop for canonicalization (such as http to https or www to non-www). Chains of 2 or more hops add latency and weaken crawl efficiency.',
      },
      {
        question: 'How do I diagnose and fix a redirect loop?',
        answer:
          'Trace the chain to see which two URLs bounce back and forth. Common fixes include switching Cloudflare SSL from Flexible to Full (Strict), aligning trailing-slash rules in Apache/Nginx, and updating hardcoded canonical URLs.',
      },
      {
        question: 'Can a redirect checker catch 404 or 500 destination errors?',
        answer:
          'Yes. MonitorMyHost traces the entire path and displays the final HTTP status code so you can spot redirects that land on 403, 404, or 5xx error pages.',
      },
    ],
  },
  {
    path: '/whois-lookup',
    canonical: `${CANONICAL_HOST}/whois-lookup`,
    toolId: 'whois',
    title: 'Free WHOIS Lookup — Domain Expiry & Registrar Checker | MonitorMyHost',
    ogTitle: 'Free WHOIS Lookup — Domain Expiry & Registrar Checker | MonitorMyHost',
    twitterTitle: 'Free WHOIS Lookup — Domain Expiry & Registrar Checker | MonitorMyHost',
    description:
      'Run a free WHOIS lookup on MonitorMyHost. Check domain registration and expiration dates, registrar details, EPP status locks, DNSSEC, and nameservers.',
    keywords:
      'free WHOIS lookup, domain WHOIS checker, domain registration lookup, domain expiry checker, WHOIS search tool, domain expiration date check, MonitorMyHost',
    h1: 'Free WHOIS Lookup & Domain Expiry Checker',
    summary:
      'Query domain registration and RDAP records to check registrar details, creation and expiration dates, EPP transfer locks, DNSSEC signing, and nameservers.',
    sitemap: {
      changefreq: 'weekly',
      priority: 0.9,
    },
    structuredData: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'MonitorMyHost Free WHOIS & RDAP Domain Lookup',
        url: `${CANONICAL_HOST}/whois-lookup`,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'All',
        browserRequirements: 'Requires JavaScript. Requires HTML5.',
        description:
          'Free WHOIS search tool returning domain registrar info, registration and expiration dates, domain age, EPP lock codes, DNSSEC status, and nameservers.',
        image: `${CANONICAL_HOST}/og-image.png`,
        screenshot: `${CANONICAL_HOST}/og-image.png`,
        provider: { '@id': `${CANONICAL_HOST}/#organization` },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
        },
      },
      makeBreadcrumb([
        { name: 'MonitorMyHost', url: CANONICAL_HOST },
        { name: 'Free WHOIS Lookup', url: `${CANONICAL_HOST}/whois-lookup` },
      ]),
    ],
    explanation: {
      overview:
        'WHOIS and modern RDAP (Registration Data Access Protocol) queries reveal who manages a domain’s registration, when it expires, which nameservers control its DNS, and whether registrar security locks are active. MonitorMyHost’s free WHOIS lookup tool parses raw registry records into a clear domain health and expiry report.',
      howItWorksTitle: 'How to Check Domain WHOIS & Expiration Details',
      howItWorks: [
        {
          title: '1. Enter Any Domain Name',
          detail:
            'Type a domain such as example.com (subdomains automatically normalize to the queryable domain) and click Run Check.',
        },
        {
          title: '2. Review Dates, Age & Registrar',
          detail:
            'See registration date, last updated date, exact expiration countdown in days, domain age, and the accredited registrar.',
        },
        {
          title: '3. Audit EPP Locks, Nameservers & DNSSEC',
          detail:
            'Confirm protective locks (such as clientTransferProhibited), redundant nameservers, and DNSSEC delegation status.',
        },
      ],
      breakdownTitle: 'How to Interpret WHOIS & RDAP Records',
      breakdownItems: [
        {
          name: 'Registration, Update & Expiration Dates',
          detail:
            'Tracks when a domain was first created (domain age), recently modified, and when it expires. Setting auto-renew and checking domains within 90 days of expiry prevents sudden site and email blackouts.',
        },
        {
          name: 'Registrar & Authoritative Nameservers',
          detail:
            'Identifies which ICANN-accredited registrar holds billing/transfer control and which nameservers answer DNS queries. At least two redundant nameservers are recommended.',
        },
        {
          name: 'EPP Domain Status Codes',
          detail:
            'Protective codes like clientTransferProhibited and clientDeleteProhibited guard against hijacking. Warning codes like clientHold, serverHold, or redemptionPeriod mean the domain is suspended or expired.',
        },
        {
          name: 'Privacy-Protected (GDPR) WHOIS Records',
          detail:
            'Under GDPR and ICANN privacy rules, personal registrant names, phone numbers, and emails are commonly replaced with "Redacted for Privacy" or registrar proxy contacts. Technical dates, registrar, status, and nameservers remain visible.',
        },
      ],
      importance: [
        'Prevent Accidental Domain Expiry: Spot domains approaching expiration before DNS stops resolving and customers lose access.',
        'Verify Security Locks & DNSSEC: Confirm transfer/delete locks and DNSSEC signatures are active against unauthorized domain changes.',
        'Speed Up Transfers & Troubleshooting: Check registrar ownership and nameserver delegation before starting a domain or DNS migration.',
      ],
      benchmarks: [
        {
          label: 'Active & Locked',
          range: 'clientTransferProhibited',
          color: '#00ff88',
          note: 'Domain is active and protected against unauthorized transfers',
        },
        {
          label: 'Renewal Window',
          range: '< 30–90 Days Left',
          color: '#ffb700',
          note: 'Verify auto-renew and payment method with your registrar',
        },
        {
          label: 'Hold / Redemption',
          range: 'clientHold / Redemption',
          color: '#ff4d4d',
          note: 'Domain is suspended or expired; contact registrar urgently to restore',
        },
      ],
      relatedTools: [
        {
          to: '/dns-checker',
          label: 'Free DNS Checker',
          desc: 'Inspect live A, MX, TXT, NS, and DS/DNSKEY records configured on those nameservers.',
        },
        {
          to: '/redirection-checker',
          label: 'Redirect Checker',
          desc: 'Confirm how HTTP/HTTPS traffic forwards once the domain resolves.',
        },
        {
          to: '/reviews',
          label: 'Web Hosting Reviews',
          desc: 'See uptime and speed telemetry for major hosting and domain platforms.',
        },
      ],
    },
    faqs: [
      {
        question: 'What does a WHOIS lookup show?',
        answer:
          'A WHOIS / RDAP lookup returns the domain registrar, registration date, last updated date, expiration date, domain age, EPP domain status codes, DNSSEC status, and authoritative nameservers.',
      },
      {
        question: 'Why are personal owner details hidden in WHOIS results?',
        answer:
          'Because of GDPR and modern ICANN privacy policies, most registrars automatically redact individual registrant names, street addresses, and personal emails unless a corporate entity publishes them.',
      },
      {
        question: 'What happens when a domain enters clientHold or redemptionPeriod?',
        answer:
          'clientHold or serverHold suspends DNS resolution so the website and email stop working. redemptionPeriod means the domain expired past its grace period and requires paying a registrar restoration fee before public release.',
      },
      {
        question: 'How do I check if a domain is protected from hijacking?',
        answer:
          'Look for EPP status codes such as clientTransferProhibited, clientUpdateProhibited, and clientDeleteProhibited, along with an active DNSSEC delegation.',
      },
    ],
  },
  {
    path: '/uptime-monitor',
    canonical: `${CANONICAL_HOST}/uptime-monitor`,
    toolId: 'uptime',
    title: 'Free Website Uptime Monitor – Track Website Availability | MonitorMyHost',
    ogTitle: 'Free Website Uptime Monitor – Track Website Availability | MonitorMyHost',
    twitterTitle: 'Free Website Uptime Monitor – Track Website Availability | MonitorMyHost',
    description:
      'Monitor your website uptime for free with MonitorMyHost. Track website availability, detect downtime, monitor response times, and receive email alerts.',
    keywords:
      'free uptime monitor, free website uptime monitoring, website uptime checker, website availability monitoring, website downtime monitoring, uptime monitoring tool, website monitoring service, server uptime monitoring, HTTP uptime monitoring',
    h1: 'Free Website Uptime Monitor – Monitor Your Website 24/7',
    summary:
      "Monitor your website's availability, detect downtime, track uptime history, and receive email alerts when your website becomes unavailable.",
    sitemap: {
      changefreq: 'weekly',
      priority: 0.9,
    },
    faqs: UPTIME_MONITOR_FAQS,
    structuredData: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'MonitorMyHost Free Website Uptime Monitor',
        url: `${CANONICAL_HOST}/uptime-monitor`,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'All',
        browserRequirements: 'Requires JavaScript. Requires HTML5.',
        description:
          'Free website uptime monitoring service that checks website availability with automated HTTP requests, tracks response times and uptime percentages, and sends email alerts on downtime.',
        image: `${CANONICAL_HOST}/og-image.png`,
        screenshot: `${CANONICAL_HOST}/og-image.png`,
        provider: { '@id': `${CANONICAL_HOST}/#organization` },
        featureList: [
          '24/7 HTTP & HTTPS Website Availability Monitoring',
          'Automated Scheduled HTTP Checks',
          'Downtime & Error Detection',
          'Uptime Percentage & Availability Timeline Tracking',
          'Response Time, DNS, TCP & TTFB Breakdown',
          'Email Downtime Notifications',
          'Paginated Check History & Monthly Uptime Rollups',
        ],
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
        },
      },
      makeBreadcrumb([
        { name: 'MonitorMyHost', url: CANONICAL_HOST },
        { name: 'Free Website Uptime Monitor', url: `${CANONICAL_HOST}/uptime-monitor` },
      ]),
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: UPTIME_MONITOR_FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  },
  {
    path: '/about',
    canonical: `${CANONICAL_HOST}/about`,
    title: 'About MonitorMyHost — Free Uptime Monitor & Performance Tools',
    ogTitle: 'About MonitorMyHost — Free Uptime Monitor & Performance Tools',
    twitterTitle: 'About MonitorMyHost — Free Uptime Monitor & Performance Tools',
    description:
      'Learn how MonitorMyHost delivers free website uptime monitoring, multi-region TTFB testing, Google Lighthouse Core Web Vitals audits, DNS lookup, redirect tracing, and WHOIS checks.',
    keywords:
      'about MonitorMyHost, MonitorMyHost, free website uptime monitor, website monitoring tool, multi-region TTFB test, Core Web Vitals checker, DNS lookup, redirect checker, WHOIS lookup',
    h1: 'Free Website Uptime Monitoring, TTFB Test & Speed Analysis',
    summary:
      'MonitorMyHost delivers real-time visibility into website uptime, Time to First Byte (TTFB), Core Web Vitals, DNS records, HTTP redirects, and domain WHOIS status.',
    sitemap: {
      changefreq: 'monthly',
      priority: 0.8,
    },
    structuredData: [
      ORGANIZATION_SCHEMA,
      {
        '@context': 'https://schema.org',
        '@type': 'AboutPage',
        name: 'About MonitorMyHost',
        url: `${CANONICAL_HOST}/about`,
        isPartOf: { '@id': `${CANONICAL_HOST}/#website` },
        about: { '@id': `${CANONICAL_HOST}/#organization` },
        description:
          'Overview of MonitorMyHost, our multi-region diagnostic toolkit, and our free website uptime monitoring platform.',
      },
      makeBreadcrumb([
        { name: 'MonitorMyHost', url: CANONICAL_HOST },
        { name: 'About MonitorMyHost', url: `${CANONICAL_HOST}/about` },
      ]),
    ],
  },
  {
    path: '/contact',
    canonical: `${CANONICAL_HOST}/contact`,
    title: 'Contact MonitorMyHost — Technical Support & Inquiries',
    ogTitle: 'Contact MonitorMyHost — Technical Support & Inquiries',
    twitterTitle: 'Contact MonitorMyHost — Technical Support & Inquiries',
    description:
      'Contact the MonitorMyHost team for technical support, website uptime monitoring questions, API assistance, or feedback on our free diagnostic tools.',
    keywords:
      'contact MonitorMyHost, MonitorMyHost support, website monitoring support, uptime monitor help, diagnostic tools feedback',
    h1: 'Contact MonitorMyHost Support & Inquiries',
    summary:
      'Questions about MonitorMyHost uptime monitoring, TTFB diagnostics, or plan limits? Reach our technical team directly.',
    sitemap: {
      changefreq: 'monthly',
      priority: 0.8,
    },
    structuredData: [
      {
        '@context': 'https://schema.org',
        '@type': 'ContactPage',
        name: 'MonitorMyHost Contact & Support',
        url: `${CANONICAL_HOST}/contact`,
        isPartOf: { '@id': `${CANONICAL_HOST}/#website` },
        description: 'Direct contact channels for MonitorMyHost technical assistance and platform inquiries.',
      },
      ORGANIZATION_SCHEMA,
      makeBreadcrumb([
        { name: 'MonitorMyHost', url: CANONICAL_HOST },
        { name: 'Contact', url: `${CANONICAL_HOST}/contact` },
      ]),
    ],
  },
  {
    path: '/privacy',
    canonical: `${CANONICAL_HOST}/privacy`,
    title: 'Privacy Policy — MonitorMyHost',
    ogTitle: 'Privacy Policy — MonitorMyHost',
    twitterTitle: 'Privacy Policy — MonitorMyHost',
    description:
      'Learn how MonitorMyHost collects, uses, stores, and protects account details, monitoring targets, telemetry records, and essential session cookies.',
    keywords: 'MonitorMyHost privacy policy, privacy policy, data protection, uptime monitor privacy',
    h1: 'Privacy Policy',
    summary:
      'Clear disclosure of how account information and monitoring telemetry are collected, processed, and protected on MonitorMyHost.',
    sitemap: {
      changefreq: 'monthly',
      priority: 0.5,
    },
    structuredData: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'MonitorMyHost Privacy Policy',
        url: `${CANONICAL_HOST}/privacy`,
        isPartOf: { '@id': `${CANONICAL_HOST}/#website` },
        description: 'Privacy policy and data protection practices for MonitorMyHost.',
      },
      ORGANIZATION_SCHEMA,
      makeBreadcrumb([
        { name: 'MonitorMyHost', url: CANONICAL_HOST },
        { name: 'Privacy Policy', url: `${CANONICAL_HOST}/privacy` },
      ]),
    ],
  },
  {
    path: '/terms',
    canonical: `${CANONICAL_HOST}/terms`,
    title: 'Terms of Use — MonitorMyHost',
    ogTitle: 'Terms of Use — MonitorMyHost',
    twitterTitle: 'Terms of Use — MonitorMyHost',
    description:
      'Read the Terms of Use governing access to MonitorMyHost website uptime monitoring, TTFB testing, Lighthouse audits, and domain diagnostic tools.',
    keywords: 'MonitorMyHost terms of use, terms of service, website monitoring terms',
    h1: 'Terms of Use',
    summary:
      'Terms and conditions governing the use of MonitorMyHost uptime monitoring and diagnostic services.',
    sitemap: {
      changefreq: 'monthly',
      priority: 0.5,
    },
    structuredData: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'MonitorMyHost Terms of Use',
        url: `${CANONICAL_HOST}/terms`,
        isPartOf: { '@id': `${CANONICAL_HOST}/#website` },
        description: 'Terms of Use governing MonitorMyHost services.',
      },
      ORGANIZATION_SCHEMA,
      makeBreadcrumb([
        { name: 'MonitorMyHost', url: CANONICAL_HOST },
        { name: 'Terms of Use', url: `${CANONICAL_HOST}/terms` },
      ]),
    ],
  },
  {
    path: '/reviews',
    canonical: `${CANONICAL_HOST}/reviews`,
    title: 'Web Hosting Reviews with Real Uptime & Speed Data | MonitorMyHost',
    ogTitle: 'Web Hosting Reviews with Real Uptime & Speed Data | MonitorMyHost',
    twitterTitle: 'Web Hosting Reviews with Real Uptime & Speed Data | MonitorMyHost',
    description:
      'Independent web hosting reviews backed by continuous 24/7 uptime monitoring, average response times, and real speed benchmarks from MonitorMyHost.',
    keywords:
      'web hosting reviews, hosting uptime data, MonitorMyHost reviews, web hosting speed test, hosting uptime monitoring',
    h1: 'Web Hosting Reviews: Real Uptime & Speed Data',
    summary:
      'Independent hosting reviews backed by continuous uptime checks, response-time percentiles, and real performance benchmarks.',
    sitemap: {
      changefreq: 'daily',
      priority: 0.9,
    },
    structuredData: [
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Web Hosting Reviews & Performance Benchmarks',
        description:
          'Independent web hosting reviews backed by continuous uptime monitoring and speed testing telemetry from MonitorMyHost.',
        url: `${CANONICAL_HOST}/reviews`,
      },
      makeBreadcrumb([
        { name: 'MonitorMyHost', url: CANONICAL_HOST },
        { name: 'Hosting Reviews', url: `${CANONICAL_HOST}/reviews` },
      ]),
    ],
  },
];

/**
 * Builds rich, dynamic SEO metadata and Schema.org JSON-LD for a single hosting review detail page.
 * @param {Object} review - The full HostingReview object from GET /review/:slug
 * @param {string} slug - Route slug
 */
export function buildReviewDetailMetadata(review, slug) {
  const currentYear = new Date().getFullYear();
  const provider = review?.providerName || 'Hosting Provider';
  const checks = review?.stats?.checks?.total ? Intl.NumberFormat('en-US').format(review.stats.checks.total) : '100+';
  const uptime = review?.stats?.uptime?.percentage != null ? `${review.stats.uptime.percentage}%` : '99.9%';
  const avg = review?.stats?.responseTime?.avg != null ? Math.round(review.stats.responseTime.avg) : '350';

  const rawTitle = `${provider} Review ${currentYear}: Uptime & Speed | MonitorMyHost`;
  const title = rawTitle.length <= 65 ? rawTitle : `${truncateAtWord(provider, 24)} Review ${currentYear} | MonitorMyHost`;
  const rawDescription = `${provider} averaged ${uptime} uptime and ${avg}ms response across ${checks} checks on MonitorMyHost. Read our uptime data, pros, cons, and pricing.`;
  const description = truncateAtWord(rawDescription, 158);
  const canonical = `${CANONICAL_HOST}/reviews/${slug}`;
  const rawLogo = review?.image || review?.extra?.logoUrl || review?.extra?.image;
  let logo = `${CANONICAL_HOST}/og-image.png`;
  if (rawLogo && typeof rawLogo === 'string') {
    const trimmed = rawLogo.trim();
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      logo = trimmed;
    } else if (trimmed.startsWith('/')) {
      logo = `https://api.monitormyhost.com${trimmed}`;
    }
  }

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'Review',
      itemReviewed: {
        '@type': 'Service',
        name: `${provider} Hosting`,
        description: review?.extra?.bestFor ? `Web hosting optimized for ${review.extra.bestFor}` : `${provider} web hosting services`,
        ...(review?.extra?.affiliateUrl ? { url: review.extra.affiliateUrl } : {}),
      },
      reviewRating: {
        '@type': 'Rating',
        ratingValue: String(review?.rating ?? 4.8),
        bestRating: '5',
        worstRating: '1',
      },
      author: review?.extra?.expert?.name
        ? {
            '@type': 'Person',
            name: review.extra.expert.name,
            jobTitle: review.extra.expert.title || 'Web Performance Analyst',
          }
        : {
            '@type': 'Organization',
            name: 'MonitorMyHost',
            url: CANONICAL_HOST,
          },
      datePublished: review?.publishedAt ? new Date(review.publishedAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      dateModified: review?.statsUpdatedAt ? new Date(review.statsUpdatedAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      publisher: {
        '@type': 'Organization',
        name: 'MonitorMyHost',
        url: CANONICAL_HOST,
        logo: `${CANONICAL_HOST}/favicon.svg`,
      },
      headline: review?.title || `${provider} Review & Real Performance Data`,
    },
    makeBreadcrumb([
      { name: 'MonitorMyHost', url: CANONICAL_HOST },
      { name: 'Hosting Reviews', url: `${CANONICAL_HOST}/reviews` },
      { name: provider, url: canonical },
    ]),
  ];

  if (Array.isArray(review?.extra?.faqs) && review.extra.faqs.length > 0) {
    structuredData.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: review.extra.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  return {
    title,
    ogTitle: title,
    twitterTitle: title,
    description,
    keywords: `${provider.toLowerCase()} review, ${provider.toLowerCase()} uptime, ${provider.toLowerCase()} speed test, ${provider.toLowerCase()} performance, web hosting reviews, MonitorMyHost`,
    canonical,
    ogType: 'article',
    ogImage: logo,
    structuredData,
  };
}

/**
 * Match a pathname to its canonical route definition
 */
export function getRouteMetadata(pathname = '/', reviewData = null) {
  const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '').split('?')[0];
  const legacyAliases = {
    '/tools/ttfb': '/ttfb-test',
    '/tools/lighthouse': '/fullsite-report',
    '/tools/dns': '/dns-checker',
    '/tools/redirects': '/redirection-checker',
    '/tools/whois': '/whois-lookup',
    '/tools': '/ttfb-test',
    '/demo': '/ttfb-test',
    '/privacy-policy': '/privacy',
    '/terms-of-service': '/terms',
    '/terms-of-use': '/terms',
    '/hosting-reviews': '/reviews',
    '/uptime': '/uptime-monitor',
  };
  const targetPath = legacyAliases[cleanPath] || cleanPath;
  const matched = PUBLIC_ROUTES.find((r) => r.path === targetPath);
  if (matched) return matched;

  if (targetPath.startsWith('/reviews/') || targetPath.startsWith('/hosting-reviews/')) {
    const slug = targetPath.startsWith('/reviews/')
      ? targetPath.replace('/reviews/', '')
      : targetPath.replace('/hosting-reviews/', '');
    const canonicalPath = `/reviews/${slug}`;
    const review = reviewData || SEED_REVIEWS_MAP[slug];
    if (review) {
      const meta = buildReviewDetailMetadata(review, slug);
      return { path: canonicalPath, ...meta };
    }

    const providerName = slug.replace(/-review$/, '').replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    const currentYear = new Date().getFullYear();
    const title = truncateAtWord(`${providerName} Review ${currentYear}: Uptime & Speed | MonitorMyHost`, 65);
    const description = truncateAtWord(
      `Real uptime and speed test results for ${providerName} on MonitorMyHost. 24/7 monitoring data, performance scores, pros, cons, and pricing.`,
      158,
    );
    const canonical = `${CANONICAL_HOST}/reviews/${slug}`;
    return {
      path: canonicalPath,
      canonical,
      title,
      ogTitle: title,
      twitterTitle: title,
      description,
      keywords: `${providerName.toLowerCase()} review, ${providerName.toLowerCase()} uptime, web hosting reviews, MonitorMyHost`,
      ogType: 'article',
      ogImage: `${CANONICAL_HOST}/og-image.png`,
    };
  }

  return null;
}

/**
 * Generate XML sitemap containing canonical public URLs plus any dynamic review URLs
 */
export function generateSitemapXml(extraRoutes = []) {
  const today = new Date().toISOString().split('T')[0];
  const allRoutes = [...PUBLIC_ROUTES, ...extraRoutes];
  const urlsXml = allRoutes
    .map(
      (route) => `  <url>
    <loc>${route.canonical}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${route.sitemap?.changefreq || route.changefreq || 'weekly'}</changefreq>
    <priority>${(route.sitemap?.priority || route.priority || 0.8).toFixed(1)}</priority>
  </url>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>`;
}

/**
 * Generate robots.txt
 * dashboard.monitormyhost.com has noindex via meta + X-Robots-Tag header,
 * and must NOT be Disallowed in robots.txt so crawlers can discover the noindex header.
 */
export function generateRobotsTxt() {
  return `# MonitorMyHost Robots Policy
User-agent: *
Allow: /

# Canonical Sitemap (public canonical routes)
Sitemap: ${CANONICAL_HOST}/sitemap.xml
`;
}

/**
 * Get list of paths for build-time static prerendering
 */
export function getPrerenderRoutes() {
  return PUBLIC_ROUTES.map((r) => r.path);
}

export default PUBLIC_ROUTES;

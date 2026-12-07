/**
 * Static illustrative sample data and copy for the public /uptime-monitor landing page.
 * All telemetry values are hardcoded illustrative examples — no backend API calls or live user data.
 */

export const HERO_SAMPLE_MONITOR = Object.freeze({
  url: 'https://example.com',
  hostname: 'example.com',
  status: 'UP',
  statusLabel: 'Operational',
  httpStatus: 'HTTP 200 OK',
  uptime: '99.98%',
  responseTime: '142 ms',
  interval: 'Every 15 min',
  lastChecked: 'Just now',
  dnsMs: 9,
  tcpMs: 19,
  serverWaitMs: 91,
  downloadMs: 23,
});

export const UPTIME_FLOW_NODES = Object.freeze([
  { step: '01', label: 'Website', sub: 'Your domain or API URL', tone: 'cyan' },
  { step: '02', label: 'Monitoring Server', sub: 'Scheduled backend runner', tone: 'cyan' },
  { step: '03', label: 'HTTP Request', sub: 'Automated GET check', tone: 'cyan' },
  { step: '04', label: 'Response Check', sub: 'Status & latency timing', tone: 'green' },
  { step: '05', label: 'UP/DOWN Status', sub: 'Availability recorded', tone: 'green' },
  { step: '06', label: 'Email Alert', sub: 'Sent on downtime', tone: 'orange' },
]);

export const MONITORING_STEPS = Object.freeze([
  {
    number: '01',
    icon: 'globe',
    title: 'Add Your Website',
    description:
      'Enter your website or API URL (HTTP or HTTPS) and choose your monitoring interval. Free accounts start with 15-minute, 30-minute, and 1-hour check schedules.',
  },
  {
    number: '02',
    icon: 'activity',
    title: 'Automated Website Checks',
    description:
      'Our monitoring runner periodically sends automated HTTP requests to your website, verifying status codes and measuring DNS lookup, TCP connection, and TTFB timings.',
  },
  {
    number: '03',
    icon: 'alert',
    title: 'Detect Downtime',
    description:
      'When your website times out, fails DNS or TLS verification, or returns an unsuccessful 4xx/5xx response, MonitorMyHost retries transient errors and logs the failure.',
  },
  {
    number: '04',
    icon: 'chart',
    title: 'Track Uptime and Response Time',
    description:
      'Review uptime percentages, response time trends, latency breakdowns, availability timelines, check history, and monthly rollups from one unified dashboard.',
  },
  {
    number: '05',
    icon: 'mail',
    title: 'Get Email Alerts',
    description:
      'Receive email notifications when your website becomes unavailable so you can inspect hosting, server, or DNS issues before visitors are impacted.',
  },
]);

export const DASHBOARD_SUMMARY_CARDS = Object.freeze([
  {
    key: 'total',
    label: 'Total Monitors',
    value: '5',
    note: 'Active sample endpoints',
    tone: 'cyan',
  },
  {
    key: 'operational',
    label: 'Operational',
    value: '4',
    note: 'Responding 2xx / 3xx OK',
    tone: 'green',
  },
  {
    key: 'down',
    label: 'Down',
    value: '1',
    note: 'Requires attention',
    tone: 'red',
  },
  {
    key: 'avgUptime',
    label: 'Average Uptime',
    value: '99.95%',
    note: 'Operational targets (30d)',
    tone: 'cyan',
  },
]);

export const SAMPLE_MONITORS = Object.freeze([
  {
    id: 'mon-example',
    website: 'example.com',
    url: 'https://example.com',
    status: 'Operational',
    isDown: false,
    httpStatus: 'HTTP 200 OK',
    uptime: '99.99%',
    responseTime: '142 ms',
    avgResponseMs: 142,
    ttfbMs: 112,
    dnsMs: 8,
    tcpMs: 18,
    serverWaitMs: 86,
    downloadMs: 30,
    ipAddress: '93.184.216.34 (IPv4)',
    provider: 'Edgecast Infrastructure',
    location: 'North America',
    interval: 'Every 15 min',
    lastChecked: 'Just now',
    lastCheckedFull: 'Sample check · Just now',
    summaryLine: 'Responded in 142 ms (fast) and returned a valid response.',
    historySeries: [
      { label: 'Mon', uptime: 100.0, ms: 138 },
      { label: 'Tue', uptime: 100.0, ms: 146 },
      { label: 'Wed', uptime: 100.0, ms: 134 },
      { label: 'Thu', uptime: 99.93, ms: 162 },
      { label: 'Fri', uptime: 100.0, ms: 141 },
      { label: 'Sat', uptime: 100.0, ms: 136 },
      { label: 'Sun', uptime: 99.99, ms: 142 },
    ],
    timelineBlocks: [
      'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up',
      'up', 'up', 'up', 'up', 'slow', 'up', 'up', 'up', 'up', 'up',
      'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up',
    ],
    recentChecks: [
      { time: 'Just now', status: 'Up', http: 'HTTP 200', latency: '142 ms' },
      { time: '15 min ago', status: 'Up', http: 'HTTP 200', latency: '136 ms' },
      { time: '30 min ago', status: 'Up', http: 'HTTP 200', latency: '149 ms' },
      { time: '45 min ago', status: 'Up', http: 'HTTP 200', latency: '139 ms' },
    ],
    downtimeEvents: [
      {
        title: 'Brief 503 origin spike (recovered)',
        reason: 'HTTP 503 Service Unavailable',
        when: '3 days ago · 03:15 UTC',
        duration: '1 min',
        resolved: true,
      },
    ],
  },
  {
    id: 'mon-portfolio',
    website: 'myportfolio.dev',
    url: 'https://myportfolio.dev',
    status: 'Operational',
    isDown: false,
    httpStatus: 'HTTP 200 OK',
    uptime: '99.95%',
    responseTime: '186 ms',
    avgResponseMs: 186,
    ttfbMs: 148,
    dnsMs: 11,
    tcpMs: 24,
    serverWaitMs: 113,
    downloadMs: 38,
    ipAddress: '104.21.48.190 (IPv4)',
    provider: 'Cloudflare Network',
    location: 'Frankfurt, Germany',
    interval: 'Every 15 min',
    lastChecked: '1 min ago',
    lastCheckedFull: 'Sample check · 1 min ago',
    summaryLine: 'Responded in 186 ms (fast) and returned a valid response.',
    historySeries: [
      { label: 'Mon', uptime: 100.0, ms: 179 },
      { label: 'Tue', uptime: 99.85, ms: 204 },
      { label: 'Wed', uptime: 100.0, ms: 181 },
      { label: 'Thu', uptime: 100.0, ms: 175 },
      { label: 'Fri', uptime: 99.9, ms: 194 },
      { label: 'Sat', uptime: 100.0, ms: 183 },
      { label: 'Sun', uptime: 99.95, ms: 186 },
    ],
    timelineBlocks: [
      'up', 'up', 'up', 'up', 'up', 'up', 'slow', 'up', 'up', 'up',
      'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up',
      'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up',
    ],
    recentChecks: [
      { time: '1 min ago', status: 'Up', http: 'HTTP 200', latency: '186 ms' },
      { time: '16 min ago', status: 'Up', http: 'HTTP 200', latency: '181 ms' },
      { time: '31 min ago', status: 'Up', http: 'HTTP 200', latency: '192 ms' },
      { time: '46 min ago', status: 'Up', http: 'HTTP 200', latency: '177 ms' },
    ],
    downtimeEvents: [
      {
        title: 'TLS handshake timeout during deploy',
        reason: 'Connection timed out',
        when: '5 days ago · 14:20 UTC',
        duration: '15 min',
        resolved: true,
      },
    ],
  },
  {
    id: 'mon-shop',
    website: 'shop-example.com',
    url: 'https://shop-example.com',
    status: 'Down',
    isDown: true,
    httpStatus: 'TIMEOUT',
    uptime: '92.40%',
    responseTime: 'Timeout',
    avgResponseMs: 640,
    ttfbMs: null,
    dnsMs: 14,
    tcpMs: null,
    serverWaitMs: 0,
    downloadMs: 0,
    ipAddress: '198.51.100.42 (IPv4)',
    provider: 'Example Cloud Hosting',
    location: 'Singapore',
    interval: 'Every 15 min',
    lastChecked: '1 min ago',
    lastCheckedFull: 'Sample check · 1 min ago',
    summaryLine: 'Probe failed to connect: Connection timed out after 10,000 ms (ETIMEDOUT).',
    historySeries: [
      { label: 'Mon', uptime: 99.6, ms: 310 },
      { label: 'Tue', uptime: 99.4, ms: 340 },
      { label: 'Wed', uptime: 98.2, ms: 490 },
      { label: 'Thu', uptime: 96.5, ms: 580 },
      { label: 'Fri', uptime: 93.0, ms: 720 },
      { label: 'Sat', uptime: 86.0, ms: 890 },
      { label: 'Sun', uptime: 92.4, ms: 640 },
    ],
    timelineBlocks: [
      'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up', 'slow',
      'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up', 'slow', 'up',
      'up', 'up', 'up', 'up', 'down', 'down', 'up', 'up', 'down', 'down',
    ],
    recentChecks: [
      { time: '1 min ago', status: 'Down', http: 'ETIMEDOUT', latency: 'Timeout' },
      { time: '16 min ago', status: 'Down', http: 'HTTP 504', latency: 'Timeout' },
      { time: '31 min ago', status: 'Slow', http: 'HTTP 200', latency: '1.48 s' },
      { time: '46 min ago', status: 'Up', http: 'HTTP 200', latency: '412 ms' },
    ],
    downtimeEvents: [
      {
        title: 'Origin server connection timeout',
        reason: 'TIMEOUT (ETIMEDOUT) — Email alert dispatched',
        when: '1 min ago · Ongoing',
        duration: 'Ongoing',
        resolved: false,
      },
      {
        title: 'Gateway timeout from upstream worker',
        reason: 'HTTP 504 Gateway Timeout',
        when: '2 days ago · 09:40 UTC',
        duration: '30 min',
        resolved: true,
      },
    ],
  },
  {
    id: 'mon-api',
    website: 'api-example.com',
    url: 'https://api-example.com/health',
    status: 'Operational',
    isDown: false,
    httpStatus: 'HTTP 200 OK',
    uptime: '99.98%',
    responseTime: '98 ms',
    avgResponseMs: 98,
    ttfbMs: 82,
    dnsMs: 6,
    tcpMs: 14,
    serverWaitMs: 62,
    downloadMs: 16,
    ipAddress: '203.0.113.18 (IPv4)',
    provider: 'AWS EC2 (Mumbai)',
    location: 'Mumbai, India',
    interval: 'Every 15 min',
    lastChecked: 'Just now',
    lastCheckedFull: 'Sample check · Just now',
    summaryLine: 'Responded in 98 ms (fast) and returned a valid response.',
    historySeries: [
      { label: 'Mon', uptime: 100.0, ms: 94 },
      { label: 'Tue', uptime: 100.0, ms: 99 },
      { label: 'Wed', uptime: 100.0, ms: 96 },
      { label: 'Thu', uptime: 100.0, ms: 102 },
      { label: 'Fri', uptime: 99.94, ms: 108 },
      { label: 'Sat', uptime: 100.0, ms: 95 },
      { label: 'Sun', uptime: 99.98, ms: 98 },
    ],
    timelineBlocks: [
      'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up',
      'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up',
      'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up',
    ],
    recentChecks: [
      { time: 'Just now', status: 'Up', http: 'HTTP 200', latency: '98 ms' },
      { time: '15 min ago', status: 'Up', http: 'HTTP 200', latency: '95 ms' },
      { time: '30 min ago', status: 'Up', http: 'HTTP 200', latency: '101 ms' },
      { time: '45 min ago', status: 'Up', http: 'HTTP 200', latency: '96 ms' },
    ],
    downtimeEvents: [
      {
        title: 'Scheduled API container restart',
        reason: 'Connection reset (ECONNRESET)',
        when: '6 days ago · 01:05 UTC',
        duration: '1 min',
        resolved: true,
      },
    ],
  },
  {
    id: 'mon-blog',
    website: 'blog-example.com',
    url: 'https://blog-example.com',
    status: 'Operational',
    isDown: false,
    httpStatus: 'HTTP 200 OK',
    uptime: '99.90%',
    responseTime: '215 ms',
    avgResponseMs: 215,
    ttfbMs: 174,
    dnsMs: 12,
    tcpMs: 28,
    serverWaitMs: 134,
    downloadMs: 41,
    ipAddress: '192.0.2.77 (IPv4)',
    provider: 'DigitalOcean, LLC',
    location: 'Toronto, Canada',
    interval: 'Every 30 min',
    lastChecked: '2 min ago',
    lastCheckedFull: 'Sample check · 2 min ago',
    summaryLine: 'Responded in 215 ms (fast) and returned a valid response.',
    historySeries: [
      { label: 'Mon', uptime: 99.8, ms: 224 },
      { label: 'Tue', uptime: 100.0, ms: 210 },
      { label: 'Wed', uptime: 99.9, ms: 219 },
      { label: 'Thu', uptime: 100.0, ms: 205 },
      { label: 'Fri', uptime: 99.8, ms: 228 },
      { label: 'Sat', uptime: 100.0, ms: 212 },
      { label: 'Sun', uptime: 99.9, ms: 215 },
    ],
    timelineBlocks: [
      'up', 'up', 'up', 'up', 'up', 'up', 'up', 'slow', 'up', 'up',
      'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up',
      'up', 'up', 'slow', 'up', 'up', 'up', 'up', 'up', 'up', 'up',
    ],
    recentChecks: [
      { time: '2 min ago', status: 'Up', http: 'HTTP 200', latency: '215 ms' },
      { time: '32 min ago', status: 'Up', http: 'HTTP 200', latency: '208 ms' },
      { time: '1 hour ago', status: 'Up', http: 'HTTP 200', latency: '221 ms' },
      { time: '2 hours ago', status: 'Up', http: 'HTTP 200', latency: '219 ms' },
    ],
    downtimeEvents: [
      {
        title: 'Database backup CPU spike',
        reason: 'HTTP 502 Bad Gateway',
        when: '4 days ago · 04:00 UTC',
        duration: '30 min',
        resolved: true,
      },
    ],
  },
]);

export const SUPPORTED_FEATURES = Object.freeze([
  {
    icon: 'clock',
    tone: 'cyan',
    title: '24/7 Website Availability Monitoring',
    description:
      'Keep continuous watch over your websites and public endpoints around the clock without installing server agents or keeping your browser open.',
  },
  {
    icon: 'globe',
    tone: 'green',
    title: 'Automated HTTP Checks',
    description:
      'Scheduled HTTP and HTTPS GET requests validate that your site answers cleanly with 2xx/3xx status codes and inspect SSL/TLS connectivity.',
  },
  {
    icon: 'alert',
    tone: 'orange',
    title: 'Downtime Detection',
    description:
      'Captures connection timeouts, DNS failures, TLS errors, and 4xx/5xx server errors with automatic transient-failure retries before recording an outage.',
  },
  {
    icon: 'shield',
    tone: 'green',
    title: 'Uptime Percentage Tracking',
    description:
      'Track exact availability percentages across 24-hour, 7-day, 30-day, and monthly rollups to spot reliability trends over time.',
  },
  {
    icon: 'zap',
    tone: 'cyan',
    title: 'Response Time Monitoring',
    description:
      'Measure total response latency alongside DNS lookup, TCP connection, Time to First Byte (TTFB), server wait, and download phases.',
  },
  {
    icon: 'mail',
    tone: 'orange',
    title: 'Email Downtime Notifications',
    description:
      'Get notified by email when a monitored website becomes unavailable so you can inspect the error code and recover quickly.',
  },
  {
    icon: 'history',
    tone: 'cyan',
    title: 'Monitoring History',
    description:
      'Browse paginated check logs filtered by Up, Slow, or Down checks, inspect server IP/hosting details, and pause, resume, or edit monitors anytime.',
  },
]);

export const WHY_UPTIME_MATTERS = Object.freeze([
  {
    title: 'Prevent Revenue Loss from Website Downtime',
    description:
      'Every minute an online store, booking flow, or SaaS landing page goes offline directly costs conversions, ad spend, and customer trust.',
  },
  {
    title: 'Improve Customer Experience',
    description:
      'Spotting slow response times and intermittent 5xx errors early lets you fix bottlenecks before visitors encounter broken pages or timeouts.',
  },
  {
    title: 'Identify Server and Hosting Issues',
    description:
      'Detailed latency decomposition separates DNS lookup, TCP connection, and server wait times so you know whether a delay comes from DNS, network, or origin hosting.',
  },
  {
    title: 'Maintain Website Reliability',
    description:
      'Tracking uptime percentages and historical downtime events gives your team objective reliability metrics across deployments and hosting migrations.',
  },
  {
    title: 'Monitor Critical Business Websites and APIs',
    description:
      'Keep watch over customer portals, checkout pages, and public API health endpoints from a single monitoring dashboard.',
  },
]);

export const RELATED_DIAGNOSTIC_TOOLS = Object.freeze([
  {
    to: '/ttfb-test',
    title: 'Free Global TTFB Test',
    desc: 'Measure Time to First Byte and server response speed from global probe nodes.',
  },
  {
    to: '/fullsite-report',
    title: 'Core Web Vitals & Speed Test',
    desc: 'Run Google Lighthouse audits for LCP, CLS, TBT, Accessibility, and SEO.',
  },
  {
    to: '/dns-checker',
    title: 'Free DNS Checker',
    desc: 'Inspect A, AAAA, CNAME, MX, TXT, NS, and DNSSEC records when troubleshooting downtime.',
  },
  {
    to: '/redirection-checker',
    title: 'HTTP Redirect Checker',
    desc: 'Trace 301/302 redirect chains and catch redirect loops before they break uptime.',
  },
  {
    to: '/whois-lookup',
    title: 'Free WHOIS Lookup',
    desc: 'Check domain expiration dates, registrar status locks, and nameservers.',
  },
  {
    to: '/reviews',
    title: 'Hosting Uptime Reviews',
    desc: 'Compare independent hosting providers backed by real uptime and speed telemetry.',
  },
]);

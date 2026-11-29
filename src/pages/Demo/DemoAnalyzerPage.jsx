import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  getDemoHealth,
  getDemoStatus,
  initializeDemoSession,
  runDemoJob,
} from '../../api/demo';
import {
  ON,
  emitCatchup,
  isSocketConnected,
  registerCatchupJob,
  subscribeToConnectionState,
  subscribeToEvents,
  unregisterCatchupJob,
  waitForSocket,
} from '../../api/socket';
import { ROUTES } from '../../constants';
import { useAuthState } from '../../context';
import { getAppUrl } from '../../utils/subdomainNav';
import { extractReadings, normalizeUrl, pickRegion, summarize } from '../TTFB/ttfb.utils';
import { TTFB_REGIONS } from '../../api/ttfb';
import { normalizeLighthouseEntry, rateScore, AUDIT_CATEGORIES } from '../Lighthouse/lighthouse.utils';
import { normalizeDnsEntry, normalizeDomain } from '../DnsType/dns.utils';
import { normalizeRedirectEntry, normalizeRedirectUrl } from '../Redirects/redirects.utils';
import { normalizeWhoisEntry } from '../Whois/whois.utils';
import DnsResultSection from '../DnsType/components/DnsResultSection';
import WhoisResultSection from '../Whois/components/WhoisResultSection';
import RedirectResultSection from '../Redirects/components/RedirectResultSection';
import ResultPanel from '../TTFB/components/ResultPanel';
import { getRouteMetadata } from '../../seo/routes';
import Logo from '../../components/Logo';
import Footer from '../../components/Footer';

const TOOL_CONFIG = {
  ttfb: {
    id: 'ttfb',
    label: 'TTFB Latency',
    title: 'Time to First Byte (TTFB)',
    description: 'Measure server response times across global edge probe nodes.',
    placeholder: 'https://example.com',
    authRoute: ROUTES.TTFB,
    demoRoute: ROUTES.TOOLS_TTFB,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    ),
  },
  lighthouse: {
    id: 'lighthouse',
    label: 'FullSite Report',
    title: 'FullSite Report Quality Audit',
    description: 'Run deep Performance, Accessibility, Best Practices, and SEO audits.',
    placeholder: 'https://example.com',
    authRoute: ROUTES.LIGHTHOUSE,
    demoRoute: ROUTES.TOOLS_LIGHTHOUSE,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
  dns: {
    id: 'dns',
    label: 'DNS Records',
    title: 'DNS Record Inspector',
    description: 'Lookup and inspect authoritative A, AAAA, CNAME, MX, TXT, and NS records.',
    placeholder: 'example.com',
    authRoute: ROUTES.DNS,
    demoRoute: ROUTES.TOOLS_DNS,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="4" width="20" height="7" rx="2" />
        <rect x="2" y="13" width="20" height="7" rx="2" />
        <line x1="6" y1="7.5" x2="6.01" y2="7.5" />
        <line x1="6" y1="16.5" x2="6.01" y2="16.5" />
      </svg>
    ),
  },
  redirects: {
    id: 'redirects',
    label: 'Redirect Tracer',
    title: 'Redirect Chain Checker',
    description: 'Trace 301/302 HTTP redirect hops, detect loops, and inspect destination status.',
    placeholder: 'https://example.com',
    authRoute: ROUTES.REDIRECTS,
    demoRoute: ROUTES.TOOLS_REDIRECTS,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="17 1 21 5 17 9" />
        <path d="M3 11V9a4 4 0 0 1 4-4h14" />
        <polyline points="7 23 3 19 7 15" />
        <path d="M21 13v2a4 4 0 0 1-4 4H3" />
      </svg>
    ),
  },
  whois: {
    id: 'whois',
    label: 'WHOIS Lookup',
    title: 'WHOIS & Domain Intelligence',
    description: 'Query authoritative registrar data, domain registration dates, and nameservers.',
    placeholder: 'example.com',
    authRoute: ROUTES.WHOIS,
    demoRoute: ROUTES.TOOLS_WHOIS,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    ),
  },
};

const TIMEOUT_CONFIG = {
  ttfb: 40_000,
  lighthouse: 85_000,
  dns: 25_000,
  redirects: 25_000,
  whois: 25_000,
};


function CircularGauge({ score, label, description }) {
  const rating = rateScore(score);
  const numericScore = score != null ? Math.round(Number(score)) : 0;
  const size = 96;
  const strokeWidth = 8;
  const center = size / 2;
  const radius = center - strokeWidth;
  const circumference = 2 * Math.PI * radius;
  const offset = score != null ? circumference - (numericScore / 100) * circumference : circumference;

  return (
    <div className="flex flex-col items-center rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-4 text-center transition hover:border-[var(--border-mid)]">
      <div className="relative mb-2 flex items-center justify-center">
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={center}
            cy={center}
            r={radius}
            stroke="var(--ring-track, rgba(255,255,255,0.08))"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          <circle
            cx={center}
            cy={center}
            r={radius}
            stroke={rating.color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-['Outfit',sans-serif] text-xl font-black" style={{ color: rating.color }}>
            {score != null ? numericScore : '—'}
          </span>
          <span className="text-[10px] font-semibold" style={{ color: rating.color }}>
            {rating.label}
          </span>
        </div>
      </div>
      <h3 className="font-['Outfit',sans-serif] text-xs font-bold text-[var(--text)]">
        {label}
      </h3>
      {description && (
        <p className="mt-0.5 line-clamp-1 text-[10px] text-[var(--muted-2)]">
          {description}
        </p>
      )}
    </div>
  );
}

export default function DemoAnalyzerPage({ kind: initialKind = 'ttfb' }) {
  const [activeTool, setActiveTool] = useState(initialKind);
  const { isAuthenticated, loading } = useAuthState();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Extract initial query parameter (supports url, domain, target, site)
  const getInitialUrlParam = useCallback(() => {
    return (
      searchParams.get('url') ||
      searchParams.get('domain') ||
      searchParams.get('target') ||
      searchParams.get('site') ||
      ''
    ).trim();
  }, [searchParams]);

  // Initial render matches SSR prerender (empty url & no clear button) to prevent React #418 error
  const [url, setUrl] = useState('');
  const [hasHydrated, setHasHydrated] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);
  const [phase, setPhase] = useState('preparing'); // preparing | ready | running | complete | error
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [quota, setQuota] = useState({ remaining: 6, total: 6, isLimited: false, nextAvailableAt: null });
  const [, setInfraHealth] = useState(null);
  const [sessionRoom, setSessionRoom] = useState(null);

  // Tool specific options
  const [ttfbMode, setTtfbMode] = useState('all');
  const [ttfbRegion, setTtfbRegion] = useState('india');
  const [lighthouseStrategy, setLighthouseStrategy] = useState('mobile');
  // eslint-disable-next-line no-unused-vars
  const [progress, setProgress] = useState({ received: 0, expected: 0 });

  const pendingRef = useRef(null);
  const activeToolRef = useRef(activeTool);
  const lastParamUrlRef = useRef('');
  const autoRanUrlRef = useRef(null);

  useEffect(() => {
    activeToolRef.current = activeTool;
  }, [activeTool]);

  // Sync initial kind prop changes from router
  const [prevInitialKind, setPrevInitialKind] = useState(initialKind);
  if (prevInitialKind !== initialKind) {
    setPrevInitialKind(initialKind);
    setActiveTool(initialKind);
    setResult(null);
    setError('');
  }

  // After client mount & hydration, synchronize query params into url state
  useEffect(() => {
    const unsub = subscribeToConnectionState((state) => {
      setSocketConnected(state.status === 'connected');
    });

    queueMicrotask(() => {
      setHasHydrated(true);
      setSocketConnected(isSocketConnected());
      const initialParam = getInitialUrlParam();
      if (initialParam) {
        lastParamUrlRef.current = initialParam;
        setUrl(initialParam);
      }
    });

    return unsub;
  }, [getInitialUrlParam]);

  // Keep url in sync if search parameter changes externally (e.g. back/forward navigation)
  useEffect(() => {
    if (!hasHydrated) return;
    const paramUrl = getInitialUrlParam();
    if (paramUrl !== lastParamUrlRef.current) {
      lastParamUrlRef.current = paramUrl;
      setUrl(paramUrl);
    }
  }, [getInitialUrlParam, hasHydrated]);

  // If already authenticated, redirect to the full workspace tool on app subdomain
  useEffect(() => {
    if (loading) return;
    if (isAuthenticated) {
      const targetRoute = TOOL_CONFIG[activeTool]?.authRoute || ROUTES.HOME;
      window.location.replace(getAppUrl(targetRoute));
    }
  }, [isAuthenticated, loading, activeTool]);

  // 1. Session bootstrap & Socket-First flow per DEMO_FLOW.md
  useEffect(() => {
    if (loading || isAuthenticated) return;
    let cancelled = false;

    (async () => {
      try {
        setPhase('preparing');
        setError('');

        // Step 1: Initialize demo session (sets HttpOnly signed gid cookie)
        const session = await initializeDemoSession();
        if (cancelled) return;

        if (session?.roomId) {
          setSessionRoom(session.roomId);
        }

        // Step 2: Ensure socket connected with the gid cookie
        await waitForSocket(6_000);
        if (cancelled) return;

        // Fetch infrastructure health in the background
        getDemoHealth()
          .then((health) => {
            if (!cancelled && health?.status) setInfraHealth(health);
          })
          .catch(() => {});

        setPhase('ready');
      } catch {
        if (!cancelled) {
          setPhase('ready'); // Graceful degradation allowing submission
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, loading]);

  // Unified Real-Time Socket Event Subscriptions (Standardized + Legacy) per DEMO_FLOW.md
  useEffect(() => {
    const checkMatchingJob = (payload, expectedKind) => {
      const pending = pendingRef.current;
      if (!pending || pending.kind !== expectedKind) return false;
      if (!pending.jobIds || !pending.jobIds.length) return true;

      // Extract all candidate identifiers across socket payload schemas
      const candidateIds = [
        payload?.lighthousedbId,
        payload?.ttfbdbId,
        payload?.dnsRecordId,
        payload?.redirectCheckId,
        payload?.recordId,
        payload?.whoisDbId,
        payload?.id,
        payload?._id,
        payload?.jobId,
      ]
        .filter(Boolean)
        .map(String);

      return candidateIds.some((cId) => pending.jobIds.includes(cId));
    };

    const handleTtfbResult = (payload) => {
      const pending = pendingRef.current;
      if (!pending || !checkMatchingJob(payload, 'ttfb')) return;

      const data = payload?.result || payload;
      const isFailed = payload?.status === 'failed' || data?.status === 'failed';

      if (isFailed) {
        if (pending.expected <= 1) {
          pending.reject(new Error(payload?.error || data?.error || 'TTFB measurement failed on target server.'));
          return;
        }

        let failedRegion = pickRegion(payload, pickRegion(data, ''));
        if (!failedRegion && pending.jobRegionMap) {
          const candidateIds = [
            payload?.ttfbdbId,
            payload?.jobId,
            payload?.id,
            data?.ttfbdbId,
            data?.jobId,
          ]
            .filter(Boolean)
            .map(String);
          for (const cId of candidateIds) {
            if (pending.jobRegionMap[cId]) {
              failedRegion = pending.jobRegionMap[cId];
              break;
            }
          }
        }
        if (!failedRegion) {
          const missing = TTFB_REGIONS.find(
            (r) => !pending.readings.some((item) => item.region?.toLowerCase() === r.value.toLowerCase())
          );
          failedRegion = missing?.value || 'Unknown';
        }

        const key = failedRegion.toLowerCase();
        const existingIdx = pending.readings.findIndex((item) => item.region?.toLowerCase() === key);
        const failedReading = {
          region: failedRegion,
          ms: null,
          ttfb: null,
          totalToFirstByte: null,
          status: 'failed',
          error: payload?.error || data?.error || 'Probe failed',
        };

        if (existingIdx < 0) {
          pending.readings.push(failedReading);
        } else {
          pending.readings[existingIdx] = { ...pending.readings[existingIdx], ...failedReading };
        }

        setProgress({ received: pending.readings.length, expected: pending.expected });

        if (pending.readings.length >= pending.expected) {
          const hasValid = pending.readings.some((r) => r.ms != null && Number.isFinite(Number(r.ms)));
          if (hasValid) {
            pending.resolve(pending.readings);
          } else {
            pending.reject(new Error(payload?.error || data?.error || 'All probe regions failed.'));
          }
        }
        return;
      }

      const readings = extractReadings(payload);
      if (!readings.length) return;

      for (const reading of readings) {
        const key = reading.region.toLowerCase();
        const existingIdx = pending.readings.findIndex((item) => item.region.toLowerCase() === key);
        if (existingIdx < 0) {
          pending.readings.push(reading);
        } else {
          pending.readings[existingIdx] = { ...pending.readings[existingIdx], ...reading };
        }
      }

      setProgress({ received: pending.readings.length, expected: pending.expected });
      if (pending.readings.length >= pending.expected) {
        const hasValid = pending.readings.some((r) => r.ms != null && Number.isFinite(Number(r.ms)));
        if (hasValid) {
          pending.resolve(pending.readings);
        } else {
          pending.reject(new Error(payload?.error || data?.error || 'All probe regions failed.'));
        }
      }
    };

    const handleLighthouseResult = (payload) => {
      const pending = pendingRef.current;
      if (!pending || !checkMatchingJob(payload, 'lighthouse')) return;
      const res = payload?.result || payload;
      if (payload?.status === 'failed' || res?.status === 'failed') {
        pending.reject(new Error(payload?.error || 'Lighthouse audit execution failed.'));
      } else {
        pending.resolve(payload);
      }
    };

    const handleDnsResult = (payload) => {
      const pending = pendingRef.current;
      if (!pending || !checkMatchingJob(payload, 'dns')) return;
      if (payload?.status === 'failed') {
        pending.reject(new Error(payload?.error || 'DNS query resolution failed.'));
      } else {
        pending.resolve(payload?.result || payload);
      }
    };

    const handleRedirectResult = (payload) => {
      const pending = pendingRef.current;
      if (!pending || !checkMatchingJob(payload, 'redirects')) return;
      if (payload?.status === 'failed') {
        pending.reject(new Error(payload?.error || 'Redirect chain check failed.'));
      } else {
        pending.resolve(payload?.result || payload);
      }
    };

    const handleWhoisResult = (payload) => {
      const pending = pendingRef.current;
      if (!pending || !checkMatchingJob(payload, 'whois')) return;
      if (payload?.status === 'failed') {
        pending.reject(new Error(payload?.error || 'WHOIS lookup failed.'));
      } else {
        pending.resolve(payload?.result || payload);
      }
    };

    const unsubscribe = subscribeToEvents({
      // TTFB: standard & legacy
      [ON.TTFB_RESULT]: handleTtfbResult,
      [ON.TTFB_COMPLETED]: handleTtfbResult,

      // Lighthouse: standard & legacy
      [ON.LIGHTHOUSE_RESULT]: handleLighthouseResult,
      [ON.LIGHTHOUSE_COMPLETED]: handleLighthouseResult,
      [ON.LIGHTHOUSE_COMPLETED_ALT]: handleLighthouseResult,
      [ON.LIGHTHOUSE_FAILED]: (payload) => {
        const pending = pendingRef.current;
        if (pending && checkMatchingJob(payload, 'lighthouse')) {
          pending.reject(new Error(payload?.error || 'Lighthouse audit failed.'));
        }
      },

      // DNS: standard & legacy
      [ON.DNS_RESULT]: handleDnsResult,
      [ON.DNS_COMPLETED]: handleDnsResult,
      [ON.DNS_COMPLETED_ALT]: handleDnsResult,
      [ON.DNS_FAILED]: (payload) => {
        const pending = pendingRef.current;
        if (pending && checkMatchingJob(payload, 'dns')) {
          pending.reject(new Error(payload?.error || 'DNS query failed.'));
        }
      },
      [ON.DNS_FAILED_ALT]: (payload) => {
        const pending = pendingRef.current;
        if (pending && checkMatchingJob(payload, 'dns')) {
          pending.reject(new Error(payload?.error || 'DNS query failed.'));
        }
      },

      // Redirect: standard & legacy
      [ON.REDIRECT_RESULT]: handleRedirectResult,
      [ON.REDIRECT_COMPLETED]: handleRedirectResult,
      [ON.REDIRECT_COMPLETED_ALT]: handleRedirectResult,
      [ON.REDIRECT_FAILED]: (payload) => {
        const pending = pendingRef.current;
        if (pending && checkMatchingJob(payload, 'redirects')) {
          pending.reject(new Error(payload?.error || 'Redirect chain check failed.'));
        }
      },
      [ON.REDIRECT_FAILED_ALT]: (payload) => {
        const pending = pendingRef.current;
        if (pending && checkMatchingJob(payload, 'redirects')) {
          pending.reject(new Error(payload?.error || 'Redirect chain check failed.'));
        }
      },

      // WHOIS: standard & legacy
      [ON.WHOIS_RESULT]: handleWhoisResult,
      [ON.WHOIS_COMPLETED]: handleWhoisResult,
      [ON.WHOIS_COMPLETED_ALT]: handleWhoisResult,
      [ON.WHOIS_FAILED]: (payload) => {
        const pending = pendingRef.current;
        if (pending && checkMatchingJob(payload, 'whois')) {
          pending.reject(new Error(payload?.error || 'WHOIS lookup failed.'));
        }
      },
      [ON.WHOIS_FAILED_ALT]: (payload) => {
        const pending = pendingRef.current;
        if (pending && checkMatchingJob(payload, 'whois')) {
          pending.reject(new Error(payload?.error || 'WHOIS lookup failed.'));
        }
      },
    });

    return unsubscribe;
  }, []);

  const runDemo = useCallback(
    async (eventOrTarget) => {
      if (eventOrTarget && typeof eventOrTarget.preventDefault === 'function') {
        eventOrTarget.preventDefault();
      }
      if (phase === 'running') return;

      const rawInput = typeof eventOrTarget === 'string' ? eventOrTarget : url;
      const trimmed = String(rawInput || '').trim();
      if (!trimmed) {
        setError('Please enter a website or domain to analyze.');
        return;
      }

      let target;
      if (activeTool === 'dns' || activeTool === 'whois') {
        target = normalizeDomain(trimmed);
      } else if (activeTool === 'redirects') {
        target = normalizeRedirectUrl(trimmed);
      } else {
        target = normalizeUrl(trimmed);
      }

      if (!target) {
        setError('Please enter a valid website or domain.');
        return;
      }

      setError('');
      setResult(null);
      setPhase('running');
      setUrl(target);

      lastParamUrlRef.current = target;
      autoRanUrlRef.current = target;
      const targetRoute = TOOL_CONFIG[activeTool]?.demoRoute || `/${activeTool}`;
      navigate(`${targetRoute}?url=${encodeURIComponent(target)}`, { replace: true });

      const expectedCount = activeTool === 'ttfb' && ttfbMode === 'all' ? 3 : 1;
      setProgress({ received: 0, expected: expectedCount });

      let watchdogTimer = null;
      let pollingInterval = null;
      let inFlightJobIds = [];

      try {
        // Step 1: Ensure demo session is initialized before request
        const session = await initializeDemoSession().catch(() => null);
        if (session?.roomId) setSessionRoom(session.roomId);

        // Step 2: Ensure socket connected
        await waitForSocket(5_000).catch(() => {});

        const options = {
          mode: ttfbMode,
          region: ttfbRegion,
          strategy: lighthouseStrategy,
        };

        // Step 3: Submit analysis job (returns 202 Accepted)
        const response = await runDemoJob(activeTool, target, options);

        // Synchronize quota metadata from response
        if (response?.remaining !== undefined) {
          setQuota({
            remaining: response.remaining,
            total: response.totalLimit || 6,
            isLimited: response.remaining <= 0,
            nextAvailableAt: null,
          });
        }

        // Collect matching jobIds - prefer database primary keys over pg-boss UUIDs
        let pollingJobIds = [];
        const jobRegionMap = {};
        if (activeTool === 'ttfb' && ttfbMode === 'all') {
          const dbIds =
            response?.jobs
              ?.map((j) => String(j.ttfbdbId || ''))
              .filter(Boolean) || [];
          const bossIds =
            response?.jobs
              ?.map((j) => String(j.jobId || ''))
              .filter(Boolean) || [];

          if (Array.isArray(response?.jobs)) {
            for (const j of response.jobs) {
              if (j.region) {
                if (j.ttfbdbId) jobRegionMap[String(j.ttfbdbId)] = j.region;
                if (j.jobId) jobRegionMap[String(j.jobId)] = j.region;
              }
            }
          }

          pollingJobIds = dbIds.length ? dbIds : bossIds;
          inFlightJobIds = [...new Set([...dbIds, ...bossIds])];
        } else {
          const dbId = String(
            response?.lighthousedbId ||
              response?.ttfbdbId ||
              response?.dnsRecordId ||
              response?.redirectCheckId ||
              response?.whoisDbId ||
              response?.data?._id ||
              response?.data?.id ||
              '',
          );
          const bossJobId = response?.jobId ? String(response.jobId) : '';
          const primaryId = dbId || bossJobId;

          pollingJobIds = primaryId ? [primaryId] : [];
          inFlightJobIds = [dbId, bossJobId].filter(Boolean);
        }

        // Register with socket catchup manager (for reconnect auto-recovery)
        for (const jId of inFlightJobIds) {
          registerCatchupJob(activeTool, jId);
        }

        const waitDuration = TIMEOUT_CONFIG[activeTool] || 35_000;

        // Step 4 & 5: Guaranteed delivery via socket events + catchup watchdog + fallback HTTP polling
        const rawData = await new Promise((resolve, reject) => {
          const cleanupFailsafe = () => {
            clearTimeout(timeoutTimer);
            if (watchdogTimer) clearTimeout(watchdogTimer);
            if (pollingInterval) clearInterval(pollingInterval);
            pendingRef.current = null;
            for (const jId of inFlightJobIds) {
              unregisterCatchupJob(jId);
            }
          };

          const timeoutTimer = setTimeout(() => {
            const pending = pendingRef.current;
            cleanupFailsafe();
            if (activeTool === 'ttfb' && pending && pending.expected > 1) {
              const hasValid = pending.readings.some((r) => r.ms != null && Number.isFinite(Number(r.ms)));
              if (hasValid) {
                for (const regObj of TTFB_REGIONS) {
                  const k = regObj.value.toLowerCase();
                  const exists = pending.readings.some((r) => r.region?.toLowerCase() === k);
                  if (!exists) {
                    pending.readings.push({
                      region: regObj.value,
                      ms: null,
                      ttfb: null,
                      totalToFirstByte: null,
                      status: 'failed',
                      error: 'Probe timed out',
                    });
                  }
                }
                resolve(pending.readings);
                return;
              }
            }
            reject(new Error('The request timed out waiting for backend worker response.'));
          }, waitDuration);

          pendingRef.current = {
            kind: activeTool,
            jobIds: inFlightJobIds,
            readings: [],
            expected:
              activeTool === 'ttfb' && ttfbMode === 'all' && response?.jobs?.length
                ? response.jobs.length
                : expectedCount,
            url: target,
            region: ttfbMode === 'all' ? 'all' : ttfbRegion,
            jobRegionMap,
            resolve: (val) => {
              cleanupFailsafe();
              resolve(val);
            },
            reject: (err) => {
              cleanupFailsafe();
              reject(err);
            },
          };

          // Watchdog 1: At 8s, proactively emit socket 'catchup'
          watchdogTimer = setTimeout(() => {
            if (pendingRef.current && pollingJobIds.length > 0) {
              const catchupPayload = pollingJobIds.map((id) => ({
                service: activeTool === 'redirects' ? 'redirect' : activeTool,
                id,
              }));
              emitCatchup(catchupPayload);
            }

            // Watchdog 2: At 12s, initiate fallback HTTP status polling (GET /demo/status/:service/:id)
            pollingInterval = setInterval(async () => {
              if (!pendingRef.current || !pollingJobIds.length) return;
              try {
                for (const jId of pollingJobIds) {
                  const statusData = await getDemoStatus(activeTool, jId);
                  if (statusData?.success && (statusData.status === 'completed' || statusData.status === 'failed')) {
                    if (statusData.status === 'failed') {
                      if (activeTool === 'ttfb' && pendingRef.current && pendingRef.current.expected > 1) {
                        const failedRegion = pickRegion(
                          statusData,
                          pickRegion(statusData.result, jobRegionMap[String(jId)] || 'Unknown')
                        );
                        const key = failedRegion.toLowerCase();
                        const existingIdx = pendingRef.current.readings.findIndex((r) => r.region?.toLowerCase() === key);
                        const failedReading = {
                          region: failedRegion,
                          ms: null,
                          ttfb: null,
                          totalToFirstByte: null,
                          status: 'failed',
                          error: statusData.error || statusData.result?.error || 'Probe failed',
                        };
                        if (existingIdx < 0) {
                          pendingRef.current.readings.push(failedReading);
                        } else {
                          pendingRef.current.readings[existingIdx] = {
                            ...pendingRef.current.readings[existingIdx],
                            ...failedReading,
                          };
                        }
                        setProgress({
                          received: pendingRef.current.readings.length,
                          expected: pendingRef.current.expected,
                        });
                        if (pendingRef.current.readings.length >= pendingRef.current.expected) {
                          const hasValid = pendingRef.current.readings.some((r) => r.ms != null && Number.isFinite(Number(r.ms)));
                          if (hasValid) {
                            pendingRef.current.resolve(pendingRef.current.readings);
                          } else {
                            pendingRef.current.reject(new Error(statusData.error || 'All probe regions failed.'));
                          }
                        }
                        continue;
                      }

                      pendingRef.current?.reject(
                        new Error(statusData.error || `${activeTool} analysis failed.`)
                      );
                      return;
                    }

                    if (activeTool === 'ttfb') {
                      const extracted = extractReadings(statusData)[0] || extractReadings(statusData.result)[0];
                      const reading = extracted || {
                        region: statusData.region || statusData.result?.region || jobRegionMap[String(jId)] || 'probe',
                        ms: statusData.result?.ttfb ?? statusData.result?.totalToFirstByte ?? 0,
                        ttfb: statusData.result?.ttfb,
                        totalToFirstByte: statusData.result?.totalToFirstByte,
                        raw: statusData.result,
                      };
                      const key = reading.region.toLowerCase();
                      const existingIdx = pendingRef.current.readings.findIndex((r) => r.region.toLowerCase() === key);
                      if (existingIdx < 0) {
                        pendingRef.current.readings.push(reading);
                      } else {
                        pendingRef.current.readings[existingIdx] = { ...pendingRef.current.readings[existingIdx], ...reading };
                      }
                      setProgress({
                        received: pendingRef.current.readings.length,
                        expected: pendingRef.current.expected,
                      });
                      if (pendingRef.current.readings.length >= pendingRef.current.expected) {
                        const hasValid = pendingRef.current.readings.some((r) => r.ms != null && Number.isFinite(Number(r.ms)));
                        if (hasValid) {
                          pendingRef.current.resolve(pendingRef.current.readings);
                        } else {
                          pendingRef.current.reject(new Error('All probe regions failed.'));
                        }
                      }
                    } else {
                      pendingRef.current?.resolve(statusData.result || statusData);
                      return;
                    }
                  }
                }
              } catch {
                // Ignore transient polling errors and wait for next interval or socket
              }
            }, 3000);
          }, 8000);
        });

        // Normalize result per service schema
        let parsed = rawData;
        if (activeTool === 'ttfb') {
          const readings = Array.isArray(rawData) ? rawData : extractReadings(rawData);
          const sums = summarize(readings);
          const firstReading =
            readings.find((r) => r.ms != null && r.statusCode && r.statusCode < 400) ||
            readings.find((r) => r.ms != null) ||
            readings[0] ||
            {};
          parsed = {
            id: `demo_ttfb_${Date.now()}`,
            url: target,
            region: ttfbMode === 'all' ? 'all' : (firstReading.region || ttfbRegion),
            readings,
            avg: sums.avg ?? firstReading.ms,
            fastest: sums.fastest ?? firstReading.ms,
            slowest: sums.slowest ?? firstReading.ms,
            statusCode: firstReading.statusCode || 200,
            createdAt: new Date().toISOString(),
          };
        } else if (activeTool === 'lighthouse') {
          parsed = normalizeLighthouseEntry(rawData);
        } else if (activeTool === 'dns') {
          parsed = normalizeDnsEntry({ url: target, result: rawData?.result || rawData });
        } else if (activeTool === 'redirects') {
          parsed = normalizeRedirectEntry({ url: target, result: rawData?.result || rawData });
        } else if (activeTool === 'whois') {
          parsed = normalizeWhoisEntry({ url: target, result: rawData?.result || rawData });
        }

        setResult(parsed);
        setPhase('complete');
      } catch (err) {
        if (
          activeTool === 'ttfb' &&
          pendingRef.current?.readings?.some((r) => r.ms != null && Number.isFinite(Number(r.ms)))
        ) {
          const readings = pendingRef.current.readings;
          if (ttfbMode === 'all') {
            for (const regObj of TTFB_REGIONS) {
              const k = regObj.value.toLowerCase();
              const exists = readings.some((r) => r.region?.toLowerCase() === k);
              if (!exists) {
                readings.push({
                  region: regObj.value,
                  ms: null,
                  ttfb: null,
                  totalToFirstByte: null,
                  status: 'failed',
                  error: 'Probe timed out',
                });
              }
            }
          }
          const sums = summarize(readings);
          const firstReading =
            readings.find((r) => r.ms != null && r.statusCode && r.statusCode < 400) ||
            readings.find((r) => r.ms != null) ||
            readings[0] ||
            {};
          const parsed = {
            id: `demo_ttfb_${Date.now()}`,
            url: target,
            region: ttfbMode === 'all' ? 'all' : (firstReading.region || ttfbRegion),
            readings,
            avg: sums.avg ?? firstReading.ms,
            fastest: sums.fastest ?? firstReading.ms,
            slowest: sums.slowest ?? firstReading.ms,
            statusCode: firstReading.statusCode || 200,
            createdAt: new Date().toISOString(),
          };
          pendingRef.current = null;
          for (const jId of inFlightJobIds) {
            unregisterCatchupJob(jId);
          }
          setError('');
          setResult(parsed);
          setPhase('complete');
          return;
        }

        pendingRef.current = null;
        for (const jId of inFlightJobIds) {
          unregisterCatchupJob(jId);
        }

        // Catch 429 quota exhaustion specifically (GUEST_DEMO_LIMIT_EXCEEDED)
        const isQuotaError =
          err?.code === 'GUEST_DEMO_LIMIT_EXCEEDED' ||
          err?.response?.data?.code === 'GUEST_DEMO_LIMIT_EXCEEDED' ||
          err?.status === 429 ||
          err?.response?.status === 429;

        if (isQuotaError) {
          const nextReset =
            err?.nextAvailableAt ||
            err?.response?.data?.nextAvailableAt ||
            null;

          setQuota((prev) => ({
            ...prev,
            remaining: 0,
            isLimited: true,
            nextAvailableAt: nextReset,
          }));

          setError(
            err?.response?.data?.message ||
              err?.message ||
              'Daily guest limit exceeded. You have reached 6 free tool tests today.'
          );
        } else {
          setError(
            err?.response?.data?.error ||
              err?.response?.data?.message ||
              err?.error ||
              err?.message ||
              'The diagnostic check could not be completed.'
          );
        }

        setPhase('error');
      }
    },
    [activeTool, lighthouseStrategy, navigate, phase, ttfbMode, url],
  );

  // Auto-run analysis when url query parameter is supplied on initial access or deep link
  useEffect(() => {
    if (!hasHydrated || loading || isAuthenticated) return;
    if (phase !== 'ready') return;

    const paramUrl = getInitialUrlParam();

    // If query string has an empty url parameter, gracefully redirect to the clean base route
    if (searchParams.has('url') && !paramUrl) {
      const targetRoute = TOOL_CONFIG[activeTool]?.demoRoute || `/${activeTool}`;
      navigate(targetRoute, { replace: true });
      return;
    }

    if (!paramUrl) return;

    // Avoid duplicate execution if already handled for this target
    if (autoRanUrlRef.current === paramUrl) return;
    if (quota.isLimited) return;

    autoRanUrlRef.current = paramUrl;
    queueMicrotask(() => {
      runDemo(paramUrl);
    });
  }, [hasHydrated, phase, loading, isAuthenticated, quota.isLimited, getInitialUrlParam, searchParams, activeTool, navigate, runDemo]);

  const currentTool = TOOL_CONFIG[activeTool] || TOOL_CONFIG.ttfb;
  const seoData = getRouteMetadata(currentTool.demoRoute);
  const isRunning = phase === 'running';

  const formatResetTime = (isoString) => {
    if (!isoString) return 'midnight UTC';
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' });
    } catch {
      return 'midnight UTC';
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
      <main className="flex-1 px-3.5 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="mx-auto w-full max-w-4xl">
        {/* Header */}
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4 sm:mb-8">
          <Logo to={ROUTES.PUBLIC_HOME} />
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Live Quota Pill */}
            <span
              className={`hidden items-center gap-2 rounded-full border px-3 py-1 font-['JetBrains_Mono',monospace] text-xs sm:inline-flex ${
                quota.remaining <= 1
                  ? 'border-[var(--red)]/40 bg-[var(--red)]/10 text-[var(--red)]'
                  : quota.remaining <= 3
                  ? 'border-[var(--orange)]/40 bg-[var(--orange)]/10 text-[var(--orange)]'
                  : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  quota.remaining <= 1
                    ? 'bg-[var(--red)]'
                    : quota.remaining <= 3
                    ? 'bg-[var(--orange)]'
                    : 'bg-[var(--cyan)] animate-pulse'
                }`}
              />
              <span>Daily Quota: {quota.remaining}/{quota.total}</span>
            </span>

            {/* Socket Health Indicator */}
            <span
              className="hidden items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[11px] text-[var(--muted-2)] md:inline-flex"
              title={sessionRoom ? `Room: ${sessionRoom}` : 'Socket session'}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  socketConnected ? 'bg-[var(--green)]' : 'bg-[var(--orange)] animate-pulse'
                }`}
              />
              <span className="font-['JetBrains_Mono',monospace]">
                {socketConnected ? 'Live Socket' : 'Connecting'}
              </span>
            </span>

            <a
              href={getAppUrl(`/login?from=${encodeURIComponent(currentTool.authRoute)}`)}
              suppressHydrationWarning
              className="text-xs sm:text-sm font-semibold text-[var(--muted-2)] hover:text-[var(--text)]"
            >
              Sign in
            </a>
            <a
              href={getAppUrl(`/register?from=${encodeURIComponent(currentTool.authRoute)}`)}
              suppressHydrationWarning
              className="rounded-xl bg-gradient-to-r from-[var(--cyan)] to-[var(--green)] px-3 py-1.5 sm:px-4 sm:py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-110"
            >
              Sign up
            </a>
          </div>
        </header>

        {/* Tool Switcher Tabs (Crawlable Links) */}
        <nav aria-label="Diagnostic tools" className="-mx-3.5 sm:mx-0 px-3.5 sm:px-0 mb-6 flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {Object.values(TOOL_CONFIG).map((tool) => {
            const isActive = activeTool === tool.id;
            return (
              <Link
                key={tool.id}
                to={tool.demoRoute}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  if (isRunning) {
                    e.preventDefault();
                    return;
                  }
                  setActiveTool(tool.id);
                  setResult(null);
                  setError('');
                  lastParamUrlRef.current = '';
                  autoRanUrlRef.current = null;
                }}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                  isActive
                    ? 'border-[var(--cyan)] bg-[var(--cyan-dim)] text-[var(--cyan)] shadow-sm'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted-2)] hover:border-[var(--border-bright)] hover:text-[var(--text)]'
                }`}
              >
                {tool.icon}
                <span>{tool.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Quota Exhaustion Alert Card (429) */}
        {quota.isLimited && (
          <div
            role="alert"
            className="mb-6 overflow-hidden rounded-2xl border border-[var(--orange)]/40 bg-gradient-to-br from-[var(--orange)]/15 via-[var(--surface)] to-[var(--surface-2)] p-6 shadow-lg"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--orange)]/20 text-[var(--orange)]">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                </span>
                <div>
                  <h2 className="font-['Outfit',sans-serif] text-base font-bold text-[var(--text)] sm:text-lg">
                    Daily Free Tool Limit Reached (6/6 used)
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-[var(--muted-2)]">
                    Guests receive a free quota of 6 tests per day across all diagnostic tools.
                    {quota.nextAvailableAt ? (
                      <span> Your quota resets at <strong className="text-[var(--text)]">{formatResetTime(quota.nextAvailableAt)}</strong>.</span>
                    ) : (
                      <span> Sign in to unlock 15 daily tool tests and free uptime monitoring.</span>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 sm:shrink-0">
                <a
                  href={getAppUrl(`/register?from=${encodeURIComponent(currentTool.authRoute)}`)}
                  suppressHydrationWarning
                  className="rounded-xl bg-gradient-to-r from-[var(--cyan)] to-[var(--green)] px-4 py-2.5 text-xs font-bold text-white shadow-md transition hover:brightness-110"
                >
                  Create Free Account
                </a>
                <a
                  href={getAppUrl(`/login?from=${encodeURIComponent(currentTool.authRoute)}`)}
                  suppressHydrationWarning
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2.5 text-xs font-semibold text-[var(--text)] transition hover:bg-[var(--surface)]"
                >
                  Log In
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Main Card */}
        <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[var(--border-mid)] bg-[var(--surface)] p-4 sm:p-7 lg:p-9 shadow-[var(--shadow-card)]">
          <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[var(--cyan-dim)] blur-3xl" />
          <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <span className="rounded-full bg-[var(--cyan-dim)] px-2.5 py-1 font-['JetBrains_Mono',monospace] text-[10px] sm:text-xs font-semibold text-[var(--cyan)]">
                FREE GUEST DEMO · ZERO SIGNUP REQUIRED
              </span>
              <span className="font-['JetBrains_Mono',monospace] text-[11px] sm:text-xs text-[var(--muted)]">
                {quota.remaining} of {quota.total} tests remaining today
              </span>
            </div>

            <h1 className="mt-3.5 sm:mt-4 font-['Outfit',sans-serif] text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight">
              {seoData?.h1 || currentTool.title}
            </h1>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[var(--muted-2)]">
              {seoData?.summary || currentTool.description}
            </p>

            {/* TTFB Mode Options */}
            {activeTool === 'ttfb' && (
              <div className="mt-5 space-y-3">
                <div className="grid grid-cols-2 gap-3" role="group" aria-label="TTFB probes">
                  {[
                    ['single', 'Single Location', `${TTFB_REGIONS.find((r) => r.value === ttfbRegion)?.label || 'Regional'} node`],
                    ['all', 'All Global Nodes', 'India, Canada & Singapore'],
                  ].map(([val, lbl, hnt]) => (
                    <button
                      key={val}
                      type="button"
                      disabled={isRunning}
                      onClick={() => setTtfbMode(val)}
                      className={`rounded-xl border p-3 text-left transition ${
                        ttfbMode === val
                          ? 'border-[var(--cyan)] bg-[var(--cyan-dim)] text-[var(--cyan)]'
                          : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] hover:border-[var(--cyan-mid)]'
                      }`}
                    >
                      <span className="block text-sm font-bold">{lbl}</span>
                      <span className="mt-0.5 block text-xs opacity-75">{hnt}</span>
                    </button>
                  ))}
                </div>

                {ttfbMode === 'single' && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-xs font-medium text-[var(--muted-2)]">Probe Region:</span>
                    {TTFB_REGIONS.map((r) => (
                      <button
                        key={r.value}
                        type="button"
                        disabled={isRunning}
                        onClick={() => setTtfbRegion(r.value)}
                        className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                          ttfbRegion === r.value
                            ? 'bg-[var(--cyan)] text-[var(--bg-deep)] shadow-sm'
                            : 'border border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted-2)] hover:border-[var(--border-bright)] hover:text-[var(--text)]'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Lighthouse Strategy Options */}
            {activeTool === 'lighthouse' && (
              <div className="mt-5 grid grid-cols-2 gap-3" role="group" aria-label="Device strategy">
                {[
                  ['mobile', 'Mobile Profile', 'Moto G4 / 4G throttle'],
                  ['desktop', 'Desktop Profile', 'High-bandwidth cable'],
                ].map(([val, lbl, hnt]) => (
                  <button
                    key={val}
                    type="button"
                    disabled={isRunning}
                    onClick={() => setLighthouseStrategy(val)}
                    className={`rounded-xl border p-3 text-left transition ${
                      lighthouseStrategy === val
                        ? 'border-[var(--cyan)] bg-[var(--cyan-dim)] text-[var(--cyan)]'
                        : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] hover:border-[var(--cyan-mid)]'
                    }`}
                  >
                    <span className="block text-sm font-bold">{lbl}</span>
                    <span className="mt-0.5 block text-xs opacity-75">{hnt}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Form */}
            <form onSubmit={runDemo} className="mt-5 sm:mt-6 flex flex-col gap-3 sm:flex-row">
              <div className="relative min-w-0 flex-1">
                <input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  disabled={isRunning}
                  required
                  placeholder={currentTool.placeholder}
                  className="w-full rounded-xl border border-[var(--border-mid)] bg-[var(--surface-2)] px-3.5 py-2.5 sm:px-4 sm:py-3 pr-10 text-sm text-[var(--text)] outline-none transition focus:border-[var(--cyan)]"
                />
                {hasHydrated && url && !isRunning && (
                  <button
                    type="button"
                    onClick={() => {
                      setUrl('');
                      lastParamUrlRef.current = '';
                      autoRanUrlRef.current = null;
                      const targetRoute = TOOL_CONFIG[activeTool]?.demoRoute || `/${activeTool}`;
                      navigate(targetRoute, { replace: true });
                    }}
                    aria-label="Clear domain"
                    title="Clear domain"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-lg text-[var(--muted-2)] hover:bg-[var(--surface)] hover:text-[var(--text)] transition cursor-pointer"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                )}
              </div>
              <button
                type="submit"
                disabled={isRunning || quota.isLimited}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[var(--cyan)] to-[#0099ff] px-5 py-2.5 sm:px-6 sm:py-3 text-sm font-bold text-white shadow-[0_0_20px_var(--cyan-mid)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isRunning ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    <span>LOADING</span>
                  </>
                ) : (
                  <>
                    <span>Run Check</span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </>
                )}
              </button>
            </form>

            {/* Error Message */}
            {error && !quota.isLimited && !result && (
              <div role="alert" className="mt-4 rounded-xl border border-[var(--red)]/30 bg-[var(--red)]/10 p-4 text-sm text-[var(--red)]">
                <p className="font-semibold">{error}</p>
              </div>
            )}

            {/* In-Flight Live Loading */}
            {isRunning && (
              <div className="mt-6 rounded-2xl border border-[var(--cyan-mid)] bg-[var(--cyan-dim)] p-4">
                <div className="flex items-center gap-3">
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--cyan-mid)] border-t-[var(--cyan)]" />
                  <p className="font-['Outfit',sans-serif] text-sm font-bold text-[var(--text)]">LOADING</p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Results Panels for All 5 Tools */}
        {result && (
          <section className="fade-up mt-6">
            {activeTool === 'ttfb' && (
              <ResultPanel result={result} onReRun={runDemo} />
            )}
            {activeTool === 'lighthouse' && <LighthouseResult report={result} />}
            {activeTool === 'dns' && (
              <DnsResultSection result={result} isDemo={true} onReRun={runDemo} />
            )}
            {activeTool === 'redirects' && (
              <RedirectResultSection result={result} isDemo={true} onReRun={runDemo} />
            )}
            {activeTool === 'whois' && (
              <WhoisResultSection result={result} isDemo={true} onReRun={runDemo} />
            )}
          </section>
        )}

        {/* Explanatory Content & Technical Benchmarks */}
        {seoData?.explanation && (
          <section className="mt-8 sm:mt-10 rounded-2xl sm:rounded-3xl border border-[var(--border-mid)] bg-[var(--surface)] p-5 sm:p-8 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-2 font-['JetBrains_Mono',monospace] text-xs font-bold uppercase tracking-wider text-[var(--cyan)]">
              <span>MonitorMyHost Guide</span>
              <span>•</span>
              <span>Technical Reference</span>
            </div>
            <h2 className="mt-2 font-['Outfit',sans-serif] text-lg sm:text-2xl font-bold tracking-tight text-[var(--text)]">
              Understanding {currentTool.title}
            </h2>
            <p className="mt-3 text-xs sm:text-sm leading-relaxed text-[var(--muted-2)]">
              {seoData.explanation.overview}
            </p>

            {/* Step-by-Step How to Use */}
            {Array.isArray(seoData.explanation.howItWorks) && seoData.explanation.howItWorks.length > 0 && (
              <div className="mt-6 border-t border-[var(--border)] pt-6">
                <h3 className="font-['Outfit',sans-serif] text-base sm:text-lg font-bold text-[var(--text)]">
                  {seoData.explanation.howItWorksTitle || `How to Use ${currentTool.title}`}
                </h3>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {seoData.explanation.howItWorks.map((step, idx) => (
                    <div key={idx} className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-4">
                      <h4 className="font-['Outfit',sans-serif] text-sm font-bold text-[var(--text)]">{step.title}</h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted-2)]">{step.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Deep Technical Breakdown */}
            {Array.isArray(seoData.explanation.breakdownItems) && seoData.explanation.breakdownItems.length > 0 && (
              <div className="mt-6 border-t border-[var(--border)] pt-6">
                <h3 className="font-['Outfit',sans-serif] text-base sm:text-lg font-bold text-[var(--text)]">
                  {seoData.explanation.breakdownTitle || 'Technical Breakdown & Interpretation'}
                </h3>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {seoData.explanation.breakdownItems.map((item, idx) => (
                    <div key={idx} className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)]/70 p-4">
                      <h4 className="font-['Outfit',sans-serif] text-sm font-bold text-[var(--cyan)]">{item.name}</h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted-2)]">{item.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Importance Points */}
            <div className="mt-6 border-t border-[var(--border)] pt-6">
              <h3 className="font-['JetBrains_Mono',monospace] text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Why This Metric Matters for SEO &amp; User Experience
              </h3>
              <ul className="mt-3 space-y-2.5">
                {seoData.explanation.importance.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-[var(--text)]">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--cyan-dim)] text-[10px] text-[var(--cyan)]">✓</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Benchmarks */}
            {seoData.explanation.benchmarks && (
              <div className="mt-8 border-t border-[var(--border)] pt-6">
                <h3 className="font-['JetBrains_Mono',monospace] text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Industry Benchmarks &amp; Reference Thresholds
                </h3>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {seoData.explanation.benchmarks.map((bm, idx) => (
                    <div key={idx} className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-4">
                      <span className="font-['JetBrains_Mono',monospace] text-xs font-bold" style={{ color: bm.color }}>{bm.label}</span>
                      <p className="mt-1 font-['Outfit',sans-serif] text-base font-extrabold text-[var(--text)]">{bm.range}</p>
                      <p className="mt-1 text-xs text-[var(--muted-2)]">{bm.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Contextual Internal Links to Related Tools */}
            {Array.isArray(seoData.explanation.relatedTools) && seoData.explanation.relatedTools.length > 0 && (
              <div className="mt-8 border-t border-[var(--border)] pt-6">
                <h3 className="font-['Outfit',sans-serif] text-base sm:text-lg font-bold text-[var(--text)]">
                  Related MonitorMyHost Diagnostic Tools
                </h3>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {seoData.explanation.relatedTools.map((rel) => (
                    <Link
                      key={rel.to}
                      to={rel.to}
                      className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-4 transition hover:border-[var(--cyan)]"
                    >
                      <span className="font-['Outfit',sans-serif] text-sm font-bold text-[var(--cyan)]">
                        {rel.label} →
                      </span>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted-2)]">{rel.desc}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Visible FAQs */}
        {seoData?.faqs && seoData.faqs.length > 0 && (
          <section className="mt-6 sm:mt-8 rounded-2xl sm:rounded-3xl border border-[var(--border-mid)] bg-[var(--surface)] p-5 sm:p-8 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-2 font-['JetBrains_Mono',monospace] text-xs font-bold uppercase tracking-wider text-[var(--green)]">
              <span>FAQ</span>
              <span>•</span>
              <span>Common Questions</span>
            </div>
            <h2 className="mt-2 font-['Outfit',sans-serif] text-lg sm:text-2xl font-bold tracking-tight text-[var(--text)]">
              Frequently Asked Questions
            </h2>
            <div className="mt-6 divide-y divide-[var(--border)]">
              {seoData.faqs.map((faq, idx) => (
                <article key={idx} className="py-4 first:pt-0 last:pb-0">
                  <h3 className="font-['Outfit',sans-serif] text-sm sm:text-base font-bold text-[var(--text)]">
                    {faq.question}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[var(--muted-2)]">
                    {faq.answer}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* CTA Footer - Unlock Full Analytics & Complete Reports */}
        <div className="relative mt-8 sm:mt-10 overflow-hidden rounded-2xl border border-[var(--border-mid)] bg-gradient-to-b from-[var(--surface)] to-[var(--surface-2)] p-4 sm:p-6 lg:p-8 text-center shadow-[var(--shadow-card)]">
          <div className="pointer-events-none absolute -top-24 left-1/2 h-36 w-96 -translate-x-1/2 rounded-full bg-[var(--cyan)]/10 blur-3xl" />

          <div className="relative z-10 flex flex-col items-center">
            {/* Top pill badge */}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--cyan)]/30 bg-[var(--cyan-dim)] px-3 py-1 font-['JetBrains_Mono',monospace] text-[11px] font-semibold text-[var(--cyan)]">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <span>FULL REPORTS &amp; RAW DIAGNOSTICS ACCESS</span>
            </span>

            {/* Headline */}
            <h2 className="mt-3 font-['Outfit',sans-serif] text-base sm:text-xl font-bold tracking-tight text-[var(--text)]">
              Unlock Full Diagnostic Reports, Raw Headers &amp; Uptime Monitoring
            </h2>

            {/* Subtitle */}
            <p className="mt-2 max-w-xl text-xs sm:text-sm leading-relaxed text-[var(--muted-2)]">
              Free tools provide an instant preview. Sign in or create a free account to unlock comprehensive diagnostic responses, multi-region latency telemetry, persistent uptime tracking, and downloadable white-label audit reports.
            </p>

            {/* Highlights Feature Pills */}
            <div className="mt-5 grid w-full max-w-2xl grid-cols-1 gap-2.5 sm:grid-cols-2 text-left">
              <div className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]/70 px-3.5 py-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[var(--cyan-dim)] text-[var(--cyan)]">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <span className="text-xs font-medium text-[var(--text)]">Complete raw response payloads &amp; headers</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]/70 px-3.5 py-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[var(--green-dim)] text-[var(--green)]">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <span className="text-xs font-medium text-[var(--text)]">Full global probe nodes &amp; latency percentiles</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]/70 px-3.5 py-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[var(--purple-dim)] text-[var(--purple)]">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <span className="text-xs font-medium text-[var(--text)]">Full historical records &amp; trend analysis</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]/70 px-3.5 py-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[var(--orange-dim)] text-[var(--orange)]">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <span className="text-xs font-medium text-[var(--text)]">White-label PDF exports &amp; instant alerts</span>
              </div>
            </div>

            {/* CTA Action Buttons */}
            <div className="mt-6 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
              <Link
                to={ROUTES.LOGIN}
                state={{ from: { pathname: currentTool.authRoute } }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[var(--cyan)] to-[#0099ff] px-6 py-2.5 text-xs sm:text-sm font-bold text-white shadow-[0_0_20px_var(--cyan-mid)] transition hover:brightness-110 sm:w-auto"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                  <polyline points="10 17 15 12 10 7" />
                  <line x1="15" y1="12" x2="3" y2="12" />
                </svg>
                <span>Log In for Full Access</span>
              </Link>
              <Link
                to={ROUTES.REGISTER}
                state={{ from: { pathname: currentTool.authRoute } }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-mid)] bg-[var(--surface)] px-6 py-2.5 text-xs sm:text-sm font-semibold text-[var(--text)] transition hover:border-[var(--border-bright)] hover:bg-[var(--surface-2)] sm:w-auto"
              >
                <span>Create Free Account</span>
              </Link>
            </div>
          </div>
        </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Result Renderers                                                           */
/* ────────────────────────────────────────────────────────────────────────── */


function LighthouseResult({ report }) {
  const scores = report?.scores || {};
  return (
    <div className="overflow-hidden rounded-3xl border border-[var(--border-mid)] bg-[var(--surface)] shadow-[var(--shadow-card)]">
      <div className="border-b border-[var(--border)] bg-gradient-to-r from-[var(--cyan-dim)] to-transparent p-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="font-['JetBrains_Mono',monospace] text-[10px] uppercase tracking-wider text-[var(--cyan)]">
              LIGHTHOUSE SCORECARD
            </span>
            <h2 className="font-['Outfit',sans-serif] mt-0.5 text-xl font-bold">
              {report?.strategy === 'desktop' ? 'Desktop' : 'Mobile'} Experience Snapshot
            </h2>
          </div>
          <span className="rounded-full bg-[var(--green-dim)] px-3 py-1 font-['JetBrains_Mono',monospace] text-xs font-bold text-[var(--green)]">
            Complete
          </span>
        </div>
        <p className="mt-2 truncate font-['JetBrains_Mono',monospace] text-xs text-[var(--muted-2)]">
          {report?.finalUrl || report?.url}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 p-6 sm:grid-cols-4">
        {AUDIT_CATEGORIES.map((cat) => (
          <CircularGauge
            key={cat.key}
            score={scores[cat.key]}
            label={cat.label}
            description={cat.description}
          />
        ))}
      </div>
    </div>
  );
}

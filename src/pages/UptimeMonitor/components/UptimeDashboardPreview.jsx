import { memo, useMemo, useState } from 'react';
import { ROUTES } from '../../../constants';
import { getAppUrl } from '../../../utils/subdomainNav';
import {
  DASHBOARD_SUMMARY_CARDS,
  SAMPLE_MONITORS,
} from '../uptimeMonitorData';

const CARD_TONE_STYLES = {
  cyan: {
    value: 'text-[var(--cyan)]',
    dot: 'bg-[var(--cyan)]',
  },
  green: {
    value: 'text-emerald-500 dark:text-emerald-400',
    dot: 'bg-emerald-500',
  },
  red: {
    value: 'text-rose-500 dark:text-rose-400',
    dot: 'bg-rose-500',
  },
};

function StatusBadge({ isDown, label }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
        isDown
          ? 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400'
          : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isDown ? 'bg-rose-500' : 'bg-emerald-500'
        }`}
        aria-hidden="true"
      />
      <span>{label}</span>
    </span>
  );
}

function SampleUptimeSvgChart({ series, isDown, website }) {
  const [chartView, setChartView] = useState('uptime'); // 'uptime' | 'response'

  const { linePath, areaPath, points, yTicks } = useMemo(() => {
    const width = 560;
    const height = 175;
    const pad = { top: 18, right: 16, bottom: 30, left: 50 };
    const innerW = width - pad.left - pad.right;
    const innerH = height - pad.top - pad.bottom;

    const values = series.map((d) => (chartView === 'uptime' ? d.uptime : d.ms));
    const rawMin = Math.min(...values);
    const rawMax = Math.max(...values);

    const minVal =
      chartView === 'uptime'
        ? Math.max(80, Math.floor((rawMin - 0.1) * 10) / 10)
        : Math.max(0, Math.floor(rawMin * 0.8));
    const maxVal =
      chartView === 'uptime' ? 100 : Math.ceil(rawMax * 1.15) || 300;
    const safeMin = minVal >= maxVal ? maxVal - 1 : minVal;

    const pts = series.map((item, idx) => {
      const val = chartView === 'uptime' ? item.uptime : item.ms;
      const x =
        pad.left + (idx / Math.max(1, series.length - 1)) * innerW;
      const y =
        pad.top +
        innerH -
        ((val - safeMin) / Math.max(0.01, maxVal - safeMin)) * innerH;
      return { ...item, val, x, y };
    });

    const line = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(' ');
    const bottomY = (pad.top + innerH).toFixed(1);
    const area = pts.length
      ? `${line} L ${pts[pts.length - 1].x.toFixed(1)},${bottomY} L ${pts[0].x.toFixed(1)},${bottomY} Z`
      : '';

    const ticks = [0, 1, 2].map((step) => {
      const v = safeMin + ((maxVal - safeMin) * step) / 2;
      const y = pad.top + innerH - (step / 2) * innerH;
      return {
        y,
        label:
          chartView === 'uptime'
            ? `${v.toFixed(v >= 100 ? 0 : 1)}%`
            : `${Math.round(v)}ms`,
      };
    });

    return { linePath: line, areaPath: area, points: pts, yTicks: ticks };
  }, [series, chartView]);

  const strokeColor =
    chartView === 'response'
      ? 'var(--cyan)'
      : isDown
      ? '#f43f5e'
      : '#10b981';

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/50 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="font-['Outfit',sans-serif] text-sm font-bold text-[var(--text)]">
            {chartView === 'uptime'
              ? '7-Day Uptime History'
              : '7-Day Average Response Time'}
          </h4>
          <p className="text-[11px] text-[var(--muted-2)]">
            Illustrative weekly trend for {website}
          </p>
        </div>

        <div
          role="group"
          aria-label="Chart metric view"
          className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5 text-[11px] font-semibold"
        >
          <button
            type="button"
            onClick={() => setChartView('uptime')}
            aria-pressed={chartView === 'uptime'}
            className={`cursor-pointer rounded-md px-2.5 py-1 transition ${
              chartView === 'uptime'
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                : 'text-[var(--muted-2)] hover:text-[var(--text)]'
            }`}
          >
            Uptime %
          </button>
          <button
            type="button"
            onClick={() => setChartView('response')}
            aria-pressed={chartView === 'response'}
            className={`cursor-pointer rounded-md px-2.5 py-1 transition ${
              chartView === 'response'
                ? 'bg-[var(--cyan-dim)] text-[var(--cyan)]'
                : 'text-[var(--muted-2)] hover:text-[var(--text)]'
            }`}
          >
            Response ms
          </button>
        </div>
      </div>

      <svg
        viewBox="0 0 560 175"
        className="h-auto w-full select-none"
        role="img"
        aria-label={`Sample ${chartView === 'uptime' ? 'uptime percentage' : 'response time'} chart for ${website}`}
      >
        <defs>
          <linearGradient id="uptimePreviewGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.24" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {yTicks.map((tick, idx) => (
          <g key={idx}>
            <line
              x1="50"
              y1={tick.y}
              x2="544"
              y2={tick.y}
              stroke="var(--border)"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
            <text
              x="43"
              y={tick.y + 3}
              textAnchor="end"
              className="fill-[var(--muted)] font-['JetBrains_Mono',monospace] text-[10px]"
            >
              {tick.label}
            </text>
          </g>
        ))}

        {areaPath && <path d={areaPath} fill="url(#uptimePreviewGrad)" />}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke={strokeColor}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {points.map((pt) => (
          <g key={pt.label}>
            <circle
              cx={pt.x}
              cy={pt.y}
              r="3.5"
              fill="var(--surface)"
              stroke={strokeColor}
              strokeWidth="2"
            />
            <text
              x={pt.x}
              y="165"
              textAnchor="middle"
              className="fill-[var(--muted)] font-['JetBrains_Mono',monospace] text-[10px]"
            >
              {pt.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function UptimeDashboardPreview() {
  const [selectedId, setSelectedId] = useState(SAMPLE_MONITORS[0].id);

  const selectedMonitor = useMemo(
    () =>
      SAMPLE_MONITORS.find((m) => m.id === selectedId) || SAMPLE_MONITORS[0],
    [selectedId]
  );

  const totalBreakdownMs =
    selectedMonitor.dnsMs +
    (selectedMonitor.tcpMs ?? 0) +
    selectedMonitor.serverWaitMs +
    selectedMonitor.downloadMs;

  const dnsPct = totalBreakdownMs
    ? (selectedMonitor.dnsMs / totalBreakdownMs) * 100
    : 0;
  const tcpPct =
    totalBreakdownMs && selectedMonitor.tcpMs
      ? (selectedMonitor.tcpMs / totalBreakdownMs) * 100
      : 0;
  const serverPct = totalBreakdownMs
    ? (selectedMonitor.serverWaitMs / totalBreakdownMs) * 100
    : 0;
  const downloadPct = totalBreakdownMs
    ? (selectedMonitor.downloadMs / totalBreakdownMs) * 100
    : 0;

  return (
    <section
      id="dashboard-preview"
      aria-labelledby="dashboard-preview-heading"
      className="py-12 sm:py-16 lg:py-20 scroll-mt-20"
    >
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <span className="font-['JetBrains_Mono',monospace] inline-flex items-center gap-2 rounded-full border border-[var(--cyan-mid)] bg-[var(--cyan-dim)] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--cyan)]">
            PRODUCT PREVIEW · SAMPLE MONITOR DATA
          </span>
          <h2
            id="dashboard-preview-heading"
            className="font-['Outfit',sans-serif] mt-4 text-2xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl"
          >
            Inside the MonitorMyHost Uptime Dashboard
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted-2)] sm:text-base">
            Preview how MonitorMyHost displays monitor health, availability percentages, response latency breakdowns, check history, and outage events. All values shown below are illustrative sample records.
          </p>
        </div>

        {/* Realistic SaaS Dashboard Frame */}
        <div className="overflow-hidden rounded-3xl border border-[var(--border-bright)] bg-[var(--surface)] shadow-[var(--hero-shadow)]">
          {/* Top App Window Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg-deep)] px-4 py-3 sm:px-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-[var(--cyan)] to-[var(--green)] text-white">
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                </svg>
              </span>
              <span className="font-['Outfit',sans-serif] text-xs font-bold text-[var(--text)] sm:text-sm">
                MonitorMyHost · Uptime Overview
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 font-['JetBrains_Mono',monospace] text-[10px] font-semibold text-emerald-500 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Sample Workspace Preview
              </span>
            </div>
          </div>

          <div className="space-y-6 p-4 sm:p-6 lg:p-8">
            {/* 1. Dashboard Summary Cards */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {DASHBOARD_SUMMARY_CARDS.map((card) => {
                const tone = CARD_TONE_STYLES[card.tone] || CARD_TONE_STYLES.cyan;
                return (
                  <div
                    key={card.key}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/70 p-4 sm:p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[var(--muted-2)]">
                        {card.label}
                      </span>
                      <span
                        className={`h-2 w-2 rounded-full ${tone.dot}`}
                        aria-hidden="true"
                      />
                    </div>
                    <p
                      className={`mt-2 font-['JetBrains_Mono',monospace] text-2xl font-extrabold sm:text-3xl ${tone.value}`}
                    >
                      {card.value}
                    </p>
                    <p className="mt-1 text-[11px] text-[var(--muted)]">
                      {card.note}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* 2. Website Monitor List (Table on md+, Cards on Mobile) */}
            <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg)]/60">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] px-4 py-3.5 sm:px-5">
                <div>
                  <h3 className="font-['Outfit',sans-serif] text-sm font-bold text-[var(--text)] sm:text-base">
                    Monitored Websites (Sample List)
                  </h3>
                  <p className="text-[11px] text-[var(--muted-2)]">
                    Select any website row to inspect its sample details below.
                  </p>
                </div>
                <span className="font-['JetBrains_Mono',monospace] rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[10px] text-[var(--muted-2)]">
                  5 sample monitors
                </span>
              </div>

              {/* Desktop & Tablet Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border)] bg-[var(--surface-2)]/60 font-['JetBrains_Mono',monospace] text-[11px] uppercase tracking-wider text-[var(--muted-2)]">
                      <th scope="col" className="px-5 py-3 font-semibold">
                        Website
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Status
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Uptime
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Response Time
                      </th>
                      <th scope="col" className="px-5 py-3 text-right font-semibold">
                        Last Checked
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {SAMPLE_MONITORS.map((mon) => {
                      const isSelected = mon.id === selectedMonitor.id;
                      return (
                        <tr
                          key={mon.id}
                          onClick={() => setSelectedId(mon.id)}
                          className={`cursor-pointer transition ${
                            isSelected
                              ? 'bg-[var(--cyan-dim)]/60'
                              : 'hover:bg-[var(--surface-2)]/60'
                          }`}
                        >
                          <td className="px-5 py-3.5 font-medium text-[var(--text)]">
                            <button
                              type="button"
                              onClick={() => setSelectedId(mon.id)}
                              aria-pressed={isSelected}
                              className="flex cursor-pointer items-center gap-2.5 text-left font-['JetBrains_Mono',monospace] text-xs font-semibold text-[var(--text)] sm:text-sm"
                            >
                              <span
                                className={`h-2 w-2 rounded-full ${
                                  mon.isDown ? 'bg-rose-500' : 'bg-emerald-500'
                                }`}
                                aria-hidden="true"
                              />
                              <span>{mon.website}</span>
                              {isSelected && (
                                <span className="rounded bg-[var(--cyan-dim)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--cyan)]">
                                  Inspecting
                                </span>
                              )}
                            </button>
                          </td>
                          <td className="px-4 py-3.5">
                            <StatusBadge
                              isDown={mon.isDown}
                              label={mon.status}
                            />
                          </td>
                          <td
                            className={`px-4 py-3.5 font-['JetBrains_Mono',monospace] text-xs font-bold sm:text-sm ${
                              mon.isDown
                                ? 'text-rose-500 dark:text-rose-400'
                                : 'text-emerald-600 dark:text-emerald-400'
                            }`}
                          >
                            {mon.uptime}
                          </td>
                          <td
                            className={`px-4 py-3.5 font-['JetBrains_Mono',monospace] text-xs sm:text-sm ${
                              mon.isDown
                                ? 'font-semibold text-rose-500 dark:text-rose-400'
                                : 'text-[var(--text-2)]'
                            }`}
                          >
                            {mon.responseTime}
                          </td>
                          <td className="px-5 py-3.5 text-right text-xs text-[var(--muted-2)]">
                            {mon.lastChecked}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Compact Monitor Cards */}
              <div className="divide-y divide-[var(--border)] md:hidden">
                {SAMPLE_MONITORS.map((mon) => {
                  const isSelected = mon.id === selectedMonitor.id;
                  return (
                    <button
                      key={mon.id}
                      type="button"
                      onClick={() => setSelectedId(mon.id)}
                      aria-pressed={isSelected}
                      className={`flex w-full cursor-pointer flex-col gap-2.5 p-4 text-left transition ${
                        isSelected
                          ? 'bg-[var(--cyan-dim)]/50'
                          : 'hover:bg-[var(--surface-2)]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-['JetBrains_Mono',monospace] text-xs font-bold text-[var(--text)]">
                          {mon.website}
                        </span>
                        <StatusBadge isDown={mon.isDown} label={mon.status} />
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-[11px]">
                        <div>
                          <span className="block text-[var(--muted)]">Uptime</span>
                          <span
                            className={`font-['JetBrains_Mono',monospace] font-bold ${
                              mon.isDown
                                ? 'text-rose-500 dark:text-rose-400'
                                : 'text-emerald-600 dark:text-emerald-400'
                            }`}
                          >
                            {mon.uptime}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[var(--muted)]">
                            Response
                          </span>
                          <span className="font-['JetBrains_Mono',monospace] font-semibold text-[var(--text-2)]">
                            {mon.responseTime}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="block text-[var(--muted)]">
                            Checked
                          </span>
                          <span className="text-[var(--muted-2)]">
                            {mon.lastChecked}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Individual Monitor Details Preview */}
            <div className="rounded-2xl border border-[var(--border-mid)] bg-[var(--bg)]/80 p-4 sm:p-6">
              {/* Monitor Header Bar */}
              <div className="flex flex-col gap-3 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <span className="font-['JetBrains_Mono',monospace] text-[10px] uppercase tracking-wider text-[var(--muted)]">
                    Monitor Details Preview
                  </span>
                  <h3 className="mt-1 truncate font-['Outfit',sans-serif] text-xl font-extrabold text-[var(--text)] sm:text-2xl">
                    {selectedMonitor.url}
                  </h3>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-[var(--muted-2)]">
                    <span>Hosted by {selectedMonitor.provider}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedMonitor.location}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedMonitor.interval}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                  <StatusBadge
                    isDown={selectedMonitor.isDown}
                    label={
                      selectedMonitor.isDown ? 'Website is Down' : 'Operational'
                    }
                  />
                  <span className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 font-['JetBrains_Mono',monospace] text-[11px] font-semibold text-[var(--text-2)]">
                    {selectedMonitor.httpStatus}
                  </span>
                </div>
              </div>

              {/* Response Summary Line */}
              <div className="my-4 rounded-xl border border-[var(--border)] bg-[var(--surface-2)]/50 px-3.5 py-2.5 text-xs text-[var(--text-2)]">
                {selectedMonitor.summaryLine}
              </div>

              {/* Key Monitor Detail Stats */}
              <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
                  <span className="text-[11px] text-[var(--muted-2)]">
                    Uptime Percentage
                  </span>
                  <p
                    className={`mt-1 font-['JetBrains_Mono',monospace] text-lg font-extrabold ${
                      selectedMonitor.isDown
                        ? 'text-rose-500 dark:text-rose-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {selectedMonitor.uptime}
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
                  <span className="text-[11px] text-[var(--muted-2)]">
                    Avg. Response Time
                  </span>
                  <p className="mt-1 font-['JetBrains_Mono',monospace] text-lg font-extrabold text-[var(--cyan)]">
                    {selectedMonitor.avgResponseMs} ms
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
                  <span className="text-[11px] text-[var(--muted-2)]">
                    IPv4 Address
                  </span>
                  <p className="mt-1 truncate font-['JetBrains_Mono',monospace] text-xs font-semibold text-[var(--text)] sm:text-sm">
                    {selectedMonitor.ipAddress}
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
                  <span className="text-[11px] text-[var(--muted-2)]">
                    Last Checked
                  </span>
                  <p className="mt-1 font-['JetBrains_Mono',monospace] text-xs font-semibold text-[var(--text)] sm:text-sm">
                    {selectedMonitor.lastCheckedFull}
                  </p>
                </div>
              </div>

              {/* Chart + Availability Timeline + Latency Breakdown */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.35fr_1fr]">
                <div className="space-y-4">
                  <SampleUptimeSvgChart
                    series={selectedMonitor.historySeries}
                    isDown={selectedMonitor.isDown}
                    website={selectedMonitor.website}
                  />

                  {/* Availability Timeline Strip */}
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                    <div className="mb-2.5 flex items-center justify-between text-xs">
                      <span className="font-['Outfit',sans-serif] font-bold text-[var(--text)]">
                        Availability Timeline (Recent 30 Checks)
                      </span>
                      <span
                        className={`font-['JetBrains_Mono',monospace] font-semibold ${
                          selectedMonitor.isDown
                            ? 'text-rose-500 dark:text-rose-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {selectedMonitor.uptime}
                      </span>
                    </div>
                    <div
                      className="flex h-7 w-full items-stretch gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] p-1"
                      aria-label={`Availability timeline showing ${selectedMonitor.uptime} uptime`}
                    >
                      {selectedMonitor.timelineBlocks.map((state, idx) => (
                        <span
                          key={idx}
                          className={`flex-1 rounded-xs ${
                            state === 'down'
                              ? 'bg-rose-500'
                              : state === 'slow'
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="mt-2 flex items-center justify-between font-['JetBrains_Mono',monospace] text-[10px] text-[var(--muted)]">
                      <span>Earlier checks</span>
                      <span>Latest check: {selectedMonitor.lastChecked}</span>
                    </div>
                  </div>

                  {/* Where the Time Went Bar (matching MonitorMyHost telemetry card) */}
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                    <div className="mb-2.5 flex items-center justify-between text-xs">
                      <span className="font-['Outfit',sans-serif] font-bold text-[var(--text)]">
                        Where the time went
                      </span>
                      <span className="font-['JetBrains_Mono',monospace] text-[11px] text-[var(--muted-2)]">
                        {selectedMonitor.isDown
                          ? 'Timed out after DNS lookup'
                          : `${selectedMonitor.responseTime} total`}
                      </span>
                    </div>
                    <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--bar-track)]">
                      <div
                        className="bg-[#3b82f6]"
                        style={{ width: `${Math.max(4, dnsPct)}%` }}
                      />
                      {tcpPct > 0 && (
                        <div
                          className="bg-[#a855f7]"
                          style={{ width: `${tcpPct}%` }}
                        />
                      )}
                      {serverPct > 0 && (
                        <div
                          className="bg-[#059669]"
                          style={{ width: `${serverPct}%` }}
                        />
                      )}
                      {downloadPct > 0 && (
                        <div
                          className="bg-[#eab308]"
                          style={{ width: `${downloadPct}%` }}
                        />
                      )}
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[var(--muted-2)]">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#3b82f6]" />
                        DNS {selectedMonitor.dnsMs} ms
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#a855f7]" />
                        Connecting{' '}
                        {selectedMonitor.tcpMs != null
                          ? `${selectedMonitor.tcpMs} ms`
                          : 'Timeout'}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#059669]" />
                        Server wait {selectedMonitor.serverWaitMs} ms
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#eab308]" />
                        Download {selectedMonitor.downloadMs} ms
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Column: Recent Checks & Downtime Events */}
                <div className="space-y-4">
                  {/* Recent Monitoring Checks */}
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <h4 className="font-['Outfit',sans-serif] text-sm font-bold text-[var(--text)]">
                        Recent Monitoring Checks
                      </h4>
                      <span className="font-['JetBrains_Mono',monospace] text-[10px] text-[var(--muted)]">
                        {selectedMonitor.interval}
                      </span>
                    </div>
                    <ul className="divide-y divide-[var(--border)]">
                      {selectedMonitor.recentChecks.map((check, i) => {
                        const isCheckDown = check.status === 'Down';
                        const isCheckSlow = check.status === 'Slow';
                        return (
                          <li
                            key={i}
                            className="flex items-center justify-between gap-2 py-2.5 text-xs first:pt-0 last:pb-0"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className={`h-2 w-2 shrink-0 rounded-full ${
                                  isCheckDown
                                    ? 'bg-rose-500'
                                    : isCheckSlow
                                    ? 'bg-amber-500'
                                    : 'bg-emerald-500'
                                }`}
                                aria-hidden="true"
                              />
                              <span
                                className={`font-semibold ${
                                  isCheckDown
                                    ? 'text-rose-500 dark:text-rose-400'
                                    : isCheckSlow
                                    ? 'text-amber-500 dark:text-amber-400'
                                    : 'text-emerald-600 dark:text-emerald-400'
                                }`}
                              >
                                {check.status}
                              </span>
                              <span className="font-['JetBrains_Mono',monospace] text-[11px] text-[var(--muted-2)] truncate">
                                {check.http}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 shrink-0 font-['JetBrains_Mono',monospace] text-[11px]">
                              <span className="text-[var(--text)] font-medium">
                                {check.latency}
                              </span>
                              <span className="text-[var(--muted)]">
                                {check.time}
                              </span>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {/* Downtime Events */}
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <h4 className="font-['Outfit',sans-serif] text-sm font-bold text-[var(--text)]">
                        Downtime Events
                      </h4>
                      <span className="font-['JetBrains_Mono',monospace] text-[10px] text-[var(--muted)]">
                        Outage log
                      </span>
                    </div>
                    <ul className="space-y-2.5">
                      {selectedMonitor.downtimeEvents.map((ev, idx) => (
                        <li
                          key={idx}
                          className={`rounded-xl border p-3 text-xs ${
                            ev.resolved
                              ? 'border-[var(--border)] bg-[var(--surface-2)]/60'
                              : 'border-rose-500/30 bg-rose-500/10'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-semibold text-[var(--text)]">
                              {ev.title}
                            </span>
                            <span
                              className={`shrink-0 rounded-full px-2 py-0.5 font-['JetBrains_Mono',monospace] text-[10px] font-bold ${
                                ev.resolved
                                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                  : 'bg-rose-500/20 text-rose-600 dark:text-rose-400'
                              }`}
                            >
                              {ev.resolved ? 'Resolved' : 'Down'}
                            </span>
                          </div>
                          <p className="mt-1 font-['JetBrains_Mono',monospace] text-[11px] text-[var(--muted-2)]">
                            {ev.reason}
                          </p>
                          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[var(--muted)]">
                            <span>{ev.when}</span>
                            <span>Duration: {ev.duration}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* 4. Subtle CTA Bar inside Dashboard Preview */}
            <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-[var(--border-bright)] bg-gradient-to-r from-[var(--cyan-dim)] via-[var(--surface-2)] to-[var(--green-dim)] p-5 sm:flex-row sm:px-6">
              <div>
                <h3 className="font-['Outfit',sans-serif] text-base font-bold text-[var(--text)] sm:text-lg">
                  Want to monitor your own website?
                </h3>
                <p className="mt-0.5 text-xs text-[var(--muted-2)] sm:text-sm">
                  Create a free account to add your live website URL, track real uptime history, and receive email downtime alerts.
                </p>
              </div>
              <div className="flex w-full shrink-0 flex-wrap items-center gap-2.5 sm:w-auto">
                <a
                  href={getAppUrl(
                    `/register?from=${encodeURIComponent(ROUTES.UPTIME)}`
                  )}
                  suppressHydrationWarning
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-[var(--cyan)] to-[var(--action-end)] px-5 py-2.5 font-['Outfit',sans-serif] text-xs font-bold text-white shadow-sm transition hover:brightness-110 sm:flex-none sm:text-sm"
                >
                  Get Started Free
                </a>
                <a
                  href={getAppUrl(
                    `/login?from=${encodeURIComponent(ROUTES.UPTIME)}`
                  )}
                  suppressHydrationWarning
                  className="inline-flex flex-1 items-center justify-center rounded-xl border border-[var(--border-mid)] bg-[var(--surface)] px-4 py-2.5 font-['Outfit',sans-serif] text-xs font-semibold text-[var(--text)] transition hover:border-[var(--cyan)] hover:text-[var(--cyan)] sm:flex-none sm:text-sm"
                >
                  Sign In
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default memo(UptimeDashboardPreview);

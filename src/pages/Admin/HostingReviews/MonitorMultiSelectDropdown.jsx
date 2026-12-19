import { useState, useRef, useEffect, useMemo } from 'react';

const HEALTHY_THRESHOLD = 95;

function getDisplayHost(url) {
  try {
    const parsed = new URL(url);
    return parsed.host + (parsed.pathname && parsed.pathname !== '/' ? parsed.pathname : '');
  } catch {
    return url;
  }
}

function getUptimeTone(uptime) {
  if (uptime == null) return 'text-[var(--muted)] border-[var(--border)] bg-[var(--surface-3)]';
  if (uptime >= 99) return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
  if (uptime >= HEALTHY_THRESHOLD) return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
  return 'text-rose-400 border-rose-500/30 bg-rose-500/10';
}

/**
 * MonitorMultiSelectDropdown
 *
 * Admin-only multi-select dropdown for choosing which websites (monitors)
 * under a hosting provider contribute to review statistics calculation.
 */
export default function MonitorMultiSelectDropdown({
  monitors = [],
  selectedIds = [],
  onChange,
  loading = false,
  disabled = false,
  minChecks = 100,
  error = null,
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef(null);

  // Close on click outside or Escape
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const allIds = useMemo(() => monitors.map((m) => m.id), [monitors]);
  const allSelected = monitors.length > 0 && monitors.every((m) => selectedSet.has(m.id));

  const selectedChecksTotal = useMemo(
    () =>
      monitors.reduce(
        (sum, m) => (selectedSet.has(m.id) ? sum + (Number(m.totalChecks) || 0) : sum),
        0,
      ),
    [monitors, selectedSet],
  );

  const healthyMonitors = useMemo(
    () => monitors.filter((m) => m.uptimePercentage != null && m.uptimePercentage >= HEALTHY_THRESHOLD),
    [monitors],
  );

  const lowUptimeCount = useMemo(
    () => monitors.filter((m) => m.uptimePercentage != null && m.uptimePercentage < HEALTHY_THRESHOLD).length,
    [monitors],
  );

  const filteredMonitors = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return monitors;
    return monitors.filter((m) => String(m.url || '').toLowerCase().includes(q));
  }, [monitors, search]);

  const toggleId = (id) => {
    if (!onChange) return;
    if (selectedSet.has(id)) {
      onChange(selectedIds.filter((item) => item !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const handleSelectAll = () => {
    if (!onChange) return;
    onChange(allIds);
  };

  const handleClearAll = () => {
    if (!onChange) return;
    onChange([]);
  };

  const handleSelectHealthy = () => {
    if (!onChange) return;
    onChange(healthyMonitors.map((m) => m.id));
  };

  const triggerLabel = useMemo(() => {
    if (loading) return 'Loading websites for this provider...';
    if (monitors.length === 0) return 'No websites found for this provider';
    if (selectedIds.length === 0) return 'Select websites to include...';
    if (allSelected) return `All Websites (${monitors.length}/${monitors.length} selected)`;
    if (selectedIds.length === 1) {
      const only = monitors.find((m) => m.id === selectedIds[0]);
      return only ? `1 website: ${getDisplayHost(only.url)}` : '1 website selected';
    }
    return `${selectedIds.length} of ${monitors.length} websites selected`;
  }, [loading, monitors, selectedIds, allSelected]);

  const belowMinChecks = monitors.length > 0 && selectedIds.length > 0 && selectedChecksTotal < minChecks;

  return (
    <div ref={containerRef} className="relative">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
        <label htmlFor="monitor-selector-trigger" className="block text-xs font-semibold text-[var(--text)]">
          Websites Used for Statistics
        </label>
        {!loading && monitors.length > 0 && (
          <div className="flex items-center gap-2 text-[11px] font-['JetBrains_Mono',monospace]">
            {lowUptimeCount > 0 && (
              <span className="rounded-md border border-rose-500/30 bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-bold text-rose-400">
                {lowUptimeCount} low uptime (&lt;{HEALTHY_THRESHOLD}%)
              </span>
            )}
            <span className={belowMinChecks ? 'text-amber-400 font-semibold' : 'text-[var(--muted-2)]'}>
              {new Intl.NumberFormat('en-US').format(selectedChecksTotal)} checks selected
            </span>
          </div>
        )}
      </div>

      {/* Trigger Button */}
      <button
        id="monitor-selector-trigger"
        type="button"
        disabled={disabled || loading || monitors.length === 0}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-3 rounded-xl border bg-[var(--surface)] px-3.5 py-2.5 text-left text-xs transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${
          error || belowMinChecks
            ? 'border-amber-500/70'
            : open
              ? 'border-[var(--cyan)] ring-1 ring-[var(--cyan)]/30'
              : 'border-[var(--border-mid)] hover:border-[var(--cyan)]'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={allSelected ? 'text-emerald-400 shrink-0' : 'text-[var(--cyan)] shrink-0'}
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="2" y1="12" x2="22" y2="12" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
          </svg>
          <span className="truncate font-medium text-[var(--text)]">{triggerLabel}</span>
          {!loading && monitors.length > 0 && !allSelected && selectedIds.length > 0 && (
            <span className="shrink-0 rounded-full border border-[var(--cyan)]/40 bg-[var(--cyan-dim)] px-2 py-0.5 text-[10px] font-bold font-['JetBrains_Mono',monospace] text-[var(--cyan)]">
              Filtered
            </span>
          )}
        </div>

        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`shrink-0 text-[var(--muted-2)] transition-transform ${open ? 'rotate-180' : ''}`}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {/* Dropdown Popover */}
      {open && monitors.length > 0 && (
        <div
          role="listbox"
          aria-multiselectable="true"
          className="absolute left-0 right-0 z-30 mt-2 rounded-2xl border border-[var(--border-mid)] bg-[var(--surface)] shadow-xl overflow-hidden"
        >
          {/* Search & Quick Actions */}
          <div className="border-b border-[var(--border)] bg-[var(--surface-2)]/70 p-2.5 space-y-2">
            {monitors.length > 4 && (
              <div className="relative">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search websites by URL..."
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 pl-8 text-xs text-[var(--text)] placeholder-[var(--muted)] focus:border-[var(--cyan)] focus:outline-none"
                />
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="cursor-pointer rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-semibold text-[var(--text)] hover:border-[var(--cyan)] hover:text-[var(--cyan)] transition"
                >
                  Select All
                </button>
                {healthyMonitors.length > 0 && healthyMonitors.length < monitors.length && (
                  <button
                    type="button"
                    onClick={handleSelectHealthy}
                    className="cursor-pointer rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 font-semibold text-emerald-400 hover:bg-emerald-500/20 transition"
                  >
                    Healthy Only ({healthyMonitors.length})
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="cursor-pointer rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-semibold text-[var(--muted-2)] hover:text-rose-400 hover:border-rose-500/30 transition"
                >
                  Clear
                </button>
              </div>

              <span className="font-['JetBrains_Mono',monospace] text-[10px] text-[var(--muted)]">
                30-day metrics
              </span>
            </div>
          </div>

          {/* Website Checkbox List */}
          <div className="max-h-72 overflow-y-auto divide-y divide-[var(--border)]">
            {filteredMonitors.length === 0 ? (
              <div className="py-6 text-center text-xs text-[var(--muted)]">
                No websites match &ldquo;{search}&rdquo;
              </div>
            ) : (
              filteredMonitors.map((m) => {
                const checked = selectedSet.has(m.id);
                const uptimeLabel = m.uptimePercentage != null ? `${m.uptimePercentage}%` : 'No data';
                const isLow = m.uptimePercentage != null && m.uptimePercentage < HEALTHY_THRESHOLD;
                return (
                  <label
                    key={m.id}
                    className={`flex items-start gap-3 px-3.5 py-2.5 cursor-pointer transition hover:bg-[var(--surface-2)]/70 ${
                      checked ? 'bg-[var(--cyan-dim)]/15' : ''
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleId(m.id)}
                      className="mt-0.5 h-4 w-4 rounded border-[var(--border-mid)] accent-[var(--cyan)] cursor-pointer shrink-0"
                    />

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className="truncate font-['JetBrains_Mono',monospace] text-xs font-semibold text-[var(--text)]"
                          title={m.url}
                        >
                          {m.url}
                        </span>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase font-['JetBrains_Mono',monospace] border ${
                              m.status === 'active'
                                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                                : 'border-slate-500/30 bg-slate-500/10 text-slate-400'
                            }`}
                          >
                            {m.status}
                          </span>
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold font-['JetBrains_Mono',monospace] border ${getUptimeTone(
                              m.uptimePercentage,
                            )}`}
                          >
                            {isLow ? '⚠ ' : ''}
                            {uptimeLabel}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-[10px] font-['JetBrains_Mono',monospace] text-[var(--muted-2)]">
                        <span>{new Intl.NumberFormat('en-US').format(m.totalChecks || 0)} checks</span>
                        <span>
                          Avg RT: {m.avgResponseTime != null ? `${Math.round(m.avgResponseTime)}ms` : '—'}
                        </span>
                        {m.downChecks > 0 && (
                          <span className="text-rose-400 font-semibold">{m.downChecks} down</span>
                        )}
                      </div>
                    </div>
                  </label>
                );
              })
            )}
          </div>

          {/* Popover Footer */}
          <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--surface-2)]/70 px-3.5 py-2 text-[11px]">
            <span className="font-['JetBrains_Mono',monospace] text-[var(--muted-2)]">
              Selected: <strong className="text-[var(--text)]">{selectedIds.length}</strong> / {monitors.length}{' '}
              ({new Intl.NumberFormat('en-US').format(selectedChecksTotal)} checks)
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="cursor-pointer rounded-lg bg-[var(--cyan-dim)] px-2.5 py-1 text-[11px] font-bold text-[var(--cyan)] hover:bg-[var(--cyan)] hover:text-white transition"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Helper / Error Text */}
      <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        {error ? (
          <span className="text-red-400">{error}</span>
        ) : belowMinChecks ? (
          <span className="text-amber-400">
            Selected websites have {selectedChecksTotal}/{minChecks} checks required to save this review.
          </span>
        ) : (
          <span className="text-[var(--muted)]">
            {allSelected
              ? 'All websites selected (dynamically includes new monitors added later).'
              : 'Only the selected websites are used to calculate review stats, refreshes, and public live stats.'}
          </span>
        )}
      </div>
    </div>
  );
}

import { memo, useState } from 'react';

/**
 * UptimeFaqAccordion — Accessible expandable FAQ accordion.
 * All FAQ answers remain rendered in the DOM (via CSS grid collapse) so search
 * crawlers and users without JS can inspect the full answers while preserving
 * accessible aria-expanded / aria-controls accordion interaction.
 */
function UptimeFaqAccordion({ faqs = [] }) {
  const [openIndex, setOpenIndex] = useState(0);

  if (!Array.isArray(faqs) || faqs.length === 0) return null;

  return (
    <section
      id="faq"
      aria-labelledby="uptime-faq-heading"
      className="py-12 sm:py-16 lg:py-20 border-t border-[var(--border)] scroll-mt-20"
    >
      <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <span className="font-['JetBrains_Mono',monospace] inline-flex items-center gap-2 rounded-full border border-[var(--border-bright)] bg-[var(--green-dim)] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--green)]">
            FAQ · COMMON QUESTIONS
          </span>
          <h2
            id="uptime-faq-heading"
            className="font-['Outfit',sans-serif] mt-4 text-2xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl"
          >
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-sm text-[var(--muted-2)] sm:text-base">
            Clear answers on how MonitorMyHost website uptime monitoring works, check intervals, email alerts, and free plan limits.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            const btnId = `uptime-faq-btn-${idx}`;
            const panelId = `uptime-faq-panel-${idx}`;

            return (
              <div
                key={faq.question}
                className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition hover:border-[var(--border-bright)]"
              >
                <h3 className="m-0">
                  <button
                    type="button"
                    id={btnId}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left font-['Outfit',sans-serif] text-sm font-bold text-[var(--text)] transition sm:text-base"
                  >
                    <span>{faq.question}</span>
                    <span
                      aria-hidden="true"
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-2)] text-[var(--cyan)] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </span>
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={btnId}
                  aria-hidden={!isOpen}
                  className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                    isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="border-t border-[var(--border)] px-5 pb-5 pt-3.5 text-xs leading-relaxed text-[var(--muted-2)] sm:text-sm sm:leading-7">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default memo(UptimeFaqAccordion);

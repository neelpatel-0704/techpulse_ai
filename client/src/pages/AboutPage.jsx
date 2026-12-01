import { useEffect, useState } from 'react';
import { fetchHealth } from '../services/api';

export default function AboutPage() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchHealth()
      .then((res) => {
        if (active) setHealth(res?.data || null);
      })
      .catch(() => {
        if (active) setHealth(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <header className="border-b border-[#DCD8D0] pb-6">
        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E4573D]">
          Colophon &amp; Methodology
        </div>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#191919] sm:text-4xl">
          About TechPulse AI
        </h1>
        <p className="mt-3 text-base leading-[1.7] text-[#46443F]">
          TechPulse AI is an independent digital technology publication designed for readers who want signal over noise. We aggregate reporting from leading technology newsrooms and distill each story into an objective, ~60-word editorial brief.
        </p>
      </header>

      <section className="grid gap-8 border-b border-[#DCD8D0] pb-10 sm:grid-cols-2">
        <div className="space-y-2">
          <h2 className="font-serif text-xl font-semibold text-[#191919]">
            RSS News Collection
          </h2>
          <p className="text-sm leading-[1.68] text-[#46443F]">
            Every 30 minutes, our collector polls official RSS feeds from TechCrunch, The Verge, and WIRED. URLs are normalized to eliminate duplicates, and article imagery is verified against promotional or unrelated assets.
          </p>
        </div>

        <div className="space-y-2">
          <h2 className="font-serif text-xl font-semibold text-[#191919]">
            AI-Generated Briefs
          </h2>
          <p className="text-sm leading-[1.68] text-[#46443F]">
            New dispatches are summarized server-side using Google Gemini into concise ~60-word briefs and classified into four editorial beats: AI, Startups, Gadgets, and Technology.
          </p>
        </div>
      </section>

      <section className="space-y-3 border-b border-[#DCD8D0] pb-10">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#77736C]">
          Editorial Transparency &amp; AI Disclaimer
        </h2>
        <p className="text-sm leading-[1.7] text-[#46443F]">
          All summaries are generated from the source publication&apos;s RSS reporting with strict instructions to preserve facts, figures, and attribution without introducing outside claims. When the AI service is unavailable, TechPulse displays a clean excerpt directly from the publisher&apos;s feed. Every brief links directly to the original article for complete journalism.
        </p>
      </section>

      {/* Restrained System Status Table */}
      <section className="space-y-4">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#77736C]">
          Newsroom Pipeline Status
        </h2>

        {loading ? (
          <p className="text-sm text-[#77736C]">Checking pipeline status...</p>
        ) : !health ? (
          <p className="text-sm text-[#E4573D]">Unable to reach backend health endpoint.</p>
        ) : (
          <dl className="divide-y divide-[#DCD8D0] border-y border-[#DCD8D0] text-sm">
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#77736C]">Database</dt>
              <dd className="font-medium capitalize text-[#191919]">{health.database}</dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#77736C]">Gemini AI Summarization</dt>
              <dd className="font-medium text-[#191919]">
                {health.geminiConfigured ? 'Configured' : 'Excerpt Fallback Mode'}
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#77736C]">Automated Schedule</dt>
              <dd className="font-medium text-[#191919]">
                {health.cron?.active ? 'Every 30 minutes' : 'Inactive'}
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#77736C]">Server Uptime</dt>
              <dd className="font-medium text-[#191919]">{health.uptimeSeconds}s</dd>
            </div>
          </dl>
        )}
      </section>
    </div>
  );
}

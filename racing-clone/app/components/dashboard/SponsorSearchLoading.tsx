"use client";

import { Info } from "lucide-react";
import { useEffect, useState } from "react";

const STATUS_MESSAGES = [
  "Lining up on the grid — scanning your area…",
  "Revving the data engine for local businesses…",
  "Drafting behind brand profiles near your ZIP…",
  "Checking the mirrors for sponsors you already saved…",
  "Mapping streets to sponsor-friendly industries…",
  "Tightening the telemetry on lead quality…",
  "Still on track — thorough searches need a minute or two…",
  "Almost at the stripe — polishing contact details…",
  "Finding emails decision-makers actually read…",
  "Pit stop: filtering noise, keeping the good leads…",
];

export default function SponsorSearchLoading() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setMessageIndex((i) => (i + 1) % STATUS_MESSAGES.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, []);

  const status = STATUS_MESSAGES[messageIndex]!;

  return (
    <div
      className="flex flex-col items-center justify-center gap-5 rounded-xl border border-dashed border-base-300 bg-base-100/40 py-12 px-5 sm:py-14"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <p className="text-center font-mono text-[10px] uppercase tracking-[0.25em] text-base-content/45">
        Sponsor hunt in progress
      </p>

      <div className="w-full max-w-md space-y-2">
        <div className="h-3 w-full overflow-hidden rounded-full border border-base-300 bg-base-300/40">
          <div className="animate-ss-sponsor-bar h-full rounded-full bg-primary" />
        </div>
        <p className="min-h-[2.75rem] text-center text-sm leading-relaxed text-base-content/75 transition-opacity duration-300">
          {status}
        </p>
      </div>

      <aside
        className="alert alert-info max-w-md border border-info/25 bg-info/10 text-left text-sm text-base-content shadow-none"
        role="note"
        aria-label="Search timing"
      >
        <Info className="size-5 shrink-0 text-info" strokeWidth={2} aria-hidden />
        <div className="min-w-0">
          <p className="font-semibold text-base-content">How long this usually takes</p>
          <p className="mt-1 leading-relaxed text-base-content/80">
            Results typically take about <span className="font-medium text-base-content">1–2 minutes</span>. We’re
            finding and verifying local businesses with published emails—keep this tab open and we’ll show leads as soon
            as they’re ready.
          </p>
        </div>
      </aside>
    </div>
  );
}

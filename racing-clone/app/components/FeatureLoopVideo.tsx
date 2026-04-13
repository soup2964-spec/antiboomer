"use client";

import { useEffect, useRef, useState } from "react";

type FeatureLoopVideoProps = {
  src: string;
  /** Shown in the grey fallback if the video fails to load or `src` is empty */
  placeholderLabel: string;
  placeholderHint?: string;
};

/**
 * Looping muted autoplay for feature rows. Loads metadata only until near viewport,
 * then plays when intersecting (reduces bandwidth for four clips).
 */
export default function FeatureLoopVideo({
  src,
  placeholderLabel,
  placeholderHint,
}: FeatureLoopVideoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(() => !src.trim());
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setInView(true);
      },
      { rootMargin: "200px", threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !inView || failed) return;
    v.play().catch(() => {});
  }, [inView, failed, src]);

  if (failed) {
    return (
      <div className="flex-1 w-full flex items-center justify-center">
        <div className="relative rounded-3xl bg-gradient-to-br from-primary/5 via-base-200/40 to-base-200/60 p-10 max-w-lg w-full border border-base-200/40 min-h-[220px] flex flex-col items-center justify-center text-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-14 h-14 text-primary/40 mb-3"
            aria-hidden
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z"
            />
          </svg>
          <p className="text-sm font-medium text-base-content/60">{placeholderLabel}</p>
          {placeholderHint ? (
            <p className="text-xs text-base-content/40 mt-1 max-w-[280px]">{placeholderHint}</p>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="flex-1 w-full flex items-center justify-center">
      <div className="relative rounded-3xl bg-gradient-to-br from-base-200/20 via-base-200/30 to-base-200/40 p-8 max-w-lg w-full border border-base-200/40">
        <div className="rounded-2xl overflow-hidden border-2 border-base-300 bg-base-100">
          <video
            ref={videoRef}
            src={src}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            className="w-full aspect-video object-cover"
            aria-label={placeholderLabel}
            onError={() => setFailed(true)}
          />
        </div>
      </div>
    </div>
  );
}

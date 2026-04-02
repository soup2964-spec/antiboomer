"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { PricingCards } from "../components/Pricing";

type Option = { value: string; label: string };

type Step =
  | {
      id: string;
      question: string;
      kind: "options";
      options: Option[];
    }
  | {
      id: string;
      question: string;
      kind: "location";
    }
  | {
      id: string;
      question: string;
      kind: "message";
      body: string;
    }
  | {
      id: string;
      question: string;
      kind: "pricing";
    };

const STEPS: Step[] = [
  {
    id: "stage",
    kind: "options",
    question: "Where are you in your racing journey?",
    options: [
      { value: "hobby", label: "Hobby / local events" },
      { value: "semi", label: "Semi-pro / regional series" },
      { value: "pro", label: "Pro / national tour" },
      { value: "starting", label: "Just starting" },
    ],
  },
  {
    id: "goal",
    kind: "options",
    question: "What’s your main goal with sponsorly?",
    options: [
      { value: "sponsors", label: "Land and manage racing sponsors" },
      { value: "racing_teams", label: "Outreach to racing teams" },
      { value: "proposals", label: "Develop sponsorship proposals" },
      { value: "explore", label: "Just exploring for now" },
    ],
  },
  {
    id: "series",
    kind: "options",
    question: "What category of racing would you like to race in?",
    options: [
      { value: "dirt", label: "Dirt" },
      { value: "oval_road", label: "Oval/Road" },
      { value: "karting", label: "Karting" },
      { value: "formula", label: "Formula" },
    ],
  },
  {
    id: "racing_cost",
    kind: "options",
    question: "How would you describe the cost of racing for you right now?",
    options: [
      { value: "tight", label: "Tight — I stretch every dollar" },
      { value: "moderate", label: "Moderate — I budget for it like a serious hobby" },
      { value: "major", label: "Major — racing is one of my biggest expenses" },
      { value: "figuring", label: "Just starting — still figuring costs" },
    ],
  },
  {
    id: "sponsorship_raise",
    kind: "options",
    question: "How much sponsorship money would you like to raise?",
    options: [
      { value: "under_10k", label: "Under $10,000" },
      { value: "10k_50k", label: "$10,000 – $50,000" },
      { value: "50k_150k", label: "$50,000 – $150,000" },
      { value: "150k_500k", label: "$150,000 – $500,000" },
    ],
  },
  {
    id: "sponsor_location",
    kind: "location",
    question: "What city and ZIP code are you looking to raise sponsorship in?",
  },
  {
    id: "local_sponsors_teaser",
    kind: "message",
    question: "We found businesses in your area that could be your potential sponsors",
    body: "Based on your city and ZIP, we’ll point you toward local brands and outreach angles. You can always adjust this later in the app.",
  },
  {
    id: "pricing_preview",
    kind: "pricing",
    question: "",
  },
  {
    id: "cadence",
    kind: "options",
    question: "How often do you want to post or reach out?",
    options: [
      { value: "daily", label: "Daily" },
      { value: "few", label: "A few times a week" },
      { value: "weekly", label: "Weekly" },
      { value: "campaign", label: "Around race weekends only" },
    ],
  },
];

const CITY_KEY = "sponsor_city";
const ZIP_KEY = "sponsor_zip";

function isValidUsZip(zip: string): boolean {
  const t = zip.trim();
  return /^\d{5}(-\d{4})?$/.test(t);
}

export default function OnboardingQuiz() {
  const router = useRouter();
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const step = STEPS[stepIndex];
  const isLast = stepIndex === STEPS.length - 1;
  const progress = useMemo(() => Math.round(((stepIndex + 1) / STEPS.length) * 100), [stepIndex]);

  const currentValue = answers[step.id] ?? "";
  const city = answers[CITY_KEY] ?? "";
  const zip = answers[ZIP_KEY] ?? "";

  const locationComplete =
    city.trim().length > 0 && zip.trim().length > 0 && isValidUsZip(zip);

  const canProceed =
    step.kind === "location"
      ? locationComplete
      : step.kind === "message" || step.kind === "pricing"
        ? true
        : currentValue.trim().length > 0;

  function goNext() {
    if (!canProceed) return;
    if (isLast) {
      try {
        const payload = {
          ...answers,
          [step.id]: currentValue,
          completedAt: Date.now(),
        };
        localStorage.setItem("sponsorly_onboarding_v1", JSON.stringify(payload));
      } catch {
        /* ignore */
      }
      router.push("/dashboard/create");
      return;
    }
    setStepIndex((i) => i + 1);
  }

  function goBack() {
    if (stepIndex === 0) {
      router.push("/create-account");
      return;
    }
    setStepIndex((i) => i - 1);
  }

  return (
    <div className="min-h-screen bg-primary/5 flex flex-col">
      <header className="border-b border-base-300 bg-base-100/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-1 shrink-0 min-w-0" title="sponsorly homepage">
            <Image
              src="/api/logo"
              alt="sponsorly logo"
              width={36}
              height={36}
              className="w-9 h-9 object-contain"
              unoptimized
            />
            <span className="font-semibold text-2xl text-base-content">sponsorly</span>
          </Link>
          <span className="text-xs text-base-content/60 shrink-0">Onboarding</span>
        </div>
      </header>

      <main
        className={`flex-1 flex px-4 py-10 ${
          step.kind === "pricing" ? "items-start justify-center" : "items-center justify-center"
        }`}
      >
        <div
          className={`w-full opacity-0 animate-fade-in ${step.kind === "pricing" ? "max-w-5xl" : "max-w-lg"}`}
        >
          <div className="mb-6">
            <div className="flex justify-between text-xs text-base-content/60 mb-2">
              <span>
                Step {stepIndex + 1} of {STEPS.length}
              </span>
              <span>{progress}%</span>
            </div>
            <progress className="progress progress-primary w-full h-2" value={progress} max={100} />
          </div>

          {step.question ? (
            <h1 className="text-2xl font-bold text-base-content mb-6">{step.question}</h1>
          ) : null}

          {step.kind === "location" ? (
            <div className="mb-8 rounded-xl border border-base-300 bg-base-100 p-5 shadow-sm">
              <div className="space-y-4">
                <div>
                  <label htmlFor="onboard-city" className="block text-sm font-medium text-base-content/80 mb-1.5">
                    City
                  </label>
                  <input
                    id="onboard-city"
                    type="text"
                    autoComplete="address-level2"
                    placeholder="e.g. Charlotte"
                    className="input input-bordered w-full"
                    value={city}
                    onChange={(e) => setAnswers((a) => ({ ...a, [CITY_KEY]: e.target.value }))}
                  />
                </div>
                <div>
                  <label htmlFor="onboard-zip" className="block text-sm font-medium text-base-content/80 mb-1.5">
                    ZIP code
                  </label>
                  <input
                    id="onboard-zip"
                    type="text"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    placeholder="e.g. 28202"
                    className="input input-bordered w-full max-w-[12rem]"
                    value={zip}
                    onChange={(e) => setAnswers((a) => ({ ...a, [ZIP_KEY]: e.target.value }))}
                  />
                  <p className="text-xs text-base-content/50 mt-1.5">Use a 5-digit ZIP or ZIP+4 (e.g. 28202-1234).</p>
                </div>
              </div>
            </div>
          ) : step.kind === "message" ? (
            <div className="mb-8 rounded-xl border border-primary/25 bg-primary/5 p-6 shadow-sm">
              <div className="flex gap-3">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary text-lg"
                  aria-hidden
                >
                  ✓
                </span>
                <div>
                  <p className="text-base text-base-content/90 leading-relaxed">{step.body}</p>
                  {(city || zip) && (
                    <p className="text-sm text-base-content/60 mt-3">
                      <span className="font-medium text-base-content/80">Area:</span>{" "}
                      {[city.trim(), zip.trim()].filter(Boolean).join(", ") || "—"}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ) : step.kind === "pricing" ? (
            <section className="bg-base-200/30 overflow-hidden mb-8" aria-label="Pricing">
              <PricingCards compact />
            </section>
          ) : (
            <div className="space-y-2 mb-8">
              {step.options.map((opt) => {
                const selected = currentValue === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setAnswers((a) => ({ ...a, [step.id]: opt.value }))}
                    className={`w-full text-left px-4 py-3 rounded-lg border text-sm font-medium transition-colors ${
                      selected
                        ? "border-primary bg-primary/10 text-base-content"
                        : "border-base-300 bg-base-100 hover:border-primary/50 text-base-content/90"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex gap-3">
            <button type="button" className="btn btn-ghost flex-1" onClick={goBack}>
              {stepIndex === 0 ? "Back to sign up" : "Back"}
            </button>
            <button type="button" className="btn btn-primary flex-1" onClick={goNext} disabled={!canProceed}>
              {isLast
                ? "Finish & continue"
                : step.kind === "message" || step.kind === "pricing"
                  ? "Continue"
                  : "Next"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

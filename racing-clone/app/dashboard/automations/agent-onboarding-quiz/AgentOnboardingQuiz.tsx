"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, Copy } from "lucide-react";
import {
  buildMissedCallSystemPrompt,
  buildSynthflowGreeting,
  type AgentOnboardingAnswers,
} from "@/app/lib/agentOnboarding/buildMissedCallPrompt";

const STORAGE_KEY = "Sponsorfi_agent_onboarding_quiz_v2";

const emptyAnswers = (): AgentOnboardingAnswers => ({
  agentName: "Taylor",
  businessName: "Retell Auto",
  businessHours: "Monday–Friday 8am–6pm, Saturday 9am–2pm, closed Sunday",
  businessLocation: "Update with your shop address",
  listOfServices:
    "Oil changes, brake service, diagnostics, state inspections, tire rotation, general repair",
});

type StepId = "welcome" | "agentName" | "businessName" | "businessHours" | "businessLocation" | "listOfServices" | "result";

const STEP_SEQUENCE: StepId[] = [
  "welcome",
  "agentName",
  "businessName",
  "businessHours",
  "businessLocation",
  "listOfServices",
  "result",
];

function stepIndexOf(id: StepId): number {
  return STEP_SEQUENCE.indexOf(id);
}

const STEP_DISPLAY: Partial<Record<StepId, { current: number; total: number }>> = {
  agentName: { current: 1, total: 5 },
  businessName: { current: 2, total: 5 },
  businessHours: { current: 3, total: 5 },
  businessLocation: { current: 4, total: 5 },
  listOfServices: { current: 5, total: 5 },
};

export default function AgentOnboardingQuiz() {
  const [stepId, setStepId] = useState<StepId>("welcome");
  const [answers, setAnswers] = useState<AgentOnboardingAnswers>(emptyAnswers);
  const [copyDone, setCopyDone] = useState(false);
  const [copyGreetingDone, setCopyGreetingDone] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { answers?: Partial<AgentOnboardingAnswers> };
      if (parsed.answers && typeof parsed.answers === "object") {
        setAnswers((prev) => ({ ...prev, ...parsed.answers }));
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ answers }));
    } catch {
      /* ignore */
    }
  }, [answers]);

  const progressLabel = STEP_DISPLAY[stepId];

  const generatedPrompt = useMemo(() => {
    if (stepId !== "result") return "";
    return buildMissedCallSystemPrompt(answers);
  }, [stepId, answers]);

  const synthflowGreeting = useMemo(() => {
    if (stepId !== "result") return "";
    return buildSynthflowGreeting(answers);
  }, [stepId, answers]);

  const setField = useCallback(<K extends keyof AgentOnboardingAnswers>(key: K, value: AgentOnboardingAnswers[K]) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }, []);

  const validateCurrent = useCallback((): boolean => {
    const a = answers;
    switch (stepId) {
      case "welcome":
        return true;
      case "agentName":
        return a.agentName.trim().length > 0;
      case "businessName":
        return a.businessName.trim().length > 0;
      case "businessHours":
        return a.businessHours.trim().length > 0;
      case "businessLocation":
        return a.businessLocation.trim().length > 0;
      case "listOfServices":
        return a.listOfServices.trim().length > 0;
      case "result":
        return true;
      default:
        return true;
    }
  }, [stepId, answers]);

  const goNext = useCallback(() => {
    if (!validateCurrent()) return;
    const i = stepIndexOf(stepId);
    if (i < 0 || i >= STEP_SEQUENCE.length - 1) return;
    setStepId(STEP_SEQUENCE[i + 1]);
  }, [stepId, validateCurrent]);

  const goBack = useCallback(() => {
    if (stepId === "welcome") return;
    if (stepId === "result") {
      setStepId("listOfServices");
      return;
    }
    const i = stepIndexOf(stepId);
    if (i <= 0) return;
    setStepId(STEP_SEQUENCE[i - 1]);
  }, [stepId]);

  const onCopy = useCallback(async () => {
    if (!generatedPrompt) return;
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopyDone(true);
      window.setTimeout(() => setCopyDone(false), 2000);
    } catch {
      /* ignore */
    }
  }, [generatedPrompt]);

  const onCopyGreeting = useCallback(async () => {
    if (!synthflowGreeting) return;
    try {
      await navigator.clipboard.writeText(synthflowGreeting);
      setCopyGreetingDone(true);
      window.setTimeout(() => setCopyGreetingDone(false), 2000);
    } catch {
      /* ignore */
    }
  }, [synthflowGreeting]);

  const canContinue = validateCurrent();

  return (
    <div className="w-full max-w-2xl flex flex-col gap-6">
      <Link
        href="/dashboard/automations/ai-receptionist"
        className="btn btn-ghost btn-sm w-fit gap-1.5 -ml-2 text-base-content/70"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to AI receptionist
      </Link>

      {progressLabel ? (
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-xs text-base-content/50">
            <span>
              Question {progressLabel.current} of {progressLabel.total}
            </span>
          </div>
          <progress
            className="progress progress-primary w-full h-2"
            value={progressLabel.current}
            max={progressLabel.total}
          />
        </div>
      ) : null}

      <div className="rounded-2xl border border-base-300 bg-base-100 p-5 sm:p-6 shadow-sm min-h-[200px]">
        {stepId === "welcome" && (
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-semibold text-base-content">Agent onboarding quiz</h2>
            <p className="text-sm text-base-content/70 leading-relaxed">
              Answer each question one at a time. We&apos;ll build your{" "}
              <strong className="text-base-content font-semibold">service scheduling</strong> voice AI system prompt
              (greet, capture intent, collect details, check availability, book, and close). Defaults match the Retell
              Auto–style Taylor flow; edit any field for your shop.
            </p>
          </div>
        )}

        {stepId === "agentName" && (
          <Field
            label="What should the assistant be called?"
            value={answers.agentName}
            onChange={(v) => setField("agentName", v)}
            placeholder="e.g. Taylor"
          />
        )}

        {stepId === "businessName" && (
          <Field
            label="What is the business name?"
            value={answers.businessName}
            onChange={(v) => setField("businessName", v)}
            placeholder="e.g. Retell Auto"
          />
        )}

        {stepId === "businessHours" && (
          <Field
            label="What are the business hours?"
            value={answers.businessHours}
            onChange={(v) => setField("businessHours", v)}
            placeholder="e.g. Mon–Fri 8am–5pm, Sat 9am–1pm, closed Sun"
          />
        )}

        {stepId === "businessLocation" && (
          <Field
            label="What is the business location?"
            value={answers.businessLocation}
            onChange={(v) => setField("businessLocation", v)}
            placeholder="e.g. 123 Oak St, Austin, TX 78701"
          />
        )}

        {stepId === "listOfServices" && (
          <Field
            label="What are the primary services?"
            value={answers.listOfServices}
            onChange={(v) => setField("listOfServices", v)}
            placeholder="e.g. Oil changes, brake service, state inspections, tire rotation"
            multiline
          />
        )}

        {stepId === "result" && (
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-semibold text-base-content">Your prompt is ready</h2>
            <p className="text-sm text-base-content/60">
              Copy everything below into your voice AI system. Draft answers are saved in this browser until you clear
              site data or start over.
            </p>

            <div className="rounded-xl border border-primary/25 bg-primary/5 p-4 flex flex-col gap-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-base-content">Synthflow greeting</p>
                    <p className="text-xs text-base-content/60 mt-0.5">
                    Paste this into the <span className="font-medium text-base-content/70">Greeting</span> field in the
                    Synthflow dashboard. It matches Step 1 of the system prompt and updates automatically when you change
                    the business name or assistant name in the quiz above.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm gap-1.5 shrink-0"
                  onClick={onCopyGreeting}
                >
                  {copyGreetingDone ? <Check className="size-4" /> : <Copy className="size-4" />}
                  {copyGreetingDone ? "Copied" : "Copy greeting"}
                </button>
              </div>
              <p className="text-sm text-base-content/90 leading-relaxed rounded-lg bg-base-100 border border-base-200 px-3 py-2.5">
                {synthflowGreeting}
              </p>
            </div>

            <div className="relative">
              <textarea
                readOnly
                className="textarea textarea-bordered w-full min-h-[min(60vh,480px)] font-mono text-xs leading-relaxed bg-base-200/50"
                value={generatedPrompt}
              />
              <button
                type="button"
                className="btn btn-primary btn-sm gap-1.5 absolute top-2 right-2"
                onClick={onCopy}
              >
                {copyDone ? <Check className="size-4" /> : <Copy className="size-4" />}
                {copyDone ? "Copied" : "Copy"}
              </button>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm self-start"
              onClick={() => {
                setAnswers(emptyAnswers());
                setStepId("welcome");
                try {
                  localStorage.removeItem(STORAGE_KEY);
                } catch {
                  /* ignore */
                }
              }}
            >
              Start over
            </button>
          </div>
        )}
      </div>

      {stepId !== "result" ? (
        <div className="flex flex-wrap gap-2 justify-between">
          <button
            type="button"
            className="btn btn-ghost rounded-xl"
            onClick={goBack}
            disabled={stepId === "welcome"}
          >
            Back
          </button>
          <button type="button" className="btn btn-primary rounded-xl px-8" onClick={goNext} disabled={!canContinue}>
            {stepId === "welcome" ? "Start" : "Continue"}
          </button>
        </div>
      ) : null}
    </div>
  );
}

function Field(props: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
}) {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-lg font-semibold text-base-content">{props.label}</h2>
      {props.multiline ? (
        <textarea
          className="textarea textarea-bordered w-full min-h-[120px] text-base"
          value={props.value}
          onChange={(e) => props.onChange(e.target.value)}
          placeholder={props.placeholder}
        />
      ) : (
        <input
          type="text"
          className="input input-bordered w-full text-base"
          value={props.value}
          onChange={(e) => props.onChange(e.target.value)}
          placeholder={props.placeholder}
        />
      )}
    </div>
  );
}

import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Agent setup guide | Sponsorfi",
  description:
    "Guide to setting up a Synthflow AI receptionist for local businesses in exchange for racing sponsorship.",
};

export default function AgentSetupGuidePage() {
  return (
    <div className="p-3 sm:p-4 md:p-6 w-full max-w-full min-w-0 pb-24 md:pb-6">
      <div className="w-full max-w-3xl flex flex-col gap-8">
        <Link
          href="/dashboard/automations/ai-receptionist"
          className="btn btn-ghost btn-sm w-fit gap-1.5 -ml-2 text-base-content/70"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to AI receptionist
        </Link>

        <header>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-base-content">
            Guide to Setting Up a Synthflow AI Receptionist
          </h1>
          <p className="text-sm font-medium text-base-content/70 mt-2">Overview</p>
        </header>

        <section className="prose prose-sm max-w-none text-base-content">
          <p className="text-base-content/80 leading-relaxed">
            You are going to help a local business set up an AI receptionist system called{" "}
            <strong>Synthflow AI</strong>. This will allow the business to automate customer interaction, so they
            don&apos;t have to rely on a human receptionist all the time. The business will save money and offer a more
            efficient service, and you will get racing sponsorship in return. We recommend shooting for{" "}
            <strong>$1,000</strong>.
          </p>
          <p className="text-base-content/80 mt-4">
            <strong>This guide will take you through:</strong>
          </p>
          <ul className="list-disc pl-5 space-y-1 text-base-content/80">
            <li>The cost of the setup for the business owner.</li>
            <li>Step-by-step instructions on how to set up the AI receptionist using Synthflow.</li>
          </ul>
        </section>

        <GuideSection title="Step 1: Understand the Business Owner's Needs">
          <p>
            Before diving into the technical setup, you need to figure out what the business owner needs:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>What kind of business is it? (e.g., retail, restaurant, law firm)</li>
            <li>
              What tasks do they want the AI receptionist to handle? (e.g., answering calls, booking appointments,
              answering FAQs)
            </li>
            <li>What hours will the AI be available? (Is it just during the day or 24/7?)</li>
          </ul>
          <p>
            Make sure to ask the business owner these questions over email and write them down because Synthflow can be
            customized to fit different business needs.
          </p>
        </GuideSection>

        <GuideSection title="Step 2: Know the Cost of Synthflow AI Setup for the Business Owner">
          <p>
            Running a Synthflow AI receptionist typically costs the business <strong>$200–$500 a year</strong>,
            depending on the features and customizations they want. Here&apos;s the breakdown of costs:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Subscription fee:</strong> $20–$60/month for ongoing use, depending on the plan
            </li>
          </ul>
          <p>
            For this guide, we will assume the business is going with a <strong>$1,000 initial setup</strong> (which is
            your sponsorship money) and a target cost of <strong>$30/month</strong> subscription plan.
          </p>
          <p>
            Let the business owner know that they will have to pay for the subscription and pay you to set it up. We
            recommend you ask for around <strong>$1,000</strong>, but if you can get more, that is amazing!
          </p>
        </GuideSection>

        <GuideSection title="Step 3: Create a Synthflow AI Account and Choose a Plan">
          <p className="font-medium">Sign up for Synthflow</p>
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              Go to{" "}
              <a
                href="https://synthflow.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="link link-primary"
              >
                Synthflow AI
              </a>{" "}
              and click <strong>Start Now</strong>.
            </li>
            <li>
              Ask the business owner to provide an email and a password that they would like to use to create the
              Synthflow account.
            </li>
            <li>
              If you can&apos;t find the verification email, check the account dashboard, <strong>All Mail</strong>, or
              the spam folder.
            </li>
            <li>Click through the questions.</li>
            <li>Click <strong>Continue</strong> on the first question.</li>
            <li>Select whatever region you are setting up the AI receptionist in.</li>
          </ol>
        </GuideSection>

        <GuideSection title="Step 4: Set Up Billing">
          <ol className="list-decimal pl-5 space-y-2">
            <li>On the left navigation bar, scroll down and click the <strong>Settings</strong> page.</li>
            <li>
              Click <strong>Plan and billing</strong> on the secondary menu.
            </li>
            <li>
              Click <strong>Subscribe</strong> and ask the business owner to enter their payment details.
            </li>
            <li>
              Navigate back to the agents dashboard by clicking the first menu option in the left sidebar.
            </li>
          </ol>
        </GuideSection>

        <GuideSection title="Step 5: Set Up the AI Receptionist">
          <p className="font-medium">Configure the AI receptionist</p>
          <ol className="list-decimal pl-5 space-y-2">
            <li>Click <strong>Create New Agent</strong>.</li>
            <li>Select <strong>Voice Agent</strong>.</li>
            <li>
              Select <strong>Inbound</strong> for agent type.
            </li>
            <li>Select <strong>Prompt builder</strong>.</li>
            <li>
              Click <strong>Create new agent</strong>.
            </li>
          </ol>

          <p className="font-medium mt-6">Build the master prompt</p>
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              Open the{" "}
              <Link href="/dashboard/automations/agent-onboarding-quiz" className="link link-primary font-medium">
                agent onboarding quiz
              </Link>{" "}
              in your Sponsorfi dashboard.
            </li>
            <li>Answer all of the questions based on what the owner says.</li>
            <li>
              <strong>Paste</strong> the generated prompt into the Synthflow prompt page.
            </li>
          </ol>

          <p className="font-medium mt-6">Set up communication channels</p>
          <ol className="list-decimal pl-5 space-y-2">
            <li>Click the orange text at the top of the page.</li>
            <li>
              Click <strong>Add phone number</strong> and have the business owner input their business phone number.
            </li>
          </ol>

          <p className="font-medium mt-6">Notification integration — information extractors</p>
          <p>Go to the <strong>Actions</strong> tab in the Synthflow dashboard.</p>
          <ol className="list-decimal pl-5 space-y-2 mt-2">
            <li>Click <strong>Information extractors</strong>.</li>
            <li>Then click <strong>Create new</strong>.</li>
            <li>Select <strong>New information extractor</strong>.</li>
            <li>Create three information extractors (copy exactly):</li>
          </ol>

          <div className="mt-4 space-y-4 rounded-xl border border-base-300 bg-base-200/40 p-4 font-mono text-xs leading-relaxed">
            <div>
              <p className="font-sans font-semibold text-sm text-base-content mb-1">1) Name: first_name</p>
              <p>Type: Open Choice</p>
              <p className="mt-1 text-base-content/80">Paste in extractable data box:</p>
              <pre className="whitespace-pre-wrap mt-1 p-2 rounded bg-base-100 border border-base-300">
                What is the caller&apos;s first name?
              </pre>
              <p className="mt-1">Output example: John</p>
            </div>
            <div>
              <p className="font-sans font-semibold text-sm text-base-content mb-1">2) Name: phone_number</p>
              <p>Type: Open Choice</p>
              <p className="mt-1 text-base-content/80">Paste in extractable data:</p>
              <pre className="whitespace-pre-wrap mt-1 p-2 rounded bg-base-100 border border-base-300">
                What is the caller&apos;s phone number?
              </pre>
              <p className="mt-1">Output example: 555-012-3456</p>
            </div>
            <div>
              <p className="font-sans font-semibold text-sm text-base-content mb-1">3) Name: message_summary</p>
              <p>Type: Open Choice</p>
              <p className="mt-1 text-base-content/80">Paste in extractable data:</p>
              <pre className="whitespace-pre-wrap mt-1 p-2 rounded bg-base-100 border border-base-300">
                What is the summary of their request?
              </pre>
              <p className="mt-1">
                Output example: Customer needs an oil change and wants a callback regarding pricing.
              </p>
            </div>
          </div>

          <p className="font-medium mt-6">Phone integration — SMS</p>
          <ol className="list-decimal pl-5 space-y-2">
            <li>Click the <strong>Actions</strong> tab.</li>
            <li>Click <strong>Add SMS</strong>.</li>
            <li>Input these values into the boxes (copy exactly):</li>
          </ol>
          <div className="mt-3 rounded-xl border border-base-300 bg-base-200/40 p-4 font-mono text-xs leading-relaxed space-y-2">
            <p>
              <span className="font-sans font-semibold text-sm text-base-content">Name:</span> owner_notification
            </p>
            <p>
              <span className="font-sans font-semibold text-sm text-base-content">Condition description:</span> Send this
              after the user provides their name, phone number, and reason for calling.
            </p>
            <p className="font-sans font-semibold text-sm text-base-content">SMS content:</p>
            <pre className="whitespace-pre-wrap mt-1 p-3 rounded bg-base-100 border border-base-300">
              {`New Appointment Request:
Name: <first_name>
Phone: <caller_phone>
Reason: <message_summary>`}
            </pre>
          </div>
          <p className="text-sm text-base-content/70 mt-2">
            Owner notification will send directly to the email they use in Synthflow AI.
          </p>
        </GuideSection>

        <section className="rounded-xl border border-primary/20 bg-primary/5 p-5">
          <h2 className="text-lg font-semibold text-base-content">Conclusion</h2>
          <p className="text-base-content/80 mt-2">
            You&apos;ve now successfully set up a Synthflow AI receptionist!
          </p>
        </section>
      </div>
    </div>
  );
}

function GuideSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 text-sm text-base-content/80 leading-relaxed">
      <h2 className="text-lg font-semibold text-base-content border-b border-base-300 pb-2">{title}</h2>
      {children}
    </section>
  );
}

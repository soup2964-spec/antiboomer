"use client";
import { useState } from "react";
import Link from "next/link";
import { CONTACT_EMAIL } from "@/app/config/site";

interface FAQItemProps {
  question: string;
  answer: React.ReactNode;
}

function FAQItem({ question, answer }: FAQItemProps) {
  const [open, setOpen] = useState(false);

  return (
    <li>
      <button
        className="relative flex gap-2 items-center w-full py-5 text-base font-semibold text-left border-t md:text-lg border-base-content/10"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className="flex-1 text-base-content">{question}</span>
        <svg
          className={`flex-shrink-0 w-4 h-4 ml-auto fill-current transition-transform duration-200 ${open ? "rotate-45" : ""}`}
          viewBox="0 0 16 16"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect y="7" width="16" height="2" rx="1" className="transform origin-center transition duration-200 ease-out" />
          <rect y="7" width="16" height="2" rx="1" className="transform origin-center rotate-90 transition duration-200 ease-out" />
        </svg>
      </button>
      <div
        className="transition-all duration-300 ease-in-out overflow-hidden"
        style={{ maxHeight: open ? "1000px" : "0", opacity: open ? 0.8 : 0 }}
      >
        <div className="pb-5 leading-relaxed">{answer}</div>
      </div>
    </li>
  );
}

const faqs: FAQItemProps[] = [
  {
    question: "Why switch from Buffer or Hootsuite?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        <p><b>Same core features, 1/10th the price, actually simple to use.</b></p>
        <p>Tools like Buffer and Hootsuite charge $75-$200/month for features most people never use. Sponsorfi focuses on what matters: posting to all your platforms quickly and reliably.</p>
        <p>No bloated dashboards, no enterprise features you don&apos;t need. Just connect your accounts, create your post, and publish everywhere in 30 seconds.</p>
        <p>Plus you get human support from jack (the founder) instead of waiting days for ticket responses.</p>
      </div>
    ),
  },
  {
    question: "What social platforms do you support?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        Currently we support Twitter/X, Instagram, LinkedIn, Facebook, TikTok, YouTube, Bluesky, Threads, Pinterest for scheduled posting and instant posting. To see all platforms we offer and that are coming soon <Link href="/#platforms" className="text-primary hover:underline">click here</Link>. If you have a request please feel free to email us.
      </div>
    ),
  },
  {
    question: "How many social accounts can I connect?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        Depends on your plan, see the pricing section for more details... You will not find a more fair price anywhere else.
      </div>
    ),
  },
  {
    question: "What is a social account?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        Social accounts are accounts of supported social media platforms. For example: Connecting your instagram account = connecting 1 social account.
      </div>
    ),
  },
  {
    question: "Can I connect 2 accounts to the same platform?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        Yes. Example: Starter plan can connect 5 total accounts, all of them can be tiktok accounts, or 3 of them could be tiktok and 2 instagram accounts for their cap of 5.
      </div>
    ),
  },
  {
    question: "How many posts can I make and schedule per month?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        Unlimited for paying users. 5 for free users. 1 post to 4 platforms = 4 posts total.
      </div>
    ),
  },
  {
    question: "What types of content can I post?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        You can create and schedule various types of posts including: videos, images, text posts, carousels (multiple images), and reels. This gives you the flexibility to share all types of content across your social media platforms.
      </div>
    ),
  },
  {
    question: "Will my posts get less reach using this app?",
    answer: (
      <div className="space-y-4 leading-relaxed">
        <div><b>No, you will have the same reach as if you posted manually</b>. We understand you may be wary that the algorithm favors manual posting, we were too! However, under our own testing we have found no difference in reach between manual posting and posting from Sponsorfi.</div>
        <div>Also checkout our blog post <Link href="/blog/social-media-best-practices" className="text-primary hover:underline">here</Link> to make sure you are using a warm account with best practices for getting your content to go viral.</div>
      </div>
    ),
  },
  {
    question: "Can I cancel anytime?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        Yes, there&apos;s no lock-in and you can cancel your subscription at anytime of the month. When cancelling it will cancel at the end of your current billing period; you can still use the pro features until the end of your billing period.
      </div>
    ),
  },
  {
    question: "Can I get a refund?",
    answer: (
      <p>Yes! You can request a refund within 7 days of being charged. Just reach out by email in this time frame.</p>
    ),
  },
  {
    question: "Do I need to share my social media passwords with you?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        No, we never ask for or store your passwords directly. We use official authentication methods provided by each social platform, which means you log in securely through their official login pages. This is the same secure method used by all legitimate social media management tools.
      </div>
    ),
  },
  {
    question: "I have another question",
    answer: (
      <div className="space-y-2 leading-relaxed">
        Cool, contact us by email:{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="link link-primary font-medium">
          {CONTACT_EMAIL}
        </a>{" "}
        👋
      </div>
    ),
  },
];

export default function FAQ() {
  return (
    <section className="bg-base-100" id="faq">
      <div className="py-24 px-8 max-w-7xl mx-auto flex flex-col md:flex-row gap-12">
        <div className="flex flex-col text-left basis-1/2">
          <p className="inline-block font-semibold text-primary mb-4">FAQ</p>
          <p className="sm:text-4xl text-3xl font-extrabold text-base-content">Frequently Asked Questions</p>
        </div>
        <ul className="basis-1/2">
          {faqs.map((faq, i) => (
            <FAQItem key={i} {...faq} />
          ))}
        </ul>
      </div>
    </section>
  );
}

"use client";
import { useState } from "react";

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
    question: "What exactly does Sponsorfi do?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        <p>Sponsorfi helps racers find local businesses to sponsor them, then reach out with professional emails at scale. You enter your city and ZIP code, and we generate a list of real business contacts with verified emails. From there you can send personalized outreach using our proven email templates. Think of it as your sponsorship outreach assistant that handles the tedious work so you can focus on racing.</p>
      </div>
    ),
  },
  {
    question: "How does Sponsorfi find businesses for me?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        <p>When you enter your city and ZIP code, Sponsorfi searches for local businesses in your area that are a good fit for racing sponsorship. We look for companies with published contact emails so you can start reaching out right away. The results are tailored to businesses that are likely to be interested in sponsoring motorsports or community events.</p>
      </div>
    ),
  },
  {
    question: "How does the email personalization work?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        <p>When you send emails through Sponsorfi, the tool automatically pulls each business name and inserts your name into the email template. Every email reads like you wrote it by hand even though you are sending to dozens of businesses at once. No manual copy and paste and no embarrassing &ldquo;Dear [Company Name]&rdquo; mistakes.</p>
      </div>
    ),
  },
  {
    question: "Do I need experience writing sponsorship emails?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        <p>Not at all. Sponsorfi comes with proven email templates designed specifically for racing sponsorship outreach. These templates have been tested and refined to get responses from businesses. You can use them as they are or customize them to match your voice. Either way, the heavy lifting is already done for you.</p>
      </div>
    ),
  },
  {
    question: "How many emails can I send per month?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        <p>It depends on your plan. Check the pricing section above for full details on send limits for each tier. We have designed every plan to give you enough volume to run real outreach campaigns without breaking the bank.</p>
      </div>
    ),
  },
  {
    question: "Will businesses know I am using a tool to contact them?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        <p>No. Emails sent through Sponsorfi look like regular emails sent from your own address. The business name and your name are filled in automatically, so each message reads like a personal, one to one email. There are no Sponsorfi logos or footers in the messages you send.</p>
      </div>
    ),
  },
  {
    question: "Can I track which businesses have responded?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        <p>Yes. The Sponsorfi dashboard lets you see every outreach campaign in one place. You can sort by active sends, follow ups, and results so you always know where each conversation stands. No more digging through your inbox or spreadsheets to figure out who you have already contacted.</p>
      </div>
    ),
  },
  {
    question: "Is Sponsorfi only for car racing?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        <p>Sponsorfi was built by racers for racers, but the outreach tools work for any motorsport. Whether you race cars, karts, dirt bikes, or anything else on a track, you can use Sponsorfi to find and contact potential sponsors in your area.</p>
      </div>
    ),
  },
  {
    question: "Can I cancel anytime?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        <p>Yes. There is no lock in and you can cancel your subscription at any time. When you cancel it takes effect at the end of your current billing period, so you keep access to all features until then.</p>
      </div>
    ),
  },
  {
    question: "Can I get a refund?",
    answer: (
      <div className="space-y-2 leading-relaxed">
        <p>Yes. You can request a full refund within 7 days of being charged. Just send us an email within that window and we will take care of it.</p>
      </div>
    ),
  },
  {
    question: "I have another question",
    answer: (
      <div className="space-y-2 leading-relaxed">
        No problem! Reach out to us by email:{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="link link-primary font-medium">
          {CONTACT_EMAIL}
        </a>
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

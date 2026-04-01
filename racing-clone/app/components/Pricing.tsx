"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

const platforms = [
  { name: "Twitter/X", src: "/icons/x.svg" },
  { name: "Instagram", src: "/icons/instagram.svg" },
  { name: "LinkedIn", src: "/icons/linkedin.svg" },
  { name: "Facebook", src: "/icons/facebook.svg" },
  { name: "TikTok", src: "/icons/tiktok.svg" },
  { name: "YouTube", src: "/icons/youtube.svg" },
  { name: "Bluesky", src: "/icons/bluesky.svg" },
  { name: "Threads", src: "/icons/threads.svg" },
  { name: "Pinterest", src: "/icons/pinterest.svg" },
];

function CheckIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-[18px] h-[18px] text-success shrink-0">
      <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
    </svg>
  );
}

function InfoIcon({ tip }: { tip: string }) {
  return (
    <div className="tooltip" data-tip={tip}>
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="w-4 h-4 stroke-current">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    </div>
  );
}

const creatorFeatures = [
  { text: <><span className="font-bold">15 connected social accounts</span></>, },
  { text: "Multiple accounts per platform" },
  { text: "Unlimited posts" },
  { text: "Schedule posts" },
  { text: "Carousel posts" },
  { text: "Bulk video scheduling" },
  { text: "Content studio access" },
  { text: "Analytics (beta)", tip: "Works for TikTok, Instagram, and YouTube Shorts" },
  { text: "API add-on available", tip: "$5/month or $50/year" },
  { text: "Human support" },
];

const proFeatures = [
  { text: <><span className="font-bold"><span className="bg-gradient-to-r from-primary via-black to-primary bg-clip-text text-transparent">Unlimited connected accounts</span></span></> },
  { text: "Multiple accounts per platform" },
  { text: "Unlimited posts" },
  { text: "Schedule posts" },
  { text: "Carousel posts" },
  { text: "Bulk video scheduling" },
  { text: "Content studio access" },
  { text: "API add-on available", tip: "$5/month or $50/year" },
  { text: "Analytics (beta)", tip: "Works for TikTok, Instagram, and YouTube Shorts" },
  { text: "Viral growth consulting", tip: "Direct communication line to help you grow your accounts (from 100M+ views of experience)" },
  { text: "Priority human support" },
  { text: "Invite team members", tip: "10 team members per team, 5 teams" },
];

export default function Pricing() {
  const [yearly, setYearly] = useState(false);
  const [freeTrial, setFreeTrial] = useState(true);

  return (
    <section className="bg-base-200/30 overflow-hidden" id="pricing">
      <div className="py-24 px-8 max-w-7xl mx-auto">
        <div className="flex flex-col text-center w-full mb-6">
          <p className="font-medium text-primary mb-8">Pricing</p>
          <h2 className="font-bold text-3xl lg:text-5xl tracking-tight">Get more views, with less effort.</h2>
          <div className="mt-20">
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mb-8">
              <div className="join border border-base-content/20 rounded-full bg-base-100 p-1 w-64">
                <button
                  className={`btn btn-sm join-item flex-1 ${!yearly ? "btn-primary" : "btn-ghost"}`}
                  onClick={() => setYearly(false)}
                >
                  Monthly
                </button>
                <button
                  className={`btn btn-sm join-item flex-1 relative ${yearly ? "btn-primary" : "btn-ghost"}`}
                  onClick={() => setYearly(true)}
                >
                  Yearly
                  <span className="absolute -top-3 -right-3 text-[12px] bg-accent animate-bounce text-secondary-content px-1 py-0.5 rounded-full whitespace-nowrap">
                    1 month free
                  </span>
                </button>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Free trial</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={freeTrial}
                    onChange={(e) => setFreeTrial(e.target.checked)}
                  />
                  <div className="w-9 h-5 bg-base-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-base-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="relative flex flex-col md:flex-row justify-center gap-8">
          {/* Creator Plan */}
          <div className="relative w-full max-w-lg">
            <div className="relative shadow-md flex flex-col h-full gap-5 lg:gap-8 z-10 bg-base-100 p-8 rounded-lg border-2 border-primary shadow-xl">
              <div className="flex justify-between items-center gap-4">
                <div>
                  <p className="text-lg lg:text-xl font-bold">
                    Creator
                    <span className="ml-2 bg-primary text-white text-xs font-semibold px-2 py-1 rounded-xl">Most popular</span>
                  </p>
                  <p className="text-base-content/80 mt-2">Best for growing creators</p>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-end gap-1">
                  <p className="text-5xl tracking-tight font-extrabold">${yearly ? "24" : "29"}</p>
                  <div className="flex flex-col justify-end mb-1">
                    <p className="text-xs text-base-content/60 uppercase font-semibold">
                      <span className="text-lg font-normal lowercase">/month</span>
                    </p>
                  </div>
                </div>
              </div>
              <ul className="space-y-2.5 leading-relaxed text-base flex-1">
                {creatorFeatures.map((f, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <CheckIcon />
                    <span>{f.text}</span>
                    {f.tip && <InfoIcon tip={f.tip} />}
                  </li>
                ))}
              </ul>
              <div className="space-y-2">
                <Link href="/create-account" className="btn btn-primary btn-block rounded-full group border-none text-lg font-medium">
                  <div className="flex items-center justify-center gap-2">
                    {freeTrial ? "Start 7 day free trial →" : "Get started →"}
                  </div>
                </Link>
                <p className="flex items-center justify-center gap-2 text-sm text-center text-base-content/80 font-medium relative">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-primary/70">
                    <path fillRule="evenodd" d="M12.516 2.17a.75.75 0 00-1.032 0 11.209 11.209 0 01-7.877 3.08.75.75 0 00-.722.515A12.74 12.74 0 002.25 9.75c0 5.942 4.064 10.933 9.563 12.348a.75.75 0 00.374 0c5.499-1.415 9.563-6.406 9.563-12.348 0-1.39-.223-2.73-.635-3.985a.75.75 0 00-.722-.516l-.143.001c-2.996 0-5.717-1.17-7.734-3.08zm3.094 8.016a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
                  </svg>
                  $0.00 due today, cancel anytime
                </p>
              </div>
            </div>
          </div>

          {/* Pro Plan */}
          <div className="relative w-full max-w-lg">
            <div className="relative shadow-md flex flex-col h-full gap-5 lg:gap-8 z-10 bg-base-100 p-8 rounded-lg">
              <div className="flex justify-between items-center gap-4">
                <div>
                  <p className="text-lg lg:text-xl font-bold">
                    Pro
                    <span className="ml-2 bg-primary text-white text-xs font-semibold px-2 py-1 rounded-xl">Best deal</span>
                  </p>
                  <p className="text-base-content/80 mt-2">Best for scaling brands</p>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-end gap-1">
                  <p className="text-5xl tracking-tight font-extrabold">${yearly ? "40" : "49"}</p>
                  <div className="flex flex-col justify-end mb-1">
                    <p className="text-xs text-base-content/60 uppercase font-semibold">
                      <span className="text-lg font-normal lowercase">/month</span>
                    </p>
                  </div>
                </div>
              </div>
              <ul className="space-y-2.5 leading-relaxed text-base flex-1">
                {proFeatures.map((f, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <CheckIcon />
                    <span>{f.text}</span>
                    {f.tip && <InfoIcon tip={f.tip} />}
                  </li>
                ))}
              </ul>
              <div className="space-y-2">
                <Link href="/create-account" className="btn btn-primary btn-block rounded-full group border-none text-lg font-medium">
                  <div className="flex items-center justify-center gap-2">
                    {freeTrial ? "Start 7 day free trial →" : "Get started →"}
                  </div>
                </Link>
                <p className="flex items-center justify-center gap-2 text-sm text-center text-base-content/80 font-medium relative">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-primary/70">
                    <path fillRule="evenodd" d="M12.516 2.17a.75.75 0 00-1.032 0 11.209 11.209 0 01-7.877 3.08.75.75 0 00-.722.515A12.74 12.74 0 002.25 9.75c0 5.942 4.064 10.933 9.563 12.348a.75.75 0 00.374 0c5.499-1.415 9.563-6.406 9.563-12.348 0-1.39-.223-2.73-.635-3.985a.75.75 0 00-.722-.516l-.143.001c-2.996 0-5.717-1.17-7.734-3.08zm3.094 8.016a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
                  </svg>
                  $0.00 due today, cancel anytime
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Platform icons */}
        <div className="mt-8 flex flex-col items-center justify-center gap-4 px-4">
          <div className="flex items-center gap-3 text-base-content/80">
            <span className="font-medium">Post to:</span>
            <div className="flex items-center gap-4">
              {platforms.map((p) => (
                <div key={p.name} className="relative w-6 h-6 tooltip" data-tip={p.name}>
                  <Image src={p.src} alt={p.name} fill className="object-contain opacity-80 hover:opacity-100 transition-opacity" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

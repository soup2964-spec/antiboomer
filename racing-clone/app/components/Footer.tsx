import Link from "next/link";
import Image from "next/image";

const tools = [
  { href: "/tools/instagram-grid-maker", label: "Instagram Grid Maker" },
  { href: "/tools/instagram-carousel-splitter", label: "Instagram Carousel Splitter" },
  { href: "/tools/instagram-handle-checker", label: "Instagram Handle Checker" },
  { href: "/tools/tiktok-username-checker", label: "TikTok Username Checker" },
  { href: "/tools/tiktok-caption-generator", label: "TikTok Caption Generator" },
  { href: "/tools/linkedin-text-formatter", label: "LinkedIn Text Formatter" },
  { href: "/tools/youtube-title-checker", label: "YouTube Title Checker" },
  { href: "/tools/youtube-tag-generator", label: "YouTube Tag Generator" },
];

const platformLinks = [
  { href: "/twitter-scheduler", name: "Twitter/X" },
  { href: "/instagram-scheduler", name: "Instagram" },
  { href: "/linkedin-scheduler", name: "LinkedIn" },
  { href: "/#platforms", name: "Facebook" },
  { href: "/tiktok-scheduler", name: "TikTok" },
  { href: "/youtube-scheduler", name: "YouTube" },
  { href: "/bluesky-scheduler", name: "Bluesky" },
  { href: "/threads-scheduler", name: "Threads" },
  { href: "/pinterest-scheduler", name: "Pinterest" },
];

export default function Footer() {
  return (
    <footer className="bg-base-200 border-t border-base-content/10">
      <div className="max-w-7xl mx-auto px-8 py-24">
        <div className="flex lg:items-start md:flex-row md:flex-nowrap flex-wrap flex-col">
          {/* Brand */}
          <div className="w-64 flex-shrink-0 md:mx-0 mx-auto text-center md:text-left">
            <Link href="/" aria-current="page" className="flex gap-1 justify-center md:justify-start items-center">
              <Image
                src="/api/logo"
                alt="sponsorly logo"
                width={32}
                height={32}
                className="w-8 h-8 object-contain"
                unoptimized
              />
              <strong className="font-extrabold tracking-tight text-lg md:text-xl">sponsorly</strong>
            </Link>
            <p className="mt-3 text-sm text-base-content/80">
              Post content to multiple social media platforms at the same time, all-in one place. Cross posting made easy.
            </p>
            <p className="mt-3 text-sm text-base-content/60">
              Copyright © 2026 - All rights reserved
            </p>
          </div>

          <div className="flex-grow flex flex-wrap justify-center -mb-10 md:mt-0 mt-10 text-center">
            {/* Links */}
            <div className="lg:w-1/4 md:w-1/2 w-full px-4">
              <div className="footer-title font-semibold text-base-content tracking-widest text-sm md:text-left mb-3">LINKS</div>
              <div className="flex flex-col justify-center items-center md:items-start gap-2 mb-10 text-sm">
                <a href="mailto:support@post-bridge.com" target="_blank" className="link link-hover" aria-label="Contact Support">Support</a>
                <Link href="/#pricing" className="link link-hover">Pricing</Link>
                <Link href="/blog" className="link link-hover">Blog</Link>
                <a href="https://post-bridge.affonso.io/post-bridge-affiliates" target="_blank" className="link link-hover">Affiliates</a>
                <a href="https://billing.stripe.com/p/login/00g28WfgQ9GnfL2288" target="_blank" className="link link-hover">Billing</a>
                <Link href="/agents" className="link link-hover">AI Agents</Link>
                <Link href="/mcp" className="link link-hover">MCP</Link>
                <Link href="/openclaw" className="link link-hover">OpenClaw</Link>
                <a href="https://github.com/post-bridge-hq/agent-mode" target="_blank" className="link link-hover">Agent Skill</a>
              </div>
            </div>

            {/* Platforms */}
            <div className="lg:w-1/4 md:w-1/2 w-full px-4">
              <div className="footer-title font-semibold text-base-content tracking-widest text-sm md:text-left mb-3">PLATFORMS</div>
              <div className="flex flex-col justify-center items-center md:items-start gap-2 mb-10 text-sm">
                {platformLinks.map((p) => (
                  <Link key={p.name} href={p.href} className="link link-hover">{p.name} scheduler</Link>
                ))}
              </div>
            </div>

            {/* Free Tools */}
            <div className="lg:w-1/4 md:w-1/2 w-full px-4">
              <div className="footer-title font-semibold text-base-content tracking-widest text-sm md:text-left mb-3">FREE TOOLS</div>
              <div className="flex flex-col justify-center items-center md:items-start gap-2 mb-10 text-sm">
                <Link href="/growth-guide" className="link link-hover">Growth Guide</Link>
                {tools.map((t) => (
                  <Link key={t.href} href={t.href} className="link link-hover">{t.label}</Link>
                ))}
              </div>
            </div>

            {/* Legal */}
            <div className="lg:w-1/4 md:w-1/2 w-full px-4">
              <div className="footer-title font-semibold text-base-content tracking-widest text-sm md:text-left mb-3">LEGAL</div>
              <div className="flex flex-col justify-center items-center md:items-start gap-2 mb-10 text-sm">
                <Link href="/tos" className="link link-hover">Terms of services</Link>
                <Link href="/privacy-policy" className="link link-hover">Privacy policy</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

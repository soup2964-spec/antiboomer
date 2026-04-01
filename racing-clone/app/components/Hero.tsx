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

const avatars = [
  { src: "/akim.jpg", alt: "User" },
  { src: "/ninth.jpg", alt: "User" },
  { src: "/andrei.jpeg", alt: "User" },
  { src: "/fer.jpg", alt: "User" },
  { src: "/beby-badge.png", alt: "User" },
];

export default function Hero() {
  return (
    <section className="max-w-7xl mx-auto bg-base-100 flex flex-col items-center justify-center px-4 sm:px-8 pt-8 pb-0 lg:pt-16 lg:pb-0">
      <div className="flex flex-col items-center justify-center w-full">
        <div className="flex flex-col gap-6 lg:gap-8 items-center justify-center text-center w-full max-w-5xl px-4 sm:px-6 pt-6 pb-2 lg:px-10 lg:pt-10 lg:pb-4">
          {/* Platform icons */}
          <div className="flex items-center justify-center gap-1.5 sm:gap-2 md:gap-3">
            {platforms.map((p) => (
              <div key={p.name} className="tooltip tooltip-bottom" data-tip={p.name}>
                <div className="relative w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8">
                  <Image
                    alt={p.name}
                    loading="lazy"
                    decoding="async"
                    fill
                    className="object-contain opacity-70 hover:opacity-100 transition-opacity"
                    src={p.src}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Headline */}
          <div>
            <h1
              className="font-extrabold text-4xl sm:text-5xl md:text-5xl lg:text-6xl tracking-tight md:-mb-4 text-balance"
              style={{ wordSpacing: "0.08em" }}
            >
              Post to all your social accounts from one dashboard
            </h1>
          </div>

          {/* Subheadline */}
          <div className="flex flex-col gap-4 items-center mt-0">
            <div
              className="text-base sm:text-xl md:text-2xl text-base-content/80 max-w-3xl leading-snug sm:leading-relaxed text-balance font-medium"
              style={{ wordSpacing: "0.08em" }}
            >
              easy to use, fairly priced, with human support from{" "}
              <span className="inline-flex items-center gap-1">
                jack
                <Link href="#founder-story">
                  <div className="relative w-6 h-6 sm:w-8 sm:h-8 inline-block rounded-full overflow-hidden border-2 border-base-content/20 hover:border-primary transition-colors cursor-pointer translate-y-0.5">
                    <Image
                      alt="Jack"
                      loading="lazy"
                      decoding="async"
                      fill
                      className="object-cover"
                      sizes="100vw"
                      src="/jackBadge.jpg"
                    />
                  </div>
                </Link>
              </span>
              .
            </div>
          </div>

          {/* CTA */}
          <div className="flex flex-row items-center gap-3 mb-4 w-full max-w-sm md:max-w-fit">
            <Link
              href="/create-account"
              className="btn btn-primary btn-lg rounded-full px-6 sm:px-8 py-4 text-base sm:text-lg font-semibold hover:brightness-110 hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2 w-full md:w-auto"
            >
              Try it for free
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </Link>
          </div>

          {/* Feature pills */}
          <div className="flex flex-col sm:flex-row items-center gap-2">
            <Link
              href="/agents"
              className="inline-flex items-center gap-1.5 text-sm text-base-content/60 hover:text-primary transition-colors bg-base-content/[0.04] hover:bg-base-content/[0.07] rounded-full px-3.5 py-1.5"
            >
              <span className="w-5 h-5 rounded-full bg-blue-500/15 flex items-center justify-center">
                <svg className="w-3 h-3 text-blue-600/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
              </span>
              Connect any AI agent
            </Link>
            <Link
              href="/mcp"
              className="inline-flex items-center gap-1.5 text-sm text-base-content/60 hover:text-primary transition-colors bg-base-content/[0.04] hover:bg-base-content/[0.07] rounded-full px-3.5 py-1.5"
            >
              <span className="w-5 h-5 rounded-full bg-green-500/15 flex items-center justify-center">
                <svg className="w-3 h-3 text-green-600/70" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </span>
              Use from Claude, ChatGPT via MCP
            </Link>
            <Link
              href="/openclaw"
              className="inline-flex items-center gap-1.5 text-sm text-base-content/60 hover:text-primary transition-colors bg-base-content/[0.04] hover:bg-base-content/[0.07] rounded-full px-3.5 py-1.5"
            >
              <span className="text-xs">🦞</span>Connect your OpenClaw agent
            </Link>
          </div>

          {/* Social proof */}
          <div className="mt-6 mb-2">
            <div className="flex flex-col md:flex-row justify-center items-center gap-3 md:gap-4">
              <div className="-space-x-2 avatar-group">
                {avatars.map((a, i) => (
                  <div key={i} className="avatar w-12 h-12">
                    <Image
                      alt={a.alt}
                      fetchPriority="high"
                      width={48}
                      height={48}
                      decoding="async"
                      style={{ color: "transparent" }}
                      src={a.src}
                    />
                  </div>
                ))}
              </div>
              <div className="text-lg text-base-content/80">
                Used by <span className="font-semibold text-primary-content">1,661</span> happy customers
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

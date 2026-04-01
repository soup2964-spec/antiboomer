import Image from "next/image";
import Link from "next/link";

function CrossPostingVisual() {
  const rightPlatforms = [
    { src: "/icons/facebook.svg", alt: "Facebook" },
    { src: "/icons/instagram.svg", alt: "Instagram" },
    { src: "/icons/x.svg", alt: "Twitter" },
    { src: "/icons/linkedin.svg", alt: "LinkedIn" },
    { src: "/icons/tiktok.svg", alt: "TikTok" },
  ];
  const positions = ["17%", "31%", "50%", "69%", "83%"];

  return (
    <div className="flex-1 w-full flex items-center justify-center">
      <div className="relative rounded-3xl bg-gradient-to-br from-base-200/20 via-base-200/30 to-base-200/40 p-8 max-w-lg w-full border border-base-200/40">
        <div className="relative w-full h-[400px] rounded-3xl overflow-hidden">
          <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 5 }}>
            <defs>
              <style>{`
                @keyframes travelLineLeft {
                  0% { stroke-dashoffset: 300; opacity: 1; }
                  30% { stroke-dashoffset: -300; opacity: 1; }
                  30.01% { opacity: 0; }
                  100% { stroke-dashoffset: 300; opacity: 0; }
                }
                @keyframes travelLineRight {
                  0% { stroke-dashoffset: 400; opacity: 1; }
                  40% { stroke-dashoffset: -400; opacity: 1; }
                  40.01% { opacity: 0; }
                  100% { stroke-dashoffset: 400; opacity: 0; }
                }
                .animated-line-left { stroke-dasharray: 80 1000; animation: travelLineLeft 3s linear infinite; }
                .animated-line-right { stroke-dasharray: 80 1000; animation: travelLineRight 3s linear 0.2s infinite; }
              `}</style>
            </defs>
            {/* Static lines */}
            <line x1="15%" y1="50%" x2="50%" y2="50%" stroke="currentColor" strokeWidth="2.5" className="text-base-content/15" />
            {positions.map((y, i) => (
              <line key={i} x1="50%" y1="50%" x2="85%" y2={y} stroke="currentColor" strokeWidth="2.5" className="text-base-content/15" />
            ))}
            {/* Animated lines */}
            <line x1="15%" y1="50%" x2="50%" y2="50%" stroke="currentColor" strokeWidth="3" className="text-primary animated-line-left" />
            {positions.map((y, i) => (
              <line key={`a${i}`} x1="50%" y1="50%" x2="85%" y2={y} stroke="currentColor" strokeWidth="3" className="text-primary animated-line-right" />
            ))}
          </svg>

          {/* User icon */}
          <div className="absolute group" style={{ left: "10%", top: "50%", transform: "translate(-50%, -50%)", zIndex: 10 }}>
            <div className="flex size-16 items-center justify-center rounded-full border-2 border-base-300 bg-base-100 shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:shadow-xl group-hover:border-primary/30">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-base-content/70">
                <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
          </div>

          {/* Bridge icon */}
          <div className="absolute group" style={{ left: "50%", top: "50%", transform: "translate(-50%, -50%)", zIndex: 20 }}>
            <div className="flex size-16 items-center justify-center rounded-full border-2 border-base-300 bg-base-100 shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:shadow-xl group-hover:border-primary/30">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-base-content">
                <path d="M2 12a10 10 0 1 1 10 10" />
                <path d="m2 22 10-10" />
                <path d="M8 22H2v-6" />
              </svg>
            </div>
          </div>

          {/* Platform icons on the right */}
          <div className="absolute flex flex-col gap-3.5" style={{ left: "85%", top: "50%", transform: "translate(-50%, -50%)", zIndex: 10 }}>
            {rightPlatforms.map((p) => (
              <div key={p.alt} className="group flex size-14 items-center justify-center rounded-full border-2 border-base-300 bg-base-100 shadow-lg transition-all duration-300 hover:scale-110 hover:shadow-xl cursor-pointer">
                <Image src={p.src} alt={p.alt} width={22} height={22} className="transition-transform duration-300 group-hover:scale-110" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

interface FeatureProps {
  badge: string;
  icon: React.ReactNode;
  title: React.ReactNode;
  description: string;
  cta1: { label: string; href: string };
  cta2: { label: string; href: string };
  visual: React.ReactNode;
  reverse?: boolean;
}

function FeatureSection({ badge, icon, title, description, cta1, cta2, visual, reverse }: FeatureProps) {
  return (
    <div className="py-8 lg:py-12">
      <div className="container px-4 mx-auto">
        <div className={`flex flex-col ${reverse ? "lg:flex-row-reverse" : "lg:flex-row"} gap-8 lg:gap-16 items-center`}>
          <div className="flex-1 max-w-xl">
            <div className="flex items-center gap-2 mb-4 lg:mb-6">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                {icon}
              </div>
              <span className="text-sm font-semibold text-primary uppercase tracking-wide">{badge}</span>
            </div>
            <h2 className="text-3xl lg:text-5xl font-bold mb-4 lg:mb-6">{title}</h2>
            <p className="text-base lg:text-lg text-base-content/70 mb-6 lg:mb-8 leading-relaxed">{description}</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href={cta1.href} className="btn btn-primary rounded-full px-6 py-3 font-semibold hover:brightness-110 transition-all">
                {cta1.label}
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </Link>
              <Link href={cta2.href} className="btn btn-ghost rounded-full px-6 py-3 font-medium border border-base-300 hover:bg-base-200 transition-colors">
                {cta2.label}
              </Link>
            </div>
          </div>
          {visual}
        </div>
      </div>
    </div>
  );
}

function VideoVisual({ src }: { src: string }) {
  return (
    <div className="flex-1 w-full flex items-center justify-center">
      <div className="relative rounded-3xl bg-gradient-to-br from-base-200/20 via-base-200/30 to-base-200/40 p-8 max-w-lg w-full border border-base-200/40">
        <div className="rounded-2xl overflow-hidden border-2 border-base-300 bg-base-100">
          <div className="w-full aspect-video bg-base-200 flex items-center justify-center">
            <div className="text-center text-base-content/50">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-16 h-16 mx-auto mb-2 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 10l4.553-2.069A1 1 0 0121 8.82v6.36a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
              </svg>
              <p className="text-sm">{src}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Features() {
  return (
    <section className="bg-base-100" id="features">
      <div className="max-w-7xl mx-auto">
        <FeatureSection
          badge="CROSS-POSTING"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
            </svg>
          }
          title={<>Post to all platforms <span className="text-primary">instantly</span></>}
          description="Publish everywhere in 30 seconds, not 30 minutes. Manage all your personal and brand accounts without switching back and forth. Connect your social media accounts and publish your content across all platforms with a single click - no learning curve required."
          cta1={{ label: "Start posting", href: "/create-account" }}
          cta2={{ label: "View platforms", href: "#platforms" }}
          visual={<CrossPostingVisual />}
        />

        <FeatureSection
          reverse
          badge="SCHEDULING"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
            </svg>
          }
          title={<>Schedule posts <span className="text-primary">effortlessly</span></>}
          description="Plan your content strategy ahead of time. Schedule posts across all platforms. Customize your posts perfectly per platform. Queue up your posts and let post bridge handle the rest."
          cta1={{ label: "Start scheduling", href: "/create-account" }}
          cta2={{ label: "View demo", href: "#demo" }}
          visual={<VideoVisual src="Schedule post demo" />}
        />

        <FeatureSection
          badge="CONTENT MANAGEMENT"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
            </svg>
          }
          title={<>Manage content <span className="text-primary">efficiently</span></>}
          description="View all your scheduled and published posts in one place. Track what's been posted, edit upcoming posts, and stay on top of your content strategy."
          cta1={{ label: "Get started", href: "/create-account" }}
          cta2={{ label: "See pricing", href: "#pricing" }}
          visual={<VideoVisual src="Content management demo" />}
        />

        <FeatureSection
          reverse
          badge="CONTENT STUDIO"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.994 15.994 0 011.622-3.395m3.42 3.42a15.995 15.995 0 004.764-4.648l3.876-5.814a1.151 1.151 0 00-1.597-1.597L14.146 6.32a15.996 15.996 0 00-4.649 4.763m3.42 3.42a6.776 6.776 0 00-3.42-3.42" />
            </svg>
          }
          title={<>Create videos <span className="text-primary">easily</span></>}
          description="Proven templates to quickly create videos for your brand. Basic drag-and-drop editor to customize for your needs."
          cta1={{ label: "Try studio", href: "/create-account" }}
          cta2={{ label: "View Examples", href: "#" }}
          visual={<VideoVisual src="Content studio demo" />}
        />
      </div>
    </section>
  );
}

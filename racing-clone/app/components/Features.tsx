import Link from "next/link";
import { FEATURE_DEMO_VIDEO_URL } from "@/app/config/site";

function CrossPostingVisual() {
  return (
    <div className="flex-1 w-full flex items-center justify-center">
      <div className="relative rounded-3xl bg-gradient-to-br from-primary/5 via-base-200/40 to-base-200/60 p-10 max-w-lg w-full border border-base-200/40 min-h-[220px] flex flex-col items-center justify-center text-center">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-14 h-14 text-primary/40 mb-3" aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
        </svg>
        <p className="text-sm font-medium text-base-content/60">Email outreach workspace</p>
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
          <video
            src={src}
            autoPlay
            loop
            muted
            playsInline
            className="w-full aspect-video object-cover"
          />
        </div>
      </div>
    </div>
  );
}

/** Shown when no hosted demo video URL is configured (avoids third-party assets). */
function FeatureDemoPlaceholder() {
  return (
    <div className="flex-1 w-full flex items-center justify-center">
      <div className="relative rounded-3xl bg-gradient-to-br from-primary/5 via-base-200/40 to-base-200/60 p-10 max-w-lg w-full border border-base-200/40 min-h-[220px] flex flex-col items-center justify-center text-center">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-14 h-14 text-primary/40 mb-3" aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
        </svg>
        <p className="text-sm font-medium text-base-content/60">Scheduling &amp; content</p>
        <p className="text-xs text-base-content/40 mt-1 max-w-[240px]">Add NEXT_PUBLIC_FEATURE_DEMO_VIDEO_URL to show your product demo here.</p>
      </div>
    </div>
  );
}

function DemoVisual() {
  return FEATURE_DEMO_VIDEO_URL ? (
    <VideoVisual src={FEATURE_DEMO_VIDEO_URL} />
  ) : (
    <FeatureDemoPlaceholder />
  );
}

export default function Features() {
  return (
    <section className="bg-base-100" id="features">
      <div className="max-w-7xl mx-auto">
        <FeatureSection
          badge="EMAIL-OUTREACH"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
            </svg>
          }
          title={<>Find business emails <span className="text-primary">instantly</span></>}
          description="Enter your city and ZIP code and get an instant list of local businesses you can reach out to for racing sponsorship. No more guessing who to contact—see nearby companies with the context you need to start real conversations from the track to the inbox."
          cta1={{ label: "Start posting", href: "/signin" }}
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
          title={<>Schedule sponsorship proposals <span className="text-primary">effortlessly</span></>}
          description="Plan your content strategy ahead of time. Schedule posts across all platforms. Customize your posts perfectly per platform. Queue up your posts and let Sponsorfi handle the rest."
          cta1={{ label: "Start scheduling", href: "/signin" }}
          cta2={{ label: "View demo", href: "#demo" }}
          visual={<DemoVisual />}
        />

        <FeatureSection
          badge="SPONSOR MANAGEMENT"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
            </svg>
          }
          title={<>Manage sponsors <span className="text-primary">efficiently</span></>}
          description="See every outreach campaign in one place—active sends, follow-ups, and results—so you can track progress and stay organized without juggling spreadsheets or inboxes."
          cta1={{ label: "Get started", href: "/signin" }}
          cta2={{ label: "See pricing", href: "#pricing" }}
          visual={<DemoVisual />}
        />

        <FeatureSection
          reverse
          badge="EMAIL TEMPLATES"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.994 15.994 0 011.622-3.395m3.42 3.42a15.995 15.995 0 004.764-4.648l3.876-5.814a1.151 1.151 0 00-1.597-1.597L14.146 6.32a15.996 15.996 0 00-4.649 4.763m3.42 3.42a6.776 6.776 0 00-3.42-3.42" />
            </svg>
          }
          title={<>Create sponsor proposals <span className="text-primary">easily</span></>}
          description="Proven email templates to quickly create high-converting outreach for your sponsorship campaigns. The tool automatically pulls each business name and drops your name into the email so every send reads personal—without manual mail merge."
          cta1={{ label: "Try templates", href: "/signin" }}
          cta2={{ label: "View Examples", href: "#" }}
          visual={<DemoVisual />}
        />
      </div>
    </section>
  );
}

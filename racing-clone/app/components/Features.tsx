import Link from "next/link";
import FeatureLoopVideo from "@/app/components/FeatureLoopVideo";
import { featureVideoUrl } from "@/app/config/site";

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
          description="Enter your city and ZIP code and get an instant list of local businesses you can reach out to for racing sponsorship. Stop guessing about which companies to contact and start real conversations that will get you out on track."
          cta1={{ label: "Find Emails", href: "/signin" }}
          cta2={{ label: "View platforms", href: "/create-account" }}
          visual={
            <FeatureLoopVideo
              src={featureVideoUrl("emailOutreach")}
              placeholderLabel="Email outreach workspace"
              placeholderHint='Add public/videos/email-outreach.mp4 or set NEXT_PUBLIC_FEATURE_VIDEO_EMAIL_OUTREACH.'
            />
          }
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
          description="Plan your Sponsorship strategy ahead of time. Schedule emails and customize your outreach perfectly per business. Queue up your emails and let Sponsorfi handle the rest."
          cta1={{ label: "Start scheduling", href: "/signin" }}
          cta2={{ label: "View demo", href: "/create-account" }}
          visual={
            <FeatureLoopVideo
              src={featureVideoUrl("scheduling")}
              placeholderLabel="Scheduling & content"
              placeholderHint='Add public/videos/scheduling.mp4 or set NEXT_PUBLIC_FEATURE_VIDEO_SCHEDULING.'
            />
          }
        />

        <FeatureSection
          badge="SPONSOR MANAGEMENT"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
            </svg>
          }
          title={<>Manage sponsors <span className="text-primary">efficiently</span></>}
          description="See every outreach campaign in one place and sort by active sends, follow-ups, and results. Track progress and stay organized without juggling spreadsheets or inboxes."
          cta1={{ label: "Get started", href: "/signin" }}
          cta2={{ label: "See pricing", href: "/create-account" }}
          visual={
            <FeatureLoopVideo
              src={featureVideoUrl("sponsorManagement")}
              placeholderLabel="Sponsor & campaign overview"
              placeholderHint='Add public/videos/sponsor-management.mp4 or set NEXT_PUBLIC_FEATURE_VIDEO_SPONSOR_MANAGEMENT.'
            />
          }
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
          description="Proven email templates to quickly create high-converting outreach for your sponsorship campaigns. Sponsorfi automatically pulls each business name and drops your name into the email so every send reads personal."
          cta1={{ label: "Try templates", href: "/signin" }}
          cta2={{ label: "View Examples", href: "/create-account" }}
          visual={
            <FeatureLoopVideo
              src={featureVideoUrl("emailTemplates")}
              placeholderLabel="Templates & personalization"
              placeholderHint='Add public/videos/email-templates.mp4 or set NEXT_PUBLIC_FEATURE_VIDEO_TEMPLATES.'
            />
          }
        />
      </div>
    </section>
  );
}

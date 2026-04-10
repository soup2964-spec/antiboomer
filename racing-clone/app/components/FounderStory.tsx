import Link from "next/link";

export default function FounderStory() {
  return (
    <section className="bg-base-100 py-16" id="founder-story">
      <div className="max-w-3xl mx-auto px-4">
        <div className="rounded-3xl bg-gradient-to-br from-base-200/20 via-base-200/30 to-base-200/40 border-2 border-primary/50 p-8 md:p-12">
          <div className="flex flex-col items-center text-center">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden border-4 border-primary/20 mb-4 bg-primary/10 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 text-primary/40" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
            </div>
            <div className="max-w-2xl">
              <h2 className="text-2xl md:text-3xl font-bold mb-2">Hi from the Sponsorfi team</h2>
              <div className="space-y-4 text-lg md:text-xl leading-relaxed text-base-content/80 text-left">
                <p>
                  we&apos;re a group of <span className="font-semibold text-base-content">passionate sim racers</span> who want to race in person for real.<br /><br />
                  but when we started chasing sponsors, we saw there was <span className="font-semibold text-base-content">no reliable way</span> to consistently find and contact the right businesses.<br /><br />
                  most agencies were either slow, unclear, or simply <span className="font-semibold text-base-content">too expensive</span> for independent drivers and small teams.<br /><br />
                  we kept hearing the same thing from other racers: “i know i can represent a brand well, i just don&apos;t know who to contact or how to reach them at scale.”<br /><br />
                  that&apos;s when we decided to stop waiting for a better option and build one ourselves.<br /><br />
                  Sponsorfi helps you find relevant business contacts, organize outreach, and move from “maybe someday” to a real sponsorship conversation faster.<br /><br />
                  our mission is simple: make sponsorship outreach <span className="font-semibold text-base-content">accessible, affordable, and reliable</span> for every serious racer, not just drivers with big budgets.<br /><br />
                  we&apos;re building this for the community we come from, and we&apos;re improving it every week based on feedback from racers using it right now.<br /><br />
                  if you&apos;re trying to get on track and need sponsorship support, click the button below and <span className="font-bold text-primary">try it now</span>.
                </p>
                <div className="flex justify-center">
                  <Link href="/signin" className="btn btn-primary btn-lg rounded-full px-8 mt-4">
                    Try it now
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

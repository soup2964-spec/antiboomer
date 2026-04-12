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
                  We&apos;re a group of passionate racers who love motorsports but lack the funding to go racing in real life.
                </p>
                <p>
                  When we started chasing sponsors, we saw there was no reliable way to consistently find and contact the right businesses.
                </p>
                <p>
                  We kept hearing the same thing from other racers: &ldquo;Raising sponsorship is impossible just give up and focus on sim racing&rdquo;
                </p>
                <p>
                  That&apos;s when we decided to stop waiting for a better option and build one ourselves.
                </p>
                <p>
                  Sponsorfi helps you find relevant business contacts, organize outreach, and move from &ldquo;maybe someday&rdquo; to a real sponsorship conversation faster.
                </p>
                <p>
                  Our mission is simple: make sponsorship outreach accessible, affordable, and reliable for every serious racer, not just drivers with big budgets.
                </p>
                <p>
                  We&apos;re building this for the community we come from, and we&apos;re improving it every week based on feedback from racers using it right now.
                </p>
                <p>
                  If you&apos;re trying to get on track and need sponsorship support, click the button below and try it now.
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

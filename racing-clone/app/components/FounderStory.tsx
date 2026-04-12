import Link from "next/link";
import Image from "next/image";

export default function FounderStory() {
  return (
    <section className="bg-base-100 py-16" id="founder-story">
      <div className="max-w-3xl mx-auto px-4">
        <div className="rounded-3xl bg-gradient-to-br from-base-200/20 via-base-200/30 to-base-200/40 border-2 border-primary/50 p-8 md:p-12">
          <div className="flex flex-col items-center text-center">
            <div className="relative w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden border-4 border-primary/20 mb-4 bg-base-200 shrink-0">
              <Image
                src="/founder-story.png"
                alt="Sponsorfi racer in team suit holding a helmet"
                fill
                sizes="(max-width: 768px) 96px, 128px"
                className="object-cover object-[center_12%]"
                priority
              />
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

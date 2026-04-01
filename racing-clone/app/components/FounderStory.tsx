import Image from "next/image";
import Link from "next/link";

export default function FounderStory() {
  return (
    <section className="bg-base-100 py-16" id="founder-story">
      <div className="max-w-3xl mx-auto px-4">
        <div className="rounded-3xl bg-gradient-to-br from-base-200/20 via-base-200/30 to-base-200/40 border border-base-200/40 p-8 md:p-12 border-2 border-primary/50">
          <div className="flex flex-col items-center text-center">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden border-4 border-primary/20 mb-4 bg-primary/10 flex items-center justify-center">
              <span className="text-4xl font-bold text-primary">J</span>
            </div>
            <div className="max-w-2xl">
              <h2 className="text-2xl md:text-3xl font-bold mb-2">heyo! it&apos;s <span className="text-primary">jack</span></h2>
              <p className="text-sm text-base-content/60 mb-6">(the guy who made post bridge)</p>
              <div className="space-y-4 text-base md:text-lg text-base-content/80 text-left">
                <p>
                  last year i was spending <span className="font-semibold text-base-content">over 1 hour every single day</span> posting the same content across all platforms.<br /><br />
                  going from one app to another, then switching accounts multiple times, switching back and forth… it sucked.<br /><br />
                  and what also sucked was the existing tools that i needed… they were <span className="font-semibold text-base-content">way too expensive ($75-$200/month)</span> for my needs and <span className="font-semibold text-base-content">way too damn complex</span>.<br /><br />
                  i needed something <span className="font-semibold text-base-content">lightweight and simple</span>, something <span className="font-semibold text-base-content">affordable</span>.<br /><br />
                  i searched far and wide but couldn&apos;t find what i needed, so i built it myself. and thats how i made post bridge<br /><br />
                  turns out <span className="font-semibold text-base-content">thousands of others</span>, like you, are just like me! so i made it into a business<br /><br />
                  since then i&apos;ve used post bridge daily to grow my own mobile app (now at <span className="font-semibold text-base-content">100k+ downloads</span>) and to generate <span className="font-semibold text-base-content">100M+ views</span> just on my accounts alone<br /><br />
                  all while spending <span className="font-semibold text-base-content">less time than ever</span> managing my socials, using post bridge.<br /><br />
                  and there are 1000+ founders using it to save hours every week too<br /><br />
                  if you want to join them and save an hour this week you can try it for <span className="font-bold text-primary">FREE</span>, just click the button below
                </p>
                <div className="flex justify-center">
                  <Link href="/create-account" className="btn btn-primary btn-lg rounded-full px-8 mt-4">
                    Try it for free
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

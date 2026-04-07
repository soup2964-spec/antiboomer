import Image from "next/image";
import Link from "next/link";

export default function Hero() {
  return (
    <section className="max-w-7xl mx-auto bg-base-100 flex flex-col items-center justify-center px-4 sm:px-8 pt-8 pb-0 lg:pt-16 lg:pb-0">
      <div className="flex flex-col items-center justify-center w-full">
        <div className="flex flex-col gap-6 lg:gap-8 items-center justify-center text-center w-full max-w-5xl px-4 sm:px-6 pt-6 pb-2 lg:px-10 lg:pt-10 lg:pb-4">
          {/* Headline */}
          <div>
            <h1
              className="font-bold text-4xl sm:text-5xl md:text-5xl lg:text-6xl tracking-tight md:-mb-4 text-balance"
            >
              Get Motorsports Sponsorship on Autopilot
            </h1>
          </div>

          {/* Subheadline */}
          <div className="flex flex-col gap-4 items-center mt-0">
            <div
              className="text-base sm:text-xl md:text-2xl text-base-content/80 max-w-3xl leading-snug sm:leading-relaxed text-balance font-normal"
            >
              Find Emails, Contact businesses, Get sponsors, Get out on track.
              <Image
                src="/api/hero-driver-image"
                alt="Sponsorik race driver"
                width={32}
                height={32}
                className="inline-block h-[2.3em] w-[2.3em] ml-2 align-[-0.34em] rounded-sm object-cover"
                unoptimized
              />
            </div>
          </div>

          {/* CTA */}
          <div className="flex flex-row items-center gap-3 mb-4 w-full max-w-sm md:max-w-fit">
            <Link
              href="/signin"
              className="btn btn-primary btn-lg rounded-full px-6 sm:px-8 py-4 text-base sm:text-lg font-semibold hover:brightness-110 hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2 w-full md:w-auto"
            >
              Try it now
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </Link>
          </div>

        </div>
      </div>
    </section>
  );
}

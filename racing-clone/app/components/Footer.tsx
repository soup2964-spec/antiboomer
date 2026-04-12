import Link from "next/link";
import Image from "next/image";
import { CONTACT_EMAIL } from "@/app/config/site";

export default function Footer() {
  return (
    <footer className="relative bg-gradient-to-b from-base-200/90 to-base-200 border-t border-base-content/[0.08]">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-base-content/15 to-transparent pointer-events-none" aria-hidden />
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-24">
        <div className="flex lg:items-start md:flex-row md:flex-nowrap flex-wrap flex-col">
          <div className="w-64 flex-shrink-0 md:mx-0 mx-auto text-center md:text-left">
            <Link href="/" aria-current="page" className="flex gap-1 justify-center md:justify-start items-center">
              <Image
                src="/logo.png"
                alt="Sponsorfi logo"
                width={32}
                height={32}
                className="w-8 h-8 object-contain"
                unoptimized
              />
              <strong className="font-extrabold tracking-tight text-lg md:text-xl">Sponsorfi</strong>
            </Link>
            <p className="mt-3 text-sm text-base-content/80">
              Sponsorfi helps racers find local businesses to sponsor them: search by city and ZIP, email leads with templates that drop in each business name and yours, and track campaigns in one place instead of spreadsheets.
            </p>
            <p className="mt-3 text-sm text-base-content/60">
              Copyright © 2026 - All rights reserved
            </p>
          </div>

          <div className="flex-grow flex flex-wrap justify-center -mb-10 md:mt-0 mt-10 text-center">
            <div className="lg:w-1/4 md:w-1/2 w-full px-4">
              <div className="footer-title font-semibold text-base-content tracking-widest text-sm md:text-left mb-3">LINKS</div>
              <div className="flex flex-col justify-center items-center md:items-start gap-2 mb-10 text-sm">
                <a href={`mailto:${CONTACT_EMAIL}`} className="link link-hover" aria-label="Contact Support">Support</a>
                <Link href="/#pricing" className="link link-hover">Pricing</Link>
                <Link href="/#features" className="link link-hover">Features</Link>
                <Link href="/#faq" className="link link-hover">FAQ</Link>
              </div>
            </div>

            <div className="lg:w-1/4 md:w-1/2 w-full px-4">
              <div className="footer-title font-semibold text-base-content tracking-widest text-sm md:text-left mb-3">LEGAL</div>
              <div className="flex flex-col justify-center items-center md:items-start gap-2 mb-10 text-sm">
                <Link href="/tos" className="link link-hover">Terms of service</Link>
                <Link href="/privacy-policy" className="link link-hover">Privacy policy</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

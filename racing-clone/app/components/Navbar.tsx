"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="bg-base-100">
      <nav className="max-w-6xl flex items-center justify-between px-6 py-4 mx-auto" aria-label="Global">
        <div className="flex lg:flex-1">
          <Link href="/" className="flex items-center gap-2 shrink-0" title="post bridge hompage">
            <Image
              alt="post bridge logo"
              fetchPriority="high"
              width={28}
              height={28}
              decoding="async"
              className="w-7"
              src="/icon.png"
              style={{ color: "transparent" }}
            />
            <span className="font-bold text-lg">post bridge</span>
          </Link>
        </div>

        <div className="flex lg:hidden">
          <button
            type="button"
            className="-m-2.5 inline-flex items-center justify-center rounded-md p-2.5"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            <span className="sr-only">Open main menu</span>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-6 h-6 text-base-content">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
          </button>
        </div>

        <div className="hidden lg:flex lg:justify-center lg:gap-6 lg:items-center">
          <Link href="/#pricing" className="text-sm text-base-content/80 hover:text-base-content transition-colors" title="Pricing">Pricing</Link>
          <Link href="/#testimonials" className="text-sm text-base-content/80 hover:text-base-content transition-colors" title="Reviews">Reviews</Link>
          <Link href="/#features" className="text-sm text-base-content/80 hover:text-base-content transition-colors" title="Features">Features</Link>
          <Link href="/#platforms" className="text-sm text-base-content/80 hover:text-base-content transition-colors" title="Platforms">Platforms</Link>
          <Link href="/#faq" className="text-sm text-base-content/80 hover:text-base-content transition-colors" title="FAQ">FAQ</Link>
          <Link href="/blog" className="text-sm text-base-content/80 hover:text-base-content transition-colors" title="Blog">Blog</Link>
          <div className="dropdown dropdown-hover">
            <div tabIndex={0} role="button" className="text-sm text-base-content/80 hover:text-base-content transition-colors cursor-pointer">
              Tools
              <svg className="w-3 h-3 inline ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m19 9-7 7-7-7" />
              </svg>
            </div>
            <ul tabIndex={0} className="dropdown-content menu bg-base-100 rounded-box z-[1] w-60 p-2 shadow-lg border border-base-200">
              <li>
                <Link href="/tools" className="flex flex-col items-start py-2">
                  <span className="font-medium text-base-content">Free Tools</span>
                  <span className="text-xs text-base-content/70">All free social media tools</span>
                </Link>
              </li>
              <li>
                <Link href="/growth-guide" className="flex flex-col items-start py-2">
                  <span className="font-medium text-base-content">Growth Guide</span>
                  <span className="text-xs text-base-content/70">Free organic growth system</span>
                </Link>
              </li>
            </ul>
          </div>
          <Link href="/#api" className="text-sm text-base-content/80 hover:text-base-content transition-colors" title="API">API</Link>
          <Link href="https://billing.stripe.com/p/login/00g28WfgQ9GnfL2288" className="text-sm text-base-content/80 hover:text-base-content transition-colors" title="Billing">Billing</Link>
        </div>

        <div className="hidden lg:flex lg:justify-end lg:flex-1">
          <Link href="/dashboard/create" className="btn btn-ghost rounded-full border border-base-300 px-6">
            <img
              src="https://lh3.googleusercontent.com/a/ACg8ocI8UMMCStinYkE6J5nx7idAIbQCbxgGgyLFgHrOc0yRAns16g=s96-c"
              alt="Soup"
              className="w-6 h-6 rounded-full shrink-0"
              referrerPolicy="no-referrer"
              width={24}
              height={24}
            />
            Soup
          </Link>
        </div>
      </nav>

      <div className={`relative z-50 ${mobileOpen ? "" : "hidden"}`}>
        <div className="fixed inset-y-0 right-0 z-10 w-full px-6 py-4 overflow-y-auto bg-base-200 sm:max-w-sm sm:ring-1 sm:ring-neutral/10 transform origin-right transition ease-in-out duration-300">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 shrink-0" title="post bridge hompage">
              <Image
                alt="post bridge logo"
                fetchPriority="high"
                width={28}
                height={28}
                decoding="async"
                className="w-7"
                src="/icon.png"
                style={{ color: "transparent" }}
              />
              <span className="font-bold text-lg">post bridge</span>
            </Link>
            <button type="button" className="-m-2.5 rounded-md p-2.5" onClick={() => setMobileOpen(false)}>
              <span className="sr-only">Close menu</span>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="flow-root mt-6">
            <div className="py-4">
              <div className="flex flex-col gap-y-3 items-start">
                <Link href="/#pricing" className="text-base font-medium text-base-content hover:text-primary transition-colors duration-200" title="Pricing" onClick={() => setMobileOpen(false)}>Pricing</Link>
                <Link href="/#testimonials" className="text-base font-medium text-base-content hover:text-primary transition-colors duration-200" title="Reviews" onClick={() => setMobileOpen(false)}>Reviews</Link>
                <Link href="/#features" className="text-base font-medium text-base-content hover:text-primary transition-colors duration-200" title="Features" onClick={() => setMobileOpen(false)}>Features</Link>
                <Link href="/#platforms" className="text-base font-medium text-base-content hover:text-primary transition-colors duration-200" title="Platforms" onClick={() => setMobileOpen(false)}>Platforms</Link>
                <Link href="/#faq" className="text-base font-medium text-base-content hover:text-primary transition-colors duration-200" title="FAQ" onClick={() => setMobileOpen(false)}>FAQ</Link>
                <Link href="/blog" className="text-base font-medium text-base-content hover:text-primary transition-colors duration-200" title="Blog" onClick={() => setMobileOpen(false)}>Blog</Link>
                <div className="w-full">
                  <div className="text-base font-medium text-base-content mb-2">Tools</div>
                  <div className="ml-4 flex flex-col gap-y-2">
                    <Link href="/tools" className="text-sm text-base-content/80 hover:text-base-content transition-colors duration-200" onClick={() => setMobileOpen(false)}>Free Tools</Link>
                    <Link href="/growth-guide" className="text-sm text-base-content/80 hover:text-base-content transition-colors duration-200" onClick={() => setMobileOpen(false)}>Growth Guide</Link>
                  </div>
                </div>
                <Link href="/#api" className="text-base font-medium text-base-content hover:text-primary transition-colors duration-200" title="API" onClick={() => setMobileOpen(false)}>API</Link>
                <Link href="https://billing.stripe.com/p/login/00g28WfgQ9GnfL2288" className="text-base font-medium text-base-content hover:text-primary transition-colors duration-200" title="Billing" onClick={() => setMobileOpen(false)}>Billing</Link>
              </div>
            </div>
            <div className="divider"></div>
            <div className="flex flex-col">
              <Link href="/dashboard/create" className="btn btn-ghost rounded-full border border-base-300 px-6" onClick={() => setMobileOpen(false)}>
                <img
                  src="https://lh3.googleusercontent.com/a/ACg8ocI8UMMCStinYkE6J5nx7idAIbQCbxgGgyLFgHrOc0yRAns16g=s96-c"
                  alt="Soup"
                  className="w-6 h-6 rounded-full shrink-0"
                  referrerPolicy="no-referrer"
                  width={24}
                  height={24}
                />
                Soup
              </Link>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

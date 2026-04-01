import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Demo from "./components/Demo";
import FeaturedOn from "./components/FeaturedOn";
import Features from "./components/Features";
import Stats from "./components/Stats";
import Testimonials from "./components/Testimonials";
import FounderStory from "./components/FounderStory";
import Platforms from "./components/Platforms";
import API from "./components/API";
import Pricing from "./components/Pricing";
import FAQ from "./components/FAQ";
import CTA from "./components/CTA";
import Footer from "./components/Footer";
import Link from "next/link";

function CtaSection() {
  return (
    <section className="bg-base-100 py-12">
      <div className="max-w-4xl mx-auto px-4 text-center">
        <Link href="/create-account" className="btn btn-primary btn-lg rounded-full px-8 py-4 text-lg font-semibold hover:brightness-110 hover:scale-105 transition-all duration-200 inline-flex items-center gap-2">
          Try it for free
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </Link>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Demo />
        <FeaturedOn />
        <Features />
        <Stats />
        <CtaSection />
        <Testimonials />
        <CtaSection />
        <FounderStory />
        <Platforms />
        <API />
        <Pricing />
        <FAQ />
        <CTA />
      </main>
      <Footer />
    </>
  );
}

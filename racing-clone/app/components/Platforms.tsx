import Image from "next/image";
import Link from "next/link";

const platforms = [
  { name: "Twitter/X", src: "/icons/x.svg", href: "twitter-scheduler" },
  { name: "Instagram", src: "/icons/instagram.svg", href: "instagram-scheduler" },
  { name: "LinkedIn", src: "/icons/linkedin.svg", href: "linkedin-scheduler" },
  { name: "Facebook", src: "/icons/facebook.svg", href: "#platforms" },
  { name: "TikTok", src: "/icons/tiktok.svg", href: "tiktok-scheduler" },
  { name: "YouTube", src: "/icons/youtube.svg", href: "youtube-scheduler" },
  { name: "Bluesky", src: "/icons/bluesky.svg", href: "bluesky-scheduler" },
  { name: "Threads", src: "/icons/threads.svg", href: "threads-scheduler" },
  { name: "Pinterest", src: "/icons/pinterest.svg", href: "pinterest-scheduler" },
];

export default function Platforms() {
  return (
    <section className="py-16 lg:py-24 bg-base-100" id="platforms">
      <div className="container px-4 mx-auto">
        <div className="text-center mb-12 lg:mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold mb-3">Supported Platforms</h2>
          <p className="text-lg text-base-content/70 max-w-2xl mx-auto">These are all the platforms you can post to from within post bridge.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-6 max-w-6xl mx-auto">
          {platforms.map((p) => (
            <Link
              key={p.name}
              href={p.href}
              className="card group bg-base-100 hover:bg-base-200 border border-base-300 hover:border-base-content/20 transition-all duration-300 relative cursor-pointer hover:shadow-lg"
            >
              <div className="card-body items-center text-center p-5">
                <div className="w-16 h-16 relative mb-2 transition-transform duration-300 group-hover:scale-110">
                  <Image src={p.src} alt={p.name} fill className="object-contain" />
                </div>
                <h3 className="text-sm font-medium">{p.name}</h3>
              </div>
            </Link>
          ))}
          <div className="card bg-base-200/30 border border-base-300 transition-all duration-300">
            <div className="card-body items-center text-center p-5">
              <div className="w-16 h-16 flex items-center justify-center mb-2 opacity-50">
                <svg viewBox="0 0 24 24" fill="none" className="w-12 h-12" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="5" cy="12" r="2" fill="currentColor" />
                  <circle cx="12" cy="12" r="2" fill="currentColor" />
                  <circle cx="19" cy="12" r="2" fill="currentColor" />
                </svg>
              </div>
              <h3 className="text-sm font-medium opacity-80">More to come</h3>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

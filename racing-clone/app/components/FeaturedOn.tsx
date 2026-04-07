import Image from "next/image";
import Link from "next/link";
import { PRODUCT_HUNT_URL } from "@/app/config/site";

export default function FeaturedOn() {
  return (
    <div className="w-full py-8 bg-base-100 border-b border-base-200">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-8 md:gap-12">
          <span className="text-base-content/50 text-xs uppercase tracking-wider font-medium whitespace-nowrap">
            Featured on
          </span>
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12 lg:gap-16">
            <Link
              href="https://www.youtube.com/watch?v=qeY283nBhIA"
              target="_blank"
              rel="noopener noreferrer"
              className="relative group hover:opacity-100"
            >
              <Image
                alt="Starter Story"
                loading="lazy"
                width={160}
                height={40}
                decoding="async"
                className="transition-opacity duration-200 filter grayscale opacity-70 hover:opacity-90 w-auto h-[36px] md:h-[40px] max-w-[160px]"
                style={{ color: "transparent" }}
                sizes="(max-width: 640px) 160px, 160px"
                src="/ss-social_proof.png"
              />
            </Link>
            <Link
              href="https://www.tinylaun.ch/launch/2016"
              target="_blank"
              rel="noopener noreferrer"
              className="relative group hover:opacity-100"
            >
              <Image
                alt="Tiny Launch"
                loading="lazy"
                width={160}
                height={40}
                decoding="async"
                className="transition-opacity duration-200 filter grayscale opacity-70 hover:opacity-90 max-w-[160px]"
                style={{ color: "transparent", width: "auto", height: "36px" }}
                sizes="(max-width: 640px) 160px, 160px"
                src="/tl-social_proof.png"
              />
            </Link>
            <Link
              href={PRODUCT_HUNT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="relative group hover:opacity-100"
            >
              <Image
                alt="Product Hunt"
                loading="lazy"
                width={160}
                height={40}
                decoding="async"
                className="transition-opacity duration-200 filter grayscale opacity-70 hover:opacity-90 w-auto h-[36px] md:h-[40px] max-w-[160px]"
                style={{ color: "transparent" }}
                sizes="(max-width: 640px) 160px, 160px"
                src="/ph-social_proof.png"
              />
            </Link>
            <Link
              href="https://x.com/blackdorn/status/1904169318570463531"
              target="_blank"
              rel="noopener noreferrer"
              className="relative group hover:opacity-100"
            >
              <Image
                alt="X (Twitter)"
                loading="lazy"
                width={28}
                height={28}
                decoding="async"
                className="transition-opacity duration-200 filter grayscale opacity-70 hover:opacity-90 w-auto h-[24px] md:h-[28px]"
                style={{ color: "transparent" }}
                src="/icons/x.svg"
              />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

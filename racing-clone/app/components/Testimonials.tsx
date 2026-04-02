import Image from "next/image";
import Link from "next/link";

function StarRating() {
  return (
    <div className="flex gap-0.5 mb-4">
      {[1,2,3,4,5].map(i => (
        <svg key={i} className="w-6 h-6 fill-warning" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
        </svg>
      ))}
    </div>
  );
}

function TwitterIcon() {
  return (
    <svg className="w-5 h-5 fill-[#00aCee]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
      <path d="M19.633 7.997c.013.175.013.349.013.523 0 5.325-4.053 11.461-11.46 11.461-2.282 0-4.402-.661-6.186-1.809.324.037.636.05.973.05a8.07 8.07 0 0 0 5.001-1.721 4.036 4.036 0 0 1-3.767-2.793c.249.037.499.062.761.062.361 0 .724-.05 1.061-.137a4.027 4.027 0 0 1-3.23-3.953v-.05c.537.299 1.16.486 1.82.511a4.022 4.022 0 0 1-1.796-3.354c0-.748.199-1.434.548-2.032a11.457 11.457 0 0 0 8.306 4.215c-.062-.3-.1-.611-.1-.923a4.026 4.026 0 0 1 4.028-4.028c1.16 0 2.207.486 2.943 1.272a7.957 7.957 0 0 0 2.556-.973 4.02 4.02 0 0 1-1.771 2.22 8.073 8.073 0 0 0 2.319-.624 8.645 8.645 0 0 1-2.019 2.083z"/>
    </svg>
  );
}

function PHIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 26.245 26.256" className="w-[18px] h-[18px]">
      <path d="M26.254 13.128c0 7.253-5.875 13.128-13.128 13.128S-.003 20.382-.003 13.128 5.872 0 13.125 0s13.128 5.875 13.128 13.128" fill="#da552f"/>
      <path d="M14.876 13.128h-3.72V9.2h3.72c1.083 0 1.97.886 1.97 1.97s-.886 1.97-1.97 1.97m0-6.564H8.53v13.128h2.626v-3.938h3.72c2.538 0 4.595-2.057 4.595-4.595s-2.057-4.595-4.595-4.595" fill="#fff"/>
    </svg>
  );
}

interface TestimonialProps {
  quote: React.ReactNode;
  name: string;
  handle: string;
  avatarBg?: string;
  link?: string;
  linkType?: "twitter" | "ph";
  image?: string;
  imageAlt?: string;
}

function TestimonialCard({ quote, name, handle, avatarBg = "bg-primary/20", link, linkType = "twitter", image, imageAlt }: TestimonialProps) {
  return (
    <div className="break-inside-avoid">
      <div className="bg-base-100 rounded-2xl overflow-hidden shadow-sm border border-base-300 h-fit">
        {image && (
          <div>
            <Image
              src={image}
              alt={imageAlt ?? `${name} testimonial`}
              width={800}
              height={450}
              className="w-full h-auto object-cover"
            />
          </div>
        )}
        <div className="p-6">
          <StarRating />
          <p className="text-base/relaxed">{quote}</p>
          <div className="flex items-center gap-3 mt-6">
            <div className="shrink-0">
              <div className={`w-10 h-10 rounded-full ${avatarBg} flex items-center justify-center text-sm font-bold text-primary`}>
                {name.charAt(0)}
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-medium truncate">{name}</h3>
              <p className="text-sm text-base-content/70 truncate">@{handle}</p>
            </div>
            {link && (
              <Link href={link} target="_blank" rel="noopener noreferrer" className="shrink-0" aria-label="See post">
                {linkType === "twitter" ? <TwitterIcon /> : <PHIcon />}
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const testimonials: TestimonialProps[] = [
  {
    quote: <span>sponsorly makes me <span className="bg-warning/20 px-1 rounded-md">100x more productive</span></span>,
    name: "Sami Hindi",
    handle: "DevBySami",
    link: "https://x.com/DevBySami/status/1957117836968493521",
    linkType: "twitter",
  },
  {
    image: "/viewsProof.png",
    imageAlt: "1M views proof",
    quote: <span>My first ever 1M view video. This has been <span className="bg-warning/20 px-1 rounded-md">a monumental boost for [my app]</span> ScoutR.</span>,
    name: "Ollie Warren",
    handle: "ollie_warren99",
    link: "https://x.com/ollie_warren99/status/1864567347748491733",
    linkType: "twitter",
  },
  {
    image: "/proofOfViews.png",
    imageAlt: "2.6M views proof",
    quote: <span>I got <span className="bg-warning/20 px-1 rounded-md">2.6 Million views in 6 weeks</span>. I have NEVER GOTTEN 10K VIEWS BEFORE THIS. We used sponsorly to manage postings - posted 4 videos on every platform daily and did it EVERYDAY!</span>,
    name: "Moudjahid Moussa",
    handle: "moudjaonline",
    link: "https://x.com/moudjaonline/status/1956352080215744733",
    linkType: "twitter",
  },
  {
    quote: <span>Finally, social media posting tool for the rest of us. Thanks Jack!</span>,
    name: "David",
    handle: "ninthdensity",
    link: "https://x.com/ninthdensity/status/1856817175295922573",
    linkType: "twitter",
  },
  {
    quote: <span>sponsorly is amazing, <span className="bg-warning/20 px-1 rounded-md">makes my life so much easier!</span></span>,
    name: "Julian",
    handle: "BuiltByJulian",
  },
  {
    quote: <span>Thank u for making this!!!! All current products with similar pricing are too expensive which priced out small entrepreneurs. Thank u for making <span className="bg-warning/20 px-1 rounded-md">such a great product</span>!</span>,
    name: "Nil Ni",
    handle: "nilni",
    link: "https://www.producthunt.com/products/post-bridge?comment=4028700#post-bridge",
    linkType: "ph",
  },
  {
    quote: <span><span className="bg-warning/20 px-1 rounded-md">Amazing tool at an amazing price</span> 🔥🔥</span>,
    name: "Andrei Bogdan",
    handle: "TheAndreiBogdan",
  },
  {
    quote: <span>Literally no easier way to interface would multi-account posting. and for 10x cheaper. <span className="bg-warning/20 px-1 rounded-md">every creator should be using this</span></span>,
    name: "Noah Solomon",
    handle: "noah_solomon1",
    link: "https://www.producthunt.com/products/post-bridge/reviews",
    linkType: "ph",
  },
  {
    quote: <span>Honestly postbridge has been such a life hack. <span className="bg-warning/20 px-1 rounded-md">Saves me at least 1h a day</span></span>,
    name: "Fabian",
    handle: "fabianbuilds",
    link: "https://x.com/fabianbuilds/status/1932795886658019572",
    linkType: "twitter",
  },
  {
    quote: <span>The UI is <span className="bg-warning/20 px-1 rounded-md">clean and easy to navigate</span>. Easy as adding an event on a calendar.</span>,
    name: "Rahul Kahani",
    handle: "rahulkahani",
    link: "https://www.producthunt.com/products/post-bridge?comment=4028583#post-bridge",
    linkType: "ph",
  },
  {
    quote: <span>Post bridge is <span className="bg-warning/20 px-1 rounded-md">the best investment i&apos;ve made in months</span>. It&apos;s simple and works, exactly what i was searching to handle multiple channels.</span>,
    name: "Fer",
    handle: "fer_chvs",
    link: "https://x.com/fer_chvs/status/1851987537062986203?s=46",
    linkType: "twitter",
  },
  {
    quote: <span><span className="bg-warning/20 px-1 rounded-md">Best price/quality</span> of all platforms of this kind by far</span>,
    name: "Yorgo Hoebeke",
    handle: "yorgohoebeke",
    link: "https://x.com/yorgohoebeke/status/1856770400803225686",
    linkType: "twitter",
  },
  {
    quote: <span>Time is money, and using sponsorly daily has been <span className="bg-warning/20 px-1 rounded-md">saving me both</span> for the last two weeks 👌</span>,
    name: "Soto Montero",
    handle: "thesotomontero",
    link: "https://x.com/thesotomontero/status/1856864768188969287",
    linkType: "twitter",
  },
  {
    quote: <span>I wanted to say thank you for creating sponsorly. Your content studio has <span className="bg-warning/20 px-1 rounded-md">saved me WEEKS of time</span> in literally less than a couple hours. This software is goated brotha.</span>,
    name: "Dominick",
    handle: "dominickbdiaz",
  },
  {
    quote: <span>$9/month should not be legal for this level of app</span>,
    name: "Paulius",
    handle: "0xPaulius",
    link: "https://x.com/0xPaulius/status/1856860177841983953",
    linkType: "twitter",
  },
  {
    quote: <span>Creating videos directly on Post-Bridge and scheduling it right away <span className="bg-warning/20 px-1 rounded-md">is a cheat code</span></span>,
    name: "Cyril",
    handle: "SlamingDev",
    link: "https://x.com/slamingdev/status/1863651830489554978?s=46",
    linkType: "twitter",
  },
  {
    quote: <span>I hate how every social media has a different scheduling and post management provider, thankfully sponsorly solves that and I love the experience so far, <span className="bg-warning/20 px-1 rounded-md">it just works.</span></span>,
    name: "Ryan Vogel",
    handle: "ryandavogel",
    link: "https://x.com/ryandavogel/status/1856870315793539201?s=46",
    linkType: "twitter",
  },
  {
    image: "/pb-screenshot-test.png",
    imageAlt: "sponsorly app screenshot",
    quote: <span>[the content studio] has slowly been bringing in customers tho and I appreciate you so much for that 🙏 + <span className="bg-warning/20 px-1 rounded-md">saves me soooo much time</span> can spend days just building new shit cause all the marketing on autopilot. Love it</span>,
    name: "Patty",
    handle: "pattybuilds",
    link: "https://x.com/pattybuilds",
    linkType: "twitter",
  },
  {
    quote: <span>We use sponsorly to keep doing our socials. Thank you so much @jackfriks (maker of sponsorly) for helping us grow our startup. <span className="bg-warning/20 px-1 rounded-md">We gained more users</span> 🔥</span>,
    name: "Santy Gegenschatz",
    handle: "santygegen",
    link: "https://x.com/santygegen/status/1888755154733662410",
    linkType: "twitter",
  },
  {
    quote: <span>super impressed by the UX. I went from 0 experience on the site to a <span className="bg-warning/20 px-1 rounded-md">scheduled post in less than 5 mins</span>. very smooth.</span>,
    name: "Allen",
    handle: "alnwdnhlm",
    link: "https://x.com/alnwdnhlm/status/1926907035011969334",
    linkType: "twitter",
  },
  {
    quote: <span>First posts made on YT and TT with sponsorly [to advertise my product]. So happy I finally took the first step to prioritizing marketing daily. Jack built <span className="bg-warning/20 px-1 rounded-md">an amazing app</span> here.</span>,
    name: "Max Blade",
    handle: "_MaxBlade",
    link: "https://x.com/_MaxBlade/status/1870538781046235264",
    linkType: "twitter",
  },
];

export default function Testimonials() {
  return (
    <section className="bg-base-100 py-24">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold leading-tight">
            sponsorly is loved by <span className="text-primary">1,661 users</span>.<br />
            Here&apos;s what they are saying.
          </h2>
        </div>
        <div className="columns-1 md:columns-2 lg:columns-3 xl:columns-4 gap-6 [column-fill:_balance] space-y-6">
          {testimonials.map((t, i) => (
            <TestimonialCard key={i} {...t} />
          ))}
        </div>
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/Reveal";
import { ArrowIcon, WhatsAppIcon } from "@/components/icons";
import { NextSailing } from "@/components/sundown/NextSailing";
import { SundownBooking } from "@/components/sundown/SundownBooking";
import { SundownLogo } from "@/components/sundown/SundownLogo";

import { SUNDOWN, themes, runningOrder, included, sundownFaqs, tiers, specialDays, upcomingSailings, priceOn } from "@/data/sundown";
import { buildMetadata, breadcrumbSchema, eventSchema, faqSchema, serviceSchema } from "@/lib/seo";
import { site, whatsappLink, inr } from "@/lib/site";
import { pop } from "./fonts";

const PATH = "/sundown-society";
const TITLE = "Sunset Yacht Party in Mumbai with DJ & Open Bar";
const DESCRIPTION =
  "Join Mumbai's sunset yacht party from the Gateway of India: 3 hours on a 61-ft Princess with a live DJ, open bar and canapés. 26 guests. Tickets from ₹6,499.";
const SHARE_IMAGE = `${site.url}/images/fleet/princess-61/princess-61-11.jpg`;

export const metadata: Metadata = buildMetadata({ title: TITLE, description: DESCRIPTION, path: PATH, image: SHARE_IMAGE });

/* Rebuilt daily so special nights drop off the page once they have sailed. */
export const revalidate = 86400;

const breadcrumb = [
  { name: "Home", path: "/" },
  { name: "Sunset Yacht Party in Mumbai", path: PATH },
];

const fromPrice = Math.min(...tiers.map((t) => t.price / t.seats));

/* Our own Princess 61 photos, plus party photos from Unsplash (free licence)
   standing in until Saildeck has its own sundowner shoot. */
const u = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1400&q=80`;

const gallery = [
  { src: u("1530649159659-c8beb2992433"), alt: "A DJ mixing on the deck of a boat", className: "col-span-2 row-span-2" },
  { src: u("1606150373064-4c53653eb6e6"), alt: "Three women dressed up for a party, smiling together", className: "" },
  { src: u("1768424953203-998b815c84ca"), alt: "Two women raising drinks on a boat at sea", className: "" },
  { src: u("1774814319627-6b105a4dbf03"), alt: "A couple sitting together on a boat at sunset", className: "" },
  { src: u("1655459765544-39065b741a9e"), alt: "Friends dancing with their hands in the air at a party", className: "" },
];

const facts = [
  { k: "Tickets", v: `From ${inr(fromPrice)}` },
  { k: "When", v: "Saturdays & Sundays" },
  { k: "Where", v: "Gateway of India" },
  { k: "On board", v: `3 hours, ${SUNDOWN.capacity} guests` },
];

const weekendNights = [
  { id: "deepTide", day: "Saturdays" },
  { id: "afroSunset", day: "Saturdays" },
  { id: "retroBombay", day: "Sundays" },
  { id: "socials", day: "Sundays" },
];

const occasions = [
  { name: "Birthdays", href: "/blog/birthday-celebration-on-a-yacht-in-mumbai", line: "Your people, a cake and a skyline." },
  { name: "Bachelorettes", href: "/blog/bachelorette-birthday-parties-on-a-yacht", line: "Bubbly and the best group photo of the wedding." },
  { name: "Proposals", href: "/products/proposal-on-a-yacht", line: "We set the scene. You ask the question." },
  { name: "Team evenings", href: "/blog/corporate-yacht-charters-india", line: "An offsite nobody tries to skip." },
];

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
const isoInMumbai = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

/** "4:45 PM" on 2027-01-02 → 2027-01-02T16:45:00+05:30. Every sailing is after noon. */
function at(iso: string, time: string) {
  const [h, m] = time.replace(" PM", "").split(":").map(Number);
  return `${iso}T${String((h % 12) + 12).padStart(2, "0")}:${String(m).padStart(2, "0")}:00+05:30`;
}

const H2 = "font-pop text-balance text-3xl font-bold leading-[1.08] tracking-[-0.025em] md:text-5xl";
const BODY = "text-lg leading-relaxed text-white/70";
const LINK = "text-white underline decoration-[color:var(--sd-gold)] decoration-2 underline-offset-4 hover:text-[color:var(--sd-gold)]";

export default function SundownSocietyPage() {
  const today = isoInMumbai();
  const specials = Object.entries(specialDays).filter(([iso]) => iso >= today);

  const events = SUNDOWN.scheduleConfirmed
    ? upcomingSailings().map((s) =>
        eventSchema({
          name: `Sundown Society: ${s.special?.name ?? s.theme.name}`,
          description: `${s.special?.note ?? s.theme.mood} A three-hour sunset yacht party in Mumbai with a live DJ, open bar and canapés.`,
          path: PATH,
          image: SHARE_IMAGE,
          startDate: at(s.iso, s.board),
          endDate: at(s.iso, s.back),
          venue: SUNDOWN.pier,
          price: priceOn(fromPrice, s.peak),
          capacity: SUNDOWN.capacity,
        })
      )
    : [];

  return (
    <div className={`sundown ${pop.variable}`}>
      <JsonLd
        data={[
          breadcrumbSchema(breadcrumb),
          faqSchema(sundownFaqs),
          serviceSchema({
            name: "Sundown Society: Sunset Yacht Party in Mumbai",
            description: DESCRIPTION,
            path: PATH,
            price: fromPrice,
            priceUnit: "C62",
            image: SHARE_IMAGE,
            areaServed: ["Mumbai"],
          }),
          ...events,
        ]}
      />

      {/* Hero */}
      <section className="container-x pb-16 pt-10 md:pb-24 md:pt-16">
        <NextSailing />
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-16">
          <h1>
            <span className="sr-only">Sundown Society: </span>
            <SundownLogo className="h-auto w-full max-w-[44rem]" />
            <span className="font-pop mt-6 block text-2xl font-semibold tracking-[-0.02em] text-white md:text-3xl">
              Sunset yacht party in Mumbai
            </span>
          </h1>
          <div>
            <p className={BODY}>
              Three hours on a 61-foot Princess, with a live DJ, an open bar and the sun going down over the
              harbour. Only {SUNDOWN.capacity} guests, and you can come solo or bring the squad.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#book" className="sd-btn" data-cta="sundown-hero-book">
                Pick your date <ArrowIcon className="h-4 w-4" />
              </a>
              <a href="#included" className="sd-btn-ghost">
                What&rsquo;s included
              </a>
            </div>
          </div>
        </div>

        <div className="relative mt-12 aspect-[4/3] overflow-hidden rounded-3xl sm:aspect-[16/9] lg:aspect-[21/9]">
          <Image
            src="/images/fleet/princess-61/princess-61-11.jpg"
            alt="Guests on deck of the Princess 61 at dusk during a yacht party, with the Mumbai skyline behind"
            fill
            priority
            sizes="(min-width: 1280px) 1200px, 100vw"
            className="object-cover object-[45%_60%]"
          />
        </div>

        <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-7 md:grid-cols-4">
          {facts.map((f) => (
            <div key={f.k}>
              <dt className="text-sm text-white/55">{f.k}</dt>
              <dd className="font-pop mt-1 text-lg font-semibold text-white md:text-xl">{f.v}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Included */}
      <section id="included" className="scroll-mt-20 border-t border-white/10 py-16 md:py-24">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
          <Reveal>
            <h2 className={H2}>One ticket covers the whole evening</h2>
            <p className={`mt-5 ${BODY}`}>
              Most boats in Mumbai are hired whole, then you add food, drinks and music. Here you buy a seat, and
              the party is already on board.
            </p>
          </Reveal>
          <Reveal as="div" delay={80}>
            <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {included.map((item) => (
                <div key={item.title}>
                  <dt className="font-pop text-lg font-semibold text-white">{item.title}</dt>
                  <dd className="mt-1.5 leading-relaxed text-white/65">{item.text}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* Photos */}
      <section aria-label="Photos of the party" className="container-x">
        <div className="grid auto-rows-[150px] grid-cols-2 gap-3 md:auto-rows-[230px] md:grid-cols-4 md:gap-4">
          {gallery.map((p) => (
            <div key={p.src} className={`relative overflow-hidden rounded-2xl ${p.className}`}>
              <Image src={p.src} alt={p.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </div>
          ))}
        </div>
      </section>

      {/* The evening */}
      <section className="py-16 md:py-24">
        <div className="container-x">
          <Reveal>
            <h2 className={H2}>How the evening runs</h2>
            <p className={`mt-5 max-w-2xl ${BODY}`}>
              Every sailing is timed to the real sunset, so boarding shifts through the season. You&rsquo;ll see the
              exact times when you pick a date.
            </p>
          </Reveal>
          <ol className="relative mt-12 grid gap-8 border-l-2 border-white/15 pl-7 md:grid-cols-5 md:gap-6 md:border-l-0 md:border-t-2 md:pl-0 md:pt-8">
            {runningOrder.map((r, i) => (
              <li key={r.title} className="relative">
                <span
                  aria-hidden="true"
                  className={`absolute -left-[35px] top-1.5 h-3 w-3 rounded-full md:-top-[39px] md:left-0 ${i === 2 ? "bg-[color:var(--sd-gold)] ring-8 ring-[color:var(--sd-gold)]/20" : "bg-white/60"}`}
                />
                <p className={`text-sm ${i === 2 ? "text-[color:var(--sd-gold)]" : "text-white/55"}`}>{r.time}</p>
                <h3 className="font-pop mt-1 text-lg font-semibold text-white">{r.title}</h3>
                <p className="mt-1.5 text-white/65">{r.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Nights */}
      <section className="border-t border-white/10 py-16 md:py-24">
        <div className={`container-x grid gap-14 lg:gap-20 ${specials.length ? "lg:grid-cols-2" : ""}`}>
          <Reveal>
            <h2 className={H2}>Weekend boat parties</h2>
            <p className={`mt-4 ${BODY}`}>Each weekend swaps the sound, so choose the date that plays your music.</p>
            <ul className="mt-8 divide-y divide-white/10 border-y border-white/10">
              {weekendNights.map(({ id, day }) => (
                <li key={id} className="flex items-baseline justify-between gap-6 py-4">
                  <div>
                    <h3 className="font-pop text-lg font-semibold text-white">{themes[id].name}</h3>
                    <p className="mt-0.5 text-white/60">{themes[id].genre}</p>
                  </div>
                  <span className="shrink-0 text-sm text-white/55">{day}</span>
                </li>
              ))}
            </ul>
          </Reveal>
          {specials.length > 0 && (
            <Reveal delay={80}>
              <h2 className={H2}>Special sunset sailings</h2>
              <p className={`mt-4 ${BODY}`}>One-off nights for the dates that deserve a view.</p>
              <ul className="mt-8 divide-y divide-white/10 border-y border-white/10">
                {specials.map(([iso, sp]) => (
                  <li key={iso}>
                    <a href={`#book-${iso}`} className="group flex items-center justify-between gap-6 py-4">
                      <span className="flex min-w-0 items-baseline gap-5">
                        <span className="w-16 shrink-0 text-sm text-[color:var(--sd-gold)]">{dateFmt.format(new Date(iso))}</span>
                        <span className="font-pop text-lg font-semibold text-white">{sp.name}</span>
                      </span>
                      <ArrowIcon className="h-4 w-4 shrink-0 text-white/50 transition-transform group-hover:translate-x-1 group-hover:text-white" />
                    </a>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </div>
      </section>

      {/* Booking */}
      <section id="book" className="scroll-mt-20 border-t border-white/10 bg-white/[0.025] py-16 md:py-24">
        <div className="container-x">
          <Reveal className="mb-12 max-w-2xl">
            <h2 className={H2}>Book your yacht party tickets</h2>
            <p className={`mt-5 ${BODY}`}>
              Choose a date and seats, then send it to us on WhatsApp. We confirm your spot and share a secure payment
              link. Prices are before 18% GST.
            </p>
          </Reveal>
          <SundownBooking />
        </div>
      </section>

      {/* Private hire */}
      <section className="py-16 md:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:items-center lg:gap-20">
          <Reveal>
            <h2 className={H2}>Private yacht parties in Mumbai</h2>
            <p className={`mt-5 max-w-2xl ${BODY}`}>
              Take the whole boat for up to {SUNDOWN.capacity} guests, with the same bar, DJ and sunset but your guest
              list. Weeknights are easiest to get.
            </p>
            <ul className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2">
              {occasions.map((o) => (
                <li key={o.name}>
                  <Link href={o.href} className={`font-pop text-lg font-semibold ${LINK}`}>
                    {o.name}
                  </Link>
                  <p className="mt-1.5 text-white/65">{o.line}</p>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={80} className="rounded-3xl border border-white/15 p-7 md:p-9">
            <p className="text-white/65">Whole yacht</p>
            <p className="font-pop mt-1 text-4xl font-bold text-white">{inr(SUNDOWN.buyout)}</p>
            <p className="mt-2 text-white/65">Plus GST. Bar, DJ and canapés included.</p>
            <a
              href={whatsappLink("Hi Saildeck! I'd like to book a private Sundown Society party on the Princess 61. Could you share available dates?")}
              target="_blank"
              rel="noopener noreferrer"
              data-cta="sundown-buyout"
              className="sd-btn mt-7 w-full justify-center"
            >
              <WhatsAppIcon className="h-4 w-4" /> Ask for a date
            </a>
          </Reveal>
        </div>
      </section>

      {/* The yacht and the route */}
      <section className="border-t border-white/10 py-16 md:py-24">
        <div className="container-x grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-20">
          <div className="relative aspect-[3/2] overflow-hidden rounded-3xl">
            <Image
              src="/images/sundown/princess-61-gateway.jpg"
              alt="The Princess 61 yacht at anchor in front of the Taj Mahal Palace and the Gateway of India, Mumbai"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <Reveal>
            <h2 className={H2}>Your yacht, off the Gateway of India</h2>
            <p className={`mt-5 ${BODY}`}>
              You sail on our{" "}
              <Link href="/fleet/princess-61-luxury-motor-yacht-mumbai" className={LINK}>
                Princess 61
              </Link>
              , a British-built motor yacht with an open flybridge, a teak aft deck, sun pads up front and an
              air-conditioned saloon.
            </p>
            <p className={`mt-4 ${BODY}`}>
              We board at Apollo Bunder in Colaba and anchor in Mumbai harbour, with the Taj and the city skyline in
              view. New to this? Read our{" "}
              <Link href="/blog/sunset-cruises-in-mumbai-guide" className={LINK}>
                guide to sunset cruises in Mumbai
              </Link>
              .
            </p>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-white/10 py-16 md:py-24">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.7fr] lg:gap-20">
          <Reveal>
            <h2 className={H2}>Good to know before you board</h2>
            <a
              href={whatsappLink("Hi Saildeck! I have a question about the Sundown Society.")}
              target="_blank"
              rel="noopener noreferrer"
              className="sd-btn-ghost mt-7"
            >
              <WhatsAppIcon className="h-4 w-4" /> Ask us anything
            </a>
          </Reveal>
          <div className="divide-y divide-white/10 border-y border-white/10">
            {sundownFaqs.map((f) => (
              <details key={f.q} className="sd-faq group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6">
                  <h3 className="font-pop text-lg font-semibold text-white">{f.q}</h3>
                  <span aria-hidden="true" className="sd-faq-icon shrink-0 text-2xl leading-none text-[color:var(--sd-gold)] transition-transform duration-300">+</span>
                </summary>
                <p className="mt-3 max-w-2xl leading-relaxed text-white/70">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Closing */}
      <section className="border-t border-white/10 py-20 md:py-28">
        <div className="container-x flex flex-col items-center gap-9 text-center">
          <SundownLogo className="h-auto w-full max-w-md" />
          <a href="#book" className="sd-btn" data-cta="sundown-closing-book">
            Pick your date <ArrowIcon className="h-4 w-4" />
          </a>
        </div>
      </section>
    </div>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";

import { PageHero } from "@/components/PageHero";
import { Gallery } from "@/components/Gallery";
import { VideoSection } from "@/components/VideoSection";
import { PricingTable } from "@/components/PricingTable";
import { RichText } from "@/components/RichText";
import { YachtCard } from "@/components/YachtCard";
import { EnquiryForm } from "@/components/EnquiryForm";
import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/Reveal";
import { Faq } from "@/components/Faq";
import { BookingWidget } from "@/components/booking/BookingWidget";
import { SectionTitle, Pill } from "@/components/ui";
import {
  CheckIcon, ArrowIcon, WhatsAppIcon, PhoneIcon,
  UsersIcon, RulerIcon, BedIcon, AnchorIcon, PinIcon, CreditCardIcon,
  ShieldIcon, TagIcon, CalendarIcon,
} from "@/components/icons";

import { inr, standardInclusions, basePrice } from "@/data/yachts";
import { getYachts, getYacht } from "@/lib/catalog/store";
import { destinations } from "@/data/destinations";
import { buildMetadata, breadcrumbSchema, faqSchema } from "@/lib/seo";
import { site, whatsappLink, telLink } from "@/lib/site";

/** Pre-renders every boat page at build time — instant TTFB, perfect CWV.
 *  A boat added later in the admin renders on its first visit, then stays
 *  cached until the next catalog edit. */
export async function generateStaticParams() {
  return (await getYachts()).map((y) => ({ slug: y.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const yacht = await getYacht(slug);
  if (!yacht) return buildMetadata({ title: "Boat not found", description: "", noIndex: true });

  const where = yacht.destinations
    .map((d) => destinations.find((x) => x.slug === d)?.name ?? d)
    .join(" & ");

  const cheapestSlot = yacht.pricingSlots?.length
    ? yacht.pricingSlots.reduce((min, s) => (s.amount < min.amount ? s : min))
    : null;
  const priceLine = cheapestSlot
    ? `From ${inr(cheapestSlot.amount)} for a 2-hour slot`
    : `From ${inr(yacht.pricePerHour)} per hour`;

  return buildMetadata({
    title: `${yacht.name} — ${yacht.category} Charter in ${where}`,
    description: `Charter the ${yacht.name}, a ${yacht.lengthFt}ft ${yacht.category.toLowerCase()} for up to ${yacht.guests} guests in ${where}. ${priceLine} with captain and crew.`,
    path: `/fleet/${yacht.slug}`,
    image: yacht.gallery[0].src,
  });
}

export default async function YachtPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const yacht = await getYacht(slug);
  if (!yacht) notFound();

  const places = yacht.destinations.map((d) => destinations.find((x) => x.slug === d)!).filter(Boolean);
  const breadcrumb = [
    { name: "Home", path: "/" },
    { name: "Fleet", path: "/fleet" },
    { name: yacht.name, path: `/fleet/${yacht.slug}` },
  ];

  // When a boat is priced by time slot rather than a flat hourly rate, the
  // schema (and the booking card below) quote the cheapest slot instead of
  // `pricePerHour` — otherwise the rich result shows a number that contradicts
  // the pricing table right there on the page.
  const cheapestSlot = yacht.pricingSlots?.length
    ? yacht.pricingSlots.reduce((min, s) => (s.amount < min.amount ? s : min))
    : null;

  // Most boats run 2-hour slots, but a few (Allegra's 3-hour signature
  // package) don't — read the real duration off the slot's own times rather
  // than hardcoding "2 hr" everywhere.
  const slotHours = cheapestSlot
    ? Math.round(
        (new Date(`2000/01/01 ${cheapestSlot.end}`).getTime() -
          new Date(`2000/01/01 ${cheapestSlot.start}`).getTime()) /
          3600000
      )
    : null;

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${yacht.name} yacht charter`,
    description: yacht.tagline,
    // Absolute URLs — schema.org validators reject relative image paths.
    image: yacht.gallery.map((g) => new URL(g.src, site.url).toString()),
    brand: { "@type": "Brand", name: site.name },
    offers: {
      "@type": "Offer",
      price: cheapestSlot ? cheapestSlot.amount : yacht.pricePerHour,
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: `${site.url}/fleet/${yacht.slug}`,
      seller: { "@id": `${site.url}/#business` },
    },
  };

  const similar = (await getYachts())
    .filter((y) => y.slug !== yacht.slug && y.destinations.some((d) => yacht.destinations.includes(d)))
    .slice(0, 3);

  const specs = [
    { icon: <UsersIcon className="h-4 w-4" />, label: "Guests", value: `${yacht.guests}` },
    { icon: <RulerIcon className="h-4 w-4" />, label: "Length", value: `${yacht.lengthFt} ft` },
    { icon: <BedIcon className="h-4 w-4" />, label: "Cabins", value: `${yacht.cabins}` },
    { icon: <AnchorIcon className="h-4 w-4" />, label: "Crew", value: `${yacht.crew}` },
    { icon: <PinIcon className="h-4 w-4" />, label: "Based in", value: places.map((p) => p.shortName).join(", ") },
  ];

  return (
    <>
      <JsonLd data={[breadcrumbSchema(breadcrumb), productSchema, faqSchema(yacht.faqs)]} />

      {/* Full banner hero, same treatment as every other inner page —
          the boat's own hero shot, not a plain white title bar. The
          in-page Gallery below still carries full browsing of every shot. */}
      <PageHero
        breadcrumb={breadcrumb}
        eyebrow={yacht.category}
        title={yacht.name}
        sub={yacht.tagline}
        image={yacht.gallery[0].src}
        imageAlt={yacht.gallery[0].alt}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          {yacht.mostBooked && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-navy shadow-sm">
              ★ Most booked
            </span>
          )}
          {places.map((p) => (
            <span
              key={p.slug}
              className="inline-flex items-center rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/90 backdrop-blur"
            >
              {p.name}
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5 rounded-full bg-crimson px-3.5 py-1.5 text-xs font-bold text-white shadow-[0_6px_18px_-6px_rgba(168,11,40,0.8)]">
            <UsersIcon className="h-3.5 w-3.5" /> Up to {yacht.guests} guests
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal px-3.5 py-1.5 text-xs font-bold text-white shadow-[0_6px_18px_-6px_rgba(42,168,168,0.8)]">
            <RulerIcon className="h-3.5 w-3.5" /> {yacht.lengthFt} ft
          </span>
        </div>
      </PageHero>

      {/* ================= MAIN: GALLERY/CONTENT (left) + STICKY BOOKING (right) =================
          One continuous two-column grid for the whole page body, not two
          separate grids stacked — a short left column (just the gallery)
          next to a tall right column (the booking card) left a slab of dead
          whitespace under the gallery, because a CSS grid row sizes to its
          tallest cell and the shorter cell doesn't fill in. Folding
          everything — gallery, highlights, description, pricing, amenities,
          specs — into one left column fixes that at the source: that column
          is now reliably taller than the sticky sidebar, for every boat. */}
      <section className="py-10 md:py-14">
        <div className="container-x grid gap-10 lg:grid-cols-[1.15fr_23rem] lg:items-start lg:gap-10">
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <Gallery shots={yacht.gallery} priority />

            {/* Highlights — the boat's top selling points, right under the
                photos where a browsing visitor's eye naturally lands next. */}
            {yacht.highlights.length > 0 && (
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {yacht.highlights.slice(0, 4).map((h, i) => (
                  <div
                    key={h}
                    className={`flex items-start gap-3 rounded-2xl border p-4 shadow-sm ${
                      i % 2 === 0 ? "border-crimson/15 bg-crimson-soft" : "border-teal/15 bg-teal-soft"
                    }`}
                  >
                    <span
                      className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full text-white ${
                        i % 2 === 0 ? "bg-crimson" : "bg-teal"
                      }`}
                    >
                      <CheckIcon className="h-4 w-4" />
                    </span>
                    <p className="text-[0.95rem] font-semibold leading-snug text-navy">{h}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sticky booking card — the conversion anchor for the page. Stacks
              with the enquiry form below it; both stick together as one
              column, spanning the full height of the gallery + content
              column beside it so the sticky behaviour runs the whole page,
              not just alongside the (short) gallery. */}
          <aside className="space-y-6 lg:sticky lg:top-28 lg:col-start-2 lg:row-start-1 lg:row-span-2">
            <div className="relative overflow-hidden rounded-[1.5rem] border border-line bg-gradient-to-b from-white via-white to-teal-soft/40 p-6 shadow-[var(--shadow-float)]">
              <span className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-crimson via-amber to-teal" aria-hidden="true" />

              <div className="flex items-end justify-between">
                <div>
                  {cheapestSlot ? (
                    <>
                      <span className="text-sm text-muted">From </span>
                      <span className="font-display text-[2.3rem] font-bold leading-none text-navy">{inr(cheapestSlot.amount)}</span>
                    </>
                  ) : (
                    <>
                      {yacht.wasPricePerHour && (
                        <span className="mr-2 text-sm text-faint line-through">{inr(yacht.wasPricePerHour)}</span>
                      )}
                      <span className="font-display text-[2.3rem] font-bold leading-none text-navy">{inr(yacht.pricePerHour)}</span>
                      <span className="text-sm text-muted"> /hour</span>
                    </>
                  )}
                </div>
                <Pill tone="crimson">{cheapestSlot ? `${slotHours} hr slots` : "2 hr minimum"}</Pill>
              </div>

              {cheapestSlot && (
                <a href="#pricing" className="mt-2 inline-block text-xs font-semibold text-crimson hover:underline">
                  See timings and slot options ↓
                </a>
              )}

              <p className="mt-3 text-[0.8rem] leading-relaxed text-muted">
                Includes captain, crew, fuel for the standard route and life jackets for
                every guest.
              </p>

              <BookingWidget yachtSlug={yacht.slug} yachtName={yacht.name} basePrice={basePrice(yacht)} />

              <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-5">
                {specs.slice(0, 4).map((s, i) => (
                  <div key={s.label} className="flex items-center gap-2.5">
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-white ${i % 2 === 0 ? "bg-crimson" : "bg-teal"}`}>{s.icon}</span>
                    <div>
                      <dt className="text-[11px] uppercase tracking-wide text-faint">{s.label}</dt>
                      <dd className="text-sm font-semibold text-navy">{s.value}</dd>
                    </div>
                  </div>
                ))}
              </dl>

              <div className="mt-6 space-y-2.5">
                <a
                  href={whatsappLink(`Hi Saildeck! Is the ${yacht.name} available? I would like to check dates and pricing.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cta="yacht-whatsapp"
                  className="relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-[#25D366] px-6 py-4 text-base font-bold text-[#04210f] shadow-[0_12px_30px_-8px_rgba(37,211,102,0.75)] transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-6px_rgba(37,211,102,0.85)]"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  Check availability on WhatsApp
                </a>
                <p className="text-center text-[11px] text-faint">Usually replies within the hour</p>
                <a
                  href="#enquire"
                  data-cta="yacht-form-jump"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-crimson px-6 py-3.5 font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-crimson-dark"
                >
                  Send an enquiry <ArrowIcon className="h-4 w-4" />
                </a>
                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={telLink}
                    data-cta="yacht-call"
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-line bg-white px-4 py-3 text-sm font-medium text-navy transition-colors hover:border-crimson hover:text-crimson"
                  >
                    <PhoneIcon className="h-4 w-4" />
                    Call
                  </a>
                  <Link
                    href="/pay"
                    data-cta="yacht-pay-now"
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-line bg-white px-4 py-3 text-sm font-medium text-navy transition-colors hover:border-crimson hover:text-crimson"
                  >
                    <CreditCardIcon className="h-4 w-4" />
                    Pay now
                  </Link>
                </div>
              </div>

              {/* Trust row — same claims as the homepage trust strip, condensed */}
              <div className="mt-6 grid grid-cols-3 gap-2 border-t border-line pt-5 text-center">
                {[
                  { icon: <ShieldIcon className="h-4 w-4" />, label: "Licensed crew" },
                  { icon: <TagIcon className="h-4 w-4" />, label: "Transparent pricing" },
                  { icon: <CalendarIcon className="h-4 w-4" />, label: "Free reschedule" },
                ].map((t) => (
                  <div key={t.label} className="flex flex-col items-center gap-1.5">
                    <span className="text-crimson">{t.icon}</span>
                    <span className="text-[10.5px] font-medium leading-tight text-muted">{t.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div id="enquire" className="scroll-mt-28 rounded-2xl border border-line bg-surface p-6 md:p-7">
              <h2 className="font-display text-xl">Check {yacht.name} availability</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                Share your date and group size — we reply with options and a firm price,
                usually within the hour.
              </p>
              <div className="mt-5">
                <EnquiryForm preset="Yacht charter" />
              </div>
            </div>
          </aside>

          <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            <div className="mt-14 lg:mt-0">
              <Reveal>
                <SectionTitle eyebrow="On board" title={`About the`} accent={yacht.name} />

                {yacht.description ? (
                  /* Hand-written copy for this boat — the text Google indexes.
                     The opening paragraph runs a size up, like a magazine lede,
                     then settles into the regular reading size. */
                  <div className="mt-6 space-y-5 text-[1.0625rem] leading-[1.75] text-ink/80">
                    {yacht.description.map((para, i) => (
                      <p key={i} className={i === 0 ? "text-lg leading-[1.7] text-ink" : ""}>
                        <RichText text={para} />
                      </p>
                    ))}
                  </div>
                ) : (
                <div className="mt-6 space-y-5 text-[1.0625rem] leading-[1.75] text-ink/80">
                  <p className="text-lg leading-[1.7] text-ink">
                    The {yacht.name} is a {yacht.lengthFt}-foot {yacht.category.toLowerCase()} chartered by
                    the hour with a licensed captain and {yacht.crew} crew, carrying up to{" "}
                    {yacht.guests} guests
                    {places.length > 1
                      ? ` from either ${places.map((p) => p.name).join(" or ")}`
                      : ` from ${places[0]?.name}`}
                    . {yacht.tagline}
                  </p>
                  <p>
                    Rates cover the crew, fuel for the standard route and life jackets for
                    everyone aboard. Catering, decoration, photography and water sports are
                    quoted separately and confirmed in writing before you pay a deposit — so
                    there is never a second bill waiting at the jetty.
                  </p>
                  <p>
                    Boarding is by tender from the jetty and takes about ten minutes. The
                    captain holds final authority on route, timing and whether conditions
                    permit sailing at all; if the coast guard suspends movement on your date,
                    your charter moves to another day at no cost.
                  </p>
                </div>
                )}

                {yacht.pricingSlots && yacht.pricingSlots.length > 0 && (
                  <div id="pricing" className="scroll-mt-28">
                    <h3 className="mt-12 flex items-center gap-3 font-display text-2xl">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-crimson text-white"><CalendarIcon className="h-4 w-4" /></span>
                      Slots and timings
                    </h3>
                    <PricingTable
                      slots={yacht.pricingSlots}
                      inclusions={standardInclusions(yacht)}
                      extras={yacht.pricingExtras}
                      note={yacht.pricingNote}
                    />
                  </div>
                )}

                <h3 className="mt-12 flex items-center gap-3 font-display text-2xl">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-teal text-white"><CheckIcon className="h-4 w-4" /></span>
                  What is on board
                </h3>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {yacht.amenities.map((a, i) => (
                    <li
                      key={a}
                      className={`flex items-center gap-3 rounded-xl border p-3.5 text-sm font-medium text-ink shadow-sm transition-transform hover:-translate-y-0.5 ${
                        i % 2 === 0 ? "border-crimson/15 bg-crimson-soft" : "border-teal/15 bg-teal-soft"
                      }`}
                    >
                      <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-white ${i % 2 === 0 ? "bg-crimson" : "bg-teal"}`}>
                        <CheckIcon className="h-3.5 w-3.5" />
                      </span>
                      {a}
                    </li>
                  ))}
                </ul>

                <div className="mt-12 rounded-2xl border border-navy/10 bg-gradient-to-br from-navy to-navy-soft p-6 text-white md:p-7">
                  <h3 className="font-display text-lg font-semibold text-white">Good to know</h3>
                  <ul className="mt-4 space-y-3 text-[0.95rem] leading-relaxed text-white/75">
                    {[
                      "Two-hour minimum on weekends and public holidays, one hour midweek.",
                      "Guest capacity is fixed by the vessel licence and cannot be exceeded.",
                      "Charter season runs October to May; the monsoon closes operations.",
                      "Weather cancellations called by the coast guard are rescheduled free.",
                    ].map((line) => (
                      <li key={line} className="flex items-start gap-3">
                        <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white text-crimson shadow-sm">
                          <CheckIcon className="h-3 w-3" />
                        </span>
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>

                {yacht.specs && yacht.specs.length > 0 && (
                  <>
                    <h3 className="mt-12 flex items-center gap-3 font-display text-2xl">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-navy text-white"><RulerIcon className="h-4 w-4" /></span>
                      Specifications
                    </h3>
                    <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                      {yacht.specs.map((s) => (
                        <div key={s.label} className="rounded-xl border border-line bg-white p-4 shadow-sm">
                          <dt className="text-[11px] font-semibold uppercase tracking-wide text-faint">{s.label}</dt>
                          <dd className="mt-1 font-display text-base font-medium text-navy">{s.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </>
                )}
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ================= VIDEOS ================= */}
      <VideoSection
        videos={yacht.videos}
        title="See the"
        accent={yacht.name}
        eyebrow="Video"
      />

      {/* ================= FAQ ================= */}
      <section className="border-t border-line py-14 md:py-20">
        <div className="container-x">
          <Reveal>
            <SectionTitle
              align="center"
              eyebrow="Questions"
              title={`${yacht.name}`}
              accent="frequently asked"
              sub="The things people ask before booking this boat. If yours is not here, message us — a real person answers."
            />
          </Reveal>
          <Reveal delay={100}>
            <div className="mx-auto mt-10 max-w-3xl">
              <Faq faqs={yacht.faqs} />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ================= SIMILAR ================= */}
      {similar.length > 0 && (
        <section className="border-t border-line bg-surface py-14 md:py-20">
          <div className="container-x">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-6">
                <SectionTitle eyebrow="Alternatives" title="Also worth a" accent="look" />
                <Link href="/fleet" className="inline-flex items-center gap-2 text-sm font-medium text-crimson transition-all hover:gap-3">
                  All boats <ArrowIcon className="h-4 w-4" />
                </Link>
              </div>
            </Reveal>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {similar.map((y, i) => (
                <Reveal key={y.slug} delay={i * 80}>
                  <YachtCard yacht={y} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBand
        title={`Hold the`}
        accent={`${yacht.name}?`}
        sub="Tell us your date and we will confirm whether she is free, usually within the hour."
        whatsappMessage={`Hi Saildeck! I would like to book the ${yacht.name}.`}
      />
    </>
  );
}

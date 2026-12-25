import type { Metadata } from "next";
import Image from "next/image";

import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/Reveal";
import { AnchorIcon, UsersIcon, WhatsAppIcon, ArrowIcon } from "@/components/icons";
import { SundownBooking } from "@/components/sundown/SundownBooking";
import { NextSailing } from "@/components/sundown/NextSailing";
import { SundownFx } from "@/components/sundown/SundownFx";

import { SUNDOWN, themes, runningOrder, included, sundownFaqs, tiers, specialDays } from "@/data/sundown";
import { buildMetadata, breadcrumbSchema, faqSchema } from "@/lib/seo";
import { site, whatsappLink, inr } from "@/lib/site";
import { pop } from "./fonts";

export const metadata: Metadata = buildMetadata({
  title: "Sundown Society — Sunset Yacht Party in Mumbai",
  description:
    "Mumbai's sundowner party on a 61-foot Princess yacht. Open bar, live DJ, chef's canapés and sunset at anchor off the Gateway of India — 26 guests only. From ₹6,499.",
  path: "/sundown-society",
  image: `${site.url}/images/fleet/princess-61/princess-61-11.jpg`,
});

const breadcrumb = [
  { name: "Home", path: "/" },
  { name: "Sundown Society", path: "/sundown-society" },
];

const fromPrice = Math.min(...tiers.map((t) => t.price / t.seats));

/* --------------------------------------------------------------------------
   Photography. Our own Princess 61 shots, plus party/mood photos from Unsplash
   (free licence) standing in until Saildeck has its own sundowner shoot.
   -------------------------------------------------------------------------- */

const u = (id: string, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

type Photo = { src: string; alt: string };

const own = {
  dusk: { src: "/images/fleet/princess-61/princess-61-11.jpg", alt: "The Princess 61 lit up at dusk with guests on deck and the Mumbai skyline behind" },
  gateway: { src: "/images/sundown/princess-61-gateway.jpg", alt: "The Princess 61 at anchor in front of the Taj and the Gateway of India" },
  aft: { src: "/images/fleet/princess-61/princess-61-9.jpg", alt: "Teak aft deck of the Princess 61" },
  fore: { src: "/images/fleet/princess-61/princess-61-4.jpg", alt: "Foredeck of the Princess 61" },
  saloon: { src: "/images/fleet/princess-61/princess-61-8.jpg", alt: "Saloon bar of the Princess 61" },
  profile: { src: "/images/fleet/princess-61/princess-61-1.jpg", alt: "The Princess 61 at anchor off Mumbai" },
};

const party: Record<string, Photo> = {
  bowGirls: { src: u("1552600337-6f42e4fb2e78"), alt: "Four friends on the bow of a yacht over turquoise water" },
  cheersSky: { src: u("1628336707631-68131ca720c3"), alt: "Friends raising glasses against a blue sky on a yacht" },
  cruising: { src: u("1672939113906-d4a43895788b"), alt: "A motor yacht cruising with a party on deck" },
  deckGroup: { src: u("1708246117134-9b3b72fd4e76"), alt: "Friends lounging and laughing on a yacht deck" },
  duoDrinks: { src: u("1768424953203-998b815c84ca"), alt: "Two women raising drinks on a boat at sea" },
  balloons: { src: u("1550524587-2d3f3a95ddb6"), alt: "A woman holding gold balloons on a yacht" },
  lounge: { src: u("1628336693689-1efc45170eff"), alt: "Guests relaxing on a white yacht at sea" },
  crewBow: { src: u("1708246117320-84c940a37865"), alt: "A group of women sitting together on the front of a boat" },
  dancing: { src: u("1708246118417-86df0deb72dd"), alt: "Friends dancing on the deck of a boat" },
  spritz: { src: u("1778162126676-e91325a87d68"), alt: "Two women in hats raising orange spritz glasses on a boat" },
  peace: { src: u("1788029992390-97408345719c"), alt: "Friends making peace signs on a boat deck at golden hour" },
  squad: { src: u("1788029992391-9e3a01d0762f"), alt: "A group of young women posing on deck at golden hour" },
  squad2: { src: u("1788029992424-e9d2bd1a032c"), alt: "A group of friends posing together on a boat at sea" },
  toast: { src: u("1647905555465-0f9004fbdaed"), alt: "A group toasting with glasses of bubbly" },
  selfie: { src: u("1763651963738-467583998778"), alt: "Friends grouped together for a party selfie" },
  djBoat: { src: u("1530649159659-c8beb2992433"), alt: "A DJ mixing on the deck of a boat" },
  djCrowd: { src: u("1762092892289-423cecb4b516"), alt: "DJs playing to a crowd under coloured lights" },
  bowSolo: { src: u("1599429358416-9302028dfffe"), alt: "A woman sitting on the bow of a yacht" },
  jump: { src: u("1621114458838-4a15f1e7b214"), alt: "A guest leaping off a yacht into the sea" },
  djSkyline: { src: u("1783882509948-2f8cd8722a22"), alt: "DJ decks against a city skyline at sunset" },
  djBeach: { src: u("1781455442841-1efc4877daa9"), alt: "A DJ playing records overlooking the ocean" },
  flute: { src: u("1777396221941-47043b868397"), alt: "A champagne flute raised against a city skyline at sunset" },
  clink: { src: u("1541972184324-d7e22e823db4"), alt: "Two glasses clinking against a sunset" },
  pink: { src: u("1769816042392-3837d6982ace"), alt: "A pink cocktail with ice and garnish" },
  cocktail: { src: u("1762883469110-cc07660a8036"), alt: "A fruit cocktail glowing in evening light" },
  canapes: { src: u("1771154136172-0633db70b7dc"), alt: "A platter of gourmet canapés" },
  couple: { src: u("1768099672705-6767a4ab4322"), alt: "A couple watching the sunset from a boat" },
  redDrink: { src: u("1643633052713-3978931c81a6"), alt: "A red drink against an orange sea sunset" },
  friendsSunset: { src: u("1783490408991-3b468dedeb71"), alt: "Friends silhouetted at sunset by the sea" },
};

/* Indian crowds, Mumbai skyline, couples and bachelorettes. */
const desi: Record<string, Photo> = {
  crowd: { src: u("1655459765544-39065b741a9e"), alt: "A crowd of friends dancing with their hands in the air at a party" },
  crowd2: { src: u("1655461849899-851069875e4d"), alt: "Friends dancing together at a night party" },
  girls: { src: u("1606150373064-4c53653eb6e6"), alt: "Three Indian women posing together, smiling" },
  gang: { src: u("1599318011235-904154a09c36"), alt: "A group of Indian friends posing together for a photo" },
  dance: { src: u("1708026477730-70e8b74b89bd"), alt: "Indian women in festive outfits dancing together" },
  laughing: { src: u("1709197821534-be4555ef8e3f"), alt: "Indian women laughing together at a celebration" },
  bride: { src: u("1765881312316-a9dc81ba1065"), alt: "A bride smiling surrounded by her friends in Indian outfits" },
  trio: { src: u("1769618096517-22cba6779c7b"), alt: "Three smiling women posing together at an event" },
  duo: { src: u("1761393945614-70e04f0c1faf"), alt: "Two women smiling at the camera" },
};
const mumbai: Record<string, Photo> = {
  gateway: { src: u("1595658658481-d53d3f999875", 1600), alt: "The Gateway of India and the Taj Mahal Palace on the Mumbai waterfront" },
  taj: { src: u("1785768569545-a0b75d68006f", 1600), alt: "The Taj Mahal Palace hotel, the Gateway of India and the Mumbai skyline" },
  seaLinkSunset: { src: u("1776964176666-b44e86f5f45c", 1600), alt: "The Bandra-Worli Sea Link at sunset" },
  nightWater: { src: u("1725561282012-5c4d302d7f69", 2000), alt: "The Mumbai skyline lit up at night, seen across the water" },
  night: { src: u("1575261755165-1a9d4370c898", 1600), alt: "Mumbai high-rises reflected in the water at night" },
  sunsetSkyline: { src: u("1672313961515-7635e35ffc8e", 1600), alt: "The sun setting over the Mumbai skyline" },
};
const couples: Record<string, Photo> = {
  boat: { src: u("1774814319627-6b105a4dbf03"), alt: "A couple sitting together on a boat at sunset" },
  seawall: { src: u("1776964176663-1a25a5bec514"), alt: "A couple embracing on a sea wall by the ocean" },
  dance: { src: u("1615966650071-855b15f29ad1"), alt: "A couple dancing in silhouette at golden hour" },
};
const bach: Record<string, Photo> = {
  bridesmaids: { src: u("1550005800-602985c66ed7"), alt: "A bride and her bridesmaids looking out over the water" },
  glitter: { src: u("1544155892-b2b6c64204fc"), alt: "Two women laughing in a shower of glitter" },
  silhouettes: { src: u("1495837174058-628aafc7d610"), alt: "Three women dancing in silhouette against a sunset" },
  toast: { src: u("1770135005669-0094609c733e"), alt: "Friends toasting with champagne at a celebration" },
  night: { src: u("1678667242973-dc5386a389d5"), alt: "A group of women dressed up for a night out" },
  outdoor: { src: u("1758810409666-b091b8682bc1"), alt: "Women dancing joyfully at an outdoor celebration" },
};

/* "Made for your crew" — who the Sundown Society is for. */
const crews = [
  { name: "Bride Tribe", sticker: "👰 Bachelorettes", line: "Sashes, bubbly and the best group photo of the wedding season.", photo: bach.bridesmaids, inset: desi.bride, color: "var(--sd-rose)", cta: "Book for the bride" },
  { name: "Date night", sticker: "💞 Couples", line: "Flybridge seats, a sunset for two and the city lighting up behind you.", photo: couples.boat, inset: couples.seawall, color: "var(--sd-violet)", cta: "Book for two" },
  { name: "The squad", sticker: "🕺 Birthdays & crews", line: "Six or more? Grab the Squad of 6 and own a corner of the deck.", photo: desi.crowd, inset: desi.girls, color: "var(--sd-coral)", cta: "Book the squad" },
  { name: "Show off Mumbai", sticker: "🌆 Visitors & NRIs", line: "The Gateway, the Taj and Marine Drive, from the one seat they can't get on land.", photo: mumbai.taj, inset: mumbai.seaLinkSunset, color: "var(--sd-aqua)", cta: "Book the view" },
];

const themeDays: Record<string, string> = {
  deepTide: "Alt. Saturdays",
  afroSunset: "Alt. Saturdays",
  retroBombay: "Alt. Sundays",
  socials: "Alt. Sundays",
  sufiAtSea: "Special nights",
};
const themeOrder = ["deepTide", "afroSunset", "retroBombay", "socials", "sufiAtSea"];
const themePhoto: Record<string, Photo> = {
  deepTide: party.djBoat,
  afroSunset: party.dancing,
  retroBombay: desi.dance,
  socials: desi.crowd2,
  sufiAtSea: party.couple,
};

const includedPhoto: Photo[] = [party.cocktail, party.djSkyline, party.canapes, own.dusk, party.squad2, own.fore];

const specialPhoto: Record<string, Photo> = {
  "2026-12-24": party.balloons,
  "2026-12-25": party.toast,
  "2026-12-31": party.flute,
  "2027-01-01": party.cheersSky,
  "2027-01-26": mumbai.gateway,
  "2027-02-13": desi.trio,
  "2027-02-14": couples.boat,
  "2027-03-07": desi.laughing,
  "2027-03-08": bach.outdoor,
};
const specialFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", weekday: "short" });

/* Hero reels: three columns, mixing our own yacht with the party shots. */
const heroColumns: Photo[][] = [
  [own.dusk, desi.crowd, party.duoDrinks, mumbai.nightWater, desi.girls],
  [bach.glitter, couples.boat, own.gateway, desi.bride, party.djBoat],
  [party.peace, mumbai.taj, desi.dance, party.spritz, bach.toast],
];

const wall = [desi.trio, party.djBoat, bach.glitter, party.balloons, desi.gang, couples.dance, party.spritz, desi.laughing, bach.toast, mumbai.sunsetSkyline];

/* Positions on the sun-path diagram (% of the box). Index 2 is sunset. */
const arc = [
  { x: 8, y: 18 },
  { x: 29, y: 34 },
  { x: 50, y: 62 },
  { x: 71, y: 80 },
  { x: 92, y: 90 },
];

const tapeWords = ["Open bar", "Live DJ", "Sunset at anchor", "26 guests only", "Princess 61", "Gateway of India", "Canapés", "Golden hour"];

export default function SundownSocietyPage() {
  return (
    <div className={`sundown ${pop.variable}`}>
      <JsonLd data={[breadcrumbSchema(breadcrumb), faqSchema(sundownFaqs)]} />
      <SundownFx />

      {/* ================================================================ HERO */}
      <section className="relative overflow-hidden">
        <div aria-hidden="true">
          <div className="sd-blob left-[-10%] top-[-10%] h-[34rem] w-[34rem]" style={{ background: "var(--sd-violet)" }} />
          <div className="sd-blob right-[-8%] top-[10%] h-[30rem] w-[30rem]" style={{ background: "var(--sd-rose)", animationDelay: "-6s" }} />
          <div className="sd-blob bottom-[-15%] left-[30%] h-[28rem] w-[28rem]" style={{ background: "var(--sd-coral)", animationDelay: "-11s" }} />
          <div className="sd-grid-floor absolute inset-0 opacity-60" />
        </div>

        <div className="container-x relative grid min-h-[calc(100svh-var(--nav-h))] items-center gap-12 pb-20 pt-12 lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:pt-6">
          {/* copy */}
          <div className="relative z-10">
            <div className="sd-rise flex items-center gap-4" style={{ animationDelay: "0.05s" }}>
              <Image src="/images/sundown/symbol.svg" alt="" width={112} height={188} priority className="h-16 w-auto shrink-0 md:h-20" />
              <NextSailing />
            </div>

            <h1 className="font-pop mt-7 font-extrabold uppercase leading-[0.84] tracking-[-0.045em]" aria-label="Sundown Society">
              <span aria-hidden="true" className="sd-neon-text block whitespace-nowrap text-[clamp(3.5rem,9.2vw,8.4rem)] text-white">
                {"Sundown".split("").map((ch, i) => (
                  <span key={i} className="sd-letter" style={{ animationDelay: `${0.15 + i * 0.06}s` }}>
                    {ch}
                  </span>
                ))}
              </span>
              <span aria-hidden="true" className="sd-rise block whitespace-nowrap text-[clamp(3.3rem,8.6vw,7.8rem)]" style={{ animationDelay: "0.7s" }}>
                <span className="sd-flow">Society</span>
              </span>
            </h1>

            <p className="sd-rise mt-7 max-w-lg text-lg leading-relaxed text-white/85 md:text-xl" style={{ animationDelay: "0.95s" }}>
              Bombay&rsquo;s hottest three hours, on a 61-foot Princess. Open bar, a live DJ, golden-hour
              everything, and the sun dropping behind the Gateway. <strong className="text-white">{SUNDOWN.capacity} guests. That&rsquo;s it.</strong>
            </p>

            <div className="sd-rise mt-9 flex flex-wrap items-center gap-3" style={{ animationDelay: "1.1s" }}>
              <a href="#book" className="sd-btn !px-8 !py-4 !text-base" data-cta="sundown-hero-book">
                Grab your seat <ArrowIcon className="h-4 w-4" />
              </a>
              <a href="#vibe" className="sd-btn-ghost !py-4">
                Feel the vibe
              </a>
            </div>

            <dl className="sd-rise mt-10 flex flex-wrap gap-x-8 gap-y-4" style={{ animationDelay: "1.25s" }}>
              {[
                { k: "From", v: inr(fromPrice) },
                { k: "Sails", v: "Sat · Sun · Specials" },
                { k: "Pier", v: "Gateway of India" },
              ].map((f) => (
                <div key={f.k}>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[color:var(--sd-gold)]">{f.k}</dt>
                  <dd className="font-pop mt-0.5 text-xl font-bold text-white">{f.v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* photo columns — three tall reels gliding up and down at different speeds */}
          <div className="sd-rise relative h-[34rem] w-full sm:h-[38rem] lg:h-[calc(100svh-var(--nav-h)-3rem)] lg:max-h-[46rem]" style={{ animationDelay: "0.3s" }}>
            <div className="sd-reels absolute inset-0 overflow-hidden rounded-[2.25rem]">
              <div className="grid h-[130%] -translate-y-[11%] rotate-[-7deg] scale-[1.12] grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4">
                {heroColumns.map((col, c) => (
                  <div key={c} className={`flex flex-col gap-3 md:gap-4 ${c === 2 ? "hidden sm:flex" : ""} ${["sd-col-up", "sd-col-down", "sd-col-up-slow"][c]}`}>
                    {[...col, ...col].map((p, i) => (
                      <div
                        key={i}
                        className={`group relative shrink-0 overflow-hidden rounded-[1.5rem] ${i % 3 === 1 ? "aspect-[4/5]" : "aspect-[3/4]"}`}
                      >
                        <Image
                          src={p.src}
                          alt={i < col.length ? p.alt : ""}
                          fill
                          priority={i < 2}
                          sizes="(min-width: 1024px) 15vw, (min-width: 640px) 30vw, 45vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* spinning badge */}
            <div className="absolute -bottom-6 -left-4 z-10 h-32 w-32 md:-left-8 md:h-40 md:w-40">
              <div className="absolute inset-0 rounded-full bg-[color:var(--sd-gold)] shadow-[0_20px_40px_-12px_rgba(255,210,63,0.7)]" />
              <svg viewBox="0 0 100 100" className="sd-spin absolute inset-0 h-full w-full" aria-hidden="true">
                <defs>
                  <path id="sd-badge" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
                </defs>
                <text className="font-pop" fontSize="9.6" fontWeight="800" letterSpacing="0.9" fill="#0f0a1f">
                  <textPath href="#sd-badge" textLength="228" lengthAdjust="spacing">26 GUESTS ONLY ✦ OPEN BAR ✦ LIVE DJ ✦ </textPath>
                </text>
              </svg>
              <span className="absolute inset-0 grid place-items-center">
                <Image src="/images/sundown/symbol-black.svg" alt="" width={112} height={188} className="h-14 w-auto md:h-[4.5rem]" />
              </span>
            </div>

            <span className="sd-sticker absolute -right-2 top-[10%] z-10 bg-[color:var(--sd-rose)] text-white md:-right-5" style={{ "--r": "8deg" } as React.CSSProperties}>
              🍸 Open bar
            </span>
            <span className="sd-sticker absolute -left-3 top-[38%] z-10 bg-[color:var(--sd-aqua)] text-[color:var(--sd-night)] md:-left-6" style={{ "--r": "-6deg", animationDelay: "-1.5s" } as React.CSSProperties}>
              🎧 Live DJ
            </span>
            <span className="sd-sticker absolute -right-2 bottom-[18%] z-10 bg-white text-[color:var(--sd-night)] md:-right-6" style={{ "--r": "-4deg", animationDelay: "-3s" } as React.CSSProperties}>
              ☀️ Sunset ~6 PM
            </span>
          </div>
        </div>
      </section>

      {/* ======================================================= CROSSED TAPES */}
      <div className="relative z-10 -mt-6 h-36 overflow-hidden md:h-40" aria-hidden="true">
        <div className="absolute inset-x-[-5%] top-8 -rotate-3 bg-[color:var(--sd-gold)] py-3 text-[color:var(--sd-night)] shadow-[0_0_40px_rgba(255,232,61,0.55)]">
          <Tape words={tapeWords} />
        </div>
        <div className="absolute inset-x-[-5%] top-16 rotate-2 bg-[color:var(--sd-rose)] py-3 text-white shadow-[0_0_40px_rgba(255,43,209,0.6)]">
          <Tape words={[...tapeWords].reverse()} reverse />
        </div>
      </div>

      {/* =============================================================== VIBE */}
      <section id="vibe" className="relative scroll-mt-20 py-20 md:py-28">
        <div className="container-x">
          <Reveal className="grid gap-6 md:grid-cols-[1.3fr_1fr] md:items-end">
            <h2 className="font-pop text-5xl font-extrabold uppercase leading-[0.9] tracking-[-0.04em] md:text-7xl">
              Not a boat ride.
              <span className="sd-flow block">It&rsquo;s the party.</span>
            </h2>
            <p className="max-w-md text-lg text-[color:var(--sd-cream)]/75">
              Golden light, cold drinks, a DJ who reads the room and a deck full of people who came to
              have the best evening of their week. Dress up. Bring the squad.
            </p>
          </Reveal>

          <div className="mt-14 grid grid-flow-dense auto-rows-[160px] grid-cols-2 gap-3 md:auto-rows-[200px] md:grid-cols-4 md:gap-4">
            <Bento p={party.bowGirls} className="col-span-2 row-span-2" tag="Girls' night out" />
            <Bento p={party.djBoat} className="row-span-2" tag="DJ on deck" />
            <div className="sd-tilt flex flex-col justify-between rounded-[1.75rem] bg-[color:var(--sd-gold)] p-5 text-[color:var(--sd-night)] md:p-6">
              <p className="font-pop text-sm font-bold uppercase tracking-wider">The numbers</p>
              <p className="font-pop text-5xl font-extrabold leading-none md:text-6xl">26</p>
              <p className="text-sm font-medium">guests · 3 hours · 1 sunset · 0 regrets</p>
            </div>
            <Bento p={desi.girls} tag="Bottoms up" />
            <Bento p={party.dancing} className="row-span-2" tag="Deck = dance floor" />
            <Bento p={party.spritz} className="col-span-2" tag="Spritz o'clock" />
            <div className="sd-tilt flex flex-col justify-between rounded-[1.75rem] bg-[color:var(--sd-rose)] p-5 text-white md:p-6">
              <p className="text-3xl">“</p>
              <p className="font-pop text-xl font-bold leading-tight md:text-2xl">Best sunset I&rsquo;ve seen in this city. Ever.</p>
              <p className="text-xs uppercase tracking-[0.2em] text-white/70">— every single guest</p>
            </div>
            <Bento p={desi.crowd2} tag="Hands up, Bombay" />
            <Bento p={bach.silhouettes} className="col-span-2" tag="Golden hour crew" />
          </div>
        </div>
      </section>

      {/* ======================================================= SKYLINE BAND */}
      <section className="relative h-[70vh] min-h-[28rem] overflow-hidden">
        <div className="sd-skyline absolute inset-0">
          <Image src={mumbai.nightWater.src} alt={mumbai.nightWater.alt} fill sizes="100vw" className="object-cover" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0616] via-transparent to-[#0a0616]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0616]/75 via-[#0a0616]/10 to-transparent" />
        <div className="absolute inset-0 mix-blend-overlay" style={{ background: "linear-gradient(120deg, var(--sd-violet), var(--sd-rose) 60%, var(--sd-aqua))", opacity: 0.45 }} />
        <div className="container-x relative flex h-full flex-col justify-center">
          <Reveal>
            <p className="sd-sticker !animate-none -rotate-2 bg-[color:var(--sd-aqua)] text-[color:var(--sd-night)]">📍 Your view tonight</p>
            <h2 className="font-pop mt-6 max-w-4xl text-[clamp(3rem,9vw,8rem)] font-extrabold uppercase leading-[0.85] tracking-[-0.045em] text-white">
              Aamchi Mumbai,
              <span className="sd-flow block">from the water</span>
            </h2>
            <p className="mt-6 max-w-md text-lg text-white/85">
              The Taj, the Gateway, the towers of Colaba catching the last light. The best view of the city
              has always been from out here.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ============================================================== CREWS */}
      <section className="relative overflow-hidden py-24 md:py-28">
        <div aria-hidden="true" className="sd-blob left-[-10%] top-[10%] h-[30rem] w-[30rem]" style={{ background: "var(--sd-rose)", opacity: 0.3 }} />
        <div className="container-x relative">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h2 className="font-pop text-5xl font-extrabold uppercase leading-[0.9] tracking-[-0.04em] md:text-7xl">
              Made for
              <span className="sd-flow block">your crew</span>
            </h2>
            <p className="max-w-sm text-[color:var(--sd-cream)]/70">
              Bride squads, first dates, birthday gangs and out-of-towners. Everyone gets the same sunset;
              you just bring a different reason.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {crews.map((c, i) => (
              <Reveal key={c.name} delay={i * 90}>
                <a
                  href="#book"
                  className="sd-sheen group relative flex h-[30rem] flex-col justify-end overflow-hidden rounded-[2rem] p-6 transition-all duration-500 hover:-translate-y-2"
                  style={{ boxShadow: `0 0 0 2px ${c.color}, 0 30px 70px -30px ${c.color}` }}
                >
                  <Image src={c.photo.src} alt={c.photo.alt} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-110" />
                  <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#0a0616] via-[#0a0616]/40 to-transparent" />
                  <span className="sd-sticker absolute left-4 top-4 !text-xs" style={{ background: c.color, color: "var(--sd-night)", "--r": "-5deg", animationDelay: `${-i}s` } as React.CSSProperties}>
                    {c.sticker}
                  </span>
                  <span className="absolute right-4 top-16 h-24 w-20 rotate-6 overflow-hidden rounded-xl border-[3px] border-white shadow-2xl transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110">
                    <Image src={c.inset.src} alt={c.inset.alt} fill sizes="96px" className="object-cover" />
                  </span>
                  <h3 className="font-pop relative text-[2.1rem] font-extrabold uppercase leading-[0.9] tracking-[-0.035em] text-white lg:text-[1.85rem] xl:text-[2.1rem]">{c.name}</h3>
                  <p className="relative mt-3 text-sm leading-relaxed text-white/85">{c.line}</p>
                  <span className="font-pop relative mt-5 inline-flex w-fit items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold uppercase text-[color:var(--sd-night)] transition-all group-hover:gap-3" style={{ background: c.color }}>
                    {c.cta} <ArrowIcon className="h-3.5 w-3.5" />
                  </span>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ EVENING */}
      <section id="evening" className="relative overflow-hidden py-24 md:py-28" style={{ background: "linear-gradient(180deg, var(--sd-night), var(--sd-plum) 55%, var(--sd-night))" }}>
        <div className="container-x">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="sd-eyebrow !text-[color:var(--sd-aqua)]">How the night goes</p>
            <h2 className="font-pop mt-4 text-5xl font-extrabold uppercase tracking-[-0.04em] md:text-7xl">
              Chase the <span className="sd-flow">sun</span>
            </h2>
            <p className="mt-5 text-lg text-[color:var(--sd-cream)]/70">
              We run to the sky, not the clock: boarding moves with the sunset. Here&rsquo;s a December evening.
            </p>
          </Reveal>

          <Reveal className="relative mt-20 hidden md:block">
            <div className="relative h-56">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
                <defs>
                  <linearGradient id="sd-path" x1="0" x2="1" y1="0" y2="0">
                    <stop offset="0%" stopColor="#ffd23f" />
                    <stop offset="50%" stopColor="#ff3d8b" />
                    <stop offset="100%" stopColor="#6a2cf0" />
                  </linearGradient>
                </defs>
                <path d={smoothPath(arc)} fill="none" stroke="url(#sd-path)" strokeWidth="3" strokeDasharray="1 7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                <line x1="0" x2="100" y1="62" y2="62" stroke="rgba(255,246,234,0.25)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
              </svg>
              <span className="absolute right-0 top-[62%] -translate-y-full pb-1 text-[10px] uppercase tracking-[0.3em] text-[color:var(--sd-cream)]/40">Horizon</span>
              {arc.map((p, i) => (
                <span key={i} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
                  {i === 2 ? (
                    <span className="sd-sun sd-pulse block h-16 w-16" />
                  ) : (
                    <span className="block h-4 w-4 rounded-full ring-4 ring-white/10" style={{ background: ["#ffd23f", "#ffb020", "", "#ff3d8b", "#6a2cf0"][i] }} />
                  )}
                </span>
              ))}
            </div>
            <ol className="mt-10 grid grid-cols-5 gap-6">
              {runningOrder.map((r, i) => (
                <li key={r.time} className="text-center">
                  <p className={`font-pop text-3xl font-extrabold ${i === 2 ? "sd-flow" : "text-white"}`}>{r.time}</p>
                  <p className="mt-1 text-sm font-semibold uppercase tracking-[0.16em] text-[color:var(--sd-gold)]">{r.title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-[color:var(--sd-cream)]/65">{r.text}</p>
                </li>
              ))}
            </ol>
          </Reveal>

          <ol className="relative mt-14 space-y-9 border-l-2 border-white/10 pl-8 md:hidden">
            {runningOrder.map((r, i) => (
              <li key={r.time} className="relative">
                <span
                  className={`absolute top-1 rounded-full ${i === 2 ? "sd-sun h-7 w-7" : "h-3.5 w-3.5"}`}
                  style={{ left: i === 2 ? "-2.95rem" : "-2.45rem", background: i === 2 ? undefined : ["#ffd23f", "#ffb020", "", "#ff3d8b", "#6a2cf0"][i] }}
                />
                <p className="font-pop text-2xl font-extrabold text-white">{r.time}</p>
                <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.16em] text-[color:var(--sd-gold)]">{r.title}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-[color:var(--sd-cream)]/65">{r.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ============================================================= THEMES */}
      <section className="py-24 md:py-28">
        <div className="container-x">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h2 className="font-pop text-5xl font-extrabold uppercase leading-[0.9] tracking-[-0.04em] md:text-7xl">
              Pick your
              <span className="sd-flow block">soundtrack</span>
            </h2>
            <p className="max-w-sm text-[color:var(--sd-cream)]/70">
              Same sunset, five different parties. Saturdays and Sundays each rotate between two sounds;
              special nights get their own.
            </p>
          </Reveal>

          <div className="no-scrollbar -mx-5 mt-12 flex snap-x gap-4 overflow-x-auto px-5 pb-6 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
            {themeOrder.map((id, i) => {
              const t = themes[id];
              return (
                <Reveal key={id} delay={i * 80} className="w-[78vw] max-w-[300px] shrink-0 snap-start lg:w-auto lg:max-w-none">
                  <article
                    className={`sd-sheen group relative flex h-[27rem] flex-col justify-end overflow-hidden rounded-[1.75rem] p-6 transition-all duration-500 hover:-translate-y-3 hover:rotate-[-1deg] lg:h-[30rem] ${i % 2 ? "lg:mt-10" : ""}`}
                    style={{ background: t.from, boxShadow: `0 30px 60px -30px ${t.to}` }}
                  >
                    <Image src={themePhoto[id].src} alt={themePhoto[id].alt} fill sizes="(min-width: 1024px) 20vw, 78vw" className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-110" />
                    <span aria-hidden="true" className="absolute inset-0 opacity-50 mix-blend-color transition-opacity duration-700 group-hover:opacity-20" style={{ background: `linear-gradient(170deg, ${t.from}, ${t.to})` }} />
                    <span aria-hidden="true" className="absolute inset-0" style={{ background: `linear-gradient(to top, ${t.from} 5%, ${t.from}99 35%, transparent 70%)` }} />
                    <span className="font-pop absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[color:var(--sd-night)]">{themeDays[id]}</span>
                    <span aria-hidden="true" className="font-pop absolute right-5 top-4 text-4xl font-extrabold text-white/30">0{i + 1}</span>
                    <h3 className="font-pop relative text-3xl font-extrabold uppercase leading-[0.95] tracking-[-0.02em] text-white">{t.name}</h3>
                    <p className="relative mt-2 text-xs font-bold uppercase tracking-[0.14em] text-white">{t.genre}</p>
                    <p className="relative mt-3 text-sm leading-relaxed text-white/85">{t.mood}</p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================== INCLUDED */}
      <section className="relative overflow-hidden py-20 md:py-24">
        <div aria-hidden="true" className="sd-blob right-[-10%] top-[20%] h-[26rem] w-[26rem]" style={{ background: "var(--sd-violet)", opacity: 0.35 }} />
        <div className="container-x relative">
          <Reveal className="text-center">
            <p className="sd-eyebrow !text-[color:var(--sd-aqua)]">Every ticket includes</p>
            <h2 className="font-pop mt-4 text-5xl font-extrabold uppercase tracking-[-0.04em] md:text-7xl">
              All in. <span className="sd-flow">No add-ons.</span>
            </h2>
          </Reveal>
          <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {included.map((item, i) => (
              <Reveal as="li" key={item.title} delay={(i % 3) * 90}>
                <div className="group h-full overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.04] transition-all duration-500 hover:-translate-y-1.5 hover:border-[color:var(--sd-rose)]/60">
                  <div className="sd-sheen relative h-48 overflow-hidden">
                    <Image src={includedPhoto[i].src} alt={includedPhoto[i].alt} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0f0a1f] via-[#0f0a1f]/10 to-transparent" />
                    <span className="font-pop absolute left-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-[color:var(--sd-gold)] text-sm font-extrabold text-[color:var(--sd-night)]">
                      0{i + 1}
                    </span>
                  </div>
                  <div className="px-7 pb-8 pt-2">
                    <h3 className="font-pop text-2xl font-extrabold uppercase tracking-[-0.02em] text-white">{item.title}</h3>
                    <p className="mt-2 leading-relaxed text-[color:var(--sd-cream)]/65">{item.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ====================================================== POLAROID WALL */}
      <section className="sd-strip-wrap relative overflow-hidden py-16 md:py-20" aria-label="Party moments">
        <Reveal className="container-x mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h2 className="font-pop text-5xl font-extrabold uppercase leading-[0.9] tracking-[-0.04em] md:text-7xl">
            <span className="sd-flow">#Sundown</span>Society
          </h2>
          <p className="max-w-xs text-sm text-[color:var(--sd-cream)]/60">Tag us. Your photo could be next on this wall. Hover to pause.</p>
        </Reveal>
        <div className="sd-strip flex w-max gap-8 px-4 py-6">
          {[...wall, ...wall].map((p, i) => (
            <figure key={i} className="sd-polaroid relative w-52 shrink-0 md:w-64" style={{ transform: `rotate(${[-4, 3, -2, 5, -5, 2][i % 6]}deg)` }}>
              <div className="relative aspect-[4/5] overflow-hidden rounded-sm">
                <Image src={p.src} alt={i < wall.length ? p.alt : ""} fill sizes="260px" className="object-cover" />
              </div>
              <figcaption className="font-pop absolute bottom-2.5 left-0 right-0 text-center text-sm font-bold text-[color:var(--sd-night)]">
                {["the girls 💖", "drop the beat 🎧", "bride to be ✨", "birthday girl 🎈", "the whole gang 🕺", "date night 💞", "spritz szn 🍹", "can't stop laughing 😂", "bottoms up 🍾", "aamchi Mumbai 🌆"][i % wall.length]}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ===================================================== SPECIAL NIGHTS */}
      <section className="relative overflow-hidden py-20 md:py-24">
        <div aria-hidden="true" className="sd-blob left-[-10%] top-0 h-[30rem] w-[30rem]" style={{ background: "var(--sd-rose)", opacity: 0.3 }} />
        <div className="container-x relative">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h2 className="font-pop text-5xl font-extrabold uppercase leading-[0.9] tracking-[-0.04em] md:text-7xl">
              Big nights
              <span className="sd-flow block">on the water</span>
            </h2>
            <p className="max-w-sm text-[color:var(--sd-cream)]/70">
              On top of every weekend, we sail on the dates that deserve a sunset. These sell out first.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(specialDays).map(([iso, sp], i) => {
              const date = new Date(`${iso}T00:00:00`);
              const photo = specialPhoto[iso];
              const t = themes[sp.theme];
              const parts = specialFmt.formatToParts(date);
              return (
                <Reveal key={iso} delay={(i % 3) * 80}>
                  <a
                    href={`#book-${iso}`}
                    className="sd-sheen group relative flex h-full min-h-[13rem] overflow-hidden rounded-[1.75rem] p-6 transition-all duration-500 hover:-translate-y-1.5 hover:rotate-[-0.6deg]"
                    style={{ background: `linear-gradient(135deg, ${t.from}, ${t.to})` }}
                  >
                    {photo && (
                      <>
                        <Image src={photo.src} alt="" fill sizes="(min-width: 1024px) 33vw, 50vw" className="object-cover opacity-45 mix-blend-luminosity transition-all duration-[1.4s] group-hover:scale-110 group-hover:opacity-70 group-hover:mix-blend-normal" />
                        <span className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-transparent" />
                      </>
                    )}
                    <div className="relative flex w-full gap-5">
                      <div className="w-16 shrink-0">
                        <p className="font-pop text-6xl font-extrabold leading-none text-white">{date.getDate()}</p>
                        <p className="font-pop mt-1 text-sm font-extrabold uppercase text-[color:var(--sd-gold)]">{parts.find((p) => p.type === "month")?.value}</p>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">
                          {parts.find((p) => p.type === "weekday")?.value} · {t.name}
                        </p>
                        <h3 className="font-pop mt-1.5 text-2xl font-extrabold uppercase leading-[0.95] tracking-[-0.02em] text-white">{sp.name}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-white/80">{sp.note}</p>
                        <p className="font-pop mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-extrabold uppercase text-[color:var(--sd-night)] transition-all group-hover:gap-3">
                          Book it <ArrowIcon className="h-3.5 w-3.5" />
                        </p>
                      </div>
                    </div>
                  </a>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================ BOOKING */}
      <section id="book" className="relative scroll-mt-20 overflow-hidden py-24 md:py-32">
        <div aria-hidden="true" className="sd-blob left-[20%] top-[-10%] h-[30rem] w-[40rem]" style={{ background: "var(--sd-coral)", opacity: 0.3 }} />
        <div className="container-x relative">
          <Reveal className="mb-14 max-w-3xl">
            <p className="sd-eyebrow !text-[color:var(--sd-aqua)]">Reserve</p>
            <h2 className="font-pop mt-4 text-5xl font-extrabold uppercase leading-[0.9] tracking-[-0.04em] md:text-7xl">
              Lock in your
              <span className="sd-flow block">sunset</span>
            </h2>
            <p className="mt-5 text-lg text-[color:var(--sd-cream)]/70">
              Pick a night, pick your seats, send it to us on WhatsApp. We confirm in minutes and send a
              secure payment link. Prices are before 18% GST.
            </p>
          </Reveal>
          <SundownBooking />
        </div>
      </section>

      {/* ============================================================ THE YACHT */}
      <section className="py-20 md:py-24">
        <div className="container-x">
          <Reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <h2 className="font-pop text-5xl font-extrabold uppercase leading-[0.9] tracking-[-0.04em] md:text-7xl">
              Your deck
              <span className="sd-flow block">for the night</span>
            </h2>
            <p className="max-w-sm text-[color:var(--sd-cream)]/70">
              A British-built Princess 61: open flybridge, teak aft deck, foredeck sun pads and an
              air-conditioned saloon bar.
            </p>
          </Reveal>
          <div className="mt-12 grid auto-rows-[200px] grid-cols-2 gap-3 md:auto-rows-[240px] md:grid-cols-4 md:gap-4">
            <Bento p={own.gateway} className="col-span-2 row-span-2" tag="Anchored off the Gateway" />
            <Bento p={own.aft} tag="The aft deck" />
            <Bento p={own.fore} tag="The foredeck" />
            <Bento p={own.saloon} tag="The saloon bar" />
            <Bento p={own.profile} tag="61 feet of Princess" />
          </div>
        </div>
      </section>

      {/* ============================================================= BUYOUT */}
      <section className="py-12 md:py-16">
        <div className="container-x">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem]">
              <Image src={party.squad2.src} alt="" fill sizes="100vw" className="object-cover" />
              <div className="absolute inset-0" style={{ background: "linear-gradient(100deg, rgba(15,10,31,0.95) 0%, rgba(106,44,240,0.8) 50%, rgba(255,61,139,0.55) 100%)" }} />
              <div className="relative grid gap-10 p-8 md:grid-cols-[1.3fr_1fr] md:items-center md:p-14">
                <div>
                  <p className="font-pop inline-block -rotate-2 rounded-full bg-[color:var(--sd-gold)] px-4 py-1.5 text-xs font-extrabold uppercase text-[color:var(--sd-night)]">Private sundown</p>
                  <h2 className="font-pop mt-5 text-4xl font-extrabold uppercase leading-[0.95] tracking-[-0.03em] md:text-6xl">
                    Want the whole yacht?
                  </h2>
                  <p className="mt-4 max-w-lg text-white/85">
                    Birthdays, bachelorettes, proposals, team nights. Same bar, same DJ, same sunset, with
                    your guest list. Weeknights are easiest to grab.
                  </p>
                  <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/90">
                    <li className="flex items-center gap-2"><UsersIcon className="h-4 w-4 text-[color:var(--sd-gold)]" /> Up to {SUNDOWN.capacity} guests</li>
                    <li className="flex items-center gap-2"><AnchorIcon className="h-4 w-4 text-[color:var(--sd-gold)]" /> Your playlist, your theme</li>
                  </ul>
                </div>
                <div className="rounded-3xl border border-white/20 bg-black/30 p-7 backdrop-blur-md">
                  <p className="text-xs uppercase tracking-[0.2em] text-white/60">Full buyout</p>
                  <p className="font-pop mt-2 text-5xl font-extrabold text-white">{inr(SUNDOWN.buyout)}</p>
                  <p className="mt-1 text-sm text-white/60">+ GST · bar, DJ &amp; canapés included</p>
                  <a
                    href={whatsappLink("Hi Saildeck! I'd like to book a private Sundown Society buyout of the Princess 61. Could you share available dates?")}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cta="sundown-buyout"
                    className="sd-btn mt-6 w-full justify-center"
                  >
                    <WhatsAppIcon className="h-4 w-4" /> Ask for a date
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ================================================================ FAQ */}
      <section className="py-20 md:py-28">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <Reveal>
            <h2 className="font-pop text-5xl font-extrabold uppercase leading-[0.9] tracking-[-0.04em] md:text-6xl">
              Before you
              <span className="sd-flow block">board</span>
            </h2>
            <p className="mt-5 text-[color:var(--sd-cream)]/70">Anything else? Message us. A real person on the crew answers.</p>
            <a href={whatsappLink("Hi Saildeck! I have a question about the Sundown Society.")} target="_blank" rel="noopener noreferrer" className="sd-btn-ghost mt-7">
              <WhatsAppIcon className="h-4 w-4" /> Ask the crew
            </a>
          </Reveal>
          <Reveal delay={100}>
            <div className="space-y-3">
              {sundownFaqs.map((f) => (
                <details key={f.q} className="sd-faq group rounded-2xl border border-white/10 bg-white/[0.04] px-6 py-5 transition-colors open:border-[color:var(--sd-rose)]/50 open:bg-white/[0.07]">
                  <summary className="font-pop flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-bold text-white">
                    {f.q}
                    <span className="sd-faq-icon grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[color:var(--sd-gold)] text-lg font-bold text-[color:var(--sd-night)] transition-transform duration-300">+</span>
                  </summary>
                  <p className="mt-3 max-w-2xl leading-relaxed text-[color:var(--sd-cream)]/70">{f.a}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============================================================ CLOSING */}
      <section className="relative overflow-hidden pb-24 pt-10 md:pb-32">
        <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2">
          <div className="sd-halo absolute left-1/2 top-1/2 h-[44rem] w-[44rem] -translate-x-1/2 -translate-y-1/2" />
          <div className="sd-sun h-72 w-72 md:h-96 md:w-96" />
        </div>
        <div className="relative -rotate-2 overflow-hidden py-4" aria-hidden="true">
          <div className="animate-marquee font-pop flex w-max gap-10 whitespace-nowrap text-[clamp(3.5rem,10vw,9rem)] font-extrabold uppercase leading-none tracking-[-0.04em]">
            {Array.from({ length: 4 }).map((_, i) => (
              <span key={i} className={i % 2 ? "text-white" : "sd-flow"}>
                See you at sunset ✦
              </span>
            ))}
          </div>
        </div>
        <div className="container-x relative mt-14 flex flex-col items-center gap-10 text-center">
          <Image src="/images/sundown/logo-stacked.svg" alt="Sundown Society" width={432} height={406} className="h-auto w-52 md:w-64" />
          <a href="#book" className="sd-btn !px-10 !py-5 !text-lg" data-cta="sundown-closing-book">
            Grab your seat <ArrowIcon className="h-5 w-5" />
          </a>
        </div>
      </section>
    </div>
  );
}

/* ---------------------------------------------------------------------- */

function Tape({ words, reverse }: { words: string[]; reverse?: boolean }) {
  return (
    <div className={`sd-tape flex w-max gap-8 whitespace-nowrap text-2xl md:text-3xl ${reverse ? "sd-strip-rev" : "animate-marquee"}`}>
      {[...words, ...words, ...words].map((w, i) => (
        <span key={i} className="flex items-center gap-8">
          {w}
          <span className="text-xl">✦</span>
        </span>
      ))}
    </div>
  );
}

function Bento({ p, className = "", tag }: { p: Photo; className?: string; tag?: string }) {
  return (
    <div className={`sd-tilt sd-sheen group relative overflow-hidden rounded-[1.75rem] ${className}`}>
      <Image src={p.src} alt={p.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-110" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
      {tag && (
        <span className="font-pop absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-extrabold uppercase text-[color:var(--sd-night)] backdrop-blur transition-transform duration-500 group-hover:-rotate-3 md:bottom-4 md:left-4 md:text-sm">
          {tag}
        </span>
      )}
    </div>
  );
}

/** Catmull-Rom through the points as cubic Béziers, so the sun's path is a curve through every dot. */
function smoothPath(pts: { x: number; y: number }[]) {
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

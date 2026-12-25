/**
 * Sundown Society — Saildeck's ticketed sundowner on the Princess 61.
 *
 * Everything the /sundown-society page shows lives here: tiers, themed nights,
 * the evening's running order and the season window. Change a price or a
 * theme here and the page and the WhatsApp booking message both follow.
 *
 * Prices are per unit, before GST. Peak dates add PEAK_UPLIFT on top.
 */

export const SUNDOWN = {
  boat: "Princess 61",
  capacity: 26,
  pier: "Gateway of India, Apollo Bunder",
  gst: 0.18,
  /** Last sailing of the season (inclusive), YYYY-MM-DD. */
  seasonEnd: "2027-03-31",
  /** Weekdays with a regular public sailing (0 = Sunday, 6 = Saturday). */
  sailDays: [0, 6],
  /** Christmas-to-New-Year week is peak on every sailing; special days are peak too. */
  peak: { from: "2026-12-24", to: "2027-01-01", uplift: 0.3 },
  buyout: 249999,
  /**
   * Turn on once the sailing dates below are the real, bookable schedule. It
   * publishes every date to Google as an Event, which must never be done with
   * test dates.
   */
  scheduleConfirmed: false,
} as const;

export type Tier = {
  id: string;
  name: string;
  price: number;
  /** How many seats one unit of this tier takes. */
  seats: number;
  unit: string;
  blurb: string;
  perks: string[];
  badge?: string;
};

export const tiers: Tier[] = [
  {
    id: "early",
    name: "Early Tide",
    price: 6499,
    seats: 1,
    unit: "per guest",
    blurb: "The first six seats of every sailing.",
    perks: ["Full evening, open bar & DJ", "Main & aft deck seating"],
    badge: "First 6 only",
  },
  {
    id: "deck",
    name: "Standard Deck",
    price: 7999,
    seats: 1,
    unit: "per guest",
    blurb: "The whole evening, start to last light.",
    perks: ["3 hours on the water", "Open bar & chef's canapés", "Live DJ set at anchor"],
  },
  {
    id: "flybridge",
    name: "Flybridge",
    price: 9999,
    seats: 1,
    unit: "per guest",
    blurb: "The best seat in Mumbai at 6 PM.",
    perks: ["Reserved flybridge seating", "Welcome glass of bubbly", "Priority boarding"],
    badge: "Best view",
  },
  {
    id: "couple",
    name: "Couple Pass",
    price: 14999,
    seats: 2,
    unit: "for two",
    blurb: "Two Standard Deck seats, side by side.",
    perks: ["Seated together", "Save ₹999 on two seats"],
  },
  {
    id: "squad",
    name: "Squad of 6",
    price: 42999,
    seats: 6,
    unit: "for six",
    blurb: "Your crew, one booking, one corner of the deck.",
    perks: ["Works out ~₹7,170 a head", "Grouped seating", "One bill"],
    badge: "Best value",
  },
];

export type Theme = {
  id: string;
  name: string;
  genre: string;
  mood: string;
  /** Two-stop gradient used for the theme's card and date chips. */
  from: string;
  to: string;
};

export const themes: Record<string, Theme> = {
  deepTide: {
    id: "deepTide",
    name: "Deep Tide",
    genre: "Deep house · Melodic techno",
    mood: "Long blends, low sun and a bassline that matches the swell.",
    from: "#7a2dff",
    to: "#ff2bd1",
  },
  retroBombay: {
    id: "retroBombay",
    name: "Retro Bombay",
    genre: "Bollywood classics · Disco",
    mood: "Kishore to Bappi Lahiri. The whole boat sings along by sunset.",
    from: "#ff2bd1",
    to: "#ffa62b",
  },
  afroSunset: {
    id: "afroSunset",
    name: "Afro Sunset",
    genre: "Afro house · Amapiano",
    mood: "Log drums, warm percussion and nobody sitting down.",
    from: "#ff6b2b",
    to: "#ffe83d",
  },
  sufiAtSea: {
    id: "sufiAtSea",
    name: "Sufi at Sea",
    genre: "Acoustic · Sufi · Unplugged",
    mood: "Slower, softer, made for two. The harbour does the rest.",
    from: "#3b2bff",
    to: "#ff5ec9",
  },
  socials: {
    id: "socials",
    name: "Sundown Socials",
    genre: "Nu-disco · Open-format",
    mood: "Come solo, leave with a crew. Mumbai's best mixer, on water.",
    from: "#00c2d1",
    to: "#b8ff3d",
  },
};

/**
 * Regular weekend line-up. Saturdays and Sundays each alternate between two
 * themes week by week, so a regular never gets the same night twice running.
 */
export const weekendThemes: Record<number, [string, string]> = {
  6: ["deepTide", "afroSunset"], // Saturdays
  0: ["retroBombay", "socials"], // Sundays
};

export type Special = {
  name: string;
  /** One line for the booking panel. */
  note: string;
  /** Theme that plays on the night. */
  theme: string;
};

/**
 * Special sailings. These run whatever the weekday, are always priced as peak,
 * and get their own name on the date chip. Add or remove dates here.
 */
export const specialDays: Record<string, Special> = {
  "2026-12-24": { name: "Christmas Eve", note: "Mulled-wine welcome and a carols-to-house set.", theme: "retroBombay" },
  "2026-12-25": { name: "Christmas Day", note: "Christmas sundowner with a festive canapé menu.", theme: "deepTide" },
  "2026-12-31": { name: "Last Sunset of 2026", note: "Toast the year's final sunset, back ashore by 7:45 for your NYE plans.", theme: "deepTide" },
  "2027-01-01": { name: "First Sunset of 2027", note: "A slow, bubbly-led first sunset of the year.", theme: "sufiAtSea" },
  "2027-01-26": { name: "Republic Day", note: "Holiday sundowner, Retro Bombay soundtrack.", theme: "retroBombay" },
  "2027-02-13": { name: "Galentine's Day", note: "Bring the girls. Pink fizz on arrival.", theme: "socials" },
  "2027-02-14": { name: "Valentine's Day", note: "Couples-only sailing, roses and bubbly for two.", theme: "sufiAtSea" },
  "2027-03-07": { name: "Women's Day Weekend", note: "An all-women DJ line-up for the weekend.", theme: "afroSunset" },
  "2027-03-08": { name: "International Women's Day", note: "Celebrating her, with an all-women DJ line-up.", theme: "socials" },
};

/** Times are relative because boarding moves with the sunset through the season. */
export const runningOrder = [
  { time: "90 min before", title: "Boarding", text: "Welcome drink at the Gateway of India." },
  { time: "60 min before", title: "Cast off", text: "Out past the Taj and the anchored fleet into open harbour." },
  { time: "Sunset", title: "Drop anchor", text: "Engines off while the sky does its thing." },
  { time: "After dark", title: "The DJ set", text: "The music lifts as the skyline lights come on." },
  { time: "3 hours in", title: "Back ashore", text: "A slow cruise home under the lit-up Gateway." },
];

export const included = [
  { title: "Open bar", text: "Signature cocktails, beer, wine and premium spirits, poured for three hours." },
  { title: "Live DJ", text: "A full set on a proper rig. Themed nights, never a playlist on shuffle." },
  { title: "Chef's canapés", text: "Passed bites from the galley, from sunset to the last song." },
  { title: "Sunset at anchor", text: "Engines off in the harbour for the moment the sun goes down." },
  { title: "Just 26 guests", text: "A 61-foot Princess, three decks, never crowded." },
  { title: "Licensed crew", text: "Captain and crew on board, life jackets for every guest." },
];

export const addOns = [
  { id: "reel", label: "Photographer + reel", price: 2999 },
  { id: "cake", label: "Cake & décor", price: 3500 },
  { id: "proposal", label: "Proposal setup", price: 15000 },
];

export const sundownFaqs = [
  {
    q: "How much does a sunset yacht party in Mumbai cost?",
    a: "Sundown Society tickets start at ₹6,499 per person plus 18% GST. A Standard Deck seat is ₹7,999, Flybridge is ₹9,999, a Couple Pass is ₹14,999 and a Squad of 6 is ₹42,999. Special nights and Christmas to New Year week cost 30% more. The open bar, canapés and DJ are included.",
  },
  {
    q: "Can I buy a single ticket, or do I have to book the whole yacht?",
    a: "You can buy a single ticket. Sundown Society is a shared party for up to 26 guests, so you pay per person and don't need a group. If you want the yacht to yourselves, book it privately instead.",
  },
  {
    q: "Where do we board?",
    a: "At the Gateway of India, Apollo Bunder, Colaba. We share the exact jetty and your crew contact on WhatsApp the morning of your sailing. Please arrive 15 minutes before the boarding time shown for your date, because we cast off on time to catch the sunset.",
  },
  {
    q: "What's included in the ticket?",
    a: "Three hours on the Princess 61, an open bar (cocktails, beer, wine and spirits), chef's canapés, a live DJ set and sunset at anchor. GST at 18% is added on checkout.",
  },
  {
    q: "Is there an age limit?",
    a: "Guests must be 21 or older. In line with Maharashtra excise rules, spirits are only served to guests aged 25 and over, so please carry a photo ID.",
  },
  {
    q: "What if the weather turns?",
    a: "If the captain or port authority calls off a sailing for sea conditions, you choose: move to any other date, or a full refund. Cancellations by guests more than 72 hours out can be moved to another date; within 72 hours the seat is non-refundable but transferable to a friend.",
  },
  {
    q: "Can we book the whole yacht for a private party?",
    a: "Yes. A private Sundown Society buyout gives you the boat, bar, DJ and canapés for up to 26 guests — popular for birthdays, team evenings and proposals. Weeknights are easiest to secure.",
  },
  {
    q: "What should I wear?",
    a: "Resort-smart. Flats or boat-friendly shoes (decks are teak), and a light layer for the ride home — December evenings on the water get breezy.",
  },
];

/* --------------------------------------------------------------------------
   Schedule helpers — run in the browser so the date list is always "from
   today", never frozen at build time.
   -------------------------------------------------------------------------- */

export type Sailing = {
  iso: string;
  date: Date;
  theme: Theme;
  peak: boolean;
  /** Set when this is one of the specialDays. */
  special?: Special;
  /** Approximate Mumbai sunset, e.g. "6:04 PM". */
  sunset: string;
  /** Boarding and return, pegged to the sunset so it always lands mid-cruise. */
  board: string;
  back: string;
};

const toIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/**
 * Mumbai sunset, interpolated from a few anchor dates across the season.
 * Accurate to a couple of minutes, which is all a "sunset ~6:04 PM" label
 * needs. Minutes are past midnight, IST.
 */
const SUNSET_ANCHORS: [string, number][] = [
  ["2026-11-15", 17 * 60 + 59],
  ["2026-12-01", 18 * 60 + 1],
  ["2026-12-15", 18 * 60 + 6],
  ["2027-01-01", 18 * 60 + 14],
  ["2027-01-15", 18 * 60 + 22],
  ["2027-02-01", 18 * 60 + 30],
  ["2027-02-15", 18 * 60 + 37],
  ["2027-03-01", 18 * 60 + 42],
  ["2027-03-15", 18 * 60 + 46],
  ["2027-03-31", 18 * 60 + 50],
];

const fmtTime = (mins: number) => {
  const m = Math.round(mins);
  const h = Math.floor(m / 60) - 12;
  return `${h}:${String(m % 60).padStart(2, "0")} PM`;
};

export function sunsetFor(d: Date): string {
  return fmtTime(sunsetMinutes(d));
}

function sunsetMinutes(d: Date): number {
  const t = d.getTime();
  let mins = SUNSET_ANCHORS[SUNSET_ANCHORS.length - 1][1];
  for (let i = 0; i < SUNSET_ANCHORS.length - 1; i++) {
    const a = new Date(SUNSET_ANCHORS[i][0]).getTime();
    const b = new Date(SUNSET_ANCHORS[i + 1][0]).getTime();
    if (t <= a) {
      mins = SUNSET_ANCHORS[i][1];
      break;
    }
    if (t <= b) {
      const f = (t - a) / (b - a);
      mins = SUNSET_ANCHORS[i][1] + f * (SUNSET_ANCHORS[i + 1][1] - SUNSET_ANCHORS[i][1]);
      break;
    }
  }
  return mins;
}

export function upcomingSailings(now = new Date()): Sailing[] {
  const out: Sailing[] = [];
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  // After 3 PM, today's boat has effectively sold its last seat — start tomorrow.
  if (now.getHours() >= 15) start.setDate(start.getDate() + 1);

  const end = new Date(`${SUNDOWN.seasonEnd}T00:00:00`);
  for (const d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const iso = toIso(d);
    const special = specialDays[iso];
    const weekend = weekendThemes[d.getDay()];
    if (!special && !(SUNDOWN.sailDays as readonly number[]).includes(d.getDay())) continue;

    // Week number since the epoch, so the Sat/Sun alternation is stable.
    const week = Math.floor(d.getTime() / (7 * 86400000));
    const themeId = special?.theme ?? weekend[week % 2];

    const sunset = sunsetMinutes(d);
    const board = Math.round((sunset - 90) / 15) * 15; // 90 min before, to the quarter hour
    out.push({
      iso,
      date: new Date(d),
      theme: themes[themeId],
      special,
      peak: !!special || (iso >= SUNDOWN.peak.from && iso <= SUNDOWN.peak.to),
      sunset: fmtTime(sunset),
      board: fmtTime(board),
      back: fmtTime(board + 180),
    });
  }
  return out;
}

/** Peak price, rounded to end in 99 the way the base prices do. */
export function priceOn(base: number, peak: boolean) {
  if (!peak) return base;
  return Math.round((base * (1 + SUNDOWN.peak.uplift)) / 100) * 100 - 1;
}

/**
 * The actual speedboats available for charter, as opposed to `speedboats.ts`
 * (the 3 standard routes — Elephanta, Alibaug/Mandwa, Navi Mumbai — sold as
 * their own landing pages). This list renders on /speedboats right below
 * those 3 route cards, one row per boat with its capacity and per-route
 * pricing.
 *
 * All 5 boats now have real photos (lightly colour/contrast-enhanced, same
 * scene as supplied — no content added or removed), saved under
 * public/images/speedboats/<boat>/ with keyword-rich filenames and alt text
 * for image-search SEO. Route prices are the figures the operator gave
 * directly; return-trip and harbour-cruising prices were not provided, so
 * both show "On request" and point to WhatsApp rather than a guessed number.
 */

export type SpeedboatFleetEntry = {
  slug: string;
  name: string;
  capacity: number;
  /**
   * Whole-boat price per route, in INR. Most boats only have a one-way
   * figure from the operator; some routes (so far just Baug Life's) have
   * both — render whichever of the two is present for each route.
   */
  routePrices: { route: string; priceOneWay?: number; priceReturn?: number }[];
  /**
   * One or more photos, shown as a scrollable gallery on the listing (same
   * `CardGallery` the fleet grid uses) so a visitor can tell the boats apart
   * at a glance rather than judging them off a single frame. Most boats only
   * have the one photo supplied so far — add more to `gallery` as they come
   * in rather than wiring up a second field.
   */
  gallery: { src: string; alt: string }[];
};

export const speedboatFleet: SpeedboatFleetEntry[] = [
  {
    slug: "baug-life-mahindra-33",
    name: "Baug Life (Mahindra 33)",
    capacity: 12,
    routePrices: [
      { route: "Mumbai to Mandwa", priceOneWay: 10000, priceReturn: 14000 },
      { route: "Mumbai to Navi Mumbai", priceReturn: 25000 },
      { route: "Mumbai to Elephanta", priceReturn: 24000 },
    ],
    gallery: [
      {
        src: "/images/speedboats/baug-life-mahindra-33/baug-life-mahindra-33-speedboat-mumbai-harbour-sunset.jpg",
        alt: "SB The Baug Life, a Mahindra 33 speedboat, cruising Mumbai harbour at sunset — private speedboat charter for Mandwa, Elephanta and Navi Mumbai transfers",
      },
    ],
  },
  {
    slug: "blue-whale-speedboat",
    name: "Blue Whale",
    capacity: 8,
    routePrices: [
      { route: "Mumbai to Mandwa", priceOneWay: 10000 },
      { route: "Mumbai to Navi Mumbai", priceOneWay: 22000 },
      { route: "Mumbai to Elephanta", priceOneWay: 18000 },
    ],
    gallery: [
      {
        src: "/images/speedboats/blue-whale-speedboat/blue-whale-8-seater-speedboat-mumbai-to-mandwa.jpg",
        alt: "Blue Whale, an 8-seater speedboat, moored in Mumbai harbour — private speedboat charter for Mandwa, Elephanta and Navi Mumbai transfers",
      },
    ],
  },
  {
    slug: "aqua-ferry",
    name: "Aqua Ferry",
    capacity: 12,
    routePrices: [
      { route: "Mumbai to Mandwa", priceOneWay: 13000 },
      { route: "Mumbai to Navi Mumbai", priceOneWay: 24000 },
      { route: "Mumbai to Elephanta", priceOneWay: 22000 },
    ],
    gallery: [
      {
        src: "/images/speedboats/aqua-ferry-speedboat/aqua-ferry-12-seater-speedboat-mumbai-to-mandwa.jpg",
        alt: "Aqua Ferry, a 12-seater cabin speedboat, moored in Mumbai harbour — private speedboat charter for Mandwa, Elephanta and Navi Mumbai transfers",
      },
    ],
  },
  {
    slug: "lilah",
    name: "Lilah",
    capacity: 12,
    routePrices: [
      { route: "Mumbai to Mandwa", priceOneWay: 14000 },
      { route: "Mumbai to Navi Mumbai", priceOneWay: 25000 },
      { route: "Mumbai to Elephanta", priceOneWay: 24000 },
    ],
    gallery: [
      {
        src: "/images/speedboats/lilah-speedboat/lilah-12-seater-speedboat-mumbai-charter.jpg",
        alt: "S.B. Lilah, a 12-seater speedboat, anchored in Mumbai harbour — private speedboat charter for Mandwa, Elephanta and Navi Mumbai transfers",
      },
    ],
  },
  {
    slug: "zamia",
    name: "Zamia",
    capacity: 8,
    routePrices: [
      { route: "Mumbai to Mandwa", priceOneWay: 9000 },
      { route: "Mumbai to Navi Mumbai", priceOneWay: 25000 },
      { route: "Mumbai to Elephanta", priceOneWay: 24000 },
    ],
    gallery: [
      {
        src: "/images/speedboats/zamia-speedboat/zamia-8-seater-speedboat-mumbai-charter.jpg",
        alt: "S.B. Zamia, an 8-seater speedboat, in Mumbai harbour — private speedboat charter for Mandwa, Elephanta and Navi Mumbai transfers",
      },
    ],
  },
];

import type { Yacht, PricingSlot, VideoRef } from "@/data/yachts";
import type { Product, ProductCategory } from "@/data/products";
import { productCategories } from "@/data/products";
import { destinations, type DestinationSlug } from "@/data/destinations";

/**
 * Converts catalog records to the plain-text fields of the admin edit forms
 * and back again. The text formats are kept simple enough to edit in a
 * textarea:
 *
 *   lists          one item per line
 *   paragraphs     separated by a blank line
 *   rows           columns separated by " | "
 *   FAQs           "Q: …" then "A: …", each pair separated by a blank line
 *
 * Anything with deeper structure (videos, a product's long-form sections,
 * pricing tiers and add-ons) is edited as JSON.
 *
 * `toYacht(fromYacht(y))` and `toProduct(fromProduct(p))` give back the same
 * record — the seed data round-trips exactly.
 */

export const YACHT_CATEGORIES: Yacht["category"][] = ["Motor Yacht", "Sailing Yacht", "Speedboat", "Catamaran"];
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export class FormError extends Error {}

/* ----------------------------- text helpers ----------------------------- */

const lines = (s: string) => s.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
const paragraphs = (s: string) =>
  s.split(/\r?\n\s*\r?\n/).map((p) => p.replace(/\s*\r?\n\s*/g, " ").trim()).filter(Boolean);
const cols = (line: string) => line.split("|").map((c) => c.trim());

/** Splits on the first pipe only, so the second column may contain pipes. */
const pair = (line: string, field: string): [string, string] => {
  const i = line.indexOf("|");
  if (i < 0) throw new FormError(`${field}: "${line}" needs a " | " between the two parts.`);
  return [line.slice(0, i).trim(), line.slice(i + 1).trim()];
};

function faqsFromText(s: string, field: string): { q: string; a: string }[] {
  const out: { q: string; a: string }[] = [];
  let cur: { q: string; a: string } | null = null;
  let into: "q" | "a" = "q";
  for (const raw of s.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (/^Q:/i.test(line)) {
      if (cur) out.push(cur);
      cur = { q: line.slice(2).trim(), a: "" };
      into = "q";
    } else if (/^A:/i.test(line)) {
      if (!cur) throw new FormError(`${field}: an "A:" line comes before any "Q:".`);
      cur.a = line.slice(2).trim();
      into = "a";
    } else {
      if (!cur) throw new FormError(`${field}: every entry must start with "Q:".`);
      cur[into] = `${cur[into]} ${line}`.trim();
    }
  }
  if (cur) out.push(cur);
  const bad = out.find((f) => !f.q || !f.a);
  if (bad) throw new FormError(`${field}: "${bad.q || "(blank question)"}" is missing its question or answer.`);
  return out;
}

const faqsToText = (faqs: { q: string; a: string }[]) => faqs.map((f) => `Q: ${f.q}\nA: ${f.a}`).join("\n\n");

function json<T>(s: string, field: string, fallback: T): T {
  if (!s.trim()) return fallback;
  try {
    return JSON.parse(s) as T;
  } catch {
    throw new FormError(`${field} is not valid JSON.`);
  }
}

function num(s: string, field: string, opts: { optional?: boolean; min?: number } = {}): number | undefined {
  const t = s.replace(/[,₹\s]/g, "");
  if (!t) {
    if (opts.optional) return undefined;
    throw new FormError(`${field} is required.`);
  }
  const n = Number(t);
  if (!Number.isFinite(n) || n < (opts.min ?? 0)) throw new FormError(`${field} must be a number.`);
  return n;
}

function required(s: string, field: string): string {
  const t = s.trim();
  if (!t) throw new FormError(`${field} is required.`);
  return t;
}

/** Drops keys whose value is undefined, an empty string or an empty array,
 *  so optional fields stay absent instead of rendering empty sections. */
function compact<T extends object>(o: T): T {
  return Object.fromEntries(
    Object.entries(o).filter(([, v]) => v !== undefined && v !== "" && !(Array.isArray(v) && v.length === 0))
  ) as T;
}

type Get = (key: string) => string;
export const formGetter = (fd: FormData): Get => (k) => String(fd.get(k) ?? "");

export function parseSlug(raw: string): string {
  const slug = raw.trim().toLowerCase();
  if (!SLUG_PATTERN.test(slug)) {
    throw new FormError("The web address may only use lowercase letters, numbers and single hyphens, e.g. azimut-38-mumbai.");
  }
  return slug;
}

/* -------------------------------- yachts -------------------------------- */

export type YachtForm = Record<
  | "slug" | "name" | "tagline" | "category" | "pricePerHour" | "wasPricePerHour"
  | "guests" | "lengthFt" | "cabins" | "crew" | "highlights" | "amenities" | "gallery"
  | "description" | "specs" | "pricingSlots" | "pricingExtras" | "pricingNote" | "faqs" | "videos",
  string
> & { destinations: DestinationSlug[]; featured: boolean; mostBooked: boolean; pinnedLast: boolean };

export function fromYacht(y: Yacht): YachtForm {
  return {
    slug: y.slug,
    name: y.name,
    tagline: y.tagline,
    category: y.category,
    pricePerHour: String(y.pricePerHour),
    wasPricePerHour: y.wasPricePerHour != null ? String(y.wasPricePerHour) : "",
    guests: String(y.guests),
    lengthFt: String(y.lengthFt),
    cabins: String(y.cabins),
    crew: String(y.crew),
    destinations: y.destinations,
    highlights: y.highlights.join("\n"),
    amenities: y.amenities.join("\n"),
    gallery: y.gallery.map((g) => `${g.src} | ${g.alt}`).join("\n"),
    description: (y.description ?? []).join("\n\n"),
    specs: (y.specs ?? []).map((s) => `${s.label} | ${s.value}`).join("\n"),
    pricingSlots: (y.pricingSlots ?? [])
      .map((s) => [s.start, s.end, s.sailing, s.anchorage, s.amount].join(" | "))
      .join("\n"),
    pricingExtras: (y.pricingExtras ?? []).join("\n"),
    pricingNote: y.pricingNote ?? "",
    faqs: faqsToText(y.faqs),
    videos: y.videos.length ? JSON.stringify(y.videos, null, 2) : "",
    featured: !!y.featured,
    mostBooked: !!y.mostBooked,
    pinnedLast: !!y.pinnedLast,
  };
}

export function toYacht(get: Get, has: (k: string) => boolean, getAll: (k: string) => string[]): Yacht {
  const category = get("category") as Yacht["category"];
  if (!YACHT_CATEGORIES.includes(category)) throw new FormError("Pick a category.");

  const dests = getAll("destinations") as DestinationSlug[];
  if (dests.some((d) => !destinations.some((x) => x.slug === d))) throw new FormError("Unknown destination.");
  if (dests.length === 0) throw new FormError("Tick at least one destination.");

  const gallery = lines(get("gallery")).map((l) => {
    const [src, alt] = pair(l, "Photos");
    return { src, alt };
  });
  if (gallery.length === 0) throw new FormError("Add at least one photo — the first one is the card thumbnail.");

  const pricingSlots: PricingSlot[] = lines(get("pricingSlots")).map((l) => {
    const c = cols(l);
    if (c.length !== 5) throw new FormError(`Slot pricing: "${l}" needs 5 parts — start | end | sailing | anchorage | amount.`);
    return { start: c[0], end: c[1], sailing: c[2], anchorage: c[3], amount: num(c[4], "Slot pricing amount")! };
  });

  const videos = json<VideoRef[]>(get("videos"), "Videos", []);
  if (!Array.isArray(videos) || videos.some((v) => !v || typeof v.title !== "string")) {
    throw new FormError("Videos must be a JSON list, each with a title.");
  }

  return {
    slug: parseSlug(get("slug")),
    name: required(get("name"), "Name"),
    tagline: required(get("tagline"), "Tagline"),
    pricePerHour: num(get("pricePerHour"), "Price per hour")!,
    guests: num(get("guests"), "Guests", { min: 1 })!,
    lengthFt: num(get("lengthFt"), "Length")!,
    cabins: num(get("cabins"), "Cabins")!,
    crew: num(get("crew"), "Crew")!,
    destinations: dests,
    category,
    highlights: lines(get("highlights")),
    amenities: lines(get("amenities")),
    gallery,
    videos,
    faqs: faqsFromText(get("faqs"), "FAQs"),
    ...compact<Partial<Yacht>>({
      wasPricePerHour: num(get("wasPricePerHour"), "Was-price", { optional: true }),
      description: paragraphs(get("description")),
      specs: lines(get("specs")).map((l) => {
        const [label, value] = pair(l, "Specifications");
        return { label, value };
      }),
      pricingSlots,
      pricingExtras: lines(get("pricingExtras")),
      pricingNote: get("pricingNote").trim(),
      featured: has("featured") || undefined,
      mostBooked: has("mostBooked") || undefined,
      pinnedLast: has("pinnedLast") || undefined,
    }),
  };
}

/* ------------------------------- products ------------------------------- */

type ProductAdvanced = Pick<Product, "sections" | "pricingTiers" | "addOns">;

export type ProductForm = Record<
  | "slug" | "name" | "category" | "teaser" | "intro" | "image" | "imageAlt" | "gallery"
  | "seoTitle" | "seoDescription" | "whatsappMessage" | "facts" | "goodToKnow" | "faqs" | "advanced",
  string
>;

export function fromProduct(p: Product): ProductForm {
  const advanced = compact<ProductAdvanced>({ sections: p.sections, pricingTiers: p.pricingTiers, addOns: p.addOns });
  return {
    slug: p.slug,
    name: p.name,
    category: p.category,
    teaser: p.teaser,
    intro: p.intro,
    image: p.image,
    imageAlt: p.imageAlt,
    gallery: p.gallery
      .map((g) => (g.width && g.height ? `${g.src} | ${g.width} | ${g.height} | ${g.alt}` : `${g.src} | ${g.alt}`))
      .join("\n"),
    seoTitle: p.seoTitle,
    seoDescription: p.seoDescription,
    whatsappMessage: p.whatsappMessage,
    facts: (p.facts ?? []).map((f) => `${f.label} | ${f.value}`).join("\n"),
    goodToKnow: (p.goodToKnow ?? []).join("\n"),
    faqs: faqsToText(p.faqs ?? []),
    advanced: Object.keys(advanced).length ? JSON.stringify(advanced, null, 2) : "",
  };
}

export function toProduct(get: Get): Product {
  const category = get("category") as ProductCategory;
  if (!productCategories.includes(category)) throw new FormError("Pick a category.");

  const gallery = lines(get("gallery")).map((l) => {
    // "src | alt" or "src | width | height | alt" (pixel size = shown uncropped).
    const c = cols(l);
    if (c.length >= 4 && /^\d+$/.test(c[1]) && /^\d+$/.test(c[2])) {
      return { src: c[0], width: Number(c[1]), height: Number(c[2]), alt: c.slice(3).join(" | ") };
    }
    const [src, alt] = pair(l, "Banner photos");
    return { src, alt };
  });
  if (gallery.length === 0) throw new FormError("Add at least one banner photo.");

  const advanced = json<ProductAdvanced>(get("advanced"), "Advanced sections", {});
  if (typeof advanced !== "object" || advanced === null || Array.isArray(advanced)) {
    throw new FormError("Advanced sections must be a JSON object.");
  }
  for (const k of Object.keys(advanced)) {
    if (!["sections", "pricingTiers", "addOns"].includes(k)) {
      throw new FormError(`Advanced sections: unknown key "${k}". Use sections, pricingTiers or addOns.`);
    }
    if (!Array.isArray(advanced[k as keyof ProductAdvanced])) throw new FormError(`Advanced sections: "${k}" must be a list.`);
  }

  return compact<Product>({
    slug: parseSlug(get("slug")),
    name: required(get("name"), "Name"),
    category,
    teaser: required(get("teaser"), "Teaser"),
    intro: required(get("intro"), "Intro"),
    image: required(get("image"), "Card image"),
    imageAlt: required(get("imageAlt"), "Card image description"),
    gallery,
    seoTitle: required(get("seoTitle"), "SEO title"),
    seoDescription: required(get("seoDescription"), "SEO description"),
    whatsappMessage: required(get("whatsappMessage"), "WhatsApp message"),
    facts: lines(get("facts")).map((l) => {
      const [label, value] = pair(l, "Facts");
      return { label, value };
    }),
    sections: advanced.sections,
    pricingTiers: advanced.pricingTiers,
    addOns: advanced.addOns,
    goodToKnow: lines(get("goodToKnow")),
    faqs: faqsFromText(get("faqs"), "FAQs"),
  });
}

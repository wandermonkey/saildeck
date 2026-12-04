import "server-only";
import { NextResponse } from "next/server";
import { basePrice, standardInclusions, type Yacht } from "@/data/yachts";
import type { Product } from "@/data/products";
import { site } from "@/lib/site";

/**
 * Shapes catalog records for the public JSON API (/api/v1/…) that the
 * mobile app reads. Same records the website renders, with two additions:
 * every image and video address is made absolute (the app has no "current
 * site" to resolve "/images/…" against), and each boat carries the price the
 * booking system will actually charge.
 */

const abs = (src: string | undefined) => (src && src.startsWith("/") ? new URL(src, site.url).toString() : src);

export function yachtForApi(y: Yacht) {
  return {
    ...y,
    url: `${site.url}/fleet/${y.slug}`,
    /** What one standard 2-hour slot costs through online booking. */
    bookingPrice: basePrice(y),
    inclusions: standardInclusions(y),
    gallery: y.gallery.map((g) => ({ ...g, src: abs(g.src)! })),
    videos: y.videos.map((v) => ({ ...v, src: abs(v.src), webm: abs(v.webm), poster: abs(v.poster) })),
  };
}

export function productForApi(p: Product) {
  return {
    ...p,
    url: `${site.url}/products/${p.slug}`,
    image: abs(p.image)!,
    gallery: p.gallery.map((g) => ({ ...g, src: abs(g.src)! })),
    sections: p.sections?.map((s) => (s.image ? { ...s, image: { ...s.image, src: abs(s.image.src)! } } : s)),
  };
}

/** Short shared cache: edits reach the app within a minute, and a burst of
 *  app launches is served from the CDN rather than the database. */
export function apiJson(data: unknown, init?: { status?: number }) {
  return NextResponse.json(data, {
    status: init?.status ?? 200,
    headers: { "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=300" },
  });
}

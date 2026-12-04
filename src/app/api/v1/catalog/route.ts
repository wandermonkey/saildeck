import { getProducts, getYachts } from "@/lib/catalog/store";
import { apiJson, productForApi, yachtForApi } from "@/lib/catalog/api";
import { navigation } from "@/data/navigation";
import { productCategories } from "@/data/products";
import { destinations } from "@/data/destinations";
import { ALL_SLOTS } from "@/lib/booking/slots";
import { ADDONS, ADDONS_DISCLAIMER } from "@/lib/booking/addons";
import { DEPOSIT_RATE, HOLD_MINUTES } from "@/lib/booking/store";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

/**
 * Everything the mobile app needs on launch, in one request: the fleet, the
 * experiences, the menu tree and the booking rules. Booking itself goes
 * through the same endpoints the website uses:
 *
 *   GET  /api/booking/availability?slug=…&date=YYYY-MM-DD
 *   POST /api/booking/hold     → Razorpay order for the deposit
 *   POST /api/booking/verify   → confirms after payment
 */
export async function GET() {
  const [yachts, products] = await Promise.all([getYachts(), getProducts()]);
  return apiJson({
    version: 1,
    baseUrl: site.url,
    yachts: yachts.map(yachtForApi),
    products: products.map(productForApi),
    productCategories,
    destinations: destinations.map((d) => ({ slug: d.slug, name: d.name, shortName: d.shortName })),
    navigation,
    booking: {
      slots: ALL_SLOTS,
      addons: ADDONS,
      addonsDisclaimer: ADDONS_DISCLAIMER,
      depositRate: DEPOSIT_RATE,
      holdMinutes: HOLD_MINUTES,
    },
  });
}

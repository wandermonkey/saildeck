import Link from "next/link";
import { notFound } from "next/navigation";
import { destinations } from "@/data/destinations";
import { getCatalogEntry, listCatalog } from "@/lib/catalog/store";
import { fromYacht, YACHT_CATEGORIES, type YachtForm } from "@/lib/catalog/forms";
import { saveYachtAction } from "../../actions";
import { CatalogForm } from "../../CatalogForm";
import { Area, Check, Num, Section, Select, Text, Visibility } from "../../fields";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit boat" };

const BLANK: YachtForm = {
  slug: "", name: "", tagline: "", category: "Motor Yacht", pricePerHour: "", wasPricePerHour: "",
  guests: "", lengthFt: "", cabins: "0", crew: "2", destinations: ["mumbai"], highlights: "", amenities: "",
  gallery: "", description: "", specs: "", pricingSlots: "", pricingExtras: "", pricingNote: "", faqs: "",
  videos: "", featured: false, mostBooked: false, pinnedLast: false,
};

export default async function EditYachtPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const { slug } = await params;
  const { created } = await searchParams;
  const isNew = slug === "new";

  let form = BLANK;
  let sortOrder = 0;
  let hidden = false;
  if (isNew) {
    const all = await listCatalog("yacht");
    sortOrder = Math.max(0, ...all.map((e) => e.sortOrder)) + 10;
    hidden = true; // new boats start hidden, so a half-filled listing never goes live by accident
  } else {
    const entry = await getCatalogEntry("yacht", slug);
    if (!entry) notFound();
    form = fromYacht(entry.data);
    sortOrder = entry.sortOrder;
    hidden = entry.hidden;
  }

  return (
    <div className="container-x py-8">
      <Link href="/admin/catalog" className="text-sm text-muted hover:text-crimson">
        ← All boats
      </Link>
      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="font-display text-2xl text-navy">{isNew ? "Add a boat" : form.name}</h1>
        {!isNew && !hidden && (
          <a href={`/fleet/${slug}`} target="_blank" rel="noreferrer" className="text-sm font-medium text-crimson hover:underline">
            View on website ↗
          </a>
        )}
      </div>
      {created && (
        <p className="mt-3 rounded-lg bg-teal-soft px-3 py-2 text-sm text-navy">
          Created. It is hidden until you untick <strong>Hidden</strong> below and save.
        </p>
      )}

      <div className="mt-6">
        <CatalogForm action={saveYachtAction} mode={isNew ? "create" : "edit"} basePath="/admin/catalog/yachts">
          <Visibility sortOrder={sortOrder} hidden={hidden} what="boat" />

          <Section title="Basics">
            <Text name="name" label="Name" defaultValue={form.name} required />
            <Text
              name="slug"
              label="Web address"
              defaultValue={form.slug}
              readOnly={!isNew}
              required
              placeholder="e.g. azimut-38-mumbai"
              hint={isNew ? "saildeck.com/fleet/… — lowercase and hyphens. It can't be changed later." : "Fixed — bookings and Google links point at it."}
            />
            <Text name="tagline" label="Tagline" defaultValue={form.tagline} wide required hint="One line under the name on the card and page." />
            <Select name="category" label="Category" defaultValue={form.category} options={YACHT_CATEGORIES} />
            <div>
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted">Based in</span>
              <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1">
                {destinations.map((d) => (
                  <Check key={d.slug} name="destinations" value={d.slug} label={d.name} defaultChecked={form.destinations.includes(d.slug)} />
                ))}
              </div>
            </div>
          </Section>

          <Section title="Size and price">
            <Num name="pricePerHour" label="Price per hour (₹)" defaultValue={form.pricePerHour} required hint="Used when the boat has no slot pricing below." />
            <Num name="wasPricePerHour" label="Was-price per hour (₹)" defaultValue={form.wasPricePerHour} hint="Optional. Shown struck through." />
            <Num name="guests" label="Guests" defaultValue={form.guests} required hint="Licensed maximum." />
            <Num name="lengthFt" label="Length (ft)" defaultValue={form.lengthFt} required />
            <Num name="cabins" label="Cabins" defaultValue={form.cabins} required />
            <Num name="crew" label="Crew" defaultValue={form.crew} required />
          </Section>

          <Section
            title="Slot pricing"
            hint="The online booking price is the cheapest slot here (or 2 × the hourly price if this is empty)."
          >
            <Area
              name="pricingSlots"
              label="Slots"
              defaultValue={form.pricingSlots}
              rows={7}
              mono
              hint="One slot per line: start | end | sailing | anchorage | amount — e.g. 4:00 PM | 6:00 PM | 1 hour cruising | 1 hour anchorage | 25000"
            />
            <Area name="pricingExtras" label="Extra charges" defaultValue={form.pricingExtras} rows={4} hint="One per line, e.g. Additional hour — ₹15,000" />
            <Text name="pricingNote" label="Small print" defaultValue={form.pricingNote} wide />
          </Section>

          <Section title="Photos and video" hint="Photos go in public/images (or any https:// address). The first photo is the card thumbnail.">
            <Area
              name="gallery"
              label="Photos"
              defaultValue={form.gallery}
              rows={8}
              mono
              hint="One per line: image address | description of the photo (for Google and screen readers)."
            />
            <Area
              name="videos"
              label="Videos (JSON)"
              defaultValue={form.videos}
              rows={5}
              mono
              hint={'Optional. e.g. [{"title": "On the water", "youtubeId": "abc123"}] — or src / webm / poster for self-hosted files.'}
            />
          </Section>

          <Section title="Description">
            <Area
              name="description"
              label="Description"
              defaultValue={form.description}
              rows={12}
              hint="Paragraphs separated by a blank line. **Double asterisks** make bold text. This is what Google reads for the boat."
            />
            <Area name="highlights" label="Highlights" defaultValue={form.highlights} rows={3} hint="One per line. The first few show on the card." />
            <Area name="amenities" label="Amenities" defaultValue={form.amenities} rows={8} hint="One per line." />
            <Area name="specs" label="Specifications" defaultValue={form.specs} rows={7} mono hint="One per line: label | value — e.g. Builder | Azimut, Italy" />
          </Section>

          <Section title="FAQs">
            <Area
              name="faqs"
              label="Questions and answers"
              defaultValue={form.faqs}
              rows={14}
              hint={'Each question on a line starting "Q:", its answer on the next line starting "A:", and a blank line between pairs.'}
            />
          </Section>

          <Section title="Badges">
            <Check name="mostBooked" label="Most booked" defaultChecked={form.mostBooked} hint="Badge and highlighted border on the fleet grid." />
            {/* Not shown on the site today; carried through so a save doesn't drop it. */}
            {form.featured && <input type="hidden" name="featured" value="on" />}
            <Check name="pinnedLast" label="Always list last" defaultChecked={form.pinnedLast} hint="Sorts after every other boat, whatever its position." />
          </Section>
        </CatalogForm>
      </div>
    </div>
  );
}

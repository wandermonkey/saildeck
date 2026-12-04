import Link from "next/link";
import { notFound } from "next/navigation";
import { productCategories } from "@/data/products";
import { getCatalogEntry, listCatalog } from "@/lib/catalog/store";
import { fromProduct, type ProductForm } from "@/lib/catalog/forms";
import { saveProductAction } from "../../actions";
import { CatalogForm } from "../../CatalogForm";
import { Area, Section, Select, Text, Visibility } from "../../fields";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit experience" };

const BLANK: ProductForm = {
  slug: "", name: "", category: productCategories[0], teaser: "", intro: "", image: "", imageAlt: "",
  gallery: "", seoTitle: "", seoDescription: "", whatsappMessage: "Hi Saildeck! I would like to know more about ",
  facts: "", goodToKnow: "", faqs: "", advanced: "",
};

const ADVANCED_EXAMPLE = `{
  "sections": [{ "heading": "…", "body": ["paragraph", "paragraph"], "bullets": ["…"] }],
  "pricingTiers": [{ "label": "…", "price": "₹…", "unit": "per hour", "description": "…" }],
  "addOns": [{ "title": "…", "price": "₹…", "description": "…" }]
}`;

export default async function EditProductPage({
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
    const all = await listCatalog("product");
    sortOrder = Math.max(0, ...all.map((e) => e.sortOrder)) + 10;
    hidden = true;
  } else {
    const entry = await getCatalogEntry("product", slug);
    if (!entry) notFound();
    form = fromProduct(entry.data);
    sortOrder = entry.sortOrder;
    hidden = entry.hidden;
  }

  return (
    <div className="container-x py-8">
      <Link href="/admin/catalog?tab=products" className="text-sm text-muted hover:text-crimson">
        ← All experiences
      </Link>
      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="font-display text-2xl text-navy">{isNew ? "Add an experience" : form.name}</h1>
        {!isNew && !hidden && (
          <a href={`/products/${slug}`} target="_blank" rel="noreferrer" className="text-sm font-medium text-crimson hover:underline">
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
        <CatalogForm action={saveProductAction} mode={isNew ? "create" : "edit"} basePath="/admin/catalog/products">
          <Visibility sortOrder={sortOrder} hidden={hidden} what="experience" />

          <Section title="Basics">
            <Text name="name" label="Name" defaultValue={form.name} required />
            <Text
              name="slug"
              label="Web address"
              defaultValue={form.slug}
              readOnly={!isNew}
              required
              placeholder="e.g. sunset-cruise"
              hint={isNew ? "saildeck.com/products/… — lowercase and hyphens. It can't be changed later." : "Fixed — Google links point at it."}
            />
            <Select name="category" label="Category" defaultValue={form.category} options={productCategories} />
            <Text name="teaser" label="Teaser" defaultValue={form.teaser} required hint="One short line on the card. Under about 60 characters." />
            <Area name="intro" label="Intro" defaultValue={form.intro} rows={4} hint="Lead paragraph under the title." />
            <Text name="whatsappMessage" label="WhatsApp message" defaultValue={form.whatsappMessage} wide required hint="Pre-filled text when a customer taps WhatsApp." />
          </Section>

          <Section title="Photos" hint="Images in public/images, or any https:// address.">
            <Text name="image" label="Card image (portrait 9:16)" defaultValue={form.image} wide required />
            <Text name="imageAlt" label="Card image description" defaultValue={form.imageAlt} wide required />
            <Area
              name="gallery"
              label="Banner photos"
              defaultValue={form.gallery}
              rows={6}
              mono
              hint="One per line: image address | description. A single photo with its pixel size — image address | width | height | description — shows uncropped."
            />
          </Section>

          <Section title="Search engines">
            <Text name="seoTitle" label="SEO title" defaultValue={form.seoTitle} wide required />
            <Area name="seoDescription" label="SEO description" defaultValue={form.seoDescription} rows={3} />
          </Section>

          <Section title="Details" hint="All optional. Leave a box empty and that part of the page doesn't show.">
            <Area name="facts" label="Fact strip" defaultValue={form.facts} rows={3} mono hint="One per line: label | value — e.g. From | ₹3,500" />
            <Area name="goodToKnow" label="Good to know" defaultValue={form.goodToKnow} rows={5} hint="One per line. Replaces the standard list." />
            <Area
              name="faqs"
              label="FAQs"
              defaultValue={form.faqs}
              rows={10}
              hint={'Each question on a line starting "Q:", its answer on the next line starting "A:", and a blank line between pairs.'}
            />
            <Area
              name="advanced"
              label="Long-form sections, price tiers and add-ons (JSON)"
              defaultValue={form.advanced}
              rows={form.advanced ? 16 : 6}
              mono
              hint={<>Optional. Shape: <code className="whitespace-pre-wrap">{ADVANCED_EXAMPLE}</code></>}
            />
          </Section>
        </CatalogForm>
      </div>
    </div>
  );
}

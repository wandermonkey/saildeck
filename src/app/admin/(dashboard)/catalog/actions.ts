"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "../../actions";
import { CATALOG_TAG, saveCatalogEntry, type CatalogKind } from "@/lib/catalog/store";
import { FormError, formGetter, toProduct, toYacht } from "@/lib/catalog/forms";

export type SaveResult = { error?: string; slug?: string };

/** "new" is the address of the Add screen, so nothing may be saved under it. */
const RESERVED_SLUGS = new Set(["new"]);

async function save(kind: CatalogKind, fd: FormData): Promise<SaveResult> {
  const adminId = await requireAdmin();
  const create = fd.get("_mode") === "create";
  const get = formGetter(fd);

  let slug: string;
  try {
    const data =
      kind === "yacht"
        ? toYacht(get, (k) => fd.has(k), (k) => fd.getAll(k).map(String))
        : toProduct(get);
    if (RESERVED_SLUGS.has(data.slug)) throw new FormError(`"${data.slug}" can't be used as a web address.`);

    const sortOrder = Number(get("sortOrder") || 0);
    if (!Number.isInteger(sortOrder)) throw new FormError("Position must be a whole number.");

    await saveCatalogEntry(kind, data as never, { sortOrder, hidden: fd.has("hidden"), adminId, create });
    slug = data.slug;
  } catch (err) {
    if (!(err instanceof FormError)) console.error(`Saving ${kind} failed:`, err);
    return { error: err instanceof Error ? err.message : "Could not save." };
  }

  // Drop the cached catalog and re-render every public page that lists it —
  // the homepage, fleet, destinations, sitemap and the item's own page.
  revalidateTag(CATALOG_TAG);
  revalidatePath("/", "layout");
  return { slug };
}

export async function saveYachtAction(fd: FormData) {
  return save("yacht", fd);
}

export async function saveProductAction(fd: FormData) {
  return save("product", fd);
}

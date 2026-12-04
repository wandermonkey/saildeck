import "server-only";
import { unstable_cache } from "next/cache";
import type { InStatement } from "@libsql/client";
import { db } from "@/lib/booking/db";
import { seedYachts, sortFleet, type Yacht } from "@/data/yachts";
import { seedProducts, type Product } from "@/data/products";
import type { DestinationSlug } from "@/data/destinations";

/**
 * The catalog: yachts and experiences ("products"), stored in the
 * `catalog_items` table and edited from /admin/catalog.
 *
 * Public pages and the mobile-app API read through the cached getters below.
 * Every admin save calls `revalidateCatalog()` (see actions), which drops the
 * cache and re-renders the site, so an edit is live on the next page load.
 *
 * The first time a kind is read, the table is filled from the seed lists in
 * src/data — after that the database is the only source.
 */

export type CatalogKind = "yacht" | "product";
type KindMap = { yacht: Yacht; product: Product };

export type CatalogEntry<K extends CatalogKind> = {
  slug: string;
  sortOrder: number;
  hidden: boolean;
  updatedAt: number;
  updatedBy: string;
  data: KindMap[K];
};

export const CATALOG_TAG = "catalog";

const SEEDS: { [K in CatalogKind]: () => KindMap[K][] } = {
  yacht: () => seedYachts,
  product: () => seedProducts,
};

const seeded = new Set<CatalogKind>();

async function ensureSeeded(kind: CatalogKind) {
  if (seeded.has(kind)) return;
  const client = await db();
  const marker = await client.execute({ sql: `SELECT 1 FROM catalog_seed WHERE kind = ?`, args: [kind] });
  if (marker.rows.length === 0) {
    const now = Date.now();
    const stmts: InStatement[] = SEEDS[kind]().map((item, i) => ({
      sql: `INSERT OR IGNORE INTO catalog_items (kind, slug, sort_order, hidden, data, created_at, updated_at, updated_by)
            VALUES (?, ?, ?, 0, ?, ?, ?, 'seed')`,
      args: [kind, item.slug, (i + 1) * 10, JSON.stringify(item), now, now],
    }));
    stmts.push({ sql: `INSERT OR IGNORE INTO catalog_seed (kind, seeded_at) VALUES (?, ?)`, args: [kind, now] });
    await client.batch(stmts, "write");
  }
  seeded.add(kind);
}

function toEntry<K extends CatalogKind>(r: Record<string, unknown>): CatalogEntry<K> {
  return {
    slug: String(r.slug),
    sortOrder: Number(r.sort_order),
    hidden: Number(r.hidden) === 1,
    updatedAt: Number(r.updated_at),
    updatedBy: String(r.updated_by ?? ""),
    data: JSON.parse(String(r.data)) as KindMap[K],
  };
}

/** Every entry of a kind, hidden ones included, in display order. Uncached —
 *  for the admin screens. */
export async function listCatalog<K extends CatalogKind>(kind: K): Promise<CatalogEntry<K>[]> {
  await ensureSeeded(kind);
  const client = await db();
  const res = await client.execute({
    sql: `SELECT * FROM catalog_items WHERE kind = ? ORDER BY sort_order ASC, slug ASC`,
    args: [kind],
  });
  return res.rows.map((r) => toEntry<K>(r as Record<string, unknown>));
}

export async function getCatalogEntry<K extends CatalogKind>(kind: K, slug: string): Promise<CatalogEntry<K> | null> {
  await ensureSeeded(kind);
  const client = await db();
  const res = await client.execute({
    sql: `SELECT * FROM catalog_items WHERE kind = ? AND slug = ?`,
    args: [kind, slug],
  });
  return res.rows[0] ? toEntry<K>(res.rows[0] as Record<string, unknown>) : null;
}

/** Inserts or updates one entry. `create` refuses to overwrite a slug that
 *  already exists, so "Add new" can never clobber a live listing. */
export async function saveCatalogEntry<K extends CatalogKind>(
  kind: K,
  data: KindMap[K],
  opts: { sortOrder: number; hidden: boolean; adminId: string; create: boolean }
): Promise<void> {
  await ensureSeeded(kind);
  const client = await db();
  const now = Date.now();
  if (opts.create) {
    const res = await client.execute({
      sql: `INSERT OR IGNORE INTO catalog_items (kind, slug, sort_order, hidden, data, created_at, updated_at, updated_by)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [kind, data.slug, opts.sortOrder, opts.hidden ? 1 : 0, JSON.stringify(data), now, now, opts.adminId],
    });
    if (res.rowsAffected === 0) throw new Error(`Something already uses the address "${data.slug}". Pick another.`);
  } else {
    const res = await client.execute({
      sql: `UPDATE catalog_items SET sort_order = ?, hidden = ?, data = ?, updated_at = ?, updated_by = ?
            WHERE kind = ? AND slug = ?`,
      args: [opts.sortOrder, opts.hidden ? 1 : 0, JSON.stringify(data), now, opts.adminId, kind, data.slug],
    });
    if (res.rowsAffected === 0) throw new Error("That listing no longer exists.");
  }
}

/* ---------------------------------------------------------------------------
 * Public, cached reads. Hidden entries never leave this layer.
 * ------------------------------------------------------------------------- */

const visible = <K extends CatalogKind>(kind: K) =>
  unstable_cache(
    async () => (await listCatalog(kind)).filter((e) => !e.hidden).map((e) => e.data),
    ["catalog", kind],
    { tags: [CATALOG_TAG] }
  );

const visibleYachts = visible("yacht");
const visibleProducts = visible("product");

/** The live fleet in display order (pinnedLast boats at the end). */
export async function getYachts(): Promise<Yacht[]> {
  return sortFleet(await visibleYachts());
}

export async function getYacht(slug: string): Promise<Yacht | undefined> {
  return (await getYachts()).find((y) => y.slug === slug);
}

export async function getYachtsInDestination(d: DestinationSlug): Promise<Yacht[]> {
  return (await getYachts()).filter((y) => y.destinations.includes(d));
}

export async function getProducts(): Promise<Product[]> {
  return visibleProducts();
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  return (await getProducts()).find((p) => p.slug === slug);
}

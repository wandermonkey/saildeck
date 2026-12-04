import Link from "next/link";
import { basePrice, inr } from "@/data/yachts";
import { listCatalog } from "@/lib/catalog/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Catalog" };

const date = (ms: number) =>
  new Date(ms).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

function Status({ hidden }: { hidden: boolean }) {
  return hidden ? (
    <span className="rounded-full bg-line px-2 py-0.5 text-xs font-medium text-muted">Hidden</span>
  ) : (
    <span className="rounded-full bg-teal-soft px-2 py-0.5 text-xs font-medium text-navy">Live</span>
  );
}

export default async function CatalogPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const tab = (await searchParams).tab === "products" ? "products" : "yachts";
  const [yachts, products] = await Promise.all([listCatalog("yacht"), listCatalog("product")]);

  const tabCls = (active: boolean) =>
    `rounded-full px-4 py-1.5 text-sm font-medium ${active ? "bg-navy text-white" : "text-muted hover:text-navy"}`;
  const th = "px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted";
  const td = "px-4 py-3 text-sm";

  return (
    <div className="container-x py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl text-navy">Catalog</h1>
          <p className="mt-1 text-sm text-muted">
            Boats and experiences shown on the website and in the app. Saved changes go live straight away.
          </p>
        </div>
        <Link
          href={tab === "yachts" ? "/admin/catalog/yachts/new" : "/admin/catalog/products/new"}
          className="rounded-full bg-crimson px-5 py-2.5 text-sm font-semibold text-white hover:bg-crimson-dark"
        >
          {tab === "yachts" ? "Add a boat" : "Add an experience"}
        </Link>
      </div>

      <nav className="mt-5 flex gap-1">
        <Link href="/admin/catalog" className={tabCls(tab === "yachts")}>
          Boats ({yachts.length})
        </Link>
        <Link href="/admin/catalog?tab=products" className={tabCls(tab === "products")}>
          Experiences ({products.length})
        </Link>
      </nav>

      <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[640px]">
          <thead className="border-b border-line">
            <tr>
              <th className={th}>#</th>
              <th className={th}>Name</th>
              <th className={th}>Category</th>
              {tab === "yachts" && <th className={th}>Booking price</th>}
              <th className={th}>Status</th>
              <th className={th}>Last edited</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {tab === "yachts"
              ? yachts.map((e) => (
                  <tr key={e.slug} className={e.hidden ? "opacity-60" : ""}>
                    <td className={`${td} text-faint`}>{e.sortOrder}</td>
                    <td className={td}>
                      <Link href={`/admin/catalog/yachts/${e.slug}`} className="font-medium text-navy hover:text-crimson">
                        {e.data.name}
                      </Link>
                      {e.data.pinnedLast && <span className="ml-2 text-xs text-faint">listed last</span>}
                    </td>
                    <td className={`${td} text-muted`}>{e.data.category}</td>
                    <td className={td}>{inr(basePrice(e.data))}</td>
                    <td className={td}><Status hidden={e.hidden} /></td>
                    <td className={`${td} text-faint`}>{e.updatedBy === "seed" ? "—" : date(e.updatedAt)}</td>
                  </tr>
                ))
              : products.map((e) => (
                  <tr key={e.slug} className={e.hidden ? "opacity-60" : ""}>
                    <td className={`${td} text-faint`}>{e.sortOrder}</td>
                    <td className={td}>
                      <Link href={`/admin/catalog/products/${e.slug}`} className="font-medium text-navy hover:text-crimson">
                        {e.data.name}
                      </Link>
                    </td>
                    <td className={`${td} text-muted`}>{e.data.category}</td>
                    <td className={td}><Status hidden={e.hidden} /></td>
                    <td className={`${td} text-faint`}>{e.updatedBy === "seed" ? "—" : date(e.updatedAt)}</td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

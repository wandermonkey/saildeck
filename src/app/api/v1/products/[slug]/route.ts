import { getProduct } from "@/lib/catalog/store";
import { apiJson, productForApi } from "@/lib/catalog/api";

export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const product = await getProduct((await params).slug);
  return product ? apiJson({ product: productForApi(product) }) : apiJson({ error: "Experience not found." }, { status: 404 });
}

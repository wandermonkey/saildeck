import { getYacht } from "@/lib/catalog/store";
import { apiJson, yachtForApi } from "@/lib/catalog/api";

export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const yacht = await getYacht((await params).slug);
  return yacht ? apiJson({ yacht: yachtForApi(yacht) }) : apiJson({ error: "Boat not found." }, { status: 404 });
}

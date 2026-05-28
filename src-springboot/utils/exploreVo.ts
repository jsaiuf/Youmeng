import { parsePageResult } from "@/utils/pageResult";
import type { ExploreVO } from "@/types/explore";

function toNum(v: unknown): number {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

function parseExplore(raw: unknown): ExploreVO | null {
  if (raw === null || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const name = typeof o.name === "string" ? o.name : "";
  if (!name) return null;
  const image = typeof o.image === "string" ? o.image : "";
  const tags = Array.isArray(o.tags)
    ? o.tags.filter((t): t is string => typeof t === "string")
    : [];
  return {
    id: toNum(o.id),
    name,
    image,
    region: typeof o.region === "string" ? o.region : "",
    country: typeof o.country === "string" ? o.country : "",
    city: typeof o.city === "string" ? o.city : "",
    budget: typeof o.budget === "string" ? o.budget : "",
    tags,
    hot: toNum(o.hot),
  };
}

export function parseExploreList(data: unknown): ExploreVO[] {
  const page = parsePageResult<ExploreVO>(data);
  return page.records
    .map(parseExplore)
    .filter((item): item is ExploreVO => item !== null);
}

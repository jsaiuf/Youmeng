import type { FavoriteVO, SightseeingVO } from "@/types/favorite";

function toNum(v: unknown): number {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

function parseSightseeing(raw: unknown): SightseeingVO | null {
  if (raw === null || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const name = typeof o.name === "string" ? o.name : "";
  if (!name) return null;
  const id = toNum(o.id);
  const location = typeof o.location === "string" ? o.location : "";
  const rating = toNum(o.rating);
  const avatarUrl = typeof o.avatarUrl === "string" ? o.avatarUrl : undefined;
  return { id, name, location, rating, avatarUrl };
}

export function parseFavoriteVO(data: unknown): FavoriteVO {
  if (data === null || typeof data !== "object") {
    return { userId: 0, sightseeings: [] };
  }
  const o = data as Record<string, unknown>;
  const userId = toNum(o.userId);
  const rawList = o.sightseeings;
  const sightseeings: SightseeingVO[] = Array.isArray(rawList)
    ? (rawList.map(parseSightseeing).filter(Boolean) as SightseeingVO[])
    : [];
  return { userId, sightseeings };
}

import type { ItinerarySubagentOutput } from "@/types/agentChat";

export interface ItineraryMapPoi {
  id: string;
  day: number;
  order: number;
  name: string;
  lng: number;
  lat: number;
  address?: string;
}

const DAY_COLORS = [
  "#2563eb",
  "#0891b2",
  "#7c3aed",
  "#db2777",
  "#ea580c",
  "#16a34a",
];

function toCoord(value: unknown): number | null {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

export function getDayColor(day: number): string {
  return DAY_COLORS[(day - 1) % DAY_COLORS.length] ?? DAY_COLORS[0]!;
}

export function extractMapPoisFromItinerary(
  output: ItinerarySubagentOutput
): ItineraryMapPoi[] {
  const pois: ItineraryMapPoi[] = [];

  for (const day of output.days ?? []) {
    for (const item of day.schedule ?? []) {
      const loc = item.location;
      if (!loc) continue;

      const lng = toCoord(loc.longitude);
      const lat = toCoord(loc.latitude);
      if (lng === null || lat === null) continue;
      if (lng === 0 && lat === 0) continue;

      pois.push({
        id: `d${day.day}-o${item.order}`,
        day: day.day,
        order: item.order,
        name: item.place,
        lng,
        lat,
        address: loc.address,
      });
    }
  }

  return pois;
}

export function buildPolylinePath(pois: ItineraryMapPoi[]): [number, number][] {
  return pois.map((p) => [p.lng, p.lat]);
}

/** 用于 effect 依赖，避免数组引用变化导致重复初始化 */
export function poisSignature(pois: ItineraryMapPoi[]): string {
  return pois.map((p) => `${p.id}:${p.lng},${p.lat}`).join("|");
}

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { MapPin, Navigation, Route } from "lucide-react";
import { useLatestItinerary } from "@/hooks/useLatestItinerary";
import { extractMapPoisFromItinerary, poisSignature } from "@/utils/itineraryMap";
import { getAmapKey } from "@/lib/amap/loadAmap";
import { AmapItineraryMap } from "./AmapItineraryMap";
import { BudgetPanel } from "./BudgetPanel";

type DayFilter = "all" | number;

export function MapPanel() {
  const itinerary = useLatestItinerary();
  const allPois = useMemo(
    () => (itinerary ? extractMapPoisFromItinerary(itinerary) : []),
    [itinerary]
  );

  const dayNumbers = useMemo(() => {
    const days = new Set(allPois.map((p) => p.day));
    return Array.from(days).sort((a, b) => a - b);
  }, [allPois]);

  const [dayFilter, setDayFilter] = useState<DayFilter>("all");
  const [showRoute, setShowRoute] = useState(true);

  const visiblePois = useMemo(() => {
    if (dayFilter === "all") return allPois;
    return allPois.filter((p) => p.day === dayFilter);
  }, [allPois, dayFilter]);

  const hasKey = Boolean(getAmapKey());
  const title = itinerary?.title ?? "地图视图";

  return (
    <motion.div
      initial={{ x: 300, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ delay: 0.2 }}
      className="flex h-full min-h-0 w-full min-w-0 flex-col border-l border-black/5 bg-white/40 backdrop-blur-sm"
    >
      <div className="p-4 border-b border-black/5 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-semibold text-slate-800 text-sm truncate">{title}</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {allPois.length > 0
                ? `共 ${allPois.length} 个景点`
                : "生成行程后将在地图上标注景点"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowRoute((v) => !v)}
            className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              showRoute
                ? "bg-blue-50 text-blue-700 border-blue-200"
                : "bg-white text-slate-600 border-slate-200"
            }`}
          >
            <Route className="w-3.5 h-3.5" />
            路线
          </button>
        </div>

        {dayNumbers.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setDayFilter("all")}
              className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                dayFilter === "all"
                  ? "bg-blue-600 text-white"
                  : "bg-white text-slate-600 border border-slate-200"
              }`}
            >
              全部
            </button>
            {dayNumbers.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDayFilter(d)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                  dayFilter === d
                    ? "bg-blue-600 text-white"
                    : "bg-white text-slate-600 border border-slate-200"
                }`}
              >
                D{d}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 relative min-h-0 bg-slate-100">
        {!hasKey ? (
          <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
            <div className="space-y-2 max-w-xs">
              <MapPin className="w-10 h-10 mx-auto text-slate-400" />
              <p className="text-sm font-medium text-slate-700">请配置高德地图 Key</p>
              <p className="text-xs text-slate-500 leading-relaxed">
                在项目根目录创建 <code className="text-blue-600">.env</code>，设置{" "}
                <code className="text-blue-600">VITE_AMAP_KEY</code>（Web 端 JS API Key）后重启开发服务。
              </p>
            </div>
          </div>
        ) : visiblePois.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
            <div className="space-y-2 max-w-xs">
              <Navigation className="w-10 h-10 mx-auto text-slate-400" />
              <p className="text-sm font-medium text-slate-700">
                {itinerary ? "暂无带坐标的景点" : "等待行程规划"}
              </p>
              <p className="text-xs text-slate-500">
                {itinerary
                  ? "当前行程中的地点未包含经纬度，无法标注。"
                  : "向小梦描述旅行计划，行程生成后将自动显示在地图上。"}
              </p>
            </div>
          </div>
        ) : (
          <AmapItineraryMap
            key={poisSignature(visiblePois)}
            pois={visiblePois}
            showRoute={showRoute}
          />
        )}
      </div>

      {itinerary ? <BudgetPanel /> : null}
    </motion.div>
  );
}

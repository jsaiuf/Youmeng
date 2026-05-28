import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { TrendingUp, MapPin, DollarSign, Users, Loader2 } from "lucide-react";
import { fetchExploresPage } from "@/api/explore";
import { unwrapApiResult } from "@/utils/apiResult";
import { parseExploreList } from "@/utils/exploreVo";
import type { ExploreVO } from "@/types/explore";

const PAGE_SIZE = 12;

const PLACEHOLDER_IMG =
  "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&q=80";

function getErrorMessage(err: unknown): string {
  if (err && typeof err === "object" && "response" in err) {
    const res = (err as { response?: { data?: unknown } }).response?.data;
    if (res && typeof res === "object") {
      const o = res as { message?: string; msg?: string };
      if (typeof o.message === "string" && o.message) return o.message;
      if (typeof o.msg === "string" && o.msg) return o.msg;
    }
    if (typeof res === "string" && res) return res;
  }
  if (err instanceof Error && err.message) return err.message;
  return "加载失败，请稍后重试";
}

function isHot(explore: ExploreVO): boolean {
  return explore.hot === 1;
}

function locationLabel(explore: ExploreVO): string {
  if (explore.city && explore.country) return `${explore.city} · ${explore.country}`;
  return explore.city || explore.country || explore.region;
}

export function ExplorePage() {
  const [destinations, setDestinations] = useState<ExploreVO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    (async () => {
      setLoading(true);
      setError(null);
      try {
        const raw = await fetchExploresPage({
          pageNum: 1,
          pageSize: PAGE_SIZE,
        });
        if (ignore) return;

        const unwrapped = unwrapApiResult(raw);
        if (!unwrapped.ok) {
          setError(unwrapped.message);
          setDestinations([]);
          return;
        }

        setDestinations(parseExploreList(unwrapped.data));
      } catch (e) {
        if (!ignore) {
          setError(getErrorMessage(e));
          setDestinations([]);
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    })();

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="h-full overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-8 space-y-8"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
              探索世界
            </h1>
            <p className="text-slate-500 mt-1">发现热门目的地和旅行灵感</p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              className="px-4 py-2 bg-white rounded-xl border border-black/5 hover:bg-slate-50 transition-colors text-sm font-medium"
            >
              筛选
            </button>
            <button
              type="button"
              className="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all text-sm font-medium"
            >
              AI 推荐
            </button>
          </div>
        </div>

        {/* Trending Section */}
        <div className="bg-gradient-to-r from-orange-50 to-amber-50 rounded-3xl p-6 border border-orange-200">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-orange-600" />
            <h2 className="font-semibold text-orange-900">热门趋势</h2>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {["樱花季旅行", "海岛度假", "城市探索"].map((trend, i) => (
              <div
                key={i}
                className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 hover:shadow-lg transition-all cursor-pointer"
              >
                <div className="text-sm font-medium text-slate-800">{trend}</div>
                <div className="text-xs text-slate-500 mt-1">1.2k 人感兴趣</div>
              </div>
            ))}
          </div>
        </div>

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading && destinations.length === 0 && (
          <div className="flex justify-center py-16 text-slate-500">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        )}

        {!loading && !error && destinations.length === 0 && (
          <p className="text-center text-slate-500 py-16">暂无探索目的地</p>
        )}

        {/* Destinations Grid */}
        <div className="grid grid-cols-3 gap-6">
          {destinations.map((dest, index) => (
            <motion.div
              key={dest.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ y: -8, scale: 1.02 }}
              className="bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all overflow-hidden border border-black/5 group cursor-pointer"
            >
              {/* Image */}
              <div className="relative h-52 overflow-hidden">
                <img
                  src={dest.image || PLACEHOLDER_IMG}
                  alt={dest.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0"></div>

                {isHot(dest) && (
                  <div className="absolute top-3 right-3 px-3 py-1 bg-orange-500 text-white rounded-full text-xs font-semibold flex items-center gap-1">
                    🔥 热门
                  </div>
                )}

                <div className="absolute bottom-3 left-3 right-3">
                  <h3 className="text-white font-semibold text-lg mb-1">{dest.name}</h3>
                  <div className="flex items-center gap-1.5 text-white/90 text-sm">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{locationLabel(dest)}</span>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-sm text-blue-600 font-medium">
                    <DollarSign className="w-4 h-4" />
                    {dest.budget || "预算待定"}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <Users className="w-3.5 h-3.5" />
                    2.3k 人去过
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {dest.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 bg-slate-50 text-slate-600 rounded-lg text-xs"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <button className="w-full py-2.5 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-cyan-700 transition-all shadow-lg shadow-blue-500/20">
                  了解更多
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

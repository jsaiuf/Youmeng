import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Heart, Loader2, MapPin, Star, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { fetchFavoritesPage } from "@/api/favorite";
import { useUserStore } from "@/store/userStore";
import { unwrapApiResult } from "@/utils/apiResult";
import { parseFavoriteVO } from "@/utils/favoriteVo";
import type { SightseeingVO } from "@/types/favorite";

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

/** 后端 Long 型用户 ID；占位登录 id 为 0 时不应请求接口 */
function isValidUserId(id: number | undefined): id is number {
  return id != null && id > 0;
}

export function FavoritesPage() {
  const userInfo = useUserStore((s) => s.userInfo);
  const userId = isValidUserId(userInfo?.id) ? userInfo.id : undefined;

  const [page, setPage] = useState(1);
  const [items, setItems] = useState<SightseeingVO[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);

  const prevUserIdRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (userId == null) {
      setItems([]);
      setError(null);
      setLoading(false);
      setPage(1);
      setHasMore(false);
      prevUserIdRef.current = undefined;
      return;
    }

    const prev = prevUserIdRef.current;
    const switched = prev !== undefined && prev !== userId;
    prevUserIdRef.current = userId;

    if (switched && page !== 1) {
      setPage(1);
      setItems([]);
      return;
    }

    let ignore = false;

    (async () => {
      setLoading(true);
      setError(null);
      try {
        const raw = await fetchFavoritesPage({
          pageNum: page,
          pageSize: PAGE_SIZE,
          userId,
        });
        if (ignore) return;

        const unwrapped = unwrapApiResult(raw);
        if (!unwrapped.ok) {
          setError(unwrapped.message);
          return;
        }

        const vo = parseFavoriteVO(unwrapped.data);
        const list = vo.sightseeings;
        setItems((prev) => (page === 1 ? list : [...prev, ...list]));
        setHasMore(list.length >= PAGE_SIZE);
      } catch (e) {
        if (!ignore) setError(getErrorMessage(e));
      } finally {
        if (!ignore) setLoading(false);
      }
    })();

    return () => {
      ignore = true;
    };
  }, [userId, page, reloadNonce]);

  return (
    <div className="h-full overflow-y-auto p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-semibold bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent">
              我的收藏
            </h1>
            <p className="text-slate-500 mt-1">您收藏的景点和目的地</p>
          </div>
          <div className="flex items-center gap-2 text-slate-600">
            <Heart className="w-5 h-5 fill-rose-500 text-rose-500" />
            <span className="font-semibold">{items.length} 个收藏</span>
          </div>
        </div>

        {userInfo && !isValidUserId(userInfo.id) && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            当前账号缺少有效的用户编号，无法拉取收藏。请{" "}
            <Link to="/login" className="font-semibold underline underline-offset-2 hover:text-amber-950">
              重新登录
            </Link>
            （登录接口需返回用户 id）。
          </div>
        )}

        {!userInfo && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            请先{" "}
            <Link to="/login" className="font-semibold underline underline-offset-2 hover:text-amber-950">
              登录
            </Link>{" "}
            后查看收藏。
          </div>
        )}

        {error && (
          <div
            className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 flex flex-wrap items-center justify-between gap-2"
            role="alert"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setPage(1);
                setItems([]);
                setReloadNonce((n) => n + 1);
              }}
              className="shrink-0 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-rose-700 shadow-sm border border-rose-100 hover:bg-rose-50"
            >
              重试
            </button>
          </div>
        )}

        {userId != null && loading && items.length === 0 && (
          <div className="flex items-center justify-center gap-2 py-16 text-slate-500">
            <Loader2 className="w-6 h-6 animate-spin" aria-hidden />
            <span>加载中…</span>
          </div>
        )}

        {userId != null && !loading && !error && items.length === 0 && (
          <p className="text-center text-slate-500 py-16">暂无收藏</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: Math.min(index * 0.04, 0.4) }}
              whileHover={{ y: -8 }}
              className="bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all overflow-hidden border border-black/5 group cursor-pointer"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={item.avatarUrl?.trim() ? item.avatarUrl : PLACEHOLDER_IMG}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 pointer-events-none"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 pointer-events-none" />

                <button
                  type="button"
                  className="absolute top-3 right-3 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-all shadow-lg cursor-pointer"
                  aria-label="已收藏"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Heart className="w-5 h-5 fill-rose-500 text-rose-500" />
                </button>

                <div className="absolute top-3 left-3 px-3 py-1 bg-blue-500/90 backdrop-blur-sm rounded-full text-white text-xs font-medium pointer-events-none">
                  景点
                </div>

                <div className="absolute bottom-3 left-3 right-3 pointer-events-none">
                  <h3 className="text-white font-semibold text-lg">{item.name}</h3>
                  <div className="flex items-center gap-4 mt-1 flex-wrap">
                    <div className="flex items-center gap-1 text-white/90 text-sm">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>{item.location || "—"}</span>
                    </div>
                    <div className="flex items-center gap-1 text-white/90 text-sm">
                      <Star className="w-3.5 h-3.5 shrink-0 fill-amber-400 text-amber-400" />
                      <span>{Number.isFinite(item.rating) ? item.rating.toFixed(1) : "—"}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 flex gap-2">
                <button
                  type="button"
                  className="flex-1 py-2 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-cyan-700 transition-all text-sm shadow-lg shadow-blue-500/20 cursor-pointer"
                  onClick={(e) => e.stopPropagation()}
                >
                  查看详情
                </button>
                <button
                  type="button"
                  className="px-4 py-2 bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 rounded-xl transition-all cursor-pointer"
                  aria-label="取消收藏"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {userId != null && hasMore && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
            >
              {loading ? "加载中…" : "加载更多"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

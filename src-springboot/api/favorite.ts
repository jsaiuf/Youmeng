import request from "@/utils/request";
import type { FavoritePageQuery } from "@/types/favorite";

function buildFavoritePageParams(query: FavoritePageQuery): URLSearchParams {
  const sp = new URLSearchParams();
  if (query.pageNum != null) sp.append("pageNum", String(query.pageNum));
  if (query.pageSize != null) sp.append("pageSize", String(query.pageSize));
  if (query.userId != null) sp.append("userId", String(query.userId));
  for (const t of query.type ?? []) {
    sp.append("type", String(t));
  }
  return sp;
}

/** 分页查询当前用户收藏（景点列表在 FavoriteVO.sightseeings） */
export function fetchFavoritesPage(query: FavoritePageQuery) {
  return request({
    url: "/favorites/page",
    method: "get",
    params: buildFavoritePageParams(query),
  });
}

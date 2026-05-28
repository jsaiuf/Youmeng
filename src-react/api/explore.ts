import request from "@/utils/request";
import type { ExplorePageQuery } from "@/types/explore";

function buildExplorePageParams(query: ExplorePageQuery): URLSearchParams {
  const sp = new URLSearchParams();
  if (query.pageNum != null) sp.append("pageNum", String(query.pageNum));
  if (query.pageSize != null) sp.append("pageSize", String(query.pageSize));
  if (query.region) sp.append("region", query.region);
  if (query.country) sp.append("country", query.country);
  return sp;
}

/** 分页查询探索目的地 */
export function fetchExploresPage(query: ExplorePageQuery) {
  return request({
    url: "/explores",
    method: "get",
    params: buildExplorePageParams(query),
  });
}

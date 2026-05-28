/** GET /favorites/page 查询参数 */
export interface FavoritePageQuery {
  pageNum?: number;
  pageSize?: number;
  userId?: number;
  type?: number[];
}

export interface SightseeingVO {
  id: number;
  name: string;
  location: string;
  rating: number;
  avatarUrl?: string;
}

export interface FavoriteVO {
  userId: number;
  sightseeings: SightseeingVO[];
}

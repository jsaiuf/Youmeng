/** GET /explores 查询参数 */
export interface ExplorePageQuery {
  pageNum?: number;
  pageSize?: number;
  region?: string;
  country?: string;
}

export interface ExploreVO {
  id: number;
  name: string;
  image: string;
  region: string;
  country: string;
  city: string;
  budget: string;
  tags: string[];
  hot: number;
}

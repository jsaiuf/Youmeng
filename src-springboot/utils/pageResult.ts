export interface PageResult<T> {
  total: number;
  records: T[];
}

export function parsePageResult<T>(data: unknown): PageResult<T> {
  if (data && typeof data === "object" && "records" in data) {
    const p = data as PageResult<T>;
    return {
      total: Number(p.total) || 0,
      records: Array.isArray(p.records) ? p.records : [],
    };
  }
  return { total: 0, records: [] };
}

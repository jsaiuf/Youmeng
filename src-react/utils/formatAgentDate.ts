/** Agent 查询用日期格式，示例：2026-5-20 */
export function formatAgentDate(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

/** `<input type="date">` 需要的 YYYY-MM-DD */
export function formatIsoDateInput(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseIsoDayDate(value: string | undefined): Date | undefined {
  if (!value?.trim()) return undefined;
  const normalized = value.trim().slice(0, 10);
  const d = new Date(`${normalized}T12:00:00`);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

/** 解析 Agent 展示格式，如 2026-5-20 */
export function parseAgentDateLabel(value: string): Date | undefined {
  const trimmed = value.trim();
  const match = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!match) return parseIsoDayDate(trimmed);
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const date = new Date(y, m - 1, d, 12, 0, 0);
  if (
    date.getFullYear() !== y ||
    date.getMonth() !== m - 1 ||
    date.getDate() !== d
  ) {
    return undefined;
  }
  return date;
}

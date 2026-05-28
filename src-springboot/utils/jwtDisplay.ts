/**
 * 从 JWT payload 中尽力解析展示用用户名（不校验签名，仅作本地会话恢复兜底）。
 */
export function parseJwtDisplayUsername(token: string): string | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    let payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const pad = payload.length % 4;
    if (pad) payload += "=".repeat(4 - pad);
    const json = JSON.parse(atob(payload)) as Record<string, unknown>;
    const u = json.sub ?? json.username ?? json.name ?? json.user_name ?? json.preferred_username;
    return typeof u === "string" && u.trim() ? u.trim() : null;
  } catch {
    return null;
  }
}
